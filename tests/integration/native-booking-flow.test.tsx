import { beforeEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";

import { NativeBookingFlow } from "@/components/booking/native-booking-flow";

const PRODUCT_ID = "9c3f1c2a-1111-4b2c-9d3e-2f6a1b8c7d5e";
const INSTANCE_ID = "f71d94cf-8a51-4d19-a8f3-c3e97801ec5c";

const activity = {
  productId: PRODUCT_ID,
  code: "preview-test-classic-2tank",
  name: "PREVIEW TEST Classic 2-Tank",
  description: null,
  qualificationDomain: "dive",
};

const departure = {
  activityInstanceId: INSTANCE_ID,
  productId: PRODUCT_ID,
  productName: "PREVIEW TEST Classic 2-Tank",
  operationalDate: "2026-12-10",
  startAt: "2026-12-10T14:30:00.000Z",
  endAt: "2026-12-10T18:00:00.000Z",
  timeZone: "America/Kralendijk",
  status: "AVAILABLE" as const,
  spacesRemaining: 6,
  minimumState: "NOT_REQUIRED" as const,
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function quote() {
  return {
    bookable: true,
    currency: "USD",
    services: [
      {
        serviceIndex: 0,
        activityInstanceId: INSTANCE_ID,
        productName: "PREVIEW TEST Classic 2-Tank",
        operationalDate: departure.operationalDate,
        startAt: departure.startAt,
        endAt: departure.endAt,
        timeZone: departure.timeZone,
        bookable: true,
        unavailableReason: null,
        lines: [
          {
            participantKey: null,
            participantLabel: "2 participants to be named",
            quantity: 2,
            unitAmountMinorUnits: 15000,
            totalMinorUnits: 30000,
          },
        ],
        subtotalMinorUnits: 30000,
      },
    ],
    totalMinorUnits: 30000,
    depositDueMinorUnits: 7500,
    balanceDueMinorUnits: 22500,
    amountDueTodayMinorUnits: 7500,
    balanceDueDate: "2026-11-26",
    warnings: [],
    fingerprint: "abc123",
    pricedAt: "2026-12-08T12:00:00.000Z",
  };
}

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn());
});


function renderFlow() {
  return render(
    <NativeBookingFlow
      activities={[activity]}
      initialProductId={PRODUCT_ID}
      slugByCode={{ "preview-test-classic-2tank": "classic" }}
    />,
  );
}

it("preserves the activity deep link, adds a departure, and renders an authoritative quote", async () => {
  vi.mocked(fetch).mockImplementation(async (input) => {
    const url = String(input);
    if (url.startsWith("/api/booking/departures")) return json({ departures: [departure] });
    if (url === "/api/booking/quote") return json({ quote: quote() });
    throw new Error(`unexpected fetch ${url}`);
  });

  renderFlow();
  expect(screen.getByLabelText("Activity")).toHaveValue(PRODUCT_ID);
  expect(screen.getByLabelText("Activity")).toHaveTextContent("Classic 2-Tank Dive");
  expect(screen.getByRole("note", { name: "Booking requirements and restrictions" })).toHaveTextContent(
    "Scuba Diver-certified guests require a private guide.",
  );

  const add = await screen.findByRole("button", { name: "Add to itinerary" });
  expect(add).toHaveClass("min-h-11");
  expect(screen.getByText("6 spaces currently remaining")).toBeVisible();
  fireEvent.click(add);
  expect(screen.getByText("Your itinerary")).toBeVisible();

  const quoteButton = screen.getByRole("button", { name: "Check price and availability" });
  expect(quoteButton).toHaveClass("min-h-11");
  fireEvent.click(quoteButton);
  await screen.findByRole("heading", { name: "Authoritative quote" });
  const totalRow = screen.getByText("Total").closest("div");
  expect(totalRow).not.toBeNull();
  expect(within(totalRow as HTMLElement).getByText("$300.00")).toBeVisible();
  expect(screen.getByText("Deposit payable today")).toBeVisible();
  expect(screen.getByText("$75.00")).toBeVisible();
  expect(screen.getByText("Balance due Thu, Nov 26")).toBeVisible();
  expect(screen.getByText("$225.00")).toBeVisible();
  expect(screen.getByText(/deposit is payable today/)).toBeVisible();

  const quoteCall = vi.mocked(fetch).mock.calls.find(([url]) => url === "/api/booking/quote");
  expect(quoteCall).toBeTruthy();
  const init = quoteCall![1] as RequestInit;
  expect(JSON.parse(String(init.body))).toEqual({
    services: [
      {
        activityInstanceId: INSTANCE_ID,
        namedParticipants: [],
        unidentifiedCount: 2,
      },
    ],
  });
});

it("discards a stale quote and re-enables quoting after the itinerary changes", async () => {
  const secondDeparture = {
    ...departure,
    activityInstanceId: "069d2ca8-a302-4fc4-8cb9-a72a2fdad0f6",
    operationalDate: "2026-12-11",
    startAt: "2026-12-11T14:30:00.000Z",
    endAt: "2026-12-11T18:00:00.000Z",
  };
  let resolveFirstQuote: ((response: Response) => void) | undefined;
  let quoteAttempts = 0;
  vi.mocked(fetch).mockImplementation((input) => {
    const url = String(input);
    if (url.startsWith("/api/booking/departures")) {
      return Promise.resolve(json({ departures: [departure, secondDeparture] }));
    }
    if (url === "/api/booking/quote") {
      quoteAttempts += 1;
      if (quoteAttempts === 1) {
        return new Promise<Response>((resolve) => {
          resolveFirstQuote = resolve;
        });
      }
      return Promise.resolve(json({ quote: quote() }));
    }
    return Promise.reject(new Error(`unexpected fetch ${url}`));
  });

  renderFlow();
  const addButtons = await screen.findAllByRole("button", { name: "Add to itinerary" });
  fireEvent.click(addButtons[0]);
  fireEvent.click(screen.getAllByRole("button", { name: "Add to itinerary" })[0]);
  fireEvent.click(screen.getByRole("button", { name: "Check price and availability" }));
  expect(screen.getByRole("button", { name: "Checking authoritative price..." })).toBeDisabled();

  fireEvent.click(screen.getAllByRole("button", { name: "Remove" })[0]);
  expect(screen.getByRole("button", { name: "Check price and availability" })).toBeEnabled();
  resolveFirstQuote?.(json({ quote: quote() }));

  await waitFor(() =>
    expect(screen.queryByRole("heading", { name: "Authoritative quote" })).not.toBeInTheDocument(),
  );
  expect(screen.queryByRole("heading", { name: "Authoritative quote" })).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Check price and availability" }));
  expect(await screen.findByRole("heading", { name: "Authoritative quote" })).toBeVisible();
  expect(quoteAttempts).toBe(2);
});

it("shows unavailable inventory without allowing it into the itinerary", async () => {
  vi.mocked(fetch).mockResolvedValue(json({
    departures: [{ ...departure, status: "SOLD_OUT", spacesRemaining: 0 }],
  }));
  renderFlow();
  const soldOut = await screen.findAllByText("Sold out");
  expect(soldOut.length).toBeGreaterThan(0);
  expect(screen.getByRole("button", { name: "Sold out" })).toBeDisabled();
  expect(screen.getByText(/Select an available departure/)).toBeVisible();
});

it("shows a recoverable customer-facing error when availability fails", async () => {
  vi.mocked(fetch).mockResolvedValue(json({ error: "booking_unavailable" }, 503));
  renderFlow();
  await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Availability isn't loading"));
  expect(screen.getByRole("link", { name: "Contact us instead" })).toHaveAttribute(
    "href",
    "/contact?interest=book-diving",
  );
});

it("presents full-payment quotes without a contradictory remaining balance", async () => {
  const fullQuote = { ...quote(), amountDueTodayMinorUnits: 30000, balanceDueMinorUnits: 22500 };
  vi.mocked(fetch).mockImplementation(async (input) => {
    const url = String(input);
    if (url.startsWith("/api/booking/departures")) return json({ departures: [departure] });
    if (url === "/api/booking/quote") return json({ quote: fullQuote });
    throw new Error(`unexpected fetch ${url}`);
  });
  renderFlow();
  fireEvent.click(await screen.findByRole("button", { name: "Add to itinerary" }));
  fireEvent.click(screen.getByRole("button", { name: "Check price and availability" }));
  await screen.findByRole("heading", { name: "Authoritative quote" });
  expect(screen.getByText("Payment due today")).toBeVisible();
  expect(screen.getByText("Remaining after today's payment")).toBeVisible();
  expect(screen.getByText("$0.00")).toBeVisible();
  expect(screen.getByText(/Full payment is required today/)).toBeVisible();
});

it("shows date-entry guidance instead of a spinner when the range is incomplete", async () => {
  vi.mocked(fetch).mockResolvedValue(json({ departures: [departure] }));
  renderFlow();
  await screen.findByRole("button", { name: "Add to itinerary" });

  fireEvent.change(screen.getByLabelText("Last date"), { target: { value: "" } });
  expect(screen.getByText("Choose a valid date range")).toBeVisible();
  expect(screen.queryByText("Loading live availability...")).not.toBeInTheDocument();
});

it("shows product requirements on departure cards in the all-activities view", async () => {
  vi.mocked(fetch).mockResolvedValue(json({ departures: [departure] }));
  render(
    <NativeBookingFlow
      activities={[activity]}
      initialProductId={null}
      slugByCode={{ "preview-test-classic-2tank": "classic" }}
    />,
  );

  await screen.findByText("6 spaces currently remaining");
  expect(screen.getByText("Scuba Diver-certified guests require a private guide.")).toBeVisible();
  expect(screen.getByText("Nitrox is included for certified divers.")).toBeVisible();
});

it("preserves the requested website slug when several slugs share one platform product", async () => {
  vi.mocked(fetch).mockResolvedValue(json({ departures: [departure] }));
  render(
    <NativeBookingFlow
      activities={[activity]}
      initialProductId={PRODUCT_ID}
      initialSlug="classic"
      slugByCode={{ "preview-test-classic-2tank": "advanced" }}
    />,
  );

  const note = await screen.findByRole("note", { name: "Booking requirements and restrictions" });
  expect(note).toHaveTextContent("Scuba Diver-certified guests require a private guide.");
  expect(note).toHaveTextContent("Nitrox is included for certified divers.");
  expect(note).not.toHaveTextContent("AOW + 20 logged dives");
});

it("server-renders a meaningful no-JavaScript availability recovery path", () => {
  const html = renderToString(
    <NativeBookingFlow
      activities={[activity]}
      initialProductId={PRODUCT_ID}
      slugByCode={{ "preview-test-classic-2tank": "classic" }}
    />,
  );
  expect(html).toContain("Live availability needs JavaScript");
  expect(html).toContain("/contact?interest=book-diving");
  expect(html).toContain("availability-loading{display:none}");
});

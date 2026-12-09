import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  bookingPlatformBaseUrl,
  bookingPlatformProductMap,
  listBookingActivities,
  listBookingDepartures,
  quoteBooking,
} from "@/lib/booking-platform/client";

const fetchMock = vi.fn<typeof fetch>();

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

const ACTIVITY = {
  productId: "9c3f1c2a-1111-4b2c-9d3e-2f6a1b8c7d5e",
  code: "preview-test-classic-2tank",
  name: "PREVIEW TEST Classic 2-Tank",
  description: null,
  qualificationDomain: "dive",
};

const DEPARTURE = {
  activityInstanceId: "f71d94cf-8a51-4d19-a8f3-c3e97801ec5c",
  productId: ACTIVITY.productId,
  productName: ACTIVITY.name,
  operationalDate: "2026-12-10",
  startAt: "2026-12-10T14:30:00.000Z",
  endAt: "2026-12-10T18:00:00.000Z",
  timeZone: "America/Kralendijk",
  status: "AVAILABLE",
  spacesRemaining: 6,
  minimumState: "NOT_REQUIRED",
};

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("BOOKING_PLATFORM_API_BASE_URL", "https://platform.test");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("booking platform configuration", () => {
  it.each([
    ["", null],
    ["not a url", null],
    ["http://platform.test", null],
    ["https://platform.test/path", "https://platform.test"],
    ["http://localhost:3000", "http://localhost:3000"],
  ])("BOOKING_PLATFORM_API_BASE_URL=%j resolves to %j", (raw, expected) => {
    vi.stubEnv("BOOKING_PLATFORM_API_BASE_URL", raw);
    expect(bookingPlatformBaseUrl()).toBe(expected);
  });

  it("parses only valid slug-to-code product mappings", () => {
    vi.stubEnv(
      "BOOKING_PLATFORM_PRODUCT_MAP",
      '{"classic":"preview-test-classic-2tank","bad_slug":"x","empty":""}',
    );
    expect(bookingPlatformProductMap()).toEqual({
      classic: "preview-test-classic-2tank",
    });
  });
});

describe("public catalog and departures", () => {
  it("fetches the catalog without caching and requires stable product codes", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ activities: [ACTIVITY] }));
    await expect(listBookingActivities()).resolves.toEqual([ACTIVITY]);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://platform.test/api/public/catalog",
      expect.objectContaining({ cache: "no-store" }),
    );
  });

  it("forwards a short-lived Vercel OIDC identity for protected server-to-server previews", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ activities: [ACTIVITY] }));
    await listBookingActivities({ oidcToken: "trusted-oidc-token" });
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(init.headers).toMatchObject({
      "x-vercel-trusted-oidc-idp-token": "trusted-oidc-token",
    });
  });

  it("forwards the trusted end-user rate-limit identity when provided", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ activities: [ACTIVITY] }));
    await listBookingActivities({ clientIp: "203.0.113.10" });
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(init.headers).toMatchObject({ "x-forwarded-for": "203.0.113.10" });
  });

  it("rejects a catalog activity missing the stable public code", async () => {
    const withoutCode = { ...ACTIVITY, code: undefined };
    fetchMock.mockResolvedValueOnce(jsonResponse({ activities: [withoutCode] }));
    await expect(listBookingActivities()).rejects.toThrow("malformed activity code");
  });

  it("passes bounded availability filters through unchanged", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ departures: [DEPARTURE] }));
    await expect(
      listBookingDepartures({
        productId: ACTIVITY.productId,
        from: "2026-12-09",
        to: "2026-12-15",
        partySize: 2,
      }),
    ).resolves.toEqual([DEPARTURE]);
    const url = new URL(String(fetchMock.mock.calls[0][0]));
    expect(url.pathname).toBe("/api/public/departures");
    expect(url.searchParams.get("productId")).toBe(ACTIVITY.productId);
    expect(url.searchParams.get("from")).toBe("2026-12-09");
    expect(url.searchParams.get("to")).toBe("2026-12-15");
    expect(url.searchParams.get("partySize")).toBe("2");
  });
});

describe("quote proxy client", () => {
  const quote = {
    bookable: true,
    currency: "USD",
    services: [
      {
        serviceIndex: 0,
        activityInstanceId: DEPARTURE.activityInstanceId,
        productName: ACTIVITY.name,
        operationalDate: DEPARTURE.operationalDate,
        startAt: DEPARTURE.startAt,
        endAt: DEPARTURE.endAt,
        timeZone: DEPARTURE.timeZone,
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

  it("posts the exact validated intent and supplies the platform origin required by the public mutation transport", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ quote }));
    const services = [
      {
        activityInstanceId: DEPARTURE.activityInstanceId,
        namedParticipants: [],
        unidentifiedCount: 2,
      },
    ];
    await expect(quoteBooking(services)).resolves.toMatchObject({
      totalMinorUnits: 30000,
      currency: "USD",
    });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://platform.test/api/public/booking/quote");
    expect(init.method).toBe("POST");
    expect(init.headers).toMatchObject({
      "content-type": "application/json",
      origin: "https://platform.test",
    });
    expect(JSON.parse(String(init.body))).toEqual({ services });
  });

  it("fails closed on non-2xx and malformed quote payloads", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ error: "bad" }, 500));
    await expect(quoteBooking([])).rejects.toThrow("responded 500");

    fetchMock.mockResolvedValueOnce(jsonResponse({ quote: { ...quote, currency: 7 } }));
    await expect(quoteBooking([])).rejects.toThrow("malformed quote currency");

    for (const [field, value, message] of [
      ["currency", "not-a-currency", "malformed quote currency"],
      ["balanceDueDate", "not-a-date", "malformed quote balanceDueDate"],
      ["pricedAt", "not-a-date", "malformed quote pricedAt"],
    ] as const) {
      fetchMock.mockResolvedValueOnce(jsonResponse({ quote: { ...quote, [field]: value } }));
      await expect(quoteBooking([])).rejects.toThrow(message);
    }

    const badServiceDate = {
      ...quote,
      services: [{ ...quote.services[0], operationalDate: "not-a-date" }],
    };
    fetchMock.mockResolvedValueOnce(jsonResponse({ quote: badServiceDate }));
    await expect(quoteBooking([])).rejects.toThrow("malformed quote operationalDate");

    const badTimeZone = {
      ...quote,
      services: [{ ...quote.services[0], timeZone: "Not/AZone" }],
    };
    fetchMock.mockResolvedValueOnce(jsonResponse({ quote: badTimeZone }));
    await expect(quoteBooking([])).rejects.toThrow("malformed quote timeZone");
  });
});

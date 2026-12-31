import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import HomePage from "@/app/(en)/page";
import AboutPage from "@/app/(en)/(content)/about/page";
import DiveSitesPage from "@/app/(en)/(content)/dive-sites/page";
import CoursesPage from "@/app/(en)/(content)/courses/page";
import PlanYourTripPage from "@/app/(en)/(content)/plan-your-trip/page";
import VisitingYachtsPage from "@/app/(en)/(content)/visiting-yachts/page";
import TermsPage from "@/app/(en)/(content)/terms/page";
import PartnersPage from "@/app/(en)/(content)/partners/page";
import DonatePage from "@/app/(en)/(content)/donate/page";
import { Footer } from "@/components/footer";
import {
  coursesAnchors,
  diveSiteAnchors,
  divingAnchors,
  partnersAnchors,
  planYourTripAnchors,
  termsAnchors,
  visitingYachtsAnchors,
} from "@/lib/anchors";

// jsdom has no router context. The partners page reads search params for its
// accommodation filters; the stub keeps it renderable here.
vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

// The homepage's dive-team statistics read Firestore — substitute a fixture
// so these tests exercise the markup, not the network.
vi.mock("@/lib/dive-stats", () => ({
  loadWeeklyDiveStats: vi.fn().mockResolvedValue({
    avgTempCelsius: 29,
    tempReadingCount: 12,
    diveSitesVisited: 9,
    turtleSightings: 14,
    sharkSightings: 6,
    diveCount: 15,
    windowStart: "2026-11-20",
    windowEnd: "2026-11-26",
    generatedAt: 0,
  }),
  celsiusToFahrenheit: (c: number) => c * 1.8 + 32,
}));

// jsdom lacks matchMedia; the About page's team carousel checks
// prefers-reduced-motion on mount.
vi.stubGlobal(
  "matchMedia",
  (query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })
);

// Guards the internal deep-link audit (#114): every canonical anchor constant
// must resolve to a real element id, specific-purpose links must carry the
// canonical fragment, and no page may introduce duplicate ids.

function hrefOf(name: RegExp) {
  return screen.getByRole("link", { name }).getAttribute("href");
}

describe("canonical anchors resolve to real section ids", () => {
  const cases: [string, React.ReactElement, Record<string, string>][] = [
    ["/plan-your-trip", <PlanYourTripPage key="pyt" />, planYourTripAnchors],
    ["/visiting-yachts", <VisitingYachtsPage key="vy" />, visitingYachtsAnchors],
    ["/courses", <CoursesPage key="c" />, coursesAnchors],
    ["/dive-sites", <DiveSitesPage key="ds" />, diveSiteAnchors],
    ["/terms", <TermsPage key="t" />, termsAnchors],
    ["/partners", <PartnersPage key="p" />, partnersAnchors],
  ];

  for (const [path, element, anchors] of cases) {
    it(`${path} exposes every canonical anchor exactly once`, () => {
      const { container } = render(element);
      for (const id of Object.values(anchors)) {
        expect(
          container.querySelectorAll(`#${CSS.escape(id)}`),
          `missing or duplicated #${id} on ${path}`
        ).toHaveLength(1);
      }
    });
  }

  // /diving anchors are already covered by operations-sourcing.test.tsx.
  const idCheckCases: [string, React.ReactElement][] = [
    ["/donate", <DonatePage key="d" />],
    ...cases.map(([path, element]) => [path, element] as [string, React.ReactElement]),
  ];

  for (const [path, element] of idCheckCases) {
    if (path === "/diving") continue; // covered elsewhere
    it(`${path} has no duplicate element ids`, () => {
      const { container } = render(element);
      const ids = Array.from(container.querySelectorAll("[id]")).map((el) => el.id);
      const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
      expect(dupes, `duplicate ids on ${path}`).toEqual([]);
    });
  }

  // HomePage is an async server component — resolve it before rendering.
  it("/ has no duplicate element ids", async () => {
    const { container } = render(await HomePage());
    const ids = Array.from(container.querySelectorAll("[id]")).map((el) => el.id);
    const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
    expect(dupes, "duplicate ids on /").toEqual([]);
  });
});

describe("specific-purpose links carry canonical fragments", () => {
  it("homepage trip-planning cards land on the matching plan-your-trip sections", async () => {
    render(await HomePage());
    expect(hrefOf(/flights and ferries/i)).toBe(`/plan-your-trip#${planYourTripAnchors.gettingHere}`);
    expect(hrefOf(/explore accommodations/i)).toBe(`/plan-your-trip#${planYourTripAnchors.whereToStay}`);
    expect(hrefOf(/when to visit/i)).toBe(`/plan-your-trip#${planYourTripAnchors.whenToVisit}`);
    expect(hrefOf(/discover saba/i)).toBe(`/plan-your-trip#${planYourTripAnchors.history}`);
  });

  it("homepage dive-area teasers link to their dive-sites sections", async () => {
    render(await HomePage());
    const expected: [RegExp, string][] = [
      [/pinnacles dive sites/i, diveSiteAnchors.pinnacles],
      [/tent reef dive sites/i, diveSiteAnchors.tentReef],
      [/ladder bay dive sites/i, diveSiteAnchors.ladderBay],
      [/wells bay dive sites/i, diveSiteAnchors.wellsBay],
      [/windwardside dive sites/i, diveSiteAnchors.windwardside],
    ];
    for (const [name, anchor] of expected) {
      expect(hrefOf(name)).toBe(`/dive-sites#${anchor}`);
    }
  });

  it("generic page-level links stay page-level", async () => {
    render(await HomePage());
    // Broad-purpose CTAs keep landing on page tops.
    for (const link of screen.getAllByRole("link", { name: /^plan your trip$/i })) {
      expect(link.getAttribute("href")).toBe("/plan-your-trip");
    }
    expect(hrefOf(/explore all dive sites/i)).toBe("/dive-sites");
  });

  it.each([
    ["about", <AboutPage key="a" />],
    ["dive-sites", <DiveSitesPage key="ds" />],
  ] as const)("the %s 'View Diving Options' CTA lands on the options section", (label, element) => {
    render(element);
    expect(hrefOf(/view diving options/i), `missing deep link on ${label}`).toBe(
      `/diving#${divingAnchors.options}`
    );
  });

  it("plan-your-trip introduction routes researchers into the diving journey", () => {
    render(<PlanYourTripPage />);
    expect(screen.getAllByRole("link", { name: /^diving$/i })[0].getAttribute("href")).toBe("/diving");
    expect(hrefOf(/saba's dive sites/i)).toBe("/dive-sites");
    expect(hrefOf(/certification course/i)).toBe("/courses");
    expect(
      screen.getAllByRole("link", { name: /^snorkeling$/i })[0].getAttribute("href")
    ).toBe(`#${planYourTripAnchors.snorkeling}`);
    expect(hrefOf(/check diving availability/i)).toBe("/book");
  });

  it("the yacht guide's booking-terms link lands on the safety-cancellation terms", () => {
    render(<VisitingYachtsPage />);
    expect(hrefOf(/booking terms/i)).toBe(`/terms#${termsAnchors.safetyCancellations}`);
  });

  it("footer deep links use the canonical plan-your-trip anchors", () => {
    render(<Footer />);
    const nav = screen.getByRole("navigation", { name: /trip planning links/i });
    for (const anchor of [
      planYourTripAnchors.whereToStay,
      planYourTripAnchors.gettingHere,
      planYourTripAnchors.whenToVisit,
      planYourTripAnchors.whatToBring,
      planYourTripAnchors.goodToKnow,
    ]) {
      const link = Array.from(nav.querySelectorAll("a")).find(
        (a) => a.getAttribute("href") === `/plan-your-trip#${anchor}`
      );
      expect(link, `missing footer link for #${anchor}`).toBeTruthy();
    }
  });

  it("donate entry points resolve: footer, partners, and plan-your-trip", () => {
    render(<Footer />);
    // Support Saba lives in the Plan Your Trip column (owner IA review):
    // exactly one footer link to /donate, under the trip-planning nav.
    const links = screen.getAllByRole("link", { name: "Support Saba" });
    expect(links).toHaveLength(1);
    expect(links[0].getAttribute("href")).toBe("/donate");
    const planNav = screen.getByRole("navigation", {
      name: /trip planning links/i,
    });
    expect(planNav.contains(links[0])).toBe(true);
  });

  it("the footer Plan column has seven links and Explore has eight after Journal launch", () => {
    render(<Footer />);
    const planNav = screen.getByRole("navigation", {
      name: /trip planning links/i,
    });
    const exploreNav = screen.getByRole("navigation", {
      name: /site navigation/i,
    });
    expect(planNav.querySelectorAll("a")).toHaveLength(7);
    expect(exploreNav.querySelectorAll("a")).toHaveLength(8);
  });

  it("the footer Explore column links to the yacht guide", () => {
    render(<Footer />);
    const nav = screen.getByRole("navigation", { name: /site navigation/i });
    const link = Array.from(nav.querySelectorAll("a")).find(
      (a) => a.textContent === "Visiting Yachts"
    );
    expect(link?.getAttribute("href")).toBe("/visiting-yachts");
  });

  it("partners conservation section and plan-your-trip island section link to /donate", () => {
    const { container: partners } = render(<PartnersPage key="p" />);
    const conservation = partners.querySelector(`#${partnersAnchors.conservationPartners}`);
    expect(
      Array.from(conservation?.querySelectorAll("a") ?? []).some(
        (a) => a.getAttribute("href") === "/donate"
      ),
      "missing /donate link in partners conservation section"
    ).toBe(true);

    const { container: pyt } = render(<PlanYourTripPage key="pyt" />);
    const history = pyt.querySelector(`#${planYourTripAnchors.history}`);
    expect(
      Array.from(history?.querySelectorAll("a") ?? []).some(
        (a) => a.getAttribute("href") === "/donate"
      ),
      "missing /donate link in plan-your-trip island section"
    ).toBe(true);
  });

  it("the donate page's internal links resolve", () => {
    render(<DonatePage />);
    expect(
      hrefOf(/how the saba marine park works/i)
    ).toBe(`/diving#${divingAnchors.marinePark}`);
    // The intro signposts island organizations to the request half of the
    // page. (The empty-registry "ask us" -> /contact link is covered by the
    // DonationsSection fail-safe test in donate.test.tsx.)
    expect(hrefOf(/^request support from sea saba$/i)).toBe(
      "/donate#request-support"
    );
  });

  it("where-to-stay on plan-your-trip offers a contact path", () => {
    const { container } = render(<PlanYourTripPage />);
    const section = container.querySelector(`#${planYourTripAnchors.whereToStay}`);
    const link = Array.from(section?.querySelectorAll("a") ?? []).find((a) =>
      (a.getAttribute("href") ?? "").startsWith("/contact")
    );
    expect(link, "missing contact link in where-to-stay").toBeTruthy();
  });
});

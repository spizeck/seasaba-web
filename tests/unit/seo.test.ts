import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createMetadata } from "@/lib/metadata";
import { legacyRedirects } from "@/data/redirects";
import { DIVE_AREAS } from "@/data/dive-areas";
import { DIVE_SITES, diveSitePath } from "@/data/dive-site-videos";
import { PROFILE_MEMBERS, teamMemberProfilePath } from "@/data/team";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { metadata as planYourTripMetadata } from "@/app/(en)/(content)/plan-your-trip/page";

const CANONICAL_ROUTES = [
  "/",
  "/diving",
  "/dive-sites",
  "/book",
  "/plan-your-trip",
  "/courses",
  "/dive-log",
  "/journal",
  "/visiting-yachts",
  "/about",
  "/contact",
  "/newsletter",
  "/partners",
  "/donate",
  "/terms",
  "/privacy",
  "/cookie-policy",
  "/photography-credits",
];

it("creates canonical website metadata without query parameters", () => {
  const result = createMetadata({ title: "Book", path: "/book", searchParams: { item: "classic" } });
  expect(result.alternates?.canonical).toBe("https://www.seasaba.com/book");
  expect(result.robots).toEqual({ index: false, follow: true });
  expect(result.openGraph).toMatchObject({ url: "https://www.seasaba.com/book", title: "Book", siteName: "Sea Saba" });
});
it("positions plan-your-trip metadata for the broad Saba travel audience while retaining diving relevance", () => {
  expect(planYourTripMetadata.title).toBe("Plan Your Trip to Saba: Flights, Ferries & Hotels");
  expect(planYourTripMetadata.description).toBe(
    "Discover Saba in the Dutch Caribbean. Local advice on flights, ferries, where to stay, when to visit, scuba diving and things to do."
  );
});

it("indexes clean pages but honors explicit noindex", () => {
  expect(createMetadata({ title: "Home" }).robots).toBeUndefined();
  expect(createMetadata({ title: "Page", searchParams: {} }).robots).toBeUndefined();
  expect(createMetadata({ title: "Page", noIndex: true }).robots).toEqual({ index: false, follow: true });
});
it("preserves unique single-hop permanent legacy redirects", () => {
  const sources = legacyRedirects.map((r) => r.source);
  expect(new Set(sources).size).toBe(sources.length);
  for (const redirect of legacyRedirects) {
    expect(redirect.statusCode).toBe(301);
    expect(redirect.destination).toMatch(/^(\/|https:\/\/)/);
    expect(sources).not.toContain(redirect.destination.split(/[?#]/)[0]);
  }
});

it("keeps the dive-area lists and the dive-site catalogue in lockstep", () => {
  // A site added to only one list would silently lose either its directory
  // chip or its page (undiscoverable either way) — guard both directions.
  const areaSites = DIVE_AREAS.flatMap((a) => a.sites);
  const catalogSites = DIVE_SITES.map((s) => s.name);
  expect([...areaSites].sort()).toEqual([...catalogSites].sort());
  for (const site of DIVE_SITES) {
    const area = DIVE_AREAS.find((a) => a.title === site.area);
    expect(area, `${site.name} has no matching dive area`).toBeTruthy();
    expect(area?.sites).toContain(site.name);
  }
});

describe("sitemap", () => {
  it("lists exactly the canonical public routes plus every catalogue dive-site and staff-profile page", async () => {
    const urls = (await sitemap()).map((entry) => entry.url);
    const expected = [
      ...CANONICAL_ROUTES.map((p) => `https://www.seasaba.com${p}`),
      ...[
        "behind-the-scenes",
        "conservation",
        "dive-notes",
        "diving-saba",
        "marine-life",
        "sea-saba-news",
        "trip-planning",
      ].map((category) => `https://www.seasaba.com/journal/category/${category}`),
      ...DIVE_SITES.map((s) => `https://www.seasaba.com${diveSitePath(s.name)}`),
      ...PROFILE_MEMBERS.map(
        (member) => `https://www.seasaba.com${teamMemberProfilePath(member)}`
      ),
    ];
    expect([...urls].sort()).toEqual(expected.sort());
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("never includes a legacy redirect source or a query variant", async () => {
    const urls = (await sitemap()).map((entry) => entry.url);
    const paths = urls.map((u) => new URL(u).pathname);
    for (const r of legacyRedirects) {
      expect(paths, `redirect source ${r.source} must not be in the sitemap`).not.toContain(r.source);
    }
    expect(urls.every((u) => !u.includes("?"))).toBe(true);
  });

  it("does not emit a mechanically generated lastModified", async () => {
    // Issue #108: build/request-time `new Date()` is a fake freshness signal;
    // the field stays absent until a real content-modification source exists.
    for (const entry of await sitemap()) {
      expect(entry.lastModified).toBeUndefined();
    }
  });
});

describe("robots", () => {
  it("allows all crawlers via the wildcard and references the sitemap", () => {
    const r = robots();
    const rules = Array.isArray(r.rules) ? r.rules : [r.rules];
    expect(rules).toContainEqual({
      userAgent: "*",
      allow: "/",
    });
    expect(r.sitemap).toBe("https://www.seasaba.com/sitemap.xml");
  });
});

// #129 follow-up: /sentry-check was temporary verification tooling, removed
// after production verification succeeded. These guards pin every channel
// so no remnant of it can creep back into discovery surfaces.
describe("/sentry-check leaves no remnants", () => {
  it("has no app route or Dutch variant", () => {
    expect(existsSync(join(__dirname, "../../app/sentry-check"))).toBe(false);
    expect(
      existsSync(join(__dirname, "../../app/nl/sentry-check"))
    ).toBe(false);
  });

  it("is absent from the sitemap", async () => {
    const urls = (await sitemap()).map((entry) => entry.url);
    expect(urls.some((u) => u.includes("sentry-check"))).toBe(false);
  });

  it("is absent from llms.txt", () => {
    const text = readFileSync(join(__dirname, "../../public/llms.txt"), "utf8");
    expect(text).not.toContain("sentry-check");
  });

  it("is absent from navigation, header and footer", () => {
    const sources = [
      "../../lib/constants.ts",
      "../../components/header.tsx",
      "../../components/footer.tsx",
      "../../components/footer-wrapper.tsx",
      "../../components/site-shell.tsx",
    ].map((p) => readFileSync(join(__dirname, p), "utf8"));
    for (const text of sources) {
      expect(text).not.toContain("sentry-check");
    }
  });

  it("has no robots.txt disallow entry — the route no longer exists", () => {
    const r = robots();
    const rules = Array.isArray(r.rules) ? r.rules : [r.rules];
    const disallow = rules.flatMap((rule) =>
      Array.isArray(rule.disallow) ? rule.disallow : [rule.disallow]
    );
    expect(disallow.some((d) => d?.includes("sentry-check"))).toBe(false);
  });
});

describe("llms.txt", () => {
  const llms = () =>
    readFileSync(join(__dirname, "../../public/llms.txt"), "utf8");

  it("exists and links every canonical indexable page on the canonical host", () => {
    const text = llms();
    for (const path of CANONICAL_ROUTES) {
      expect(text).toContain(`https://www.seasaba.com${path === "/" ? "" : path}`);
    }
  });

  it("is a concise index, not duplicated page content", () => {
    const text = llms();
    // Link-only index: under ~4KB and every non-heading line points at a URL.
    expect(text.length).toBeLessThan(4096);
    expect(text).not.toContain("llms-full");
  });
});

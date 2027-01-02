import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { LocalBusinessJsonLd, BUSINESS_ID } from "@/components/structured-data";
import CoursesPage from "@/app/(en)/(content)/courses/page";
import PlanYourTripPage from "@/app/(en)/(content)/plan-your-trip/page";
import DivingPage from "@/app/(en)/(content)/diving/page";
import AboutPage from "@/app/(en)/(content)/about/page";
import PhotographyCreditsPage from "@/app/(en)/(content)/photography-credits/page";
import PartnersPage from "@/app/(en)/(content)/partners/page";
import HomePage from "@/app/(en)/page";
import { IMAGE_ATTRIBUTIONS } from "@/data/image-attribution";
import { CONTENT_REVISIONS } from "@/data/content-revisions";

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

// Breadcrumbs is a client component reading the current route.
let mockPathname = "/diving";
vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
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

// Issue #108: structured-data invariants. These tests verify the emitted
// JSON-LD is parseable, consistent, and derived from the same data the
// visitor sees — not duplicated copy that can drift.

function jsonLdBlocks(container: HTMLElement): Record<string, unknown>[] {
  return Array.from(
    container.querySelectorAll('script[type="application/ld+json"]')
  ).map((s) => JSON.parse(s.textContent ?? "null"));
}

describe("business entity", () => {
  it("declares exactly one consistent Sea Saba entity", () => {
    const { container } = render(<LocalBusinessJsonLd />);
    const blocks = jsonLdBlocks(container);
    expect(blocks).toHaveLength(1);
    const biz = blocks[0];
    expect(biz["@id"]).toBe(BUSINESS_ID);
    expect(biz["@type"]).toEqual(["LocalBusiness", "SportsActivityLocation"]);
    expect(biz.url).toBe("https://www.seasaba.com");
    expect(biz.telephone).toBe("+5994162246");
    expect((biz.address as Record<string, string>).addressCountry).toBe("BQ");
    expect(biz.sameAs).toContain("https://www.tdisdi.com/dive-shops/sea-saba_saba/");
    expect(biz.knowsAbout).toEqual([
      "Scuba diving in Saba",
      "Diver training",
      "Saba National Marine Park",
      "Technical diving",
      "Saba travel planning",
    ]);
    const facilityCredentials = biz.hasCredential as Record<string, unknown>[];
    expect(facilityCredentials).toHaveLength(3);
    expect(facilityCredentials.map((credential) => credential.name)).toEqual([
      "SDI 5 Star Dive Center",
      "TDI 5 Star Dive Center",
      "First Response Provider Training Center",
    ]);
    expect(facilityCredentials.every((credential) => credential["@type"] === "EducationalOccupationalCredential")).toBe(true);
    expect(facilityCredentials.find((credential) => credential.name === "First Response Provider Training Center")?.url).toBeUndefined();
  });
});

describe("BreadcrumbList", () => {
  it("mirrors the visible breadcrumb trail on a content page", () => {
    mockPathname = "/visiting-yachts";
    const { container } = render(<Breadcrumbs diveSites={[]} teamMembers={[]} />);
    const [crumb] = jsonLdBlocks(container);
    expect(crumb["@type"]).toBe("BreadcrumbList");
    const items = crumb.itemListElement as { position: number; name: string; item: string }[];
    expect(items.map((i) => i.name)).toEqual(["Home", "Visiting Yachts"]);
    expect(items[1].item).toBe("https://www.seasaba.com/visiting-yachts");
    // The visible <nav> must exist alongside the schema.
    expect(container.querySelector('nav[aria-label="Breadcrumb"]')).toBeTruthy();
  });
});

describe("Course ItemList", () => {
  it("marks up the same course names rendered on the page", () => {
    const { container } = render(<CoursesPage />);
    const list = jsonLdBlocks(container).find((b) => b["@type"] === "ItemList");
    expect(list).toBeTruthy();
    const items = (list?.itemListElement ?? []) as { item: { "@type": string; name: string; description: string } }[];
    const names = items.map((i) => i.item.name);
    expect(names).toContain("SDI Open Water Diver");
    expect(names).toContain("TDI Technical Courses");
    for (const item of items) {
      expect(item.item["@type"]).toBe("Course");
      expect(item.item.description).toBeTruthy();
    }
    // Every marked-up course is also a visible heading.
    for (const name of names) {
      expect(container.textContent).toContain(name);
    }
  });
});

describe("FAQPage", () => {
  it("marks up exactly the visible FAQ questions on plan-your-trip", () => {
    const { container } = render(<PlanYourTripPage />);
    const faq = jsonLdBlocks(container).find((b) => b["@type"] === "FAQPage");
    expect(faq).toBeTruthy();
    const questions = (faq?.mainEntity ?? []) as { name: string; acceptedAnswer: { text: string } }[];
    expect(questions.length).toBeGreaterThan(0);
    for (const q of questions) {
      expect(q.acceptedAnswer.text).toBeTruthy();
      expect(container.textContent).toContain(q.name);
    }
  });

  it("marks up exactly the visible FAQ cards on /diving, in full and in order", () => {
    const { container } = render(<DivingPage />);
    const faq = jsonLdBlocks(container).find((b) => b["@type"] === "FAQPage");
    expect(faq).toBeTruthy();
    const questions = (faq?.mainEntity ?? []) as { name: string; acceptedAnswer: { text: string } }[];
    const section = container.querySelector("#faq");
    expect(section).toBeTruthy();
    // Every rendered FAQ card (h3 question + following answer paragraph)
    // has exactly one JSON-LD Question — no truncation, none omitted.
    const cards = Array.from(section!.querySelectorAll("h3"));
    expect(questions).toHaveLength(cards.length);
    const norm = (s: string) => s.replace(/\s+/g, " ").trim();
    cards.forEach((h3, i) => {
      expect(questions[i].name).toBe(norm(h3.textContent ?? ""));
      const answer = h3.nextElementSibling?.textContent ?? "";
      expect(questions[i].acceptedAnswer.text).toBe(norm(answer));
      expect(questions[i].acceptedAnswer.text).not.toMatch(/<[^>]+>/);
    });
  });

  it("marks up exactly the visible FAQ cards on the homepage, in full and in order", async () => {
    // HomePage is an async server component — resolve it before rendering.
    const { container } = render(await HomePage());
    const faq = jsonLdBlocks(container).find((b) => b["@type"] === "FAQPage");
    expect(faq).toBeTruthy();
    const questions = (faq?.mainEntity ?? []) as { name: string; acceptedAnswer: { text: string } }[];
    const section = container.querySelector("#faq");
    expect(section).toBeTruthy();
    const cards = Array.from(section!.querySelectorAll("h3"));
    // Guard the length comparison — with zero cards the test would pass vacuously.
    expect(cards.length).toBeGreaterThan(0);
    expect(questions).toHaveLength(cards.length);
    const norm = (s: string) => s.replace(/\s+/g, " ").trim();
    cards.forEach((h3, i) => {
      expect(questions[i].name).toBe(norm(h3.textContent ?? ""));
      const answer = h3.nextElementSibling?.textContent ?? "";
      expect(questions[i].acceptedAnswer.text).toBe(norm(answer));
      expect(questions[i].acceptedAnswer.text).not.toMatch(/<[^>]+>/);
    });
  });
});

describe("professional authority and training copy", () => {
  it("represents /diving as a WebPage authored by the canonical Chad Person entity", () => {
    const { container } = render(<DivingPage />);
    const webPage = jsonLdBlocks(container).find((block) => block["@type"] === "WebPage");
    const faq = jsonLdBlocks(container).find((block) => block["@type"] === "FAQPage");

    expect(webPage).toMatchObject({
      "@id": "https://www.seasaba.com/diving#webpage",
      url: "https://www.seasaba.com/diving",
      inLanguage: "en",
      dateModified: CONTENT_REVISIONS.diving,
      author: { "@id": "https://www.seasaba.com/about/chad-nuttall#person" },
      publisher: { "@id": BUSINESS_ID },
      mainEntity: { "@id": "https://www.seasaba.com/diving#faq" },
    });
    expect(webPage?.["@type"]).not.toBe("Article");
    expect(faq).toMatchObject({
      "@id": "https://www.seasaba.com/diving#faq",
      isPartOf: { "@id": "https://www.seasaba.com/diving#webpage" },
    });
    expect(container.textContent).toContain("Written by Chad Nuttall, Sea Saba Owner & SDI Instructor");
    expect(container.textContent).toContain("We've been sharing Saba's extraordinary underwater world with divers since 1985");
    expect(container.textContent).toContain("Updated December 31, 2026");
  });

  it("represents /plan-your-trip as organization-maintained guidance with practical dive-day timing", () => {
    const { container } = render(<PlanYourTripPage />);
    const webPage = jsonLdBlocks(container).find((block) => block["@type"] === "WebPage");
    const faq = jsonLdBlocks(container).find((block) => block["@type"] === "FAQPage");

    expect(webPage).toMatchObject({
      "@id": "https://www.seasaba.com/plan-your-trip#webpage",
      url: "https://www.seasaba.com/plan-your-trip",
      inLanguage: "en",
      dateModified: CONTENT_REVISIONS.planYourTrip,
      author: { "@id": BUSINESS_ID },
      publisher: { "@id": BUSINESS_ID },
      mainEntity: { "@id": "https://www.seasaba.com/plan-your-trip#faq" },
    });
    expect(faq).toMatchObject({
      "@id": "https://www.seasaba.com/plan-your-trip#faq",
      isPartOf: { "@id": "https://www.seasaba.com/plan-your-trip#webpage" },
    });
    expect(container.textContent).toContain("Travel guide by Sea Saba");
    expect(container.textContent).toContain("We've been welcoming divers to Saba since 1985");
    expect(container.textContent).toContain("Diving on Arrival or Departure Days?");
    expect(container.textContent).toContain("Advanced 2-Tank");
    expect(container.textContent).toContain("8:30 AM");
    expect(container.textContent).toContain("flying-after-diving guidance");
    expect(container.textContent).toContain("Updated December 31, 2026");
  });

  it("communicates inclusive eLearning without purchase referral calls to action", () => {
    const { container } = render(<CoursesPage />);

    expect(container.textContent).toContain("Required eLearning materials are included in your course price");
    expect(container.textContent).toContain("There is no need to purchase eLearning separately");
    expect(container.textContent?.match(/Required eLearning included/g)).toHaveLength(6);
    expect(container.textContent).toContain("Sea Saba is an SDI 5 Star Dive Center, TDI 5 Star Dive Center, and First Response Provider Training Center");
    expect(container.innerHTML).not.toContain("type=SDI");
    expect(container.innerHTML).not.toContain("type=TDI");
    expect(container.innerHTML).not.toContain("type=FRTI");
    expect(container.innerHTML).not.toContain("type=new_user");
  });
});

describe("Crew Person schema", () => {
  it("marks up individually-named crew as Person entities on /about", () => {
    const { container } = render(<AboutPage />);
    const list = jsonLdBlocks(container).find((b) => b["@type"] === "ItemList");
    expect(list).toBeTruthy();
    const entries = (list?.itemListElement ?? []) as { "@type": string; item: { "@type": string; "@id": string; name: string; jobTitle?: string } }[];
    for (const entry of entries) expect(entry["@type"]).toBe("ListItem");
    const people = entries.map((entry) => entry.item);
    expect(people.length).toBeGreaterThan(0);
    // Joint roster entries (Jeanine & Marc) and the dive dog are excluded —
    // Person schema only marks up identifiable individuals.
    for (const p of people) {
      expect(p["@type"]).toBe("Person");
      expect(p.name).not.toContain("&");
      expect(p["@id"]).toMatch(/^https:\/\/www\.seasaba\.com\/about\/[^#]+#person$/);
      expect(p.jobTitle).toBeTruthy();
      expect(p.jobTitle).not.toContain("Dog");
    }
    const names = people.map((p) => p.name);
    expect(names).toContain("Otto de Vries");
    expect(names).toContain("Aaron Smith");
    expect(names).toContain("Jake Mulford");
    expect(names).toContain("Lilian Caro");
    // Joint roster entries and the dive dog are deliberately excluded —
    // isPerson:false in data/team.ts is what keeps them out.
    expect(names).not.toContain("Gunner");
    expect(names).not.toContain("Jeanine & Marc");
  });
});


describe("page-specific photography schema", () => {
  function emittedImages(container: HTMLElement): Record<string, unknown>[] {
    return jsonLdBlocks(container).flatMap((block) => {
      if (block["@type"] === "ImageObject") return [block];
      const graph = Array.isArray(block["@graph"]) ? block["@graph"] as Record<string, unknown>[] : [];
      return graph.filter((node) => node["@type"] === "ImageObject");
    });
  }

  it("emits only photographs actually rendered on interior pages", () => {
    const { container } = render(<DivingPage />);
    const images = emittedImages(container);
    const urls = images.map((image) => image.contentUrl as string);

    expect(urls).toHaveLength(3);
    expect(urls.some((url) => url.endsWith("/diving-hero.webp"))).toBe(true);
    expect(urls.some((url) => url.endsWith("/green-turtle-seagrass-divers.webp"))).toBe(true);
    expect(urls.some((url) => url.endsWith("/guests-on-bow-saba.webp"))).toBe(true);
    expect(urls.some((url) => url.endsWith("/diver-volcanic-pinnacle-saba.webp"))).toBe(false);
  });

  it("includes accommodation photographs available through the Plan Your Trip hotel modal", () => {
    const { container } = render(<PlanYourTripPage />);
    const images = emittedImages(container);
    const urls = images.map((image) => image.contentUrl as string);

    expect(images).toHaveLength(17);
    for (const suffix of [
      "/arawak-hotel.webp",
      "/cottage-club.webp",
      "/el-momo-cottages.webp",
      "/julianas-hotel.webp",
      "/scenery-hotel.webp",
    ]) {
      expect(urls.some((url) => url.endsWith(suffix))).toBe(true);
    }
  });

  it("limits Partners image schema to photographs rendered on that page", () => {
    const { container } = render(<PartnersPage />);
    const urls = emittedImages(container).map((image) => image.contentUrl as string);

    expect(urls).toHaveLength(1);
    expect(urls[0].endsWith("/saba-goat-hero.webp")).toBe(true);
  });

  it("keeps credit usage links aligned with the pages where photographs appear", () => {
    expect(IMAGE_ATTRIBUTIONS["diver-volcanic-pinnacle-saba.webp"].usage).toEqual([
      { href: "/", label: "Homepage" },
    ]);
    expect(IMAGE_ATTRIBUTIONS["divers-above-pinnacle-saba.webp"].usage).toEqual([
      { href: "/", label: "Homepage" },
      { href: "/dive-sites#pinnacles", label: "The Pinnacles dive area and individual dive-site pages" },
    ]);
    expect(IMAGE_ATTRIBUTIONS["chad-nuttall.webp"].usage).toEqual([
      { href: "/about/chad-nuttall", label: "Chad Nuttall profile" },
    ]);
    expect(IMAGE_ATTRIBUTIONS["katy-nuttall.webp"].usage).toEqual([
      { href: "/about/katy-nuttall", label: "Katy Nuttall profile" },
    ]);
    expect(IMAGE_ATTRIBUTIONS["cottage-club.webp"].usage).toEqual([
      { href: "/plan-your-trip#where-to-stay", label: "Plan Your Trip accommodations" },
    ]);
  });

  it("applies the original license to newly owner-confirmed Chad photographs only", () => {
    const { container } = render(<CoursesPage />);
    const images = emittedImages(container) as {
      contentUrl?: string;
      creator?: { name?: string };
      license?: string;
      copyrightHolder?: { name?: string };
    }[];
    const byUrl = (suffix: string) =>
      images.find((image) => image.contentUrl?.endsWith(suffix));
    const originalLicense =
      "https://www.seasaba.com/photography-credits#original-photography-license";

    expect(byUrl("/diver-in-trim.webp")?.creator?.name).toBe("Chad Nuttall");
    expect(byUrl("/diver-in-trim.webp")?.license).toBe(originalLicense);
    expect(byUrl("/students-instruction.webp")?.creator?.name).toBe("Chad Nuttall");
    expect(byUrl("/students-instruction.webp")?.license).toBe(originalLicense);

    const rentalEquipment = byUrl("/rental-bcd-equipment.webp");
    expect(rentalEquipment?.creator?.name).toBe("Andre Knol");
    expect(rentalEquipment?.copyrightHolder).toBeUndefined();
    expect(rentalEquipment?.license).toBeUndefined();
  });

  it("emits register ImageObjects for the deduplicated credits page inventory", () => {
    const { container } = render(<PhotographyCreditsPage />);
    const images = emittedImages(container);
    const urls = images.map((image) => image.contentUrl as string);

    expect(images).toHaveLength(57);
    expect(new Set(urls).size).toBe(57);
    expect(urls.every((url) => url.startsWith("https://www.seasaba.com/images/optimized/"))).toBe(true);

    const byUrl = (suffix: string) =>
      images.find((image) => (image.contentUrl as string | undefined)?.endsWith(suffix)) as
        | {
            creditText?: string;
            creator?: { name?: string; url?: string };
            copyrightHolder?: { name?: string };
            copyrightNotice?: string;
            license?: string;
          }
        | undefined;

    const aaron = byUrl("/aaron.webp");
    expect(aaron?.creditText).toBe("Courtesy of Aaron Smith");
    expect(aaron?.creator).toBeUndefined();
    expect(aaron?.copyrightHolder).toBeUndefined();
    expect(aaron?.copyrightNotice).toBeUndefined();
    expect(aaron?.license).toBeUndefined();

    const arawak = byUrl("/arawak-hotel.webp");
    expect(arawak?.creditText).toBe("Courtesy of Saba Arawak Hotel");
    expect(arawak?.creator).toBeUndefined();
    expect(arawak?.license).toBeUndefined();

    const chadPortrait = byUrl("/chad-nuttall.webp");
    expect(chadPortrait?.creator?.name).toBe("Chad Nuttall");
    expect(chadPortrait?.license).toBe(
      "https://www.seasaba.com/photography-credits#original-photography-license"
    );

    const candicePinnacle = byUrl("/divers-above-pinnacle-saba.webp");
    expect(candicePinnacle?.creator).toEqual({
      "@type": "Person",
      name: "Candice Landau",
      url: "https://candicelandau.com/",
    });
    expect((candicePinnacle as { sameAs?: string } | undefined)?.sameAs).toBeUndefined();

    const rentalEquipment = byUrl("/rental-bcd-equipment.webp");
    expect(rentalEquipment?.creator?.name).toBe("Andre Knol");
    expect(rentalEquipment?.copyrightHolder).toBeUndefined();
    expect(rentalEquipment?.license).toBeUndefined();

    const aerial = byUrl("/saba-island-aerial-golden-hour.webp");
    expect(aerial?.creator?.name).toBe("Kai Wulf");
    expect(aerial?.copyrightHolder).toBeUndefined();
    expect(aerial?.license).toBeUndefined();

    const originalLicense =
      "https://www.seasaba.com/photography-credits#original-photography-license";
    expect(images.filter((image) => image.license === originalLicense)).toHaveLength(14);
    expect(images.filter((image) => !image.creator)).toHaveLength(17);
  });
});

describe("homepage image licensing metadata", () => {
  type HomepageImageObject = {
    contentUrl?: string;
    creditText?: string;
    creator?: { name?: string };
    copyrightHolder?: { name?: string };
    copyrightNotice?: string;
    license?: string;
    acquireLicensePage?: string;
    sameAs?: string;
  };

  async function homepageImageObjects(): Promise<HomepageImageObject[]> {
    const { container } = render(await HomePage());
    const graphBlock = jsonLdBlocks(container).find((block) => Array.isArray(block["@graph"]));
    const graph = (graphBlock?.["@graph"] ?? []) as Record<string, unknown>[];
    return graph.filter((node) => node["@type"] === "ImageObject") as HomepageImageObject[];
  }

  it("corrects the pinnacle photograph to Chad Nuttall with the verified portfolio source", async () => {
    const pinnacle = (await homepageImageObjects()).find((image) =>
      image.contentUrl?.endsWith("/images/optimized/diver-volcanic-pinnacle-saba.webp")
    );

    expect(pinnacle).toBeTruthy();
    expect(pinnacle?.creator?.name).toBe("Chad Nuttall");
    expect(pinnacle?.creditText).toBe("Chad Nuttall");
    expect(pinnacle?.copyrightHolder?.name).toBe("Chad Nuttall");
    expect(pinnacle?.copyrightNotice).toBe("Chad Nuttall");
    expect(pinnacle?.sameAs).toBe("https://chadnuttall.smugmug.com/Saba/i-SqhNwDD");
    expect(pinnacle?.license).toBe(
      "https://www.seasaba.com/photography-credits#original-photography-license"
    );
    expect(JSON.stringify(pinnacle)).not.toContain("Candice Landau");
  });

  it("keeps canonical licensing URLs aligned with confirmed license ownership", async () => {
    const images = await homepageImageObjects();
    expect(images).toHaveLength(14);

    const permissionsUrl =
      "https://www.seasaba.com/photography-credits#photography-usage-and-permissions";
    const originalLicenseUrl =
      "https://www.seasaba.com/photography-credits#original-photography-license";
    for (const image of images) {
      expect(image.contentUrl).toMatch(/^https:\/\/www\.seasaba\.com\/images\/optimized\//);
      expect(image.acquireLicensePage).toBe(permissionsUrl);

      if (image.creator?.name === "Chad Nuttall") {
        expect(image.creditText).toBe("Chad Nuttall");
        expect(image.license).toBe(originalLicenseUrl);
      } else {
        expect(image.license).toBeUndefined();
      }
    }

    expect(images.filter((image) => image.license === originalLicenseUrl)).toHaveLength(5);
    expect(images.filter((image) => !image.creator)).toHaveLength(0);

    const aerial = images.find((image) =>
      image.contentUrl?.endsWith("/images/optimized/saba-island-aerial-golden-hour.webp")
    );
    expect(aerial?.creator?.name).toBe("Kai Wulf");
    expect(aerial?.creditText).toBe("Kai Wulf");
    expect(aerial?.copyrightHolder).toBeUndefined();
    expect(aerial?.license).toBeUndefined();
  });

  it("does not assert unconfirmed copyright ownership for commissioned photography", async () => {
    const images = await homepageImageObjects();
    const commissioned = images.filter((image) =>
      ["Candice Landau", "Chris Kurzatkowski"].includes(image.creator?.name ?? "")
    );

    expect(commissioned).toHaveLength(8);
    for (const image of commissioned) {
      expect(image.copyrightHolder).toBeUndefined();
      expect(image.copyrightNotice).toBeUndefined();
      expect(image.license).toBeUndefined();
    }
  });
});

describe("photography credits page", () => {
  it("shows the corrected attribution and the owner-confirmed usage permissions", () => {
    const { container, getByRole } = render(<PhotographyCreditsPage />);

    const pinnacleImage = container.querySelector(
      'img[alt="Diver descending toward one of Saba\'s underwater pinnacles"]'
    );
    const pinnacleCard = pinnacleImage?.closest("figure");
    expect(pinnacleCard?.textContent).toContain("Photographer: Chad Nuttall");
    expect(pinnacleCard?.textContent).not.toContain("Candice Landau");

    expect(
      getByRole("heading", { name: "Photography Usage and Permissions" })
    ).toBeTruthy();
    expect(container.querySelector("#photography-usage-and-permissions")).toBeTruthy();
    expect(container.textContent).toContain(
      "photography commissioned by Saba Tourism"
    );
    expect(container.textContent).toContain(
      "Permission granted to Sea Saba does not extend to third parties."
    );

    const contactLink = getByRole("link", { name: "contact Sea Saba" });
    expect(contactLink).toHaveAttribute("href", "/contact");
  });

  it("links Candice Landau's professional website outside the collapsible photograph collection", () => {
    const { container, getByRole } = render(<PhotographyCreditsPage />);

    const link = getByRole("link", { name: "Visit Candice Landau's website" });
    expect(link).toHaveAttribute("href", "https://candicelandau.com/");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link.getAttribute("rel")).toContain("noopener");
    expect(container.querySelector("#candice-landau-photography")?.contains(link)).toBe(true);
    expect(link.closest("details")).toBeNull();
  });

  it("publishes the original photography license terms at a stable anchor", () => {
    const { container, getByRole } = render(<PhotographyCreditsPage />);

    expect(
      getByRole("heading", { name: "Original Photography by Chad Nuttall" })
    ).toBeTruthy();
    expect(container.querySelector("#original-photography-license")).toBeTruthy();
    expect(container.textContent).toContain("All rights reserved.");
    expect(container.textContent).toContain(
      "Photographs may be viewed on the Sea Saba website for personal and informational purposes."
    );
    expect(container.textContent).toContain(
      "requires prior written permission from the copyright holder"
    );
    expect(container.textContent).toContain(
      "Photography credits must be retained when permission to use an image is granted"
    );

    const licenseContactLink = getByRole("link", { name: "Sea Saba's contact page" });
    expect(licenseContactLink).toHaveAttribute("href", "/contact");
  });


  it("publishes a deduplicated sitewide register grouped by verified photographer or source", () => {
    const { container, getByRole } = render(<PhotographyCreditsPage />);

    expect(getByRole("heading", { level: 1, name: "Photography Credits" })).toBeTruthy();
    expect(container.querySelector("#chad-nuttall-photography")).toBeTruthy();
    expect(container.querySelector("#candice-landau-photography")).toBeTruthy();
    expect(container.querySelector("#chris-kurzatkowski-photography")).toBeTruthy();
    expect(container.querySelector("#andre-knol-photography")).toBeTruthy();
    expect(container.querySelector("#staff-portraits")).toBeTruthy();
    expect(container.querySelector("#property-supplied-photography")).toBeTruthy();
    expect(container.querySelector("#contributor-and-guest-photography")).toBeTruthy();
    expect(container.querySelector("#attribution-under-review")).toBeFalsy();
    expect(container.textContent).toContain(
      "Staff portraits are supplied by individual Sea Saba team members. Original photographers are credited where known. Copyright remains with the respective rights holders."
    );
    expect(container.textContent).toContain("Public licensing terms are pending Saba Tourism confirmation");

    const aaronImage = container.querySelector('img[alt="Portrait of Sea Saba instructor and captain Aaron Smith"]');
    const aaronCard = aaronImage?.closest("figure");
    expect(aaronCard?.textContent).toContain("Credit: Courtesy of Aaron Smith");
    expect(aaronCard?.textContent).toContain("Source: Staff-supplied photography");
    expect(aaronCard?.textContent).toContain("Copyright holder: Unconfirmed");
    expect(aaronCard?.textContent).not.toContain("Photographer: Aaron");

    const arawakImage = container.querySelector('img[alt="Saba Arawak Hotel exterior and pool in Windwardside"]');
    const arawakCard = arawakImage?.closest("figure");
    expect(arawakCard?.textContent).toContain("Credit: Courtesy of Saba Arawak Hotel");
    expect(arawakCard?.textContent).toContain("Source: Property-supplied photography");

    const images = Array.from(container.querySelectorAll("figure img"));
    const sources = images.map((image) => image.getAttribute("src") ?? "");
    expect(images).toHaveLength(57);
    expect(new Set(sources).size).toBe(sources.length);
  });
});

import Link from "next/link";
import Image from "next/image";
import { Hero } from "@/components/hero";
import { Button } from "@/components/ui/button";
import { ImageCard } from "@/components/image-card";
import { FeatureImage } from "@/components/feature-image";
import { TrackedInternalButton } from "@/components/tracked-internal-button";
import { BUSINESS_ID, JsonLd, imageObjectJsonLd, jsxToText } from "@/components/structured-data";
import { DiveStatsSection } from "@/components/dive-stats-section";
import { createMetadata } from "@/lib/metadata";
import { diveSiteAnchors, divingAnchors, planYourTripAnchors } from "@/lib/anchors";
import { diveSitePath } from "@/data/dive-site-videos";
import { loadWeeklyDiveStats, type WeeklyDiveStats } from "@/lib/dive-stats";
import { OPERATIONS } from "@/data/operations";
import { formatImageCaption, HOMEPAGE_IMAGES, IMAGE_ATTRIBUTIONS, imageCaptionByUrl } from "@/data/image-attribution";
import { CONTENT_REVISIONS } from "@/data/content-revisions";
import { SITE_URL } from "@/lib/constants";

const HOME_PAGE_TITLE = "Professional Scuba Diving in Saba";
const HOME_PAGE_DESCRIPTION =
  "Scuba diving in Saba with Sea Saba, the island's continuously operating dive center since 1985. Small groups, local expertise and protected volcanic reefs.";

// Hourly ISR — the dive-team statistics regenerate from Firestore on this
// cadence. The rest of the homepage is editorial and changes rarely, so an
// hour of staleness is invisible everywhere except the stats, which are
// labeled with their observation window.
export const revalidate = 3600;

const WHY_SABA_FEATURED = [
  {
    heading: "World-Famous Pinnacles",
    body: "Saba's volcanic origins created underwater pinnacles that rise from the deep. These dramatic formations support vibrant marine life and memorable dives.",
    image: IMAGE_ATTRIBUTIONS["divers-above-pinnacle-saba.webp"].imageUrl,
    caption: formatImageCaption(IMAGE_ATTRIBUTIONS["divers-above-pinnacle-saba.webp"]),
    imageAlt: "Scuba divers hovering above a coral-covered volcanic pinnacle in the Saba Marine Park.",
    bgPosition: "top",
  },
  {
    heading: "Uncrowded by Design",
    body: "Without large resorts or mass tourism, the island feels quieter and more personal. Small dive groups and uncrowded sites create a relaxed pace above and below the surface.",
    image: IMAGE_ATTRIBUTIONS["fin-and-tonic-boat-diamond-rock.webp"].imageUrl,
    caption: formatImageCaption(IMAGE_ATTRIBUTIONS["fin-and-tonic-boat-diamond-rock.webp"]),
    imageAlt: "Sea Saba dive boat Fin & Tonic moored beside Diamond Rock off Saba.",
    bgPosition: "center",
  },
  {
    heading: "Small Island, Big Heart",
    body: "Our greatest asset isn't found underwater. It's the people: friendly villages, genuine island hospitality, and a crew that has been diving these reefs for decades.",
    image: IMAGE_ATTRIBUTIONS["windwardside-village-saba.webp"].imageUrl,
    caption: formatImageCaption(IMAGE_ATTRIBUTIONS["windwardside-village-saba.webp"]),
    imageAlt: "Colorful red-roofed cottages of Windwardside village on the green hillside of Saba.",
    bgPosition: "center",
  },
] as const;

const WHY_SABA_SECONDARY = [
  {
    heading: "Protected Since 1987",
    body: (
      <>
        The{" "}
        <a
          href="https://sabapark.org/saba-national-marine-park/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-primary hover:underline underline-offset-4"
        >
          Saba National Marine Park
        </a>{" "}
        has actively protected local waters since 1987. That long-standing stewardship
        helps preserve the reefs and marine life that make the island distinctive.
      </>
    ),
  },
  {
    heading: "Encounters That Feel Wild",
    body: "Protected waters and low diving pressure let marine life behave naturally. Sharks, turtles, and rays are regular encounters, so every dive can bring something extraordinary.",
  },
  {
    heading: "Active Conservation",
    body: (
      <>
        Every Sea Saba dive includes a conservation contribution supporting the
        Saba Conservation Foundation, which manages the Saba National Marine
        Park and its mooring system.
      </>
    ),
  },
] as const;

const DIVE_EXPERIENCES = [
  {
    anchor: diveSiteAnchors.pinnacles,
    title: "The Pinnacles",
    subtitle: "Volcanic peaks rising from the deep.",
    plainSubtitle: true,
    image: IMAGE_ATTRIBUTIONS["diver-volcanic-pinnacle-saba.webp"].imageUrl,
    caption: formatImageCaption(IMAGE_ATTRIBUTIONS["diver-volcanic-pinnacle-saba.webp"]),
    imageAlt: "Diver swimming in deep blue water above a faint volcanic pinnacle formation.",
    objectPosition: "center",
    body: "Towering volcanic seamounts rise from the deep blue, attracting sharks, turtles, schooling fish, and unforgettable pelagic encounters that define Saba diving.",
    sites: ["Third Encounter", "Twilight Zone", "Outer Limits", "Mt. Michel", "Shark Shoals"],
  },
  {
    anchor: diveSiteAnchors.tentReef,
    title: "Tent Reef",
    subtitle: "Something different on every dive.",
    plainSubtitle: false,
    image: IMAGE_ATTRIBUTIONS["green-turtle-tent-reef.webp"].imageUrl,
    caption: formatImageCaption(IMAGE_ATTRIBUTIONS["green-turtle-tent-reef.webp"]),
    imageAlt: "Green turtle gliding over a coral reef with sea fans and sponges.",
    objectPosition: "center",
    body: "Coral gardens, mini walls, canyons, swim-throughs, and dramatic drop-offs sit minutes from Fort Bay Harbor.",
    sites: ["Tent Shallow", "Tent Deep", "Tent Reef", "Tent Boulders", "Tent Wall", "Tedran Wall"],
  },
  {
    anchor: diveSiteAnchors.ladderBay,
    title: "Ladder Bay",
    subtitle: "History meets volcanic geology.",
    plainSubtitle: false,
    image: IMAGE_ATTRIBUTIONS["nurse-shark-ladder-bay-saba.webp"].imageUrl,
    caption: formatImageCaption(IMAGE_ATTRIBUTIONS["nurse-shark-ladder-bay-saba.webp"]),
    imageAlt: "Nurse shark resting beneath a rocky reef ledge.",
    objectPosition: "center",
    body: "Explore lava formations, underwater hot springs, coral-covered boulders, and resting turtles. The macro life is among the Caribbean's best.",
    sites: ["Rays n\u2019 Anchors", "Ladder Labyrinth", "Hot Springs", "50/50", "Porites Point", "Customs House", "Babylon"],
  },
  {
    anchor: diveSiteAnchors.wellsBay,
    title: "Wells Bay",
    subtitle: "Classic Caribbean reef diving.",
    plainSubtitle: false,
    image: IMAGE_ATTRIBUTIONS["wells-bay-dive-site-saba.webp"].imageUrl,
    caption: formatImageCaption(IMAGE_ATTRIBUTIONS["wells-bay-dive-site-saba.webp"]),
    imageAlt: "Coral- and sponge-covered reef structure underwater.",
    objectPosition: "center",
    body: "Healthy coral reefs, turtles, and reef sharks create spectacular scenery. Diamond Rock and Man O' War Shoals offer long, relaxing dives.",
    sites: ["Otto's Limits", "Torrens Point", "Diamond Rock", "Man O'War Shoals"],
  },
  {
    anchor: diveSiteAnchors.windwardside,
    title: "Windwardside",
    subtitle: "A completely different side of Saba.",
    plainSubtitle: false,
    image: IMAGE_ATTRIBUTIONS["windwardside-dive-site-saba.webp"].imageUrl,
    caption: formatImageCaption(IMAGE_ATTRIBUTIONS["windwardside-dive-site-saba.webp"]),
    imageAlt: "Elkhorn coral growing on a shallow coral reef.",
    objectPosition: "center",
    body: "White sand and thriving hard corals form the island's only true coral reefs. The result is a vibrant landscape unlike anywhere else around Saba.",
    sites: ["Green Island", "Big Rock Market", "Core Gut", "Cove Bay", "Abrams Hole", "Hole in the Corner"],
  },
] as const;

// Concise answers to the questions guests ask most before booking. Each
// answer links onward to the page that owns the detail — the homepage stays
// an overview, never a duplicate of /diving or /plan-your-trip.
const HOMEPAGE_FAQS = [
  {
    question: "What makes diving in Saba different?",
    answer: (
      <>
        Saba&apos;s volcanic pinnacles, protected marine park, and near-total lack
        of crowds produce diving found nowhere else in the Caribbean. All of our{" "}
        <Link href="/dive-sites" className="font-medium text-primary hover:underline underline-offset-4">dive sites</Link>{" "}
        sit inside the park, minutes from the harbor.
      </>
    ),
  },
  {
    question: "Is Saba suitable for beginner divers?",
    answer: (
      <>
        Yes. Scuba Diver-certified guests can join our Classic 2-tank and
        afternoon trips with a private guide, for an additional daily charge.
        Divers who aren&apos;t
        certified yet can start with a Try Scuba or Open Water{" "}
        <Link href="/courses" className="font-medium text-primary hover:underline underline-offset-4">course</Link>.
      </>
    ),
  },
  {
    question: "What is included in a Sea Saba diving trip?",
    answer: (
      <>
        Complimentary taxi pickup anywhere on Saba, tanks, weights, and an
        experienced dive guide are included. {OPERATIONS.guideRatioStatement} Full rental gear,
        including a dive computer, is available to rent. A conservation contribution of{" "}
        ${OPERATIONS.conservationFees.marineParkPerDiveUsd + OPERATIONS.conservationFees.chamberContributionPerDiveUsd}{" "}
        per diver, per dive applies. See our{" "}
        <Link href="/diving" className="font-medium text-primary hover:underline underline-offset-4">diving page</Link>{" "}
        for full details.
      </>
    ),
  },
  {
    question: "Is Nitrox included?",
    answer: (
      <>
        Yes. Certified Nitrox divers get complimentary{" "}
        {OPERATIONS.nitroxBlend} Nitrox on qualifying dives, no extra charge.
        Details in the{" "}
        <Link href={`/diving#${divingAnchors.nitrox}`} className="font-medium text-primary hover:underline underline-offset-4">Nitrox section</Link>.
      </>
    ),
  },
  {
    question: "When is the best time to dive Saba?",
    answer: (
      <>
        Saba offers good diving year-round; every season brings different
        marine life and conditions. See the{" "}
        <Link href={`/plan-your-trip#${planYourTripAnchors.whenToVisit}`} className="font-medium text-primary hover:underline underline-offset-4">season-by-season guide</Link>{" "}
        for detail.
      </>
    ),
  },
  {
    question: "How do I get to Saba?",
    answer: (
      <>
        Most visitors fly into St. Maarten, then connect to Saba by a short
        Winair flight or high-speed ferry. Routes and tips are on{" "}
        <Link href={`/plan-your-trip#${planYourTripAnchors.gettingHere}`} className="font-medium text-primary hover:underline underline-offset-4">getting here</Link>.
      </>
    ),
  },
] as const;
export const metadata = createMetadata({
  title: HOME_PAGE_TITLE,
  description: HOME_PAGE_DESCRIPTION,
  path: "/",
});

export default async function Home() {
  // Dive-team statistics (issue #311). Failure semantics mirror the dive
  // log's ISR resilience (#308):
  //   - Firestore failure in production serving: rethrow so the regeneration
  //     fails and ISR keeps serving the last-good homepage — a transient
  //     outage must not strip the stats (or worse, cache a degraded page).
  //   - Firestore failure at build or in dev: render without the section —
  //     the build must succeed and dev shouldn't error on missing
  //     credentials. The homepage itself never depends on the stats.
  //   - A successful fetch with zero dives in the window is honest data (no
  //     diving happened or none was logged): the section simply doesn't
  //     render. Never substitute zeros or stale numbers.
  const isBuildTime = process.env.NEXT_PHASE === "phase-production-build";
  const preserveCachedPage = !isBuildTime && process.env.NODE_ENV === "production";
  let diveStats: WeeklyDiveStats | undefined;
  try {
    const stats = await loadWeeklyDiveStats();
    if (stats.diveCount > 0) diveStats = stats;
  } catch (err) {
    if (preserveCachedPage) throw err;
    console.error("Dive stats fetch failed, rendering homepage without them", err);
  }

  return (
    <>
      {/* 1. Hero — static image, trust indicators, primary Book CTA */}
      <Hero />

      {/* 2. Why Saba */}
      <section className="bg-card py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">

          {/* Section header */}
          <div className="mb-12 max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Saba is just different.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              The island feels different from anywhere else in the Caribbean, both above and
              below the surface. Volcanic terrain, protected reefs, and welcoming communities
              create a distinctive diving experience. Sea Saba has operated here since{" "}
              {OPERATIONS.establishedYear};{" "}
              <Link
                href="/about/otto-de-vries"
                className="rounded-md font-medium text-primary underline-offset-4 hover:underline focus-ring"
              >
                Otto de Vries
              </Link>
              , our first employee, became Saba&apos;s first local dive instructor in 1988.
            </p>
          </div>

          {/* Featured three — photo-backed cards */}
          <div className="grid gap-6 sm:grid-cols-3">
            {WHY_SABA_FEATURED.map((item) => (
              <ImageCard
                key={item.heading}
                src={item.image}
                alt={item.imageAlt}
                heading={item.heading}
                body={item.body}
                objectPosition={item.bgPosition}
                caption={item.caption}
              />
            ))}
          </div>

          {/* Secondary three — compact text row */}
          <div className="mt-10 grid gap-6 border-t border-border/40 pt-10 sm:grid-cols-3">
            {WHY_SABA_SECONDARY.map((item) => (
              <div key={item.heading}>
                <h3 className="text-sm font-semibold text-foreground">
                  {item.heading}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.body}
                </p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 3. The Dives That Made Saba Famous */}
      <section className="bg-[#0B0F3B] py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">

          {/* Section header */}
          <div className="mb-10 max-w-2xl lg:mb-16">
            <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              The Dives That Made Saba Famous.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-white/70">
              Ancient volcanic forces created one of the Caribbean&apos;s most spectacular
              underwater landscapes. Towering seamounts, dramatic walls, coral reefs, and
              volcanic lava formations make each part of the island distinct.
            </p>
          </div>

          {/* Experience rows — alternating image/text magazine layout */}
          <div className="flex flex-col gap-12 lg:gap-20">
            {DIVE_EXPERIENCES.map((exp, i) => (
              <FeatureImage
                key={exp.title}
                src={exp.image}
                alt={exp.imageAlt}
                objectPosition={exp.objectPosition}
                caption={exp.caption}
                imageRight={i % 2 === 1}
                centerText
              >
                <div>
                  <h3 className="text-2xl font-semibold text-white sm:text-3xl">
                    {exp.title}
                  </h3>
                  <p className={exp.plainSubtitle ? "mt-1 text-sm text-white/70" : "mt-1 text-sm text-white/60 uppercase tracking-wide"}>
                    {exp.subtitle}
                  </p>
                  <p className="mt-4 text-base leading-relaxed text-white/70">
                    {exp.body}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {exp.sites.map((site) => (
                      <Link
                        key={site}
                        href={diveSitePath(site)}
                        className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-white/60 transition-colors hover:bg-white/15 hover:text-white"
                      >
                        {site}
                      </Link>
                    ))}
                  </div>
                  <Link
                    href={`/dive-sites#${exp.anchor}`}
                    className="mt-4 inline-block text-sm font-medium text-white underline underline-offset-4 transition-colors hover:text-white/80"
                  >
                    Explore {exp.title} dive sites →
                  </Link>
                </div>
              </FeatureImage>
            ))}
          </div>

          {/* CTA */}
          <div className="mt-16">
            <Button asChild size="lg" className="bg-white text-primary hover:bg-white/90 text-base font-semibold">
              <Link href="/dive-sites">Explore All Dive Sites</Link>
            </Button>
          </div>

        </div>
      </section>

      {/* 3.5 This Week Beneath the Surface — live dive-team observations.
              Sits after the editorial diving content and before trip
              planning: it rewards readers already engaged with the diving
              without interrupting the hero-to-booking journey. */}
      {diveStats && <DiveStatsSection stats={diveStats} />}

      {/* 4. Plan Your Trip */}
      <section className="bg-card py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">

          {/* Section header */}
          <div className="mb-10 max-w-2xl lg:mb-16">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Plan Your Trip.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Getting to Saba takes a little planning. The reward is one of the
              Caribbean&apos;s most unforgettable destinations.
            </p>
          </div>

          {/* Cards */}
          <div className="flex flex-col gap-12 lg:gap-16">

            <FeatureImage
              src="/images/optimized/saba-212.webp"
              caption={imageCaptionByUrl("/images/optimized/saba-212.webp")}
              alt="Aerial view of Saba island from approaching aircraft."
              imageRight
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Getting Here</p>
                <h3 className="mt-2 text-xl font-semibold text-foreground sm:text-2xl">Closer than you think.</h3>
                <p className="mt-1 text-sm text-muted-foreground">Just 15 minutes from St. Maarten.</p>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Most visitors arrive via St. Maarten, connecting to Saba by Winair or
                  high-speed ferry. The journey is part of the adventure, and the views
                  are unforgettable.
                </p>
                <Link href={`/plan-your-trip#${planYourTripAnchors.gettingHere}`} className="mt-5 inline-block text-sm font-medium text-primary hover:underline">
                  Flights and Ferries →
                </Link>
              </div>
            </FeatureImage>

            <FeatureImage
              src="/images/optimized/saba-024.webp"
              caption={imageCaptionByUrl("/images/optimized/saba-024.webp")}
              alt="Caribbean reef shark cruising above the reef in the Saba Marine Park."
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Where to Stay</p>
                <h3 className="mt-2 text-xl font-semibold text-foreground sm:text-2xl">Small hotels. Big hospitality.</h3>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  From charming cottages to boutique hotels, Saba&apos;s accommodations
                  reflect the island&apos;s relaxed pace and welcoming spirit.
                </p>
                <Link href={`/plan-your-trip#${planYourTripAnchors.whereToStay}`} className="mt-5 inline-block text-sm font-medium text-primary hover:underline">
                  Explore accommodations →
                </Link>
              </div>
            </FeatureImage>

            <FeatureImage
              src="/images/optimized/green-turtle-with-diver-saba.webp"
              caption={imageCaptionByUrl("/images/optimized/green-turtle-with-diver-saba.webp")}
              alt="Green turtle swimming above open water with a diver in the background, Saba."
              imageRight
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">When to Visit</p>
                <h3 className="mt-2 text-xl font-semibold text-foreground sm:text-2xl">Great diving year-round.</h3>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Every season brings something different, but there is no bad time to
                  visit Saba. Warm water, healthy reefs, and changing marine life make
                  every month rewarding.
                </p>
                <Link href={`/plan-your-trip#${planYourTripAnchors.whenToVisit}`} className="mt-5 inline-block text-sm font-medium text-primary hover:underline">
                  When to visit →
                </Link>
              </div>
            </FeatureImage>

            <FeatureImage
              src="/images/optimized/cove-bay-saba.webp"
              caption={imageCaptionByUrl("/images/optimized/cove-bay-saba.webp")}
              alt="Cove Bay, Saba, framed by volcanic hills, Caribbean Netherlands."
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Island Life</p>
                <h3 className="mt-2 text-xl font-semibold text-foreground sm:text-2xl">Small island. Big welcome.</h3>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Safe villages, friendly people, and no crowds. Many visitors return
                  year after year, and some never really leave.
                </p>
                <Link href={`/plan-your-trip#${planYourTripAnchors.history}`} className="mt-5 inline-block text-sm font-medium text-primary hover:underline">
                  Discover Saba →
                </Link>
              </div>
            </FeatureImage>

          </div>
        </div>
      </section>

      {/* 5. Common questions — concise answers with links onward */}
      <section id="faq" className="scroll-mt-40 bg-muted/30 py-20">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: HOMEPAGE_FAQS.map((faq) => ({
              "@type": "Question",
              name: faq.question,
              acceptedAnswer: {
                "@type": "Answer",
                text: jsxToText(faq.answer),
              },
            })),
          }}
        />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebPage",
                "@id": `${SITE_URL}/#webpage`,
                url: SITE_URL,
                name: HOME_PAGE_TITLE,
                description: HOME_PAGE_DESCRIPTION,
                inLanguage: "en",
                dateModified: CONTENT_REVISIONS.home,
                author: { "@id": BUSINESS_ID },
                publisher: { "@id": BUSINESS_ID },
                about: { "@id": BUSINESS_ID },
              },
              ...HOMEPAGE_IMAGES.map(imageObjectJsonLd),
            ],
          }}
        />
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Frequently Asked Questions About Diving in Saba
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Find answers to common questions about diving with Sea Saba.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {HOMEPAGE_FAQS.map((faq) => (
              <div key={faq.question} className="rounded-lg border border-border/40 bg-card p-4">
                <h3 className="text-sm font-semibold text-foreground">{faq.question}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Final CTA */}
      <section className="relative overflow-hidden py-28 -mt-1">
        <Image
          src="/images/optimized/saba-island-aerial-golden-hour.webp"
          alt="Aerial view of Saba rising from the Caribbean Sea at golden hour, surrounded by deep blue water."
          fill
          className="object-cover object-center"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0B0F3B]/60 to-[#0B0F3B]/75" />
        <div className="relative mx-auto max-w-2xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Ready to dive Saba?
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/70">
            Book directly with Sea Saba. Small groups, experienced guides, and
            diving that keeps people coming back year after year.
          </p>
          <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <TrackedInternalButton
              size="lg"
              className="bg-white text-primary hover:bg-white/90 text-base font-semibold"
              href="/book"
              eventName="book_now_click"
              buttonText="Book Diving"
              buttonLocation="homepage_final_cta"
            >
              Book Diving
            </TrackedInternalButton>
            <Button asChild variant="outline" size="lg" className="border-white/40 bg-transparent text-white hover:bg-white/10 text-base font-semibold">
              <Link href="/plan-your-trip">Plan Your Trip</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}

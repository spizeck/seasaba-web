import { createMetadata } from "@/lib/metadata";
import {
  compactImageCredit,
  DIVING_PAGE_IMAGES,
  formatImageCaption,
  IMAGE_ATTRIBUTIONS,
} from "@/data/image-attribution";
import { CONTENT_REVISIONS } from "@/data/content-revisions";
import { PageHero } from "@/components/page-hero";
import { FeatureImage } from "@/components/feature-image";
import { ContentAttribution } from "@/components/content-attribution";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Users, Award, Bus, Droplets, ShieldCheck, Wind, HelpCircle, Mountain, Gauge, Waves, Wrench, Anchor, Heart } from "lucide-react";
import { InsuranceCTAs } from "@/components/insurance-ctas";
import { BUSINESS_ID, ImageObjectsJsonLd, JsonLd, jsxToText, webPageJsonLd } from "@/components/structured-data";
import { ExperienceSelector } from "@/components/experience-selector";
import { TrackedInternalButton } from "@/components/tracked-internal-button";
import { TrackedContactLink } from "@/components/tracked-contact-link";
import { PageSectionNav } from "@/components/navigation/PageSectionNav";
import { CONTACT, SITE_URL } from "@/lib/constants";
import { divingAnchors, coursesAnchors, planYourTripAnchors, termsAnchors } from "@/lib/anchors";
import { DIVE_PRODUCTS, FACILITY_DIRECTORY_URL, OPERATIONS, bookingHref } from "@/data/operations";
import { TEAM_MEMBER_BY_SLUG, teamMemberEntityId } from "@/data/team";

const DIVING_PAGE_TITLE = "Diving in Saba: Boat Trips, Sites & Local Experts";
const DIVING_PAGE_DESCRIPTION =
  `Scuba diving in Saba with Sea Saba, the island's dive center since ${OPERATIONS.establishedYear}: small-group boat diving in the Marine Park, local guides, courses and free ${OPERATIONS.nitroxBlend} Nitrox.`;

export const metadata = createMetadata({
  title: DIVING_PAGE_TITLE,
  description: DIVING_PAGE_DESCRIPTION,
  path: "/diving",
});

const CHAD_NUTTALL = TEAM_MEMBER_BY_SLUG["chad-nuttall"];

const TRUST_SIGNALS = [
  { icon: Users, label: "Small Groups", sublabel: `Normally up to ${OPERATIONS.maxRecreationalDiversPerGuide} certified divers per guide` },
  { icon: Bus, label: "Complimentary Taxi Shuttle", sublabel: "Anywhere on Saba" },
  { icon: Droplets, label: `Free ${OPERATIONS.nitroxBlend} Nitrox`, sublabel: "For Nitrox-certified divers" },
  { icon: Award, label: `Since ${OPERATIONS.establishedYear}`, sublabel: "Saba's only continuously operating dive center" },
];

const DIVE_EXPERIENCES = [
  {
    title: DIVE_PRODUCTS.classic.name,
    subtitle: "THE CLASSIC SEA SABA EXPERIENCE",
    description:
      "Two relaxed dives in Saba's Marine Park. Perfect for most certified divers and our most popular option.",
    details: [
      `${DIVE_PRODUCTS.classic.schedule.departure} departure`,
      `Return about ${DIVE_PRODUCTS.classic.schedule.returns}`,
      "Two dives to ~70 ft / 21 m",
      `Free ${OPERATIONS.nitroxBlend} Nitrox for certified divers`,
      // Owner-confirmed rule — kept as page copy, not a canonical
      // `requirement` (see data/operations.ts and docs/OPERATIONS.md).
      "Scuba Diver minimum: private guide required",
    ],
    cta: "Book Classic Diving",
    href: bookingHref("classic"),
    itemId: DIVE_PRODUCTS.classic.slug,
    featured: true,
  },
  {
    title: DIVE_PRODUCTS.advanced.name,
    subtitle: "FOR EXPERIENCED DIVERS",
    description:
      "Explore deeper pinnacles, walls, and seamounts with dramatic underwater terrain.",
    details: [
      `${DIVE_PRODUCTS.advanced.schedule.departure} departure`,
      `Return about ${DIVE_PRODUCTS.advanced.schedule.returns}`,
      "Dive 1 to ~110 ft / 33 m",
      "Dive 2 to ~70 ft / 21 m",
      "Free Nitrox for certified divers (mandatory on Dive 1)",
      DIVE_PRODUCTS.advanced.requirement,
    ],
    cta: "Book Advanced Diving",
    href: bookingHref("advanced"),
    itemId: DIVE_PRODUCTS.advanced.slug,
    featured: false,
  },
  {
    title: DIVE_PRODUCTS.afternoon.name,
    subtitle: "A RELAXED AFTERNOON DIVE",
    description:
      "A single afternoon dive to one of Saba's signature sites. Great for adding another dive or enjoying a lighter day.",
    details: [
      `${DIVE_PRODUCTS.afternoon.schedule.departure} departure`,
      `Return about ${DIVE_PRODUCTS.afternoon.schedule.returns}`,
      "Up to ~70 ft / 21 m",
      // Owner-confirmed rule — same private-guide requirement as Classic.
      "Scuba Diver minimum: private guide required",
    ],
    cta: "Book Afternoon Dive",
    href: bookingHref("afternoon"),
    itemId: DIVE_PRODUCTS.afternoon.slug,
    featured: false,
  },
  {
    title: DIVE_PRODUCTS.snorkel.name,
    subtitle: "SURFACE EXPLORATION",
    description:
      "Enjoy Saba's reefs, turtles, and marine life from the surface while divers explore below.",
    details: [
      `${DIVE_PRODUCTS.snorkel.schedule.departure} departure`,
      `Return about ${DIVE_PRODUCTS.snorkel.schedule.returns}`,
      "Equipment included",
      "Able to swim in ocean waves",
      "Unguided experience",
      `Children under ${OPERATIONS.surfaceTripConsultUnderAge}: ask us before booking`,
    ],
    cta: "Book Snorkeling",
    href: bookingHref("snorkel"),
    itemId: DIVE_PRODUCTS.snorkel.slug,
    featured: false,
  },
  {
    title: DIVE_PRODUCTS.private.name,
    subtitle: "EXCLUSIVE EXPERIENCES",
    description:
      "Private diving aboard our custom Caribbean-built catamarans with flexible schedules and personalized itineraries.",
    details: [
      "Half or full day",
      DIVE_PRODUCTS.private.capacity,
      "Dedicated captain",
      "Flexible departure times",
    ],
    cta: "Book Private Charter",
    href: bookingHref("private"),
    itemId: DIVE_PRODUCTS.private.slug,
    featured: false,
  },
  {
    title: "SDI / TDI Courses",
    subtitle: "PROFESSIONAL INSTRUCTION",
    description:
      "From Try Scuba to Divemaster, learn with experienced instructors in one of the Caribbean's most rewarding diving environments.",
    details: ["All certification levels", "Small classes", "SDI and TDI training", "Private instruction available"],
    cta: "View courses",
    href: "/courses",
    featured: false,
  },
] as const;

const DIVING_FAQS = [
  {
    question: "Which dive trip should I choose?",
    answer: (
      <>
        Most certified divers book the {DIVE_PRODUCTS.classic.name}. If you meet the experience
        requirement and want deeper profiles, the {DIVE_PRODUCTS.advanced.name} runs earlier. For a
        single dive and a lighter day, choose the {DIVE_PRODUCTS.afternoon.name}. Not certified
        yet? See our <Link href="/courses" className="font-medium text-primary hover:underline underline-offset-4">courses</Link>.
      </>
    ),
  },
  {
    question: "Can I dive with Sea Saba if I'm Scuba Diver certified?",
    answer: (
      <>
        Yes. Scuba Diver-certified guests can book the {DIVE_PRODUCTS.classic.name} or{" "}
        {DIVE_PRODUCTS.afternoon.name} with no logged-dive minimum, and you&apos;ll dive with a
        private guide, which carries an additional daily charge. <Link href="/contact?interest=book-diving" className="font-medium text-primary hover:underline underline-offset-4">Contact us</Link> so we can arrange it.
      </>
    ),
  },
  {
    question: "Do I need my own dive computer?",
    answer: (
      <>
        Not for recreational diving. Every diver needs a dive computer on every dive, but you can
        use one of ours. Full
        rental gear includes a computer, or you can rent just the computer for{" "}
        ${OPERATIONS.rentalGear.computerPerDayUsd} per day. Technical divers bring their own.
      </>
    ),
  },
  {
    question: "Do I need Nitrox certification?",
    answer: (
      <>
        No. Nitrox certification is not required for most trips. Certified Nitrox divers get
        complimentary {OPERATIONS.nitroxBlend} Nitrox. Nitrox is required on Dive 1 of the{" "}
        {DIVE_PRODUCTS.advanced.name}, so for that trip you&apos;ll need to be Nitrox certified, or
        already in Nitrox training and diving under instructor supervision.
      </>
    ),
  },
  {
    question: "Can we dive together if our experience levels differ?",
    answer: (
      <>
        Usually, yes. The right arrangement depends on the gap. See{" "}
        <Link href={`#${divingAnchors.mixedExperience}`} className="font-medium text-primary hover:underline underline-offset-4">Diving Together at Different Experience Levels</Link>{" "}
        above, or just ask us.
      </>
    ),
  },
  {
    question: "What happens if conditions make a planned site unsuitable?",
    answer: (
      <>
        Sites are chosen each day for the actual weather and current, so the crew may swap a
        planned site for a better one. A site change alone doesn&apos;t reduce your number of dives.
        If we have to cancel because it isn&apos;t safe to go, our{" "}
        <Link href={`/terms#${termsAnchors.safetyCancellations}`} className="font-medium text-primary hover:underline underline-offset-4">safety cancellation terms</Link>{" "}
        apply.
      </>
    ),
  },
  {
    question: "What should I bring?",
    answer: (
      <>
        Certification card, logbook, swimwear, a towel, and any dive gear you own. If you need
        gear, we rent full sets that include a dive computer. Full list:{" "}
        <Link href={`/plan-your-trip#${planYourTripAnchors.whatToBring}`} className="font-medium text-primary hover:underline underline-offset-4">What to Bring</Link>.
      </>
    ),
  },
  {
    question: "Do you always dive from a mooring?",
    answer: (
      <>
        Most dives use the Marine Park moorings, but not all of them. We also run drift dives
        when conditions call for it or when it gives us a better dive. A drift may run from one
        mooring to another, from a mooring to a live pickup, or use both a live drop and pickup.
      </>
    ),
  },
] as const;

export default function DivingPage() {
  return (
    <>
      <ImageObjectsJsonLd images={[...DIVING_PAGE_IMAGES]} />

      <PageHero
        src="/images/optimized/diving-hero.webp"
        alt="Scuba divers exploring the reef in the Saba Marine Park"
        title="Diving with Sea Saba"
        subtitle={`Professional boat diving in Saba's Marine Park since ${OPERATIONS.establishedYear}`}
        objectPosition="center bottom"
        caption={compactImageCredit(IMAGE_ATTRIBUTIONS["diving-hero.webp"])}
      />

      <p className="text-base leading-relaxed text-muted-foreground">
        Sea Saba has been introducing divers to Saba since {OPERATIONS.establishedYear}. As the island&apos;s only
        continuously operating dive center, we combine decades of local knowledge with
        small groups, comfortable boats, and personalized service. That continuity is personal:{" "}
        <Link
          href="/about/otto-de-vries"
          className="rounded-md font-medium text-primary underline-offset-4 hover:underline focus-ring"
        >
          Otto de Vries
        </Link>
        , our first employee, became Saba&apos;s first local dive instructor in 1988.
      </p>

      {CHAD_NUTTALL && (
        <ContentAttribution
          label="Written by"
          name="Chad Nuttall"
          href="/about/chad-nuttall"
          role="Owner and Managing Director of Sea Saba"
          qualifications="SDI Open Water Scuba Diver Instructor and technical diver"
          updated={CONTENT_REVISIONS.diving}
        />
      )}

      {/* Trust Signals */}
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {TRUST_SIGNALS.map((signal) => (
          <div
            key={signal.label}
            className="flex flex-col rounded-lg border border-border/40 bg-muted/20 p-4"
          >
            <div className="flex items-center gap-2">
              <signal.icon className="h-5 w-5 text-primary" />
              <span className="text-sm font-semibold text-foreground">{signal.label}</span>
            </div>
            <span className="mt-1 text-xs text-muted-foreground">{signal.sublabel}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        Sea Saba is an SDI 5 Star Dive Center, TDI 5 Star Dive Center, and First Response
        Provider Training Center.{" "}
        <a
          href={FACILITY_DIRECTORY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-md font-medium text-primary underline-offset-4 hover:underline focus-ring"
        >
          Verify the current SDI/TDI facility listing
        </a>
        .
      </p>

      {/* On This Page */}
      <PageSectionNav
        className="mt-8"
        offset={0}
        items={[
          { id: divingAnchors.options, label: "Dive Options" },
          { id: divingAnchors.sabaDiving, label: "Saba Diving" },
          { id: divingAnchors.diveDay, label: "A Dive Day" },
          { id: divingAnchors.certification, label: "Certification" },
          { id: divingAnchors.mixedExperience, label: "Mixed Groups" },
          { id: divingAnchors.juniorDivers, label: "Kids & Juniors" },
          { id: divingAnchors.equipment, label: "Equipment" },
          { id: divingAnchors.nitrox, label: "Nitrox" },
          { id: divingAnchors.marinePark, label: "Marine Park" },
          { id: divingAnchors.faq, label: "FAQ" },
        ]}
      />

      {/* Dive Experience Intro */}
      <section className="mt-12">
        <FeatureImage
          src="/images/optimized/guests-on-bow-saba.webp"
          alt="Guests sitting on the bow of a Sea Saba boat looking at Saba island."
          caption={formatImageCaption(IMAGE_ATTRIBUTIONS["guests-on-bow-saba.webp"])}
          centerText
        >
          <div>
            <h2 className="text-xl font-semibold text-foreground">The Sea Saba Experience</h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Since {OPERATIONS.establishedYear}, generations of divers have explored Saba with Sea Saba. Our custom 38-foot
              catamarans are built for Caribbean conditions and designed around diver comfort, with
              spacious shaded decks, camera tables, freshwater rinse buckets, large ladders, and
              experienced local crews.
            </p>
          </div>
        </FeatureImage>

        {/* Feature checklist — full-width 2-col grid below the media row */}
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 text-sm text-muted-foreground">
          <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Complimentary taxi pickup anywhere on Saba</span></li>
          <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Free {OPERATIONS.nitroxBlend} Nitrox for certified divers</span></li>
          <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Saba&apos;s only continuously operating dive center since {OPERATIONS.establishedYear}</span></li>
          <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>{OPERATIONS.guideRatioStatement}</span></li>
          <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Large stable catamarans with shade and marine heads</span></li>
          <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Equipment rinsed and delivered back to your accommodation</span></li>
        </ul>
      </section>

      {/* Dive Options Grid */}
      <section id={divingAnchors.options} className="mt-14 scroll-mt-40">
        <h2 className="text-xl font-semibold text-foreground">Dive Options</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Choose the experience that fits your certification level and schedule.
        </p>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {DIVE_EXPERIENCES.map((option) => (
            <div
              key={option.title}
              className={`relative flex flex-col rounded-lg border bg-card p-6 transition-colors hover:border-primary/30 ${
                option.featured
                  ? "border-primary/50 ring-1 ring-primary/20"
                  : "border-border/60"
              }`}
            >
              {option.featured && (
                <span className="absolute -top-3 left-6 bg-primary px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary-foreground">
                  Most Popular
                </span>
              )}
              <h3 className="text-lg font-semibold text-foreground">{option.title}</h3>
              <p className="text-xs font-medium uppercase tracking-wider text-primary">
                {option.subtitle}
              </p>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                {option.description}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {option.details.map((detail) => (
                  <span
                    key={detail}
                    className="inline-flex items-center rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground"
                  >
                    {detail}
                  </span>
                ))}
              </div>
              <div className="mt-auto pt-6">
                {"itemId" in option ? (
                  <TrackedInternalButton
                    variant={option.featured ? "default" : "outline"}
                    className="w-full"
                    href={option.href}
                    eventName="book_now_click"
                    buttonText={option.cta}
                    buttonLocation="diving_option_card"
                    bookingItem={option.itemId}
                  >
                    {option.cta}
                  </TrackedInternalButton>
                ) : (
                  <Button asChild variant="outline" className="w-full">
                    <Link href={option.href}>{option.cta}</Link>
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* What Diving Saba Is Like */}
      <section id={divingAnchors.sabaDiving} className="mt-14 scroll-mt-40">
        <div className="flex items-center gap-3">
          <Waves className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold text-foreground">What Diving Saba Is Like</h2>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Saba is a dormant volcano rising straight out of deep water, and the diving reflects it.
          Instead of flat coral gardens, the sites are built from volcanic rock: pinnacles
          climbing toward the surface, walls, boulder fields, and lava-flow ridges. Everything we
          dive is inside the Saba Marine Park, a short boat ride from{" "}
          {OPERATIONS.harbor}.
        </p>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="rounded-lg border border-border/40 bg-muted/20 p-5">
            <h3 className="text-sm font-semibold text-foreground">Volcanic Terrain, Real Variety</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Saba&apos;s dive sites include offshore pinnacles, walls, boulder fields, and
              lava-flow ridges. Third Encounter, Shark Shoal, and Twilight Zone are among the
              deeper-water sites, while sites closer to shore, like Tent Reef, start shallow and
              step down into ledges and walls. Man O&apos; War Shoals and Diamond Rock rise just
              as dramatically, though both sit close to shore. Depths and profiles vary enough
              that a week of diving doesn&apos;t repeat itself.
            </p>
          </div>
          <div className="rounded-lg border border-border/40 bg-muted/20 p-5">
            <h3 className="text-sm font-semibold text-foreground">Conditions Vary by Site and Day</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Saba sits in open ocean, so conditions are real. Exposed pinnacles can carry current,
              leeward sites are usually calmer, and the east side is only diveable in settled
              weather. Our crew chooses each day&apos;s sites for the actual conditions and the
              experience aboard. Not every site suits every diver or every day.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Most dives use the Marine Park moorings, but we also run drift dives when
              conditions call for it or when it gives us a better dive. That might mean drifting
              from one mooring to another, starting from a mooring with a live pickup, or making
              both a live drop and pickup. Entries remain from the boat, and our large deep
              ladders make getting back aboard straightforward.
            </p>
          </div>
        </div>
      </section>

      <ExperienceSelector />

      {/* A Day with Sea Saba */}
      <section id={divingAnchors.diveDay} className="mt-16 scroll-mt-40">
        <h2 className="text-xl font-semibold text-foreground">A Day with Sea Saba</h2>
        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          <div className="rounded-lg border border-border/40 bg-muted/20 p-6">
            <h3 className="text-sm font-semibold text-foreground">Before the Dive</h3>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-3">
                <span className="text-primary">✓</span>
                <span>Complimentary transportation between your accommodation and the dive center</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary">✓</span>
                <span>Crew assistance with equipment setup, tank changes, and gear handling</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary">✓</span>
                <span>PRO valves compatible with both DIN and yoke regulators</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary">✓</span>
                <span>Detailed dive briefings covering conditions, marine life, and site highlights</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary">✓</span>
                <span>Oxygen, first aid, spare equipment, and Save-a-Dive kits onboard</span>
              </li>
            </ul>
          </div>
          <div className="rounded-lg border border-border/40 bg-muted/20 p-6">
            <h3 className="text-sm font-semibold text-foreground">On the Boat</h3>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-3">
                <span className="text-primary">✓</span>
                <span>Custom 38-foot power catamarans designed and built for Caribbean conditions</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary">✓</span>
                <span>Shaded seating, spacious decks, bow lounging areas, and Fin &amp; Tonic&apos;s upper observation deck</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary">✓</span>
                <span>Camera tables, integrated freshwater rinse tanks, and freshwater hoses</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary">✓</span>
                <span>Large deep ladders for easy exits</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary">✓</span>
                <span>Filtered drinking water and Gatorade available onboard</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary">✓</span>
                <span>Relaxed pace with experienced local crews</span>
              </li>
            </ul>
          </div>
          <div className="rounded-lg border border-border/40 bg-muted/20 p-6">
            <h3 className="text-sm font-semibold text-foreground">After the Dive</h3>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-3">
                <span className="text-primary">✓</span>
                <span>At the end of your final dive day, simply leave your equipment with us</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary">✓</span>
                <span>Sea Saba rinses, stores, and delivers equipment back to your accommodation</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary">✓</span>
                <span>Spend more time enjoying Saba instead of hauling wet gear around the island</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary">✓</span>
                <span>Cold drinks are available at the dive center, including local juices, sodas, water, and Deep Dive Brewing Co. beer</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Experience & Certification */}
      <section id={divingAnchors.certification} className="mt-14 scroll-mt-40">
        <div className="flex items-center gap-3">
          <Award className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold text-foreground">Experience &amp; Certification</h2>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Sea Saba offers several dive options partly so each diver is matched to sites and
          profiles that fit their training and experience. Pick the trip that fits you, not the
          one with the most dives.
        </p>

        <div className="mt-6 space-y-4">
          <div className="rounded-lg border border-border/40 bg-muted/20 p-5">
            <h3 className="text-sm font-semibold text-foreground">Open Water certified? Start with the Classic.</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              The {DIVE_PRODUCTS.classic.name} suits most certified divers: two guided dives at
              sites in roughly the 70 ft / 21 m range, at a relaxed pace. The{" "}
              {DIVE_PRODUCTS.afternoon.name} works the same way when you want a single dive and a
              lighter day.
            </p>
          </div>
          <div className="rounded-lg border border-border/40 bg-muted/20 p-5">
            <h3 className="text-sm font-semibold text-foreground">Want deeper profiles? That&apos;s the Advanced trip.</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              The {DIVE_PRODUCTS.advanced.name} runs earlier, dives deeper on the first dive, and
              requires Nitrox on Dive 1. Eligibility: {DIVE_PRODUCTS.advanced.requirement}.
              It&apos;s a combined certification-and-experience rule, not just a card check.
            </p>
          </div>
          <div className="rounded-lg border border-border/40 bg-muted/20 p-5">
            <h3 className="text-sm font-semibold text-foreground">Scuba Diver certified? You&apos;re welcome here.</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Scuba Diver is a supervised-level certification, so it doesn&apos;t qualify you to
              dive autonomously with a buddy the way Open Water does. You can still book the{" "}
              {DIVE_PRODUCTS.classic.name} or {DIVE_PRODUCTS.afternoon.name} with no logged-dive
              minimum; you&apos;ll dive with a private guide, with up to{" "}
              {OPERATIONS.maxScubaDiversPerPrivateGuide} Scuba Divers per guide. The private guide is an
              additional daily charge and depends on staff availability, so contact us when booking.
            </p>
          </div>
          <div className="rounded-lg border border-border/40 bg-muted/20 p-5">
            <h3 className="text-sm font-semibold text-foreground">Not certified yet, or it&apos;s been a while?</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Try Scuba and full certification live on our{" "}
              <Link href="/courses" className="font-medium text-primary hover:underline underline-offset-4">Courses page</Link>.
              If it&apos;s been more than {OPERATIONS.refresher.recommendedAfterYears} year since your last
              dive, we recommend a refresher to get comfortable again. Past roughly{" "}
              {OPERATIONS.refresher.generallyRequiredAfterYears} years, expect one to be required.
              It&apos;s not a hard line, though. Which option fits best is at Sea Saba&apos;s
              discretion, based on your actual experience, recent dive history, comfort level,
              and the diving you have planned. Sometimes a private guide is the better answer.
              Mention it when you book or{" "}
              <Link href="/contact?interest=book-diving" className="font-medium text-primary hover:underline underline-offset-4">send us a note</Link>
              {" "}and we&apos;ll suggest the right arrangement.
            </p>
          </div>
        </div>
      </section>

      {/* Mixed-Experience Groups */}
      <section id={divingAnchors.mixedExperience} className="mt-14 scroll-mt-40">
        <div className="flex items-center gap-3">
          <Users className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold text-foreground">Diving Together at Different Experience Levels</h2>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Usually, yes. It just takes a little planning. How it works depends on the difference in
          experience.
        </p>

        <ul className="mt-5 space-y-4 text-sm text-muted-foreground">
          <li className="flex items-start gap-3">
            <span className="mt-0.5 text-primary">✓</span>
            <span>
              <strong className="font-medium text-foreground">Open Water + Advanced-certified partners.</strong>{" "}
              You have options:
              <span className="mt-1.5 block space-y-1.5">
                <span className="block">Book the {DIVE_PRODUCTS.classic.name} together and share both dives.</span>
                <span className="block">
                  Or the qualifying diver starts earlier on the {DIVE_PRODUCTS.advanced.name} (Dive 1),
                  then shares Dive 2 with the Classic group. Adding the afternoon dive gives them a
                  three-dive day, with Dives 2 and 3 shared with their partner. The afternoon dive
                  can usually be added the same day, space permitting.
                </span>
              </span>
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-primary">✓</span>
            <span>
              <strong className="font-medium text-foreground">Scuba Diver + autonomous divers.</strong>{" "}
              A private guide can accompany the Scuba Diver-certified member of the party on the
              same boat. The group stays together while each diver dives within their certification.
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-primary">✓</span>
            <span>
              <strong className="font-medium text-foreground">A diver and a snorkeler.</strong>{" "}
              The {DIVE_PRODUCTS.snorkel.name} shares the boat with the{" "}
              {DIVE_PRODUCTS.afternoon.name}, so non-diving friends can spend the afternoon on the
              water with the diver.
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-primary">✓</span>
            <span>
              <strong className="font-medium text-foreground">Larger or unusual groups.</strong>{" "}
              A {DIVE_PRODUCTS.private.name.toLowerCase()} keeps everyone on one boat and provides
              more flexibility with the schedule and itinerary.
            </span>
          </li>
        </ul>

        <div className="mt-5 rounded-lg border border-primary/20 bg-primary/5 px-5 py-4">
          <p className="text-sm text-muted-foreground">
            Every group is different. If you&apos;re unsure which arrangement fits, tell us your
            certifications and logged dives and we&apos;ll suggest the right setup.{" "}
            <Link href="/contact?interest=book-diving" className="font-medium text-primary hover:underline underline-offset-4">
              Contact us
            </Link>{" "}
            or message us on{" "}
            <TrackedContactLink
              href={CONTACT.whatsappHref}
              eventName="whatsapp_click"
              buttonText="WhatsApp: diving mixed groups"
              external
              className="font-medium text-primary hover:underline underline-offset-4"
            >
              WhatsApp
            </TrackedContactLink>
            .
          </p>
        </div>

        <p className="mt-4 text-sm text-muted-foreground">
          Traveling with young divers? See{" "}
          <Link href={`#${divingAnchors.juniorDivers}`} className="font-medium text-primary hover:underline underline-offset-4">
            Diving with Kids &amp; Junior Divers
          </Link>{" "}
          below.
        </p>
      </section>

      {/* Diving with Kids & Junior Divers */}
      <section id={divingAnchors.juniorDivers} className="mt-14 scroll-mt-40">
        <div className="flex items-center gap-3">
          <Heart className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold text-foreground">Diving with Kids &amp; Junior Divers</h2>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Diving with young divers is something we know personally. Our own two kids were
          certified at 10 and grew up diving Saba with us. Junior divers are welcome on our
          trips and dive within the depth, supervision, and other limits of their certification.
          Minimum ages for training are listed with each course on our{" "}
          <Link href="/courses" className="font-medium text-primary hover:underline underline-offset-4">
            Courses page
          </Link>
          .
        </p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Families with younger divers often do best with their own guide. We especially
          recommend considering a private guide when diving with children under{" "}
          {OPERATIONS.juniorPrivateGuideRecommendedUnderAge}: it lets the family set its own
          pace and dive profile instead of matching the rest of a group.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Every young diver is different, so tell us about their certification, experience,
          and comfort in the water and we&apos;ll help you choose the right arrangement.{" "}
          <Link href="/contact?interest=book-diving" className="font-medium text-primary hover:underline underline-offset-4">
            Contact us
          </Link>{" "}
          or message us on{" "}
          <TrackedContactLink
            href={CONTACT.whatsappHref}
            eventName="whatsapp_click"
            buttonText="WhatsApp: diving junior divers"
            external
            className="font-medium text-primary hover:underline underline-offset-4"
          >
            WhatsApp
          </TrackedContactLink>
          .
        </p>
      </section>

      {/* Equipment, Tanks & Computers */}
      <section id={divingAnchors.equipment} className="mt-14 scroll-mt-40">
        <div className="flex items-center gap-3">
          <Wrench className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold text-foreground">Equipment, Tanks &amp; Dive Computers</h2>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Bring your own kit or rent everything on-island. Both are normal here. The crew handles
          setup and tank changes; you bring your certification card and logbook.
        </p>

        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          <div className="rounded-lg border border-border/40 bg-muted/20 p-5">
            <h3 className="text-sm font-semibold text-foreground">What You Need</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Certification card or digital certification</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>A dive computer is required on every dive; rentals are available if you don&apos;t own one.</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Logbook or digital dive history</span></li>
            </ul>
          </div>
          <div className="rounded-lg border border-border/40 bg-muted/20 p-5">
            <h3 className="text-sm font-semibold text-foreground">Tanks &amp; Gas</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>AL80 tanks standard; AL100s available on request</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>PRO valves work with both DIN and yoke regulators</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Complimentary {OPERATIONS.nitroxBlend} Nitrox for certified divers (details in the <Link href={`#${divingAnchors.nitrox}`} className="font-medium text-primary hover:underline underline-offset-4">Nitrox section</Link>)</span></li>
            </ul>
          </div>
          <div className="rounded-lg border border-border/40 bg-muted/20 p-5">
            <h3 className="text-sm font-semibold text-foreground">Rental Equipment</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Full rental gear: {OPERATIONS.rentalGear.fullSet}</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Only need a computer? Rent one on its own for ${OPERATIONS.rentalGear.computerPerDayUsd} per day</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Let us know your sizes when booking so gear is ready on arrival</span></li>
            </ul>
          </div>
        </div>

        <p className="mt-4 text-sm text-muted-foreground">
          For the full packing list, including reef-safe sunscreen and dry bags, see{" "}
          <Link href={`/plan-your-trip#${planYourTripAnchors.whatToBring}`} className="font-medium text-primary hover:underline underline-offset-4">
            What to Bring
          </Link>{" "}
          on the Plan Your Trip page.
        </p>
      </section>

      {/* Nitrox */}
      <section id={divingAnchors.nitrox} className="mt-14 scroll-mt-40">
        <div className="flex items-center gap-3">
          <Wind className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold text-foreground">Free Nitrox for Certified Divers</h2>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Sea Saba provides complimentary {OPERATIONS.nitroxBlend} Nitrox to all certified Nitrox divers: no extra charge, no rental fee. Please bring proof of Nitrox certification.
        </p>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="rounded-lg border border-border/40 bg-muted/20 p-5">
            <h3 className="text-sm font-semibold text-foreground">Why Nitrox on Saba?</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Saba&apos;s dive profiles can be deeper than average. Volcanic pinnacles like Third Encounter and Shark Shoal can take divers to around 30 m / 100 ft. On a multi-day diving schedule with two dives per day, many divers appreciate the additional no-decompression time that Nitrox provides at these depths.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Nitrox also works well with Saba&apos;s repetitive diving schedule, helping reduce nitrogen exposure compared with air on the same dive profile.
            </p>
          </div>
          <div className="rounded-lg border border-border/40 bg-muted/20 p-5">
            <h3 className="text-sm font-semibold text-foreground">Our Air Quality Standard</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Sea Saba fills all tanks, air and Nitrox, using high-pressure breathing air compressors maintained to IANTD standards. Our fill station is regularly tested to ensure clean, dry, safe breathing gas. We produce our {OPERATIONS.nitroxBlend} Nitrox with a dedicated membrane system rather than blending with industrial oxygen.
            </p>
            <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
              <li className="flex items-center gap-2"><Droplets className="h-3.5 w-3.5 shrink-0 text-primary" />Free 32% Nitrox on all qualifying dives</li>
              <li className="flex items-center gap-2"><Droplets className="h-3.5 w-3.5 shrink-0 text-primary" />Membrane system produces a consistent, clean mix</li>
              <li className="flex items-center gap-2"><Droplets className="h-3.5 w-3.5 shrink-0 text-primary" />Proof of Nitrox certification required</li>
              <li className="flex items-center gap-2"><Droplets className="h-3.5 w-3.5 shrink-0 text-primary" />SDI/TDI Nitrox courses available on Saba</li>
            </ul>
          </div>
        </div>

        <div className="mt-4 rounded-lg border border-primary/20 bg-primary/5 px-5 py-4">
          <p className="text-sm text-muted-foreground">
            Not yet Nitrox certified?{" "}
            <Link href={`/courses#${coursesAnchors.nitrox}`} className="font-medium text-primary hover:underline underline-offset-4">
              View our SDI Nitrox course
            </Link>
            {" "}to get certified before your next dive trip and start using free Nitrox on Saba from day one.
          </p>
        </div>
      </section>

      {/* Saba Marine Park */}
      <section id={divingAnchors.marinePark} className="mt-14 scroll-mt-40">
        <div className="flex items-center gap-3">
          <Anchor className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold text-foreground">The Saba National Marine Park</h2>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Everything we dive is inside the Saba National Marine Park, established in 1987 and
          managed by the Saba Conservation Foundation. The park circles the entire island from the
          high-water mark down to 60 m (200 ft), and it operates as a self-sustaining marine
          park. Visitor fees, souvenir sales, and donations support the foundation&apos;s mooring
          management and marine conservation work.
        </p>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="rounded-lg border border-border/40 bg-muted/20 p-5">
            <h3 className="text-sm font-semibold text-foreground">Park Rules That Apply to Every Diver</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>No gloves, which removes the temptation to touch the reef</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Look, don&apos;t touch; corals, sponges, and marine life are protected</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>No collecting, no spearfishing on scuba, no feeding fish</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Good buoyancy matters: practice before diving close to the reef</span></li>
            </ul>
          </div>
          <div className="rounded-lg border border-border/40 bg-muted/20 p-5">
            <h3 className="text-sm font-semibold text-foreground">How Sea Saba Dives the Park</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Boats tie to permanent moorings, so nobody anchors on the reef</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Guided diving only; no solo diving</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Recreational trips stay within no-decompression limits</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Sites are chosen each day for the conditions and the group aboard</span></li>
            </ul>
          </div>
        </div>

        <div className="mt-5 rounded-lg border border-primary/20 bg-primary/5 px-5 py-4">
          <p className="text-sm text-muted-foreground">
            Diving carries a conservation contribution of{" "}
            ${OPERATIONS.conservationFees.marineParkPerDiveUsd + OPERATIONS.conservationFees.chamberContributionPerDiveUsd}{" "}
            per diver, per dive: ${OPERATIONS.conservationFees.marineParkPerDiveUsd} goes to the
            Saba National Marine Park and ${OPERATIONS.conservationFees.chamberContributionPerDiveUsd} to the
            island&apos;s hyperbaric chamber fund. Snorkeling is{" "}
            ${OPERATIONS.conservationFees.snorkelParkPerPersonUsd} per person. These fees are set by
            the park and the chamber, not Sea Saba. For dives that are part of a course, they are already
          included in the course price. They support the conservation and emergency preparedness described above.
          </p>
        </div>

        <p className="mt-4 text-sm text-muted-foreground">
          For the full park rules and the story behind the park, visit the{" "}
          <Link href="https://sabapark.org/saba-national-marine-park/" target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline underline-offset-4">
            Saba Conservation Foundation
          </Link>.
        </p>
      </section>

      {/* Dive More Save More */}
      <section className="mt-14">
        <FeatureImage
          src="/images/optimized/green-turtle-seagrass-divers.webp"
          alt="Divers observing a green sea turtle resting in seagrass at Saba's Marine Park."
          caption={formatImageCaption(IMAGE_ATTRIBUTIONS["green-turtle-seagrass-divers.webp"])}
          imageRight
          centerText
        >
          <div>
            <h2 className="text-xl font-semibold text-foreground">Dive More. Save More.</h2>
            <p className="mt-1 text-sm text-muted-foreground">Stay longer. Experience more.</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Most guests spend several days exploring Saba&apos;s world-famous pinnacles, walls, and reefs.
              Multi-day pricing rewards continuous diving schedules, and complimentary {OPERATIONS.nitroxBlend} Nitrox is
              included on qualifying dives.
            </p>
          </div>
        </FeatureImage>

        {/* Feature grid — full width below the image+text row */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex items-start gap-3 rounded-lg border border-border/40 bg-muted/20 p-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">✓</span>
            <div>
              <h3 className="text-sm font-medium text-foreground">Better Daily Rates</h3>
              <p className="text-xs text-muted-foreground">Multi-day packages lower your daily cost.</p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-lg border border-border/40 bg-muted/20 p-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">✓</span>
            <div>
              <h3 className="text-sm font-medium text-foreground">Free {OPERATIONS.nitroxBlend} Nitrox</h3>
              <p className="text-xs text-muted-foreground">Included on qualifying dives for certified divers.</p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-lg border border-border/40 bg-muted/20 p-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">✓</span>
            <div>
              <h3 className="text-sm font-medium text-foreground">Flexible Schedule</h3>
              <p className="text-xs text-muted-foreground">
                For reservations made from January 1, 2027, each multi-day package can include one
                non-diving day in total. See the{" "}
                <Link href={`/terms#${termsAnchors.multiDayPackages}`} className="font-medium text-primary hover:underline underline-offset-4">package rules</Link>.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-lg border border-border/40 bg-muted/20 p-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">✓</span>
            <div>
              <h3 className="text-sm font-medium text-foreground">Build Your Own Package</h3>
              <p className="text-xs text-muted-foreground">Add afternoon and night dives to customize your stay.</p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-lg border border-border/40 bg-muted/20 p-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">✓</span>
            <div>
              <h3 className="text-sm font-medium text-foreground">Rental Equipment Available</h3>
              <p className="text-xs text-muted-foreground">Full rental gear, including a dive computer, is available if needed.</p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-lg border border-border/40 bg-muted/20 p-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">✓</span>
            <div>
              <h3 className="text-sm font-medium text-foreground">Full-Service Convenience</h3>
              <p className="text-xs text-muted-foreground">Equipment rinsed and delivered back to your accommodation.</p>
            </div>
          </div>
        </div>
        <div className="mt-5 flex justify-center">
          <TrackedInternalButton
            variant="outline"
            size="sm"
            href="/book"
            eventName="book_now_click"
            buttonText="View Packages & Pricing"
            buttonLocation="diving_packages"
          >
            View Packages &amp; Pricing
          </TrackedInternalButton>
        </div>
      </section>

      {/* Flying Back to St. Maarten After Diving */}
      <section id={divingAnchors.altitudeFlying} className="mt-14 scroll-mt-40">
        <div className="flex items-center gap-3">
          <HelpCircle className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold text-foreground">Flying Back to St. Maarten After Diving</h2>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          One of the most common questions we receive is whether it&apos;s safe to dive on Saba and fly back to St. Maarten the same day.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Unlike a typical commercial airline flight, the Winair Twin Otter route between Saba and St. Maarten is a short inter-island flight. The route typically operates at approximately 2,000 to 2,500 feet, with an average flight time of 12 minutes and a maximum of approximately 20 minutes.
        </p>

        <div className="mt-5 rounded-lg border border-border/40 bg-muted/20 p-5">
          <h3 className="text-sm font-semibold text-foreground">A Different Kind of Flight</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            For decades, divers have routinely flown between Saba and St. Maarten as part of their dive vacations. That common travel pattern is useful context, but it is not evidence that same-day flying is safe for every diver or every profile.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            This short, low-altitude flight differs from a typical commercial jet flight, whose cabin altitude is commonly equivalent to 6,000 to 8,000 feet for a considerably longer period. The lower altitude and shorter exposure may reduce the contrast with sea level, but they do not create an exemption from flying-after-diving guidance.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Follow the DAN surface-interval guidance that applies to your dives, plan conservatively, and discuss your travel plans with our dive team before booking a same-day flight. Every diver is responsible for decisions based on their own health, dive profile, and medical guidance.
          </p>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div className="rounded-lg border border-border/40 bg-muted/20 p-5">
            <h3 className="text-sm font-semibold text-foreground">Things to Keep in Mind</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>The Winair flight is short and relatively low, but decompression risk is not eliminated.</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Plan a conservative dive profile.</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Stay well hydrated.</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Use your dive computer as one input, not as clearance to fly.</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>If you have medical concerns, consult DAN or your physician before diving.</span></li>
            </ul>
          </div>

          <div className="rounded-lg border border-primary/20 bg-primary/5 p-5">
            <div className="flex items-center gap-2">
              <Mountain className="h-5 w-5 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">Do Not Hike Mt. Scenery After Diving</h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Although the flight to St. Maarten is part of many divers&apos; normal travel plans, hiking Mt. Scenery after diving is not recommended.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              The trail involves significant physical exertion while climbing to Saba&apos;s highest point at approximately 2,910 feet (887 m). Combining strenuous exercise with increasing elevation after diving can increase decompression risk.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              If you plan to hike Mt. Scenery during your visit, schedule it on a non-diving day.
            </p>
          </div>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
          Review the{" "}
          <Link href="https://world.dan.org/health-medicine/health-resource/health-safety-guidelines/guidelines-for-flying-after-diving/" target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline underline-offset-4">
            Divers Alert Network flying-after-diving guidelines
          </Link>{" "}
          and talk with our team about your flight before planning a same-day departure.
        </p>
        <p className="mt-3 text-xs text-muted-foreground italic">
          This information is provided for planning purposes only and does not constitute medical advice. Follow your physician&apos;s guidance and DAN recommendations.
        </p>
      </section>

      {/* Technical Diving */}
      <section id={divingAnchors.technicalDiving} className="mt-14 scroll-mt-40">
        <div className="flex items-center gap-3">
          <Gauge className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold text-foreground">Technical Diving</h2>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Saba&apos;s dramatic underwater landscape offers exceptional opportunities for experienced technical divers. Deep volcanic pinnacles, sheer walls, and pristine reefs extend well beyond recreational depths, making the island one of the Caribbean&apos;s most unique technical diving destinations.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Technical diving is available for appropriately certified divers and should be arranged in advance.
        </p>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="rounded-lg border border-border/40 bg-muted/20 p-5">
            <h3 className="text-sm font-semibold text-foreground">Deep Volcanic Pinnacles</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Saba&apos;s deep pinnacles and walls are well suited to experienced decompression divers. Sites such as Third Encounter, Outer Limits, and Tent Wall offer dramatic vertical profiles, excellent visibility, and the kind of volcanic topography that draws technical divers from across the Caribbean.
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Deep pinnacles rising from the abyss</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Dramatic wall dives</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Excellent visibility</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Unique volcanic topography</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Ideal for experienced decompression divers</span></li>
            </ul>
          </div>

          <div className="rounded-lg border border-border/40 bg-muted/20 p-5">
            <h3 className="text-sm font-semibold text-foreground">Technical Equipment Support</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Sea Saba provides cylinder and gas support for technical diving, including backmount doubles, sidemount cylinders, stage cylinders, 32% Nitrox, pure oxygen, and Sofnolime scrubber absorbent. Cylinders, fills, and any charges are confirmed before booking.
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Four sets of aluminum 80 cu ft backmount doubles with isolating manifolds</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Four sets of aluminum 80 cu ft sidemount cylinders with left- and right-hand DIN valves</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Eight aluminum 40 cu ft stage cylinders</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>32% Nitrox and pure oxygen, subject to confirmation by qualified staff</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Haskel oxygen booster capable of up to 3,000 psi, within equipment limits</span></li>
            </ul>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Divers should bring their own BCD, harness, regulators, computers, and other personal technical diving equipment.
            </p>
          </div>

          <div className="rounded-lg border border-border/40 bg-muted/20 p-5">
            <h3 className="text-sm font-semibold text-foreground">Dive Planning</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Technical dives on Saba are conducted in small groups with personalized planning. Experienced local knowledge helps match each dive to conditions, experience level, and the profiles you want to explore.
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Small groups</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Personalized dive planning</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Flexible scheduling when practical</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Experienced local knowledge</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Advance coordination for gas and equipment requirements</span></li>
            </ul>
          </div>

          <div className="rounded-lg border border-border/40 bg-muted/20 p-5">
            <h3 className="text-sm font-semibold text-foreground">Advance Planning Required</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Technical dives should be coordinated before arrival so the team can prepare the proper cylinders and support equipment. Contact Sea Saba in advance to discuss certifications, experience level, planned dive profiles, equipment requirements, cylinder configuration, and oxygen needs.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Sea Saba uses{" "}
              <Link href="https://www.hhssoftware.com/multideco/" target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline underline-offset-4">
                Multideco
              </Link>{" "}
              for technical dive planning.
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-lg border border-border/40 bg-muted/20 p-5">
          <h3 className="text-sm font-semibold text-foreground">Technical Diving Requirements</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Technical diving is available only to appropriately certified divers. Technical BCDs and technical regulators are not available for rental.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Three TDI courses can be arranged in advance with a qualified freelance instructor: Intro
            to Tech, Advanced Nitrox, and Decompression Procedures. See{" "}
            <Link href={`/courses#${coursesAnchors.technical}`} className="font-medium text-primary hover:underline underline-offset-4">
              TDI technical courses
            </Link>
            .
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Divers are expected to bring their own life-support equipment, including:
          </p>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Technical BCD or wing system</span></li>
            <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Regulators</span></li>
            <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Dive computers</span></li>
            <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Exposure protection</span></li>
            <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Personal accessories</span></li>
          </ul>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Sea Saba provides cylinders and oxygen support as described above.
          </p>
        </div>

        <div className="mt-5 rounded-lg border border-primary/20 bg-primary/5 p-5">
          <h3 className="text-sm font-semibold text-foreground">Planning a Technical Diving Expedition?</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Whether you&apos;re planning deep volcanic pinnacle dives, decompression dives, or CCR exploration in the Caribbean, we&apos;d be happy to discuss logistics and help determine whether Saba is the right destination for your next adventure.
          </p>
          <Button asChild variant="outline" className="mt-4">
            <Link href="/contact?interest=tdi-technical">Contact Us About Technical Diving</Link>
          </Button>
        </div>
      </section>

      {/* Emergency Preparedness */}
      <section className="mt-14 scroll-mt-40">
        <h2 className="text-xl font-semibold text-foreground">Emergency Preparedness</h2>
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div className="rounded-lg border border-border/40 bg-muted/20 p-5">
            <p className="text-sm leading-relaxed text-muted-foreground">
              Saba is well equipped to support safe recreational diving. The island has a hyperbaric chamber at the Saba Conservation Foundation facility in Fort Bay.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Sea Saba&apos;s captains and dive professionals are trained in emergency response procedures, every dive boat carries emergency oxygen and first aid equipment, and our team maintains established emergency action plans in coordination with local medical services.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              While serious diving incidents are rare, our team plans conservatively and coordinates emergency response resources with local medical services.
            </p>
          </div>
          <div className="rounded-lg border border-border/40 bg-muted/20 p-5">
            <h3 className="text-sm font-semibold text-foreground">Safety Resources</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Hyperbaric chamber on Saba</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Located at Fort Bay</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Emergency oxygen on every dive boat</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>First aid equipment onboard</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Experienced professional dive staff</span></li>
              <li className="flex items-start gap-2"><span className="text-primary">✓</span><span>Emergency action plans for all dive operations</span></li>
            </ul>
          </div>
        </div>
      </section>

      {/* Diving FAQs */}
      <section id={divingAnchors.faq} className="mt-14 scroll-mt-40">
        <JsonLd
          data={webPageJsonLd({
            path: "/diving",
            name: "Diving with Sea Saba",
            description: DIVING_PAGE_DESCRIPTION,
            author: CHAD_NUTTALL
              ? { "@id": teamMemberEntityId(CHAD_NUTTALL) }
              : { "@id": BUSINESS_ID },
            dateModified: CONTENT_REVISIONS.diving,
            mainEntityId: `${SITE_URL}/diving#faq`,
          })}
        />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "@id": `${SITE_URL}/diving#faq`,
            isPartOf: { "@id": `${SITE_URL}/diving#webpage` },
            mainEntity: DIVING_FAQS.map((faq) => ({
              "@type": "Question",
              name: faq.question,
              acceptedAnswer: {
                "@type": "Answer",
                text: jsxToText(faq.answer),
              },
            })),
          }}
        />
        <div className="flex items-center gap-3">
          <HelpCircle className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold text-foreground">Common Questions</h2>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {DIVING_FAQS.map((faq) => (
            <div key={faq.question} className="rounded-lg border border-border/40 bg-muted/20 p-4">
              <h3 className="text-sm font-semibold text-foreground">{faq.question}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Dive Insurance */}
      <div className="not-prose mt-10 flex items-start gap-3 rounded-xl border border-border/50 bg-muted/20 p-5">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <div className="flex-1">
          <p className="text-sm font-semibold text-foreground">Dive Accident Insurance Recommended</p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Sea Saba carries oxygen and first aid onboard, but we strongly recommend all divers carry
            personal dive accident insurance. Optional short-term coverage is available through DAN; check
            its terms for what is covered and when it must be purchased. Comprehensive travel insurance covering medical
            evacuation is also strongly recommended.
          </p>
          <div className="mt-4">
            <InsuranceCTAs />
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <section className="mt-20 text-center">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Ready to dive Saba?
        </h2>
        <p className="mt-3 text-base text-muted-foreground">
          Pick the trip that fits, tell us your certification, and we&apos;ll take care of the rest:
          taxi, tanks, and the route to the right sites.
        </p>
        <div className="mt-6 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <TrackedInternalButton
            size="lg"
            className="text-base font-semibold"
            href="/book"
            eventName="book_now_click"
            buttonText="Book Diving"
            buttonLocation="diving_footer_cta"
          >
            Book Diving
          </TrackedInternalButton>
          <Button asChild variant="outline" size="lg" className="text-base font-semibold">
            <Link href="/dive-sites">Explore Dive Sites</Link>
          </Button>
        </div>
        <p className="mt-5 text-sm text-muted-foreground">
          Not sure which trip fits?{" "}
          <Link href="/contact?interest=book-diving" className="font-medium text-primary hover:underline underline-offset-4">
            Ask us before you book
          </Link>
          . Arriving on your own boat? See our{" "}
          <Link href="/visiting-yachts" className="font-medium text-primary hover:underline underline-offset-4">
            yacht visitors&apos; guide
          </Link>
          .
        </p>
      </section>
    </>
  );
}


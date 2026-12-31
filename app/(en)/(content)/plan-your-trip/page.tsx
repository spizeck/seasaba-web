import { createMetadata } from "@/lib/metadata";
import {
  compactImageCredit,
  IMAGE_ATTRIBUTIONS,
  imageCaptionByUrl,
  PLAN_YOUR_TRIP_PAGE_IMAGES,
} from "@/data/image-attribution";
import { CONTENT_REVISIONS } from "@/data/content-revisions";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { FeatureImage } from "@/components/feature-image";
import { ContentAttribution } from "@/components/content-attribution";
import { Button } from "@/components/ui/button";
import { Plane, PlaneTakeoff, Ship, Helicopter, Anchor, Check, Droplets, Eye, Sun, Thermometer, Home, HelpCircle, Fish, Calendar, AlertTriangle, Bus, Ban, DollarSign, MessageCircle, Plug, Wifi, Timer, Utensils, Compass, Clock, CloudSun, Users } from "lucide-react";
import { HotelPills } from "@/components/hotel-pills";
import { InsuranceCTAs } from "@/components/insurance-ctas";
import { TrackedOutboundButton } from "@/components/tracked-outbound-button";
import { TrackedInternalButton } from "@/components/tracked-internal-button";
import { TrackedContactLink } from "@/components/tracked-contact-link";
import { PageSectionNav } from "@/components/navigation/PageSectionNav";
import { BUSINESS_ID, ImageObjectsJsonLd, JsonLd, webPageJsonLd } from "@/components/structured-data";
import { divingAnchors, partnersAnchors, planYourTripAnchors, termsAnchors } from "@/lib/anchors";
import { CONTACT, SITE_URL } from "@/lib/constants";
import { DIVE_PRODUCTS, OPERATIONS, bookingHref } from "@/data/operations";

const PLAN_PAGE_TITLE = "Plan Your Trip to Saba: Flights, Ferries & Hotels";
const PLAN_PAGE_DESCRIPTION =
  "Plan a Saba dive trip with local guidance from Sea Saba: flights and ferries, where to stay, when to visit, what to bring, and practical arrival advice.";

export const metadata = createMetadata({
  title: PLAN_PAGE_TITLE,
  description: PLAN_PAGE_DESCRIPTION,
  path: "/plan-your-trip",
});

const GOOD_TO_KNOW = [
  {
    icon: Bus,
    title: "Complimentary Taxi Shuttle",
    description: "Complimentary pickup and drop-off between your accommodation and the dive center is included for divers.",
  },
  {
    icon: Ban,
    title: "No Cruise Ships",
    description: "Quiet island atmosphere, uncrowded waters, and no mass tourism.",
  },
  {
    icon: DollarSign,
    title: "US Dollars Accepted",
    description: "US dollars are the official currency, and major credit cards are widely accepted.",
  },
  {
    icon: MessageCircle,
    title: "English Spoken Everywhere",
    description: "English is the primary language, making communication easy for international visitors.",
  },
  {
    icon: Plug,
    title: "120V US Power Outlets",
    description: "Standard US voltage and US-style outlets are used throughout the island.",
  },
  {
    icon: Droplets,
    title: "Safe Drinking Water",
    description: "Clean, safe drinking water is readily available. Saba Splash, the island's local bottling plant, provides filtered water across the island.",
  },
  {
    icon: Wifi,
    title: "Reliable Internet",
    description: "Fiber Internet and Starlink are widely available.",
  },
  {
    icon: Timer,
    title: "Short Boat Rides",
    description: "Most dive sites are 5–15 minutes from the Fort Bay Harbor.",
  },
] as const;

const FAQS = [
  {
    question: "How do I get to Saba?",
    answer: "Most visitors travel through St. Maarten and connect to Saba by Winair flight or Makana Ferry. Sea Saba is located at Fort Bay Harbor, where most dive trips depart.",
  },
  {
    question: "How many days should I stay?",
    answer: "Most divers are happiest with 5–7 days on Saba. This gives you time for multiple dive days, a weather buffer, and a chance to enjoy hiking, restaurants, and island exploring.",
  },
  {
    question: "Is Nitrox included?",
    answer: `Complimentary ${OPERATIONS.nitroxBlend} Nitrox is included for certified Nitrox divers. Please bring proof of Nitrox certification.`,
  },
  {
    question: "Do I need a rental car?",
    answer: "Not usually. Sea Saba provides transportation for scheduled dive trips, and taxis are available for restaurants, hikes, and island exploring. Some guests still prefer a rental car for extra flexibility.",
  },
  {
    question: "Is Saba crowded?",
    answer: "No. Saba has no cruise ships, no mega resorts, and very little mass tourism. The island is quiet, natural, and best suited for travelers looking for something different.",
  },
  {
    question: "Is Saba good for non-divers?",
    answer: "Yes. Hiking, restaurants, birdwatching, art workshops, glass melting, scenic views, and a relaxed island atmosphere make Saba enjoyable for non-divers too.",
  },
] as const;

export default function PlanYourTripPage() {
  return (
    <>
      <ImageObjectsJsonLd images={[...PLAN_YOUR_TRIP_PAGE_IMAGES]} />

      <PageHero
        src="/images/optimized/juancho-airport-approach-saba.webp"
        alt="Aerial view of Saba showing the dramatic approach to Juancho Airport"
        title="Plan Your Trip to Saba"
        subtitle="Everything you need to know before you arrive"
        caption={compactImageCredit(IMAGE_ATTRIBUTIONS["juancho-airport-approach-saba.webp"])}
      />

      {/* Introduction */}
      <div className="space-y-3">
        <p className="text-base leading-relaxed text-muted-foreground">
          Saba is a five-square-mile volcanic island in the Caribbean Netherlands. With no cruise ships and no large resorts, Saba offers a quiet and authentic Caribbean experience that divers consistently describe as one of their favorite destinations.
        </p>
        <p className="text-base leading-relaxed text-muted-foreground">
          As the dive operator at {OPERATIONS.harbor}, we plan guests&apos; diving around these same flight and ferry connections. This guide focuses on the practical decisions that make a Saba dive trip work, rather than generic tourism copy.
        </p>
        <p className="text-base leading-relaxed text-muted-foreground">
          Whether you&apos;re planning a week of{" "}
          <Link href="/diving" className="font-medium text-primary hover:underline underline-offset-4">diving</Link>, exploring{" "}
          <Link href="/dive-sites" className="font-medium text-primary hover:underline underline-offset-4">Saba&apos;s dive sites</Link>, taking a{" "}
          <Link href="/courses" className="font-medium text-primary hover:underline underline-offset-4">certification course</Link>, or joining us for an afternoon of{" "}
          <Link href={`#${planYourTripAnchors.snorkeling}`} className="font-medium text-primary hover:underline underline-offset-4">snorkeling</Link>, we&apos;re here to help. Once you have your travel dates, you can{" "}
          <Link href="/book" className="font-medium text-primary hover:underline underline-offset-4">check diving availability</Link>.
        </p>
        <ContentAttribution
          label="Maintained by"
          name="Sea Saba"
          href="/about"
          role={`Local dive operator at ${OPERATIONS.harbor} since ${OPERATIONS.establishedYear}`}
          updated={CONTENT_REVISIONS.planYourTrip}
        />
      </div>

      {/* On This Page */}
      <PageSectionNav
        className="mt-8"
        offset={0}
        items={[
          { id: planYourTripAnchors.gettingHere, label: "Getting Here" },
          { id: planYourTripAnchors.whenToVisit, label: "When to Visit" },
          { id: planYourTripAnchors.whereToStay, label: "Where to Stay" },
          { id: planYourTripAnchors.goodToKnow, label: "Good to Know" },
          { id: planYourTripAnchors.whatToBring, label: "What to Bring" },
          { id: planYourTripAnchors.restaurants, label: "Restaurants" },
          { id: planYourTripAnchors.experiences, label: "Things to Do" },
          { id: planYourTripAnchors.history, label: "The Island of Saba" },
          { id: planYourTripAnchors.faq, label: "FAQ" },
        ]}
      />

      {/* Getting to Saba */}
      <section id={planYourTripAnchors.gettingHere} className="mt-12 scroll-mt-40">
        <h2 className="text-xl font-semibold text-foreground">Getting to Saba</h2>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {/* Winair */}
          <div className="flex flex-col justify-between rounded-lg border border-border/60 bg-card p-6">
            <div>
              <div className="flex items-center gap-3">
                <div className="rounded-md bg-primary/10 p-2">
                  <Plane className="h-5 w-5 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">Winair</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Most visitors arrive via St. Maarten (SXM) and connect to Saba aboard Winair&apos;s iconic Twin Otter. The short flight offers one of the world&apos;s most spectacular airport approaches.
              </p>
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                <span aria-hidden="true">⭐</span>
                Most Popular Option
              </div>
              <ul className="mt-4 space-y-1.5 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-primary" />
                  Approximately 12-minute flight
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-primary" />
                  19-seat DHC-6 Twin Otter
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-primary" />
                  Multiple departures daily
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-primary" />
                  Lands at the world&apos;s shortest commercial runway
                </li>
              </ul>
            </div>
            <TrackedOutboundButton
              variant="outline"
              className="mt-6 w-full border-primary/60 text-primary hover:border-primary hover:bg-primary hover:text-white"
              href="https://www.winair.sx/"
              eventName="outbound_referral_click"
              eventParams={{ referral_type: "transportation", partner_name: "Winair", button_location: "plan_your_trip_getting_here" }}
              buttonText="Check Flight Schedule"
              aria-label="Check Flight Schedule ↗: Winair, opens in a new tab"
            >
              Check Flight Schedule ↗
            </TrackedOutboundButton>
          </div>

          {/* Makana Ferry */}
          <div className="flex flex-col justify-between rounded-lg border border-border/60 bg-card p-6">
            <div>
              <div className="flex items-center gap-3">
                <div className="rounded-md bg-primary/10 p-2">
                  <Ship className="h-5 w-5 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">Makana Ferry</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                The Makana Ferry provides a comfortable and scenic connection between St. Maarten and Saba, offering beautiful Caribbean views along the way.
              </p>
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                <span aria-hidden="true">🌊</span>
                Most Scenic Journey
              </div>
              <ul className="mt-4 space-y-1.5 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-primary" />
                  Approximately 90-minute crossing
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-primary" />
                  Air-conditioned passenger cabin
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-primary" />
                  Open sun deck
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-primary" />
                  Onboard refreshments
                </li>
              </ul>
            </div>
            <TrackedOutboundButton
              variant="outline"
              className="mt-6 w-full border-primary/60 text-primary hover:border-primary hover:bg-primary hover:text-white"
              href="https://makanaferryservice.com/"
              eventName="ferry_link_click"
              eventParams={{ referral_type: "transportation", partner_name: "Makana Ferry", button_location: "plan_your_trip_getting_here" }}
              buttonText="View Ferry Schedule"
              aria-label="View Ferry Schedule ↗: Makana, opens in a new tab"
            >
              View Ferry Schedule ↗
            </TrackedOutboundButton>
          </div>

          {/* West Indies Helicopters */}
          <div className="flex flex-col justify-between rounded-lg border border-border/60 bg-card p-6">
            <div>
              <div className="flex items-center gap-3">
                <div className="rounded-md bg-primary/10 p-2">
                  <Helicopter className="h-5 w-5 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">West Indies Helicopters</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                West Indies Helicopters offers luxury helicopter transfers from St. Maarten and St. Barths, providing the fastest and most flexible way to reach Saba.
              </p>
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                <span aria-hidden="true">⚡</span>
                Fastest &amp; Most Flexible
              </div>
              <ul className="mt-4 space-y-1.5 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-primary" />
                  Airbus H125 / AS350 helicopters
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-primary" />
                  Up to 5 passengers
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-primary" />
                  Approximately 20–25 minute flight
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-primary" />
                  Ideal for private transfers
                </li>
              </ul>
            </div>
            <TrackedOutboundButton
              variant="outline"
              className="mt-6 w-full border-primary/60 text-primary hover:border-primary hover:bg-primary hover:text-white"
              href="https://westindieshelicopters.com/"
              eventName="outbound_referral_click"
              eventParams={{ referral_type: "transportation", partner_name: "West Indies Helicopters", button_location: "plan_your_trip_getting_here" }}
              buttonText="Request Helicopter Charter"
              aria-label="Request Helicopter Charter ↗: West Indies Helicopters, opens in a new tab"
            >
              Request Helicopter Charter ↗
            </TrackedOutboundButton>
          </div>

          {/* SXM Airways */}
          <div className="flex flex-col justify-between rounded-lg border border-border/60 bg-card p-6">
            <div>
              <div className="flex items-center gap-3">
                <div className="rounded-md bg-primary/10 p-2">
                  <PlaneTakeoff className="h-5 w-5 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">SXM Airways</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                SXM Airways is a St. Maarten-based charter airline offering private and shared charter flights to Saba aboard the iconic Britten-Norman Islander, a classic Caribbean island-hopper aircraft.
              </p>
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                <span aria-hidden="true">👥</span>
                Best for Small Groups &amp; Charters
              </div>
              <ul className="mt-4 space-y-1.5 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-primary" />
                  9-seat Britten-Norman Islander
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-primary" />
                  Private and shared charter flights between St. Maarten and Saba
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-primary" />
                  Classic island-hopper experience
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-primary" />
                  Reliable regional carrier
                </li>
              </ul>
            </div>
            <TrackedOutboundButton
              variant="outline"
              className="mt-6 w-full border-primary/60 text-primary hover:border-primary hover:bg-primary hover:text-white"
              href="https://fly-sxmairways.com/"
              eventName="outbound_referral_click"
              eventParams={{ referral_type: "transportation", partner_name: "SXM Airways", button_location: "plan_your_trip_getting_here" }}
              buttonText="Book SXM Airways"
              aria-label="Book SXM Airways ↗, opens in a new tab"
            >
              Book SXM Airways ↗
            </TrackedOutboundButton>
          </div>

          {/* Visiting Yachts */}
          <div className="rounded-lg border border-border/60 bg-card p-6 sm:col-span-2">
            <div className="sm:flex sm:items-center sm:justify-between sm:gap-8">
              <div>
                <div className="flex items-center gap-3">
                  <div className="rounded-md bg-primary/10 p-2">
                    <Anchor className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground">Visiting by Yacht?</h3>
                </div>
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                  <span aria-hidden="true">⛵</span>
                  Arriving on Your Own Vessel
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  Cruising yachts and sailboats clear in at Fort Bay, a short walk from our dive
                  center. The dedicated guide covers arrival and clearance, Marine Park moorings,
                  coming ashore, and how to dive with Sea Saba while your vessel is in Saba.
                </p>
              </div>
              <Button
                asChild
                variant="outline"
                className="mt-6 w-full shrink-0 border-primary/60 text-primary hover:border-primary hover:bg-primary hover:text-white sm:mt-0 sm:w-auto"
              >
                <Link href="/visiting-yachts">Read the Yacht Guide &rarr;</Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Travel disruptions */}
        <div className="mt-6 rounded-lg border border-border/40 bg-muted/20 p-5">
          <div className="flex items-center gap-2">
            <CloudSun className="h-4 w-4 shrink-0 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">If Your Travel Plans Change</h3>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Flights and ferries between St. Maarten and Saba run reliably, but weather and
            connections occasionally shift schedules, a normal part of reaching a small
            island. If your flight is delayed, the ferry is disrupted, or you&apos;ll arrive
            later than expected,{" "}
            <Link href="/contact?interest=general" className="font-medium text-primary hover:underline underline-offset-4">
              contact us
            </Link>{" "}
            or message us on{" "}
            <TrackedContactLink
              href={CONTACT.whatsappHref}
              eventName="whatsapp_click"
              buttonText="WhatsApp: plan your trip travel disruption"
              external
              className="font-medium text-primary hover:underline underline-offset-4"
            >
              WhatsApp
            </TrackedContactLink>{" "}
            as soon as you know.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            If we cancel a trip because it isn&apos;t safe to go, you can reschedule or
            receive a refund for the affected services. Changes to your own travel plans,
            including delays caused by weather, follow the cancellation terms for what you
            booked, so travel insurance covering trip delays is strongly recommended (see{" "}
            <Link href={`#${planYourTripAnchors.whenToVisit}`} className="font-medium text-primary hover:underline underline-offset-4">
              When to Visit
            </Link>
            ). Our cancellation and rescheduling policies are on the{" "}
            <Link href={`/terms#${termsAnchors.safetyCancellations}`} className="font-medium text-primary hover:underline underline-offset-4">
              Terms page
            </Link>
            .
          </p>
        </div>

        {/* Dive-day travel timing */}
        <div className="mt-6 rounded-lg border border-border/40 bg-muted/20 p-5">
          <div className="flex items-center gap-2">
            <Timer className="h-4 w-4 shrink-0 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">Diving on Arrival or Departure Days?</h3>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            The standard boat schedule is:
          </p>
          <ul className="mt-3 grid gap-2 text-sm text-muted-foreground sm:grid-cols-3">
            <li className="rounded-md bg-background/60 px-3 py-2">
              <strong className="font-medium text-foreground">Advanced 2-Tank:</strong> taxi pickup begins {DIVE_PRODUCTS.advanced.schedule.taxiPickup}, boat departs {DIVE_PRODUCTS.advanced.schedule.departure}, returns about {DIVE_PRODUCTS.advanced.schedule.returns}
            </li>
            <li className="rounded-md bg-background/60 px-3 py-2">
              <strong className="font-medium text-foreground">Classic 2-Tank:</strong> taxi pickup begins {DIVE_PRODUCTS.classic.schedule.taxiPickup}, boat departs {DIVE_PRODUCTS.classic.schedule.departure}, returns about {DIVE_PRODUCTS.classic.schedule.returns}
            </li>
            <li className="rounded-md bg-background/60 px-3 py-2">
              <strong className="font-medium text-foreground">Afternoon 1-Tank:</strong> taxi pickup begins {DIVE_PRODUCTS.afternoon.schedule.taxiPickup}, boat departs {DIVE_PRODUCTS.afternoon.schedule.departure}, returns about {DIVE_PRODUCTS.afternoon.schedule.returns}
            </li>
          </ul>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Pickup times are when the taxi route begins, not the exact time at every accommodation. If your travel timing is tight,{" "}
            <Link href="/contact?interest=book-diving" className="font-medium text-primary hover:underline underline-offset-4">send us your arrival and departure details</Link>{" "}
            before booking. Even the short Winair hop counts as flying after diving, so review our{" "}
            <Link href={`/diving#${divingAnchors.altitudeFlying}`} className="font-medium text-primary hover:underline underline-offset-4">altitude and flying guidance</Link>{" "}
            before planning a same-day departure.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            For broader island visitor information, use{" "}
            <a href="https://www.sabatourism.com/getting-here/" target="_blank" rel="noopener noreferrer" className="rounded-md font-medium text-primary underline-offset-4 hover:underline focus-ring">
              Saba Tourism&apos;s official getting-here guide
            </a>.
          </p>
        </div>
      </section>

      {/* When to Visit */}
      <section id={planYourTripAnchors.whenToVisit} className="mt-12 scroll-mt-40">
        <h2 className="text-xl font-semibold text-foreground">When to Visit</h2>

        {/* Season cards */}
        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          {/* Dec–Apr */}
          <div className="not-prose rounded-xl border border-border/50 bg-card p-5 flex flex-col gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">December &ndash; April</p>
              <h3 className="mt-1 text-base font-semibold text-foreground">Clear Water &amp; Humpback Whales</h3>
            </div>
            <ul className="w-full space-y-2">
              {[
                "Clearest water and excellent visibility.",
                "Humpback whales frequently seen January through April.",
                "Christmas winds bring breezier conditions and occasionally rougher seas.",
                "Saba Day is the first Friday of December.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* May–Jul */}
          <div className="not-prose rounded-xl border border-border/50 bg-card p-5 flex flex-col gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">May &ndash; June</p>
              <h3 className="mt-1 text-base font-semibold text-foreground">Warm Water &amp; Fewer Crowds</h3>
            </div>
            <ul className="w-full space-y-2">
              {[
                "Warm water and reliable diving.",
                "Smaller crowds and relaxed atmosphere.",
                "Excellent time for underwater photography.",
                "Great for longer dive vacations.",
                "Generally lighter winds and comfortable sea conditions.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Aug–Nov */}
          <div className="not-prose rounded-xl border border-border/50 bg-card p-5 flex flex-col gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">July &ndash; November</p>
              <h3 className="mt-1 text-base font-semibold text-foreground">Calm Seas &amp; Island Festivals</h3>
            </div>
            <ul className="w-full space-y-2">
              {[
                "Late summer and fall often bring calm seas and excellent diving conditions when no tropical systems are nearby.",
                "July features Carnival.",
                "October features Sea & Learn.",
                "November features Rum & Lobster Fest.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Stat cards */}
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-lg border border-border/40 bg-muted/20 p-4 text-center">
            <Thermometer className="mx-auto h-5 w-5 text-primary" />
            <p className="mt-2 text-xs font-semibold text-foreground">Water Temperature</p>
            <p className="mt-1 text-xs text-muted-foreground">77&ndash;86&deg;F (25&ndash;30&deg;C)</p>
            <p className="mt-0.5 text-xs text-muted-foreground">Warm year-round, coolest in February.</p>
          </div>
          <div className="rounded-lg border border-border/40 bg-muted/20 p-4 text-center">
            <Eye className="mx-auto h-5 w-5 text-primary" />
            <p className="mt-2 text-xs font-semibold text-foreground">Visibility</p>
            <p className="mt-1 text-xs text-muted-foreground">80&ndash;100+ ft</p>
            <p className="mt-0.5 text-xs text-muted-foreground">Often exceeding 100 feet in winter.</p>
          </div>
          <div className="rounded-lg border border-border/40 bg-muted/20 p-4 text-center">
            <Fish className="mx-auto h-5 w-5 text-primary" />
            <p className="mt-2 text-xs font-semibold text-foreground">Humpback Whale Season</p>
            <p className="mt-1 text-xs text-muted-foreground">January &ndash; April</p>
          </div>
          <div className="rounded-lg border border-border/40 bg-muted/20 p-4 text-center">
            <Calendar className="mx-auto h-5 w-5 text-primary" />
            <p className="mt-2 text-xs font-semibold text-foreground">Festivals</p>
            <p className="mt-1 text-xs text-muted-foreground">July, October, November &amp; December</p>
            <p className="mt-0.5 text-xs text-muted-foreground">Carnival, Sea &amp; Learn, Rum &amp; Lobster Fest, and Saba Day.</p>
          </div>
        </div>

        {/* Travel insurance callout */}
        <div className="mt-6 rounded-xl border border-amber-200/60 bg-amber-50/50 dark:border-amber-900/40 dark:bg-amber-950/20 p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-500" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-foreground">Travel Insurance Recommended</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Because Saba is a small island served by flights and ferries, weather
                occasionally affects travel plans. We strongly recommend travel insurance
                for all visitors, regardless of season. Coverage for trip delays, weather
                disruptions, and medical emergencies provides peace of mind. Dive accident
                insurance and emergency medical evacuation coverage are also strongly recommended.
              </p>
              <div className="mt-4">
                <InsuranceCTAs />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Where to Stay */}
      <section id={planYourTripAnchors.whereToStay} className="mt-12 scroll-mt-40">
        <h2 className="text-xl font-semibold text-foreground">Where to Stay</h2>

        <FeatureImage
          src="/images/optimized/windwardside-village-saba.webp"
          caption={imageCaptionByUrl("/images/optimized/windwardside-village-saba.webp")}
          alt="Windwardside village on Saba showing traditional cottages and lush greenery"
          imageRight
          centerText
        >
          <div>
            <div className="flex items-center gap-3">
              <Home className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-semibold text-foreground">Accommodation</h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Saba offers boutique hotels, charming cottages, and private villas instead of large resorts. Whether you&apos;re looking for a full-service hotel or a quiet island retreat, every accommodation is just a short drive from Fort Bay Harbor.
            </p>
            <HotelPills />
          </div>
        </FeatureImage>

        <div className="mt-4 rounded-lg border border-border/40 bg-muted/20 px-5 py-4 text-sm text-muted-foreground">
          Select a hotel above to view photos, amenities, and a quick overview, or{" "}
          <Link href={`/partners#${partnersAnchors.whereToStay}`} className="font-medium text-primary hover:underline underline-offset-4">
            browse the broader partner directory
          </Link>
          . Need personalized advice?{" "}
          <Link href="/contact?interest=general" className="font-medium text-primary hover:underline underline-offset-4">
            Ask us
          </Link>
          . Our team is happy to recommend the perfect place to stay based on your budget, travel style, and diving plans.
        </div>
      </section>

      {/* Good to Know */}
      <section id={planYourTripAnchors.goodToKnow} className="mt-12 scroll-mt-40">
        <h2 className="text-xl font-semibold text-foreground">Good to Know</h2>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {GOOD_TO_KNOW.map((item) => (
            <div key={item.title} className="rounded-lg border border-border/40 bg-muted/20 p-4">
              <item.icon className="h-5 w-5 text-primary" />
              <h3 className="mt-2 text-sm font-semibold text-foreground">{item.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* What to Bring */}
      <section id={planYourTripAnchors.whatToBring} className="mt-12 scroll-mt-40">
        <h2 className="text-xl font-semibold text-foreground">What to Bring</h2>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div className="rounded-lg border border-border/60 bg-card p-6">
            <h3 className="text-lg font-semibold text-foreground">Required</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Certification card or digital certification
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Dive computer, required on every dive; rentals available
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Logbook or digital dive history
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Swimwear
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Towel
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Reusable water bottle
              </li>
            </ul>
          </div>
          <div className="rounded-lg border border-border/60 bg-card p-6">
            <h3 className="text-lg font-semibold text-foreground">Optional</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <Sun className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Personal dive gear
              </li>
              <li className="flex items-start gap-2">
                <Sun className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Underwater camera
              </li>
              <li className="flex items-start gap-2">
                <Sun className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Reef-safe sunscreen
              </li>
              <li className="flex items-start gap-2">
                <Sun className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Hat or light jacket for the boat ride
              </li>
              <li className="flex items-start gap-2">
                <Sun className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Dry bag
              </li>
              <li className="flex items-start gap-2">
                <Sun className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Motion sickness medication if needed
              </li>
            </ul>
            <p className="mt-4 text-xs text-muted-foreground">
              Full rental gear includes a {OPERATIONS.rentalGear.fullSet}. You can also rent a dive
              computer on its own for ${OPERATIONS.rentalGear.computerPerDayUsd} per day.
            </p>
          </div>
        </div>
      </section>

      {/* Restaurants */}
      <section id={planYourTripAnchors.restaurants} className="mt-12 scroll-mt-40">
        <div className="flex items-center gap-3">
          <Utensils className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold text-foreground">Restaurants &amp; Cafés</h2>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Saba has a small but genuinely good dining scene. Most restaurants are intimate, owner-operated, and reflect the character of the island. Because the island is small and supplies arrive by boat, menus change with availability and not every restaurant is open every night.
        </p>

        <div className="mt-5 rounded-lg border border-border/40 bg-muted/20 p-5">
          <div className="flex items-center gap-2 mb-3">
            <Clock className="h-4 w-4 text-primary shrink-0" />
            <h3 className="text-sm font-semibold text-foreground">Practical Tips</h3>
          </div>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />Reservations are strongly recommended, especially for dinner. Many restaurants are small and fill quickly.</li>
            <li className="flex items-start gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />Opening days vary and can change seasonally. Call ahead or ask your accommodation to confirm.</li>
            <li className="flex items-start gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />Most restaurants are in Windwardside, within walking distance of the main hotels.</li>
            <li className="flex items-start gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />Saba has a craft brewery: Deep Dive Brewing Co. Cold beers are available at most restaurants and the dive center after your dives.</li>
          </ul>
        </div>
        <div className="mt-8 flex flex-col gap-16 lg:gap-20">
          <FeatureImage
            src="/images/optimized/colibri-cafe-saba.webp"
            caption={imageCaptionByUrl("/images/optimized/colibri-cafe-saba.webp")}
            alt="Colibri Café on Saba serving fresh food and drinks with island views"
            imageRight
            centerText
          >
            <div>
              <h3 className="text-lg font-semibold text-foreground">Local Dining</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Saba&apos;s dining scene is as welcoming as the island itself. From fresh Lobster overlooking the Caribbean to casual cafés and cozy local favorites, you&apos;ll find a surprising variety of excellent restaurants despite the island&apos;s small size. Most are independently owned, reservations are recommended during busy periods, and nearly all are just a short drive from your accommodation or the harbor.
              </p>
            </div>
          </FeatureImage>
          <FeatureImage
            id={planYourTripAnchors.recommendedPartners}
            src="/images/optimized/island-paradise-cafe-saba.webp"
            caption={imageCaptionByUrl("/images/optimized/island-paradise-cafe-saba.webp")}
            alt="Island Paradise Cafe on Saba with Caribbean views"
            objectPosition="center 30%"
            centerText
          >
            <div>
              <h3 className="text-lg font-semibold text-foreground">Our Recommended Partners</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Looking for our favorite places to eat, stay, and explore?
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                We&apos;ve curated a collection of restaurants, accommodations, transportation providers, and local experiences that we confidently recommend to our guests. Browse our favorite local businesses to help you plan the perfect stay on Saba.
              </p>
              <Button asChild className="mt-4">
                <Link href="/partners">Explore Recommended Partners &rarr;</Link>
              </Button>
            </div>
          </FeatureImage>
        </div>
      </section>

      {/* Things to Do on Saba */}
      <section id={planYourTripAnchors.experiences} className="mt-12 scroll-mt-40">
        <div className="flex items-center gap-3">
          <Compass className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold text-foreground">Things to Do on Saba</h2>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Saba offers far more than world-class diving. Spend a day hiking through cloud forests, exploring local art galleries, snorkeling crystal-clear waters, enjoying a sunset cruise, or discovering one of the Caribbean&apos;s most unique island communities.
        </p>

        <div className="mt-5 rounded-lg border border-border/40 bg-muted/20 p-5">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">Traveling with a Non-Diver?</h3>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Saba is a rewarding destination even if you never put on a tank. While you dive,
            your companion can join the{" "}
            <Link href={`#${planYourTripAnchors.snorkeling}`} className="font-medium text-primary hover:underline underline-offset-4">
              afternoon snorkel trip
            </Link>.
            It shares the boat with the afternoon dive, so you can still spend the day on
            the water together. On land, the{" "}
            <Link href={`#${planYourTripAnchors.hiking}`} className="font-medium text-primary hover:underline underline-offset-4">
              trail network
            </Link>
            , village cafés, galleries, and craft shops fill a day easily, and a sunset
            cruise is an evening out everyone can share. For more ideas, browse our{" "}
            <Link href="/partners" className="font-medium text-primary hover:underline underline-offset-4">
              recommended partners
            </Link>
            .
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-16 lg:gap-20 object-cover brightness-110 contrast-105 saturate-110">
          <FeatureImage
            src="/images/optimized/saba-sunset-cruise.webp"
            caption={imageCaptionByUrl("/images/optimized/saba-sunset-cruise.webp")}
            alt="Guests watching the sunset from the deck of a Sea Saba boat off Saba's coast"
            centerText
            imageRight
          >
            <div>
              <h3 className="text-lg font-semibold text-foreground">Sunset Cruise</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Sea Saba offers both shared and private sunset cruises along Saba&apos;s dramatic coastline. Relax with a drink in hand as the sun sets over the Caribbean, enjoy spectacular views from the water, and experience the island from a completely different perspective. If you&apos;re bringing children under {OPERATIONS.surfaceTripConsultUnderAge}, please{" "}
                <Link href="/contact?interest=sunset-cruise" className="font-medium text-primary hover:underline underline-offset-4">check with us</Link>{" "}
                before booking. Private cruises follow our{" "}
                <Link href={`/terms#${termsAnchors.privateCharters}`} className="font-medium text-primary hover:underline underline-offset-4">private charter terms</Link>.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <TrackedInternalButton
                  href={bookingHref("sunset-cruise")}
                  eventName="book_now_click"
                  buttonText="Book a Sunset Cruise"
                  buttonLocation="plan_your_trip_sunset"
                  bookingItem="sunset-cruise"
                >
                  Book a Sunset Cruise &rarr;
                </TrackedInternalButton>
                <TrackedInternalButton
                  variant="outline"
                  href={bookingHref("private-sunset-cruise")}
                  eventName="book_now_click"
                  buttonText="Book a Private Sunset Cruise"
                  buttonLocation="plan_your_trip_sunset_private"
                  bookingItem="private-sunset-cruise"
                >
                  Book a Private Sunset Cruise &rarr;
                </TrackedInternalButton>
              </div>
            </div>
          </FeatureImage>

          <FeatureImage
            src="/images/optimized/saba-hiking-signs.webp"
            caption={imageCaptionByUrl("/images/optimized/saba-hiking-signs.webp")}
            alt="Trail signs marking hiking routes across Saba's rainforest and cloud forest"
            centerText
          >
            <div>
              <h3 id={planYourTripAnchors.hiking} className="scroll-mt-40 text-lg font-semibold text-foreground">Hiking on Saba</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Saba&apos;s award-winning trail network winds through dry coastal hillsides, lush rainforest, and misty cloud forests near the summit of Mount Scenery. Free trail maps are available.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Highlights include the climb up Mt. Scenery, the rugged Sandy Cruz Trail, and coastal walks with views of Statia, St. Kitts, and Nevis. Trails range from easy coastal strolls to strenuous rainforest hikes.
              </p>
              <Button asChild variant="outline" className="mt-4">
                <Link href="https://www.sabatourism.com/hiking" target="_blank" rel="noopener noreferrer">
                  Explore Saba Hiking Trails &rarr;
                </Link>
              </Button>
            </div>
          </FeatureImage>

          <FeatureImage
            id={planYourTripAnchors.snorkeling}
            src="/images/optimized/saba-snorkeling.webp"
            caption={imageCaptionByUrl("/images/optimized/saba-snorkeling.webp")}
            alt="Sea turtle swimming at the surface while snorkeling on Saba"
            imageRight
            centerText
          >
            <div>
              <h3 className="text-lg font-semibold text-foreground">Snorkeling</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Saba&apos;s shallow reefs are excellent for snorkeling. The afternoon snorkel trip shares the boat with the afternoon dive, so snorkelers stay at the surface while divers go deeper. No certification required.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                The trip is unguided. You need to be able to swim in ocean conditions, including waves, and be comfortable using an inflatable snorkel vest. If you&apos;re bringing children under {OPERATIONS.surfaceTripConsultUnderAge}, please{" "}
                <Link href="/contact?interest=general" className="font-medium text-primary hover:underline underline-offset-4">check with us</Link>{" "}
                before booking. Young children must bring their own properly fitted life jackets; we don&apos;t carry infant sizes.
              </p>
              <TrackedInternalButton
                className="mt-4"
                href={bookingHref("snorkel")}
                eventName="book_now_click"
                buttonText="Book a Snorkel Trip"
                buttonLocation="plan_your_trip_snorkel"
                bookingItem="snorkel"
              >
                Book a Snorkel Trip &rarr;
              </TrackedInternalButton>
            </div>
          </FeatureImage>

          <div>
            <h3 className="text-lg font-semibold text-foreground">Arts &amp; Crafts</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Saba has a vibrant community of local artisans producing handmade crafts, jewelry, glass art, pottery, and the famous Saba Lace. Many pieces are inspired by the island&apos;s marine life, volcanic landscape, and Caribbean culture.
            </p>
          </div>

          <FeatureImage
            src="/images/optimized/saba-lace.webp"
            caption={imageCaptionByUrl("/images/optimized/saba-lace.webp")}
            alt="Traditional Saba Lace, a delicate handcrafted island tradition"
            centerText
          >
            <div>
              <h3 className="text-lg font-semibold text-foreground">Saba Lace</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Saba Lace is one of the island&apos;s most recognizable traditions. This delicate needlework has been made by hand for generations and is still sold in local shops today. Each piece carries the patience and skill of the artisan who made it.
              </p>
              <TrackedInternalButton
                variant="outline"
                className="mt-4"
                href="/contact?interest=saba-lace"
                eventName="contact_click"
                buttonText="Ask Us About Saba Lace"
                buttonLocation="plan_your_trip_crafts"
              >
                Ask Us About Saba Lace &rarr;
              </TrackedInternalButton>
            </div>
          </FeatureImage>

          <FeatureImage
            src="/images/optimized/saba-beads-jewelry.webp"
            caption={imageCaptionByUrl("/images/optimized/saba-beads-jewelry.webp")}
            alt="Locally crafted jewelry inspired by Saba"
            imageRight
            centerText
          >
            <div>
              <h3 className="text-lg font-semibold text-foreground">Jewelry Making</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Local jewelers work with volcanic stone, sea glass, and silver to create pieces inspired by Saba&apos;s colors and textures. Many designs are made entirely by hand and can only be found here.
              </p>
              <TrackedInternalButton
                variant="outline"
                className="mt-4"
                href="/contact?interest=jewelry-making"
                eventName="contact_click"
                buttonText="Ask Us About Local Jewelry"
                buttonLocation="plan_your_trip_crafts"
              >
                Ask Us About Local Jewelry &rarr;
              </TrackedInternalButton>
            </div>
          </FeatureImage>

          <FeatureImage
            src="/images/optimized/saba-glass-art.webp"
            caption={imageCaptionByUrl("/images/optimized/saba-glass-art.webp")}
            alt="Glass artist shaping molten glass into handmade art"
            centerText
          >
            <div>
              <h3 className="text-lg font-semibold text-foreground">Glass Art</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Skilled artisans transform molten glass into unique handmade pieces right before your eyes. Visitors can watch the process and take home one-of-a-kind ornaments, jewelry, and art inspired by the island.
              </p>
              <TrackedInternalButton
                variant="outline"
                className="mt-4"
                href="/contact?interest=glass-art"
                eventName="contact_click"
                buttonText="Ask Us About Glass Art"
                buttonLocation="plan_your_trip_crafts"
              >
                Ask Us About Glass Art &rarr;
              </TrackedInternalButton>
            </div>
          </FeatureImage>
        </div>
      </section>

      {/* Island History */}
      <section id={planYourTripAnchors.history} className="mt-12 scroll-mt-40">
        <h2 className="text-xl font-semibold text-foreground">The Island of Saba</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Saba is a five-square-mile volcanic island and Special Municipality of the Netherlands, rising dramatically from the Caribbean Sea to the 887-meter (2,910-foot) summit of Mount Scenery. Home to around 2,000 residents and almost no flat land, the island&apos;s dramatic landscape has shaped its history, culture, and way of life.
        </p>
        <div className="mt-8 flex flex-col gap-16 lg:gap-20">
          <FeatureImage
            src="/images/optimized/saba-ladder-bay.webp"
            caption={imageCaptionByUrl("/images/optimized/saba-ladder-bay.webp")}
            alt="The historic stone ladder carved into Saba's cliffs at Ladder Bay"
            imageRight
            centerText
          >
            <div className="max-w-prose">
              <h3 className="text-lg font-semibold text-foreground">The Ladder</h3>
              <div className="space-y-4">
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  Long before Saba had roads or a harbor, everyone and everything reached the island by climbing The Ladder: nearly 800 stone steps carved into the cliffs. From food to building materials, everything was carried by hand from the shoreline to the villages above.
                </p>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Today, The Ladder remains one of Saba&apos;s most important historic landmarks. The restored trail is a rewarding hike that combines history with spectacular coastal views.
                </p>
              </div>
            </div>
          </FeatureImage>
          <FeatureImage
            src="/images/optimized/saba-the-road.webp"
            caption={imageCaptionByUrl("/images/optimized/saba-the-road.webp")}
            alt="The winding road through Saba's lush green hills and traditional cottages"
            centerText
          >
            <div className="max-w-prose">
              <h3 className="text-lg font-semibold text-foreground">The Road That Couldn&apos;t Be Built</h3>
              <div className="space-y-4">
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  For generations, experts insisted Saba&apos;s steep volcanic slopes made a road impossible, earning it the nickname &quot;The Road That Couldn&apos;t Be Built.&quot; Saban engineer Josephus Lambert Hassell taught himself road construction and led the effort to connect the island&apos;s villages.
                </p>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Completed in stages during the mid-20th century, the road transformed life on Saba by linking Windwardside, The Bottom, Hell&apos;s Gate, St. Johns, and Fort Bay. Today, it is one of the Caribbean&apos;s most scenic drives and a tribute to Saban perseverance.
                </p>
              </div>
            </div>
          </FeatureImage>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-border/40 bg-muted/20 p-4">
            <h3 className="text-sm font-semibold text-foreground">A Unique Caribbean History</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Saba has been continuously inhabited since the 1640s, when Dutch settlers established the island&apos;s distinctive architecture of white-walled cottages with red roofs, a style still found throughout Windwardside and The Bottom today. The island changed hands between European powers multiple times before settling permanently under Dutch administration.
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Because the island has no natural harbor, all cargo and visitors historically arrived by small boat through Fort Bay, making Saba one of the most isolated communities in the Caribbean for centuries.
            </p>
          </div>
          <div className="rounded-lg border border-border/40 bg-muted/20 p-4">
            <h3 className="text-sm font-semibold text-foreground">Saba Today</h3>
            <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />Special Municipality of the Netherlands since 2010</li>
              <li className="flex items-start gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />No cruise ships, no casinos, no large resorts</li>
              <li className="flex items-start gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />Home to the Saba University School of Medicine</li>
              <li className="flex items-start gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />Known for artisan crafts, including Saba lace and glass-melting</li>
              <li className="flex items-start gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />The Bottom is the capital; Windwardside is the main village for tourism</li>
              <li className="flex items-start gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />Protected by the Saba Marine Park, established 1987</li>
            </ul>
          </div>
        </div>
        <p className="mt-8 text-sm text-muted-foreground">
          Many visitors leave asking how they can give something back to the island.{" "}
          <Link href="/donate" className="font-medium text-primary underline-offset-4 hover:underline">
            See ways to support Saba
          </Link>.
        </p>
      </section>

      {/* FAQ */}
      <section id={planYourTripAnchors.faq} className="mt-12 scroll-mt-40">
        <JsonLd
          data={webPageJsonLd({
            path: "/plan-your-trip",
            name: PLAN_PAGE_TITLE,
            description: PLAN_PAGE_DESCRIPTION,
            author: { "@id": BUSINESS_ID },
            dateModified: CONTENT_REVISIONS.planYourTrip,
            mainEntityId: `${SITE_URL}/plan-your-trip#faq`,
          })}
        />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "@id": `${SITE_URL}/plan-your-trip#faq`,
            isPartOf: { "@id": `${SITE_URL}/plan-your-trip#webpage` },
            mainEntity: FAQS.map((faq) => ({
              "@type": "Question",
              name: faq.question,
              acceptedAnswer: { "@type": "Answer", text: faq.answer },
            })),
          }}
        />
        <h2 className="text-xl font-semibold text-foreground">Frequently Asked Questions</h2>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {FAQS.map((faq) => (
            <div key={faq.question} className="rounded-lg border border-border/40 bg-muted/20 p-4">
              <div className="flex items-start gap-3">
                <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <h3 className="text-sm font-semibold text-foreground">{faq.question}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{faq.answer}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="mt-14 rounded-lg border border-border/40 bg-muted/20 p-8 text-center">
        <h2 className="text-xl font-semibold text-foreground">Ready for Saba?</h2>
        <p className="mt-3 text-base text-muted-foreground">
          We&apos;ll help with accommodations, transportation, and diving so you can focus on enjoying one of the Caribbean&apos;s most pristine marine parks.
        </p>
        <div className="mt-6 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <TrackedInternalButton
            size="lg"
            className="text-base font-semibold"
            href="/book"
            eventName="book_now_click"
            buttonText="Book Diving"
            buttonLocation="plan_your_trip_footer_cta"
          >
            Book Diving
          </TrackedInternalButton>
          <TrackedInternalButton
            variant="outline"
            size="lg"
            className="text-base font-semibold"
            href="/contact"
            eventName="contact_click"
            buttonText="Contact Us"
            buttonLocation="plan_your_trip_footer_cta"
          >
            Contact Us
          </TrackedInternalButton>
        </div>
      </section>
    </>
  );
}


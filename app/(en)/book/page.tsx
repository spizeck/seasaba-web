import type { Metadata } from "next";
import Link from "next/link";
import { createMetadata } from "@/lib/metadata";
import { BookingWidget } from "@/components/booking-widget";
import { planYourTripAnchors, termsAnchors } from "@/lib/anchors";
import { CheckCircle2, Fuel, MessageSquare } from "lucide-react";

interface BookPageProps {
  searchParams: Promise<{ item?: string }>;
}

export async function generateMetadata({
  searchParams,
}: BookPageProps): Promise<Metadata> {
  const params = await searchParams;
  return createMetadata({
    title: "Book Your Dive",
    description:
      "Reserve your scuba diving experience in Saba. Check availability and book dives, snorkel trips, cruises, charters, and packages online.",
    path: "/book",
    searchParams: params,
  });
}

const DISCOUNT_HIGHLIGHTS = [
  "Discounts apply automatically to consecutive Classic and Advanced 2-Tank Dive days",
  "For reservations made from January 1, 2027, each package can include one non-diving day in total. Another non-diving day ends the package, and later dive days are priced as a new package or single day",
  "Afternoon dives can be added to create triple-tank days",
  "Single afternoon dives and night dives are not discounted",
];

export default async function BookPage({ searchParams }: BookPageProps) {
  const { item } = await searchParams;
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Book Your Dive
      </h1>
      <p className="mt-4 text-base leading-relaxed text-muted-foreground">
        Check availability and reserve dives, snorkel trips, cruises, charters, or packages below.
        All bookings are processed securely through Checkfront. To arrange a course,{" "}
        <Link href="/contact?interest=course-inquiry" className="font-medium text-primary hover:underline underline-offset-4">
          contact us
        </Link>
        .
      </p>

      {/* Multi-day discounts section */}
      <section className="mt-8 rounded-lg border border-border/40 bg-muted/20 p-5">
        <h2 className="text-base font-semibold text-foreground">
          Stay Longer. Dive More. Save More.
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Most guests spend several days exploring Saba&apos;s world-famous
          pinnacles, walls, and reefs. Progressive multi-day discounts are
          automatically applied to qualifying two-tank dive packages, with
          additional savings on rental equipment.
        </p>

        <ul className="mt-3 space-y-1.5">
          {DISCOUNT_HIGHLIGHTS.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
              <span className="text-xs text-muted-foreground">{item}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          Before you book, see the{" "}
          <Link href={`/terms#${termsAnchors.multiDayPackages}`} className="font-medium text-primary hover:underline underline-offset-4">
            package rules
          </Link>
          ,{" "}
          <Link href={`/plan-your-trip#${planYourTripAnchors.snorkeling}`} className="font-medium text-primary hover:underline underline-offset-4">
            snorkeling requirements
          </Link>
          , and{" "}
          <Link href={`/terms#${termsAnchors.privateCharters}`} className="font-medium text-primary hover:underline underline-offset-4">
            private charter deposit and cancellation terms
          </Link>
          .
        </p>

        {/* Custom itinerary callout */}
        <div className="mt-4 rounded border border-border/50 bg-card px-4 py-3">
          <div className="flex items-start gap-2.5">
            <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            <div>
              <p className="text-xs font-semibold text-foreground">
                 Need a custom itinerary?
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Mix Classic and Advanced days, add a rest day, or create
                triple-tank days. Simply leave a note during booking or reply to
                your confirmation email anytime. Our team will happily adjust
                your reservation.
              </p>
            </div>
          </div>
        </div>

        {/* Fuel surcharge notice */}
        <div className="mt-4 rounded border border-border/50 bg-card px-4 py-3">
          <div className="flex items-start gap-2.5">
            <Fuel className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            <div>
              <p className="text-xs font-semibold text-foreground">
                Fuel surcharge
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                A $10 fuel surcharge currently applies once per eligible
                recreational diver, per reservation, whether you dive for a single day or
                several, to offset elevated fuel costs. The surcharge does not
                apply to courses or to local residents. Additional fees and surcharges are covered in
                our{" "}
                <Link href="/terms" className="font-medium text-primary hover:underline underline-offset-4">
                  Terms &amp; Conditions
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-8">
        {/* Keying by item forces a remount when the query param changes via
            client-side navigation, so the widget re-renders with the new
            preselection instead of showing the previous item. */}
        <BookingWidget key={item ?? "all"} item={item} />
      </div>
    </div>
  );
}

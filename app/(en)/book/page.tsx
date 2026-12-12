import type { Metadata } from "next";
import { headers } from "next/headers";
import type { ReactNode } from "react";
import Link from "next/link";
import { createMetadata } from "@/lib/metadata";
import { BookingWidget } from "@/components/booking-widget";
import { NativeBookingFlow } from "@/components/booking/native-booking-flow";
import { CheckCircle2, Fuel, MessageSquare } from "lucide-react";
import { bookingPlatformProductMap, isBookingPlatformEnabled, listBookingActivities } from "@/lib/booking-platform/client";
import { trustedClientIp } from "@/lib/client-rate-key";
import { StatePanel } from "@/components/state-panel";
import { CONTACT } from "@/lib/constants";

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
      "Reserve your scuba diving experience in Saba. Check availability, book dives, courses, and packages online.",
    path: "/book",
    searchParams: params,
  });
}

const DISCOUNT_HIGHLIGHTS = [
  "Discounts apply automatically to consecutive Classic and Advanced 2-Tank Dive days",
  "One rest day is allowed without resetting package pricing",
  "Afternoon dives can be added to create triple-tank days",
  "Single afternoon dives are not discounted",
];

export default async function BookPage({ searchParams }: BookPageProps) {
  const { item } = await searchParams;
  const nativeBookingEnabled = isBookingPlatformEnabled();

  let nativeContent: ReactNode;
  if (!nativeBookingEnabled) {
    nativeContent = null;
  } else {
    let activities = null;
    let catalogFailed = false;
    try {
      const requestHeaders = await headers();
      activities = await listBookingActivities({
        clientIp: trustedClientIp(requestHeaders),
        oidcToken: requestHeaders.get("x-vercel-oidc-token"),
      });
    } catch {
      catalogFailed = true;
    }

    if (catalogFailed || !activities) {
      nativeContent = (
        <StatePanel
          role="alert"
          title="Online booking is temporarily unavailable"
          description="We cannot reach the live booking platform right now. Please contact Sea Saba directly and we will confirm current availability for you."
        >
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={CONTACT.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground no-underline hover:bg-primary/90"
            >
              WhatsApp Us
            </a>
            <Link
              href="/contact?interest=book-diving"
              className="inline-flex h-10 items-center justify-center rounded-md border border-border bg-background px-6 text-sm font-semibold text-foreground no-underline hover:bg-accent hover:text-accent-foreground"
            >
              Contact us instead
            </Link>
          </div>
        </StatePanel>
      );
    } else {
      const productMap = bookingPlatformProductMap();
      const slugByCode = Object.fromEntries(
        Object.entries(productMap).map(([slug, code]) => [code, slug]),
      );
      const requestedCode = item ? productMap[item] : undefined;
      const requestedActivity = requestedCode
        ? activities.find((activity) => activity.code === requestedCode)
        : undefined;
      nativeContent = (
        <NativeBookingFlow
          key={item ?? "general"}
          activities={activities}
          initialProductId={requestedActivity?.productId ?? null}
          initialItemUnmapped={Boolean(item && !requestedActivity)}
          initialSlug={requestedActivity && item ? item : null}
          slugByCode={slugByCode}
        />
      );
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Book Your Dive
      </h1>
      <p className="mt-4 text-base leading-relaxed text-muted-foreground">
        {nativeBookingEnabled
          ? "Check live availability and authoritative pricing for dives, snorkeling, cruises, and multi-day itineraries below."
          : "Check availability and reserve your dives, courses, or packages below. All bookings are processed securely through Checkfront."}
      </p>

      {/* Multi-day discounts section */}
      <section className="mt-8 rounded-lg border border-border/40 bg-muted/20 p-5">
        <h2 className="text-base font-semibold text-foreground">
          Stay Longer. Dive More. Save More.
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {nativeBookingEnabled
            ? "Most guests spend several days exploring Saba's world-famous pinnacles, walls, and reefs. Qualifying multi-day pricing, fees, and payment timing are calculated by the booking platform and shown in your quote before checkout."
            : "Most guests spend several days exploring Saba's world-famous pinnacles, walls, and reefs. Progressive multi-day discounts are automatically applied to qualifying two-tank dive packages, with additional savings on rental equipment."}
        </p>

        {!nativeBookingEnabled && (
          <ul className="mt-3 space-y-1.5">
            {DISCOUNT_HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                <span className="text-xs text-muted-foreground">{item}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Custom itinerary callout */}
        <div className="mt-4 rounded border border-border/50 bg-card px-4 py-3">
          <div className="flex items-start gap-2.5">
            <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            <div>
              <p className="text-xs font-semibold text-foreground">
                 Need a custom itinerary?
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {nativeBookingEnabled
                  ? "Mix Classic and Advanced days, add a rest day, or create triple-tank days. Contact us before booking and our team will happily help shape the right reservation."
                  : "Mix Classic and Advanced days, add a rest day, or create triple-tank days. Simply leave a note during booking or reply to your confirmation email anytime. Our team will happily adjust your reservation."}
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
                {nativeBookingEnabled
                  ? "Applicable fuel surcharges and fees are calculated by the booking platform and itemized in your authoritative quote. Additional fees and surcharges are covered in our "
                  : "A $10 fuel surcharge currently applies per person, per reservation, whether you dive for a single day or several, to offset elevated fuel costs. The surcharge does not apply to local residents. Additional fees and surcharges are covered in our "}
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
        {nativeBookingEnabled ? (
          nativeContent
        ) : (
          /* Keying by item forces a remount when the query param changes via
             client-side navigation, so the widget re-renders with the new
             preselection instead of showing the previous item. */
          <BookingWidget key={item ?? "all"} item={item} />
        )}
      </div>
    </div>
  );
}

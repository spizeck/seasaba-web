"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { CalendarDays, CircleAlert, Clock3, Users } from "lucide-react";

import { BubbleLoader } from "@/components/bubble-loader";
import { StatePanel } from "@/components/state-panel";
import { Button } from "@/components/ui/button";
import { BOOKABLE_PRODUCTS, type BookableProduct } from "@/data/operations";
import { trackEvent } from "@/lib/analytics";
import type {
  BookingPlatformActivity,
  BookingPlatformDeparture,
  BookingPlatformQuote,
} from "@/lib/booking-platform/client";
import { cn } from "@/lib/utils";

const OPERATIONAL_TIME_ZONE = "America/Kralendijk";
const DEFAULT_WINDOW_DAYS = 13;
const MAX_PARTY_SIZE = 12;
const MAX_QUOTE_SERVICES = 24;

function businessDateToday(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: OPERATIONAL_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function addDays(date: string, days: number): string {
  const next = new Date(`${date}T00:00:00.000Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

function formatDate(date: string): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00.000Z`));
}

function formatTime(iso: string, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      timeZone,
    }).format(new Date(iso));
  } catch {
    return iso.slice(11, 16);
  }
}

function formatMoney(minorUnits: number, currency: string | null): string {
  if (!currency) return "Price unavailable";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(minorUnits / 100);
}

function inputClass(): string {
  return "mt-1 block min-h-11 w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground shadow-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20";
}

interface NativeBookingFlowProps {
  activities: BookingPlatformActivity[];
  initialProductId?: string | null;
  initialItemUnmapped?: boolean;
  /** Website slug requested by the customer when it resolves to this product. */
  initialSlug?: string | null;
  /** stable product code -> website slug mapping, resolved server-side */
  slugByCode: Record<string, string>;
}

interface ItineraryItem extends BookingPlatformDeparture {
  localKey: string;
}

function activityDisplayName(
  activity: BookingPlatformActivity,
  slugByCode: Record<string, string>,
): string {
  const slug = slugByCode[activity.code] as keyof typeof BOOKABLE_PRODUCTS | undefined;
  return (slug && BOOKABLE_PRODUCTS[slug]?.name) || activity.name;
}

function websiteProductForSlug(slug: string | undefined): BookableProduct | undefined {
  return (slug
    ? BOOKABLE_PRODUCTS[slug as keyof typeof BOOKABLE_PRODUCTS]
    : undefined) as BookableProduct | undefined;
}

function statusLabel(departure: BookingPlatformDeparture): string {
  if (departure.status === "AVAILABLE") return "Available";
  if (departure.status === "SOLD_OUT") return "Sold out";
  return "Unavailable";
}

export function NativeBookingFlow({
  activities,
  initialProductId = null,
  initialItemUnmapped = false,
  initialSlug = null,
  slugByCode,
}: NativeBookingFlowProps) {
  const today = businessDateToday();
  const [selectedProductId, setSelectedProductId] = useState(initialProductId ?? "");
  const [partySize, setPartySize] = useState(2);
  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(addDays(today, DEFAULT_WINDOW_DAYS));
  const [departures, setDepartures] = useState<BookingPlatformDeparture[] | null>(null);
  const [departuresLoading, setDeparturesLoading] = useState(true);
  const [departuresError, setDeparturesError] = useState<string | null>(null);
  const [itinerary, setItinerary] = useState<ItineraryItem[]>([]);
  const [quote, setQuote] = useState<BookingPlatformQuote | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [refreshCounter, setRefreshCounter] = useState(0);
  const quoteVersionRef = useRef(0);
  const activeQuoteRequestVersionRef = useRef<number | null>(null);

  const activityByProductId = useMemo(
    () => new Map(activities.map((activity) => [activity.productId, activity])),
    [activities],
  );
  const selectedActivity = activities.find((activity) => activity.productId === selectedProductId);
  const selectedSlug = selectedActivity
    ? selectedActivity.productId === initialProductId && initialSlug
      ? initialSlug
      : slugByCode[selectedActivity.code]
    : undefined;
  const selectedWebsiteProduct = websiteProductForSlug(selectedSlug);

  function beginDeparturesRefresh() {
    setDeparturesLoading(true);
    setDeparturesError(null);
  }

  useEffect(() => {
    if (!fromDate || !toDate || toDate < fromDate) return;
    let cancelled = false;
    const params = new URLSearchParams({
      from: fromDate,
      to: toDate,
      partySize: String(partySize),
    });
    if (selectedProductId) params.set("productId", selectedProductId);
    void fetch(`/api/booking/departures?${params}`)
      .then(async (response) => {
        const body = (await response.json().catch(() => null)) as {
          departures?: BookingPlatformDeparture[];
        } | null;
        if (!response.ok || !body?.departures) {
          throw new Error("unavailable");
        }
        if (!cancelled) setDepartures(body.departures);
      })
      .catch(() => {
        if (!cancelled) {
          setDepartures(null);
          setDeparturesError("Live availability is unavailable right now.");
        }
      })
      .finally(() => {
        if (!cancelled) setDeparturesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedProductId, fromDate, toDate, partySize, refreshCounter]);

  const groupedDepartures = useMemo(() => {
    const groups = new Map<string, BookingPlatformDeparture[]>();
    for (const departure of departures ?? []) {
      const existing = groups.get(departure.operationalDate) ?? [];
      existing.push(departure);
      groups.set(departure.operationalDate, existing);
    }
    return [...groups.entries()].sort(([left], [right]) => left.localeCompare(right));
  }, [departures]);

  function invalidateQuote() {
    quoteVersionRef.current += 1;
    activeQuoteRequestVersionRef.current = null;
    setQuoteLoading(false);
    setQuote(null);
    setQuoteError(null);
  }

  function addDeparture(departure: BookingPlatformDeparture) {
    setItinerary((current) => {
      if (
        current.length >= MAX_QUOTE_SERVICES ||
        current.some((item) => item.activityInstanceId === departure.activityInstanceId)
      ) {
        return current;
      }
      return [...current, { ...departure, localKey: departure.activityInstanceId }].sort((left, right) =>
        left.startAt.localeCompare(right.startAt),
      );
    });
    invalidateQuote();
  }

  function removeDeparture(activityInstanceId: string) {
    setItinerary((current) => current.filter((item) => item.activityInstanceId !== activityInstanceId));
    invalidateQuote();
  }

  async function requestQuote() {
    if (itinerary.length === 0 || quoteLoading) return;
    setQuoteLoading(true);
    setQuoteError(null);
    setQuote(null);
    const analyticsItem = selectedSlug ?? "general";
    const quoteVersion = ++quoteVersionRef.current;
    activeQuoteRequestVersionRef.current = quoteVersion;
    trackEvent("booking_quote_request", {
      booking_item: analyticsItem,
      service_count: itinerary.length,
      party_size: partySize,
    });
    try {
      const response = await fetch("/api/booking/quote", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          services: itinerary.map((item) => ({
            activityInstanceId: item.activityInstanceId,
            namedParticipants: [],
            unidentifiedCount: partySize,
          })),
        }),
      });
      const body = (await response.json().catch(() => null)) as {
        quote?: BookingPlatformQuote;
      } | null;
      if (!response.ok || !body?.quote) {
        throw new Error(response.status === 429 ? "rate_limited" : "unavailable");
      }
      if (quoteVersion !== quoteVersionRef.current) return;
      setQuote(body.quote);
      trackEvent("booking_quote_success", {
        booking_item: analyticsItem,
        service_count: itinerary.length,
        party_size: partySize,
        bookable: body.quote.bookable,
      });
    } catch (error) {
      if (quoteVersion !== quoteVersionRef.current) return;
      setQuoteError(
        error instanceof Error && error.message === "rate_limited"
          ? "Too many quote attempts. Please wait a minute and try again."
          : "We could not price this itinerary right now. Please adjust your selections or try again.",
      );
    } finally {
      if (activeQuoteRequestVersionRef.current === quoteVersion) {
        activeQuoteRequestVersionRef.current = null;
        setQuoteLoading(false);
      }
    }
  }

  const quoteRemainingAfterTodayMinorUnits = quote
    ? Math.max(0, quote.totalMinorUnits - quote.amountDueTodayMinorUnits)
    : 0;
  const quoteRequiresFullPayment = quoteRemainingAfterTodayMinorUnits === 0;
  const itineraryFull = itinerary.length >= MAX_QUOTE_SERVICES;
  const dateRangeValid = Boolean(fromDate && toDate && toDate >= fromDate);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
      <section aria-labelledby="booking-options-heading" className="rounded-lg border border-border/40 bg-card p-4 sm:p-6">
        <div className="flex items-start gap-3">
          <CalendarDays className="mt-1 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <h2 id="booking-options-heading" className="text-xl font-semibold text-foreground">
              Build your itinerary
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Choose real-time departures powered by Sea Saba&apos;s booking platform. Availability and pricing are rechecked before any reservation.
            </p>
          </div>
        </div>

        {initialItemUnmapped && (
          <div className="mt-4 rounded-md border border-border/50 bg-muted/20 p-3 text-sm text-muted-foreground" role="status">
            We could not match that experience to online inventory, so all currently bookable activities are shown.
          </div>
        )}

        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <label className="block text-sm font-medium text-foreground sm:col-span-2 xl:col-span-1">
            Activity
            <select
              className={inputClass()}
              value={selectedProductId}
              onChange={(event) => {
                beginDeparturesRefresh();
                setSelectedProductId(event.target.value);
                invalidateQuote();
              }}
            >
              <option value="">All bookable activities</option>
              {activities.map((activity) => (
                <option key={activity.productId} value={activity.productId}>
                  {activityDisplayName(activity, slugByCode)}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium text-foreground">
            First date
            <input
              className={inputClass()}
              type="date"
              min={today}
              value={fromDate}
              onChange={(event) => {
                const value = event.target.value;
                if (!value) {
                  setDepartures(null);
                  setDeparturesError("Choose a valid date range to check live availability.");
                  setDeparturesLoading(false);
                } else {
                  beginDeparturesRefresh();
                }
                setFromDate(value);
                if (value && toDate < value) setToDate(addDays(value, DEFAULT_WINDOW_DAYS));
                invalidateQuote();
              }}
            />
          </label>
          <label className="block text-sm font-medium text-foreground">
            Last date
            <input
              className={inputClass()}
              type="date"
              min={fromDate}
              value={toDate}
              onChange={(event) => {
                const value = event.target.value;
                if (!value || value < fromDate) {
                  setDepartures(null);
                  setDeparturesError("Choose a valid date range to check live availability.");
                  setDeparturesLoading(false);
                } else {
                  beginDeparturesRefresh();
                }
                setToDate(value);
                invalidateQuote();
              }}
            />
          </label>
          <label className="block text-sm font-medium text-foreground">
            Participants
            <select
              className={inputClass()}
              value={partySize}
              onChange={(event) => {
                beginDeparturesRefresh();
                setPartySize(Number(event.target.value));
                invalidateQuote();
              }}
            >
              {Array.from({ length: MAX_PARTY_SIZE }, (_, index) => index + 1).map((count) => (
                <option key={count} value={count}>
                  {count} {count === 1 ? "person" : "people"}
                </option>
              ))}
            </select>
          </label>
        </div>

        {selectedActivity && (
          <div className="mt-5 rounded-md border border-border/40 bg-muted/10 p-4" role="note" aria-label="Booking requirements and restrictions">
            <h3 className="text-sm font-semibold text-foreground">Before you book</h3>
            <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
              {selectedActivity.description && <li>{selectedActivity.description}</li>}
              {selectedWebsiteProduct?.requirement && (
                <li><span className="font-medium text-foreground">Requirement:</span> {selectedWebsiteProduct.requirement}</li>
              )}
              {selectedWebsiteProduct?.bookingNotes?.map((note) => <li key={note}>{note}</li>)}
              {selectedWebsiteProduct?.nitrox === "included" && <li>Nitrox is included for certified divers.</li>}
              {selectedWebsiteProduct?.nitrox === "required-first-dive" && <li>Nitrox certification is required for the first dive.</li>}
              {selectedWebsiteProduct?.capacity && <li>{selectedWebsiteProduct.capacity}</li>}
              <li>Final eligibility, availability, pricing, and acceptance are rechecked by the booking platform before any reservation.</li>
            </ul>
          </div>
        )}

        {selectedSlug === "sunset-cruise" || selectedSlug === "private-sunset-cruise" ? (
          <p className="mt-4 flex items-start gap-2 rounded-md bg-muted/20 p-3 text-sm text-muted-foreground">
            <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            Sunset cruise departures are timed around sunset. The exact local Saba departure time shown here is authoritative for each date.
          </p>
        ) : null}

        <div className="mt-6">
          {!dateRangeValid ? (
            <StatePanel
              title="Choose a valid date range"
              description="Enter a first and last date to check live availability. The last date must be the same as or after the first date."
            />
          ) : departuresLoading ? (
            <>
              <noscript>
                <style>{".availability-loading{display:none}"}</style>
                <div className="rounded-lg border border-border/40 bg-card p-6 text-center">
                  <h3 className="text-base font-semibold text-foreground">Live availability needs JavaScript</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Enable JavaScript to check real-time departures, or contact Sea Saba and we will confirm availability for you.
                  </p>
                  <a className="mt-4 inline-flex h-10 items-center justify-center rounded-md border border-border bg-background px-5 text-sm font-semibold text-foreground no-underline" href="/contact?interest=book-diving">
                    Contact us instead
                  </a>
                </div>
              </noscript>
              <div className="availability-loading">
                <StatePanel role="status" title="Loading live availability..." leading={<BubbleLoader size="sm" />} className="p-6" />
              </div>
            </>
          ) : departuresError ? (
            <StatePanel
              role="alert"
              title="Availability isn't loading"
              description="We cannot check live departures right now. Please try again or contact Sea Saba directly — we will never guess availability."
            >
              <div className="mt-4 flex flex-col justify-center gap-3 sm:flex-row">
                <Button variant="outline" onClick={() => { beginDeparturesRefresh(); setRefreshCounter((count) => count + 1); }}>
                  Try again
                </Button>
                <Button asChild variant="outline">
                  <Link href="/contact?interest=book-diving">Contact us instead</Link>
                </Button>
              </div>
            </StatePanel>
          ) : groupedDepartures.length === 0 ? (
            <StatePanel
              title="No departures in this date range"
              description="Try a wider range, fewer participants, or a different activity."
            />
          ) : (
            <div className="space-y-5">
              {groupedDepartures.map(([date, dayDepartures]) => (
                <section key={date} aria-labelledby={`date-${date}`} className="rounded-lg border border-border/30 bg-muted/10 p-3 sm:p-4">
                  <h3 id={`date-${date}`} className="text-sm font-semibold text-foreground">
                    {formatDate(date)}
                  </h3>
                  <div className="mt-3 grid gap-3">
                    {dayDepartures.map((departure) => {
                      const inItinerary = itinerary.some((item) => item.activityInstanceId === departure.activityInstanceId);
                      const bookable = departure.status === "AVAILABLE";
                      const departureActivity = activityByProductId.get(departure.productId);
                      const departureWebsiteProduct = websiteProductForSlug(
                        departureActivity ? slugByCode[departureActivity.code] : undefined,
                      );
                      const departureNotes = !selectedActivity && departureWebsiteProduct
                        ? [
                            departureWebsiteProduct.requirement
                              ? `Requirement: ${departureWebsiteProduct.requirement}`
                              : null,
                            ...(departureWebsiteProduct.bookingNotes ?? []),
                            departureWebsiteProduct.nitrox === "included"
                              ? "Nitrox is included for certified divers."
                              : null,
                            departureWebsiteProduct.nitrox === "required-first-dive"
                              ? "Nitrox certification is required for the first dive."
                              : null,
                            departureWebsiteProduct.capacity ?? null,
                          ].filter((note): note is string => Boolean(note))
                        : [];
                      return (
                        <article key={departure.activityInstanceId} className="flex flex-col gap-3 rounded-md border border-border/30 bg-card p-3 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="text-sm font-semibold text-foreground">{departure.productName.replace(/^PREVIEW TEST /, "")}</h4>
                              <span
                                className={cn(
                                  "rounded-full px-2 py-0.5 text-xs font-medium",
                                  bookable ? "bg-chart-2/10 text-chart-2" : "bg-muted text-muted-foreground",
                                )}
                              >
                                {statusLabel(departure)}
                              </span>
                            </div>
                            <p className="mt-1 text-sm text-muted-foreground">
                              {formatTime(departure.startAt, departure.timeZone)}–{formatTime(departure.endAt, departure.timeZone)} local Saba time
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {departure.spacesRemaining === null
                                ? "Capacity confirmed at checkout"
                                : `${Math.max(0, departure.spacesRemaining)} space${departure.spacesRemaining === 1 ? "" : "s"} currently remaining`}
                              {departure.minimumState === "PENDING" ? " · operates subject to minimum participants" : ""}
                            </p>
                            {departureNotes.length > 0 && (
                              <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                                {departureNotes.map((note) => <li key={note}>{note}</li>)}
                              </ul>
                            )}
                          </div>
                          <Button
                            type="button"
                            size="sm"
                            variant={inItinerary ? "secondary" : "default"}
                            disabled={!bookable || inItinerary || itineraryFull}
                            onClick={() => addDeparture(departure)}
                            className="min-h-11 w-full sm:w-auto"
                          >
                            {inItinerary ? "Added" : bookable ? "Add to itinerary" : statusLabel(departure)}
                          </Button>
                        </article>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      </section>

      <aside aria-labelledby="itinerary-heading" className="rounded-lg border border-border/40 bg-card p-4 sm:p-6 lg:sticky lg:top-24">
        <div className="flex items-start gap-3">
          <Users className="mt-1 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <h2 id="itinerary-heading" className="text-xl font-semibold text-foreground">
              Your itinerary
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {partySize} participant{partySize === 1 ? "" : "s"} on each selected departure
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Up to {MAX_QUOTE_SERVICES} departures can be priced together.
            </p>
          </div>
        </div>

        {itinerary.length === 0 ? (
          <div className="mt-5 rounded-md border border-dashed border-border p-4 text-sm text-muted-foreground">
            Select an available departure to begin. You can combine qualifying dive days for multi-day pricing.
          </div>
        ) : (
          <ol className="mt-5 space-y-3">
            {itinerary.map((item) => (
              <li key={item.localKey} className="rounded-md border border-border/30 bg-muted/10 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{item.productName.replace(/^PREVIEW TEST /, "")}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatDate(item.operationalDate)} · {formatTime(item.startAt, item.timeZone)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeDeparture(item.activityInstanceId)}
                    className="rounded text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ol>
        )}

        <Button
          type="button"
          className="mt-5 min-h-11 w-full"
          size="lg"
          disabled={itinerary.length === 0 || quoteLoading}
          onClick={requestQuote}
        >
          {quoteLoading ? "Checking authoritative price..." : "Check price and availability"}
        </Button>

        {quoteError && (
          <div className="mt-4 flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-foreground" role="alert">
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
            <p>{quoteError}</p>
          </div>
        )}

        {quote && (
          <section aria-labelledby="quote-heading" className="mt-5 rounded-md border border-border/40 bg-muted/10 p-4">
            <h3 id="quote-heading" className="text-base font-semibold text-foreground">
              Authoritative quote
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Priced {formatTime(quote.pricedAt, OPERATIONAL_TIME_ZONE)} local time · availability is rechecked before reservation.
            </p>
            <div className="mt-4 space-y-3">
              {quote.services.map((service) => (
                <div key={`${service.serviceIndex}-${service.activityInstanceId}`} className="border-b border-border/30 pb-3 last:border-b-0 last:pb-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-foreground">{service.productName.replace(/^PREVIEW TEST /, "")}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(service.operationalDate)} · {formatTime(service.startAt, service.timeZone)}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-foreground">
                      {formatMoney(service.subtotalMinorUnits, quote.currency)}
                    </p>
                  </div>
                  {!service.bookable && (
                    <p className="mt-1 text-xs font-medium text-destructive">
                      {service.unavailableReason === "SOLD_OUT" ? "No longer available for this party size" : "Currently unavailable online"}
                    </p>
                  )}
                </div>
              ))}
            </div>
            <dl className="mt-4 space-y-2 border-t border-border/40 pt-4 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Total</dt>
                <dd className="font-semibold text-foreground">{formatMoney(quote.totalMinorUnits, quote.currency)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">
                  {quoteRequiresFullPayment ? "Payment due today" : "Deposit payable today"}
                </dt>
                <dd className="font-medium text-foreground">{formatMoney(quote.amountDueTodayMinorUnits, quote.currency)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">
                  {quoteRequiresFullPayment
                    ? "Remaining after today's payment"
                    : `Balance due ${formatDate(quote.balanceDueDate)}`}
                </dt>
                <dd className="font-medium text-foreground">{formatMoney(quoteRemainingAfterTodayMinorUnits, quote.currency)}</dd>
              </div>
              <p className="pt-1 text-xs leading-relaxed text-muted-foreground">
                {quoteRequiresFullPayment
                  ? "Full payment is required today; there is no remaining balance."
                  : "The deposit is payable today and the remaining balance is due by the date shown."}
              </p>
            </dl>
            {quote.warnings.length > 0 && (
              <ul className="mt-3 space-y-1 text-xs text-muted-foreground" role="status">
                {quote.warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            )}
            <div className="mt-4 rounded-md bg-card p-3 text-xs leading-relaxed text-muted-foreground">
              {quote.bookable
                ? "This quote is ready for the transactional checkout step. Payment and reservation creation remain disabled in this website preview until the platform checkout contract is commissioned."
                : "One or more selections cannot currently be booked. Adjust the itinerary and request a fresh quote."}
            </div>
          </section>
        )}
      </aside>
    </div>
  );
}

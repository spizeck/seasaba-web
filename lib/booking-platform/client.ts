import "server-only";


/**
 * Server-only client for the Sea Saba booking platform's narrow public
 * booking contract. The browser never calls the booking platform directly;
 * first-party routes and server components use this module instead.
 *
 * Commercial authority stays with the platform: this client validates the
 * transport shape and fails closed, but never calculates availability,
 * prices, discounts, fees, eligibility, or payment terms.
 */

const REQUEST_TIMEOUT_MS = 10_000;

export interface BookingPlatformActivity {
  productId: string;
  code: string;
  name: string;
  description: string | null;
  qualificationDomain: string | null;
}

export interface BookingPlatformDeparture {
  activityInstanceId: string;
  productId: string;
  productName: string;
  operationalDate: string;
  startAt: string;
  endAt: string;
  timeZone: string;
  status: "AVAILABLE" | "SOLD_OUT" | "UNAVAILABLE";
  spacesRemaining: number | null;
  minimumState: "NOT_REQUIRED" | "PENDING" | "MET";
}

export interface BookingQuoteServiceInput {
  activityInstanceId: string;
  namedParticipants: Array<{ key: string; displayName: string }>;
  unidentifiedCount: number;
}

export interface BookingPlatformQuoteService {
  serviceIndex: number;
  activityInstanceId: string;
  productName: string;
  operationalDate: string;
  startAt: string;
  endAt: string;
  timeZone: string;
  bookable: boolean;
  unavailableReason: "SOLD_OUT" | "UNAVAILABLE" | null;
  lines: Array<{
    participantKey: string | null;
    participantLabel: string;
    quantity: number;
    unitAmountMinorUnits: number | null;
    totalMinorUnits: number;
  }>;
  subtotalMinorUnits: number;
}

export interface BookingPlatformQuote {
  bookable: boolean;
  currency: string | null;
  services: BookingPlatformQuoteService[];
  totalMinorUnits: number;
  depositDueMinorUnits: number;
  balanceDueMinorUnits: number;
  amountDueTodayMinorUnits: number;
  balanceDueDate: string;
  warnings: string[];
  fingerprint: string;
  pricedAt: string;
}

export class BookingPlatformError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "BookingPlatformError";
  }
}

function isLoopbackHostname(hostname: string): boolean {
  const h = hostname.toLowerCase();
  return (
    h === "localhost" ||
    h === "127.0.0.1" ||
    h === "::1" ||
    h === "[::1]" ||
    h.endsWith(".localhost")
  );
}

/** Validated booking-platform origin, or null when integration is off. */
export function bookingPlatformBaseUrl(): string | null {
  // Literal env read so scripts/check-env-vars.mjs can see it.
  const raw = process.env.BOOKING_PLATFORM_API_BASE_URL?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol === "https:") return url.origin;
    if (url.protocol === "http:" && isLoopbackHostname(url.hostname)) {
      return url.origin;
    }
    return null;
  } catch {
    return null;
  }
}

export function isBookingPlatformEnabled(): boolean {
  return bookingPlatformBaseUrl() !== null;
}

function requireBaseUrl(): string {
  const base = bookingPlatformBaseUrl();
  if (!base) {
    throw new BookingPlatformError("Booking platform is not configured");
  }
  return base;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function malformed(what: string): never {
  throw new BookingPlatformError(`Booking platform returned malformed ${what}`);
}

function stringField(value: unknown, what: string): string {
  if (typeof value !== "string" || value.length === 0) malformed(what);
  return value;
}

function nullableStringField(value: unknown, what: string): string | null {
  if (value === null) return null;
  if (typeof value !== "string") malformed(what);
  return value;
}

function numberField(value: unknown, what: string): number {
  if (typeof value !== "number" || !Number.isFinite(value)) malformed(what);
  return value;
}

function nullableNumberField(value: unknown, what: string): number | null {
  if (value === null) return null;
  return numberField(value, what);
}

function booleanField(value: unknown, what: string): boolean {
  if (typeof value !== "boolean") malformed(what);
  return value;
}

function dateField(value: unknown, what: string): string {
  const text = stringField(value, what);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) malformed(what);
  const date = new Date(`${text}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== text) {
    malformed(what);
  }
  return text;
}

function dateTimeField(value: unknown, what: string): string {
  const text = stringField(value, what);
  if (!/^\d{4}-\d{2}-\d{2}T/.test(text) || Number.isNaN(Date.parse(text))) {
    malformed(what);
  }
  return text;
}

function timeZoneField(value: unknown, what: string): string {
  const text = stringField(value, what);
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: text });
  } catch {
    malformed(what);
  }
  return text;
}

function currencyField(value: unknown, what: string): string | null {
  if (value === null) return null;
  const text = stringField(value, what);
  try {
    new Intl.NumberFormat("en-US", { style: "currency", currency: text }).format(1);
  } catch {
    malformed(what);
  }
  return text;
}

async function platformFetch(
  path: string,
  init?: RequestInit,
  options?: { clientIp?: string | null; oidcToken?: string | null },
): Promise<unknown> {
  const base = requireBaseUrl();
  let response: Response;
  try {
    response = await fetch(`${base}${path}`, {
      ...init,
      headers: {
        accept: "application/json",
        ...(options?.oidcToken
          ? { "x-vercel-trusted-oidc-idp-token": options.oidcToken }
          : {}),
        ...(init?.method === "POST"
          ? {
              "content-type": "application/json",
              // The platform's anonymous mutation contract requires a trusted
              // browser-style Origin. Server-to-server calls carry no cookies
              // or authority; this header simply satisfies that transport
              // contract while all commercial decisions remain public-safe.
              origin: base,
            }
          : {}),
        ...(options?.clientIp ? { "x-forwarded-for": options.clientIp } : {}),
        ...init?.headers,
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      cache: "no-store",
    });
  } catch {
    throw new BookingPlatformError("Booking platform is unavailable");
  }

  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    throw new BookingPlatformError(
      `Booking platform responded ${response.status}`,
      response.status,
    );
  }
  return body;
}

function toActivity(value: unknown): BookingPlatformActivity {
  if (!isObject(value)) malformed("activity");
  return {
    productId: stringField(value.productId, "activity productId"),
    code: stringField(value.code, "activity code"),
    name: stringField(value.name, "activity name"),
    description: nullableStringField(value.description, "activity description"),
    qualificationDomain: nullableStringField(
      value.qualificationDomain,
      "activity qualificationDomain",
    ),
  };
}

function toDeparture(value: unknown): BookingPlatformDeparture {
  if (!isObject(value)) malformed("departure");
  const status = value.status;
  const minimumState = value.minimumState;
  if (!["AVAILABLE", "SOLD_OUT", "UNAVAILABLE"].includes(String(status))) {
    malformed("departure status");
  }
  if (!["NOT_REQUIRED", "PENDING", "MET"].includes(String(minimumState))) {
    malformed("departure minimumState");
  }
  return {
    activityInstanceId: stringField(value.activityInstanceId, "departure activityInstanceId"),
    productId: stringField(value.productId, "departure productId"),
    productName: stringField(value.productName, "departure productName"),
    operationalDate: dateField(value.operationalDate, "departure operationalDate"),
    startAt: dateTimeField(value.startAt, "departure startAt"),
    endAt: dateTimeField(value.endAt, "departure endAt"),
    timeZone: timeZoneField(value.timeZone, "departure timeZone"),
    status: status as BookingPlatformDeparture["status"],
    spacesRemaining: nullableNumberField(value.spacesRemaining, "departure spacesRemaining"),
    minimumState: minimumState as BookingPlatformDeparture["minimumState"],
  };
}

function toQuote(value: unknown): BookingPlatformQuote {
  if (!isObject(value)) malformed("quote");
  if (!Array.isArray(value.services)) malformed("quote services");
  if (!Array.isArray(value.warnings)) malformed("quote warnings");
  return {
    bookable: booleanField(value.bookable, "quote bookable"),
    currency: currencyField(value.currency, "quote currency"),
    services: value.services.map((serviceValue): BookingPlatformQuoteService => {
      if (!isObject(serviceValue)) malformed("quote service");
      if (!Array.isArray(serviceValue.lines)) malformed("quote service lines");
      const unavailableReason = serviceValue.unavailableReason;
      if (
        unavailableReason !== null &&
        !["SOLD_OUT", "UNAVAILABLE"].includes(String(unavailableReason))
      ) {
        malformed("quote service unavailableReason");
      }
      return {
        serviceIndex: numberField(serviceValue.serviceIndex, "quote serviceIndex"),
        activityInstanceId: stringField(serviceValue.activityInstanceId, "quote activityInstanceId"),
        productName: stringField(serviceValue.productName, "quote productName"),
        operationalDate: dateField(serviceValue.operationalDate, "quote operationalDate"),
        startAt: dateTimeField(serviceValue.startAt, "quote startAt"),
        endAt: dateTimeField(serviceValue.endAt, "quote endAt"),
        timeZone: timeZoneField(serviceValue.timeZone, "quote timeZone"),
        bookable: booleanField(serviceValue.bookable, "quote bookable"),
        unavailableReason: unavailableReason as BookingPlatformQuoteService["unavailableReason"],
        lines: serviceValue.lines.map((lineValue) => {
          if (!isObject(lineValue)) malformed("quote line");
          return {
            participantKey: nullableStringField(lineValue.participantKey, "quote participantKey"),
            participantLabel: stringField(lineValue.participantLabel, "quote participantLabel"),
            quantity: numberField(lineValue.quantity, "quote quantity"),
            unitAmountMinorUnits: nullableNumberField(
              lineValue.unitAmountMinorUnits,
              "quote unitAmountMinorUnits",
            ),
            totalMinorUnits: numberField(lineValue.totalMinorUnits, "quote totalMinorUnits"),
          };
        }),
        subtotalMinorUnits: numberField(serviceValue.subtotalMinorUnits, "quote subtotal"),
      };
    }),
    totalMinorUnits: numberField(value.totalMinorUnits, "quote total"),
    depositDueMinorUnits: numberField(value.depositDueMinorUnits, "quote deposit"),
    balanceDueMinorUnits: numberField(value.balanceDueMinorUnits, "quote balance"),
    amountDueTodayMinorUnits: numberField(value.amountDueTodayMinorUnits, "quote amount due"),
    balanceDueDate: dateField(value.balanceDueDate, "quote balanceDueDate"),
    warnings: value.warnings.map((warning) => stringField(warning, "quote warning")),
    fingerprint: stringField(value.fingerprint, "quote fingerprint"),
    pricedAt: dateTimeField(value.pricedAt, "quote pricedAt"),
  };
}

export async function listBookingActivities(
  options?: { clientIp?: string | null; oidcToken?: string | null },
): Promise<BookingPlatformActivity[]> {
  const body = await platformFetch("/api/public/catalog", undefined, options);
  if (!isObject(body) || !Array.isArray(body.activities)) malformed("catalog");
  return body.activities.map(toActivity);
}

export async function listBookingDepartures(
  params: {
    productId?: string;
    from: string;
    to: string;
    partySize: number;
  },
  options?: { clientIp?: string | null; oidcToken?: string | null },
): Promise<BookingPlatformDeparture[]> {
  const search = new URLSearchParams({
    from: params.from,
    to: params.to,
    partySize: String(params.partySize),
  });
  if (params.productId) search.set("productId", params.productId);
  const body = await platformFetch(`/api/public/departures?${search}`, undefined, options);
  if (!isObject(body) || !Array.isArray(body.departures)) malformed("departures");
  return body.departures.map(toDeparture);
}

export async function quoteBooking(
  services: BookingQuoteServiceInput[],
  options?: { clientIp?: string | null; oidcToken?: string | null },
): Promise<BookingPlatformQuote> {
  const body = await platformFetch(
    "/api/public/booking/quote",
    {
      method: "POST",
      body: JSON.stringify({ services }),
    },
    options,
  );
  if (!isObject(body) || !isObject(body.quote)) malformed("quote response");
  return toQuote(body.quote);
}

/** Website-slug -> stable platform product-code mapping, server-only JSON. */
export function bookingPlatformProductMap(): Record<string, string> {
  // Literal env read so scripts/check-env-vars.mjs can see it.
  const raw = process.env.BOOKING_PLATFORM_PRODUCT_MAP?.trim();
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isObject(parsed)) return {};
    const out: Record<string, string> = {};
    for (const [slug, code] of Object.entries(parsed)) {
      if (/^[a-z0-9-]+$/.test(slug) && typeof code === "string" && /^[a-z0-9-]+$/.test(code)) {
        out[slug] = code;
      }
    }
    return out;
  } catch {
    return {};
  }
}

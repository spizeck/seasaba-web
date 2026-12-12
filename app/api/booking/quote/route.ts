import { NextResponse, type NextRequest } from "next/server";

import { trustedClientIp } from "@/lib/client-rate-key";
import { firstPartyBrowserRequestAllowed } from "@/lib/booking-platform/browser-boundary";
import { readBoundedJson } from "@/lib/read-bounded-json";
import {
  BookingPlatformError,
  quoteBooking,
  type BookingQuoteServiceInput,
} from "@/lib/booking-platform/client";

export const dynamic = "force-dynamic";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const KEY_RE = /^[a-zA-Z0-9_-]{1,40}$/;
const MAX_SERVICES = 24;
const MAX_PARTY_SIZE = 64;
const MAX_QUOTE_BODY_BYTES = 8192;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function jsonError(status: number, error: string) {
  return NextResponse.json(
    { error },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

function parseServices(value: unknown): BookingQuoteServiceInput[] | null {
  if (!Array.isArray(value) || value.length < 1 || value.length > MAX_SERVICES) return null;
  const seen = new Set<string>();
  const services: BookingQuoteServiceInput[] = [];
  for (const item of value) {
    if (!isObject(item)) return null;
    if (typeof item.activityInstanceId !== "string" || !UUID_RE.test(item.activityInstanceId)) return null;
    if (seen.has(item.activityInstanceId)) return null;
    seen.add(item.activityInstanceId);
    if (!Array.isArray(item.namedParticipants) || item.namedParticipants.length > MAX_PARTY_SIZE) return null;
    const unidentifiedCount = item.unidentifiedCount;
    if (typeof unidentifiedCount !== "number" || !Number.isInteger(unidentifiedCount) || unidentifiedCount < 0 || unidentifiedCount > MAX_PARTY_SIZE) return null;
    const namedParticipants: Array<{ key: string; displayName: string }> = [];
    const keys = new Set<string>();
    for (const participant of item.namedParticipants) {
      if (!isObject(participant)) return null;
      if (typeof participant.key !== "string" || !KEY_RE.test(participant.key) || keys.has(participant.key)) return null;
      if (typeof participant.displayName !== "string" || participant.displayName.trim().length < 1 || participant.displayName.length > 120) return null;
      keys.add(participant.key);
      namedParticipants.push({ key: participant.key, displayName: participant.displayName.trim() });
    }
    if (namedParticipants.length + unidentifiedCount < 1) return null;
    if (namedParticipants.length + unidentifiedCount > MAX_PARTY_SIZE) return null;
    services.push({
      activityInstanceId: item.activityInstanceId,
      namedParticipants,
      unidentifiedCount,
    });
  }
  return services;
}

export async function POST(request: NextRequest) {
  if (!firstPartyBrowserRequestAllowed(request)) {
    return jsonError(403, "invalid_origin");
  }
  const bounded = await readBoundedJson(request, MAX_QUOTE_BODY_BYTES);
  if (!bounded.ok) {
    return jsonError(bounded.reason === "too_large" ? 413 : 400, "invalid_request");
  }
  const body: unknown = bounded.body;
  if (!isObject(body)) return jsonError(400, "invalid_request");
  const services = parseServices(body.services);
  if (!services) return jsonError(400, "invalid_request");

  try {
    const quote = await quoteBooking(services, {
      clientIp: trustedClientIp(request.headers),
      oidcToken: request.headers.get("x-vercel-oidc-token"),
    });
    return NextResponse.json(
      { quote },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    const platformStatus = error instanceof BookingPlatformError ? error.status : undefined;
    const status = platformStatus && [400, 404, 409, 429].includes(platformStatus) ? platformStatus : 503;
    return jsonError(status, status === 429 ? "rate_limited" : status === 503 ? "booking_unavailable" : "booking_changed");
  }
}

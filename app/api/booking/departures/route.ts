import { NextResponse, type NextRequest } from "next/server";

import { trustedClientIp } from "@/lib/client-rate-key";
import { firstPartyBrowserRequestAllowed } from "@/lib/booking-platform/browser-boundary";
import {
  BookingPlatformError,
  listBookingDepartures,
} from "@/lib/booking-platform/client";

export const dynamic = "force-dynamic";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_DEPARTURE_WINDOW_DAYS = 62;

function validDate(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function jsonError(status: number, error: string) {
  return NextResponse.json(
    { error },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

export async function GET(request: NextRequest) {
  if (!firstPartyBrowserRequestAllowed(request)) {
    return jsonError(403, "invalid_origin");
  }
  const params = request.nextUrl.searchParams;
  const productId = params.get("productId") ?? undefined;
  const from = params.get("from") ?? "";
  const to = params.get("to") ?? "";
  const partySize = Number(params.get("partySize") ?? "1");

  if (
    (productId && !UUID_RE.test(productId)) ||
    !validDate(from) ||
    !validDate(to) ||
    to < from ||
    (Date.parse(`${to}T00:00:00.000Z`) - Date.parse(`${from}T00:00:00.000Z`)) / 86400000 >
      MAX_DEPARTURE_WINDOW_DAYS ||
    !Number.isInteger(partySize) ||
    partySize < 1 ||
    partySize > 64
  ) {
    return jsonError(400, "invalid_request");
  }

  try {
    const departures = await listBookingDepartures(
      { productId, from, to, partySize },
      {
        clientIp: trustedClientIp(request.headers),
        oidcToken: request.headers.get("x-vercel-oidc-token"),
      },
    );
    return NextResponse.json(
      { departures },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    const status = error instanceof BookingPlatformError && error.status === 400 ? 400 : 503;
    return jsonError(status, status === 400 ? "invalid_request" : "booking_unavailable");
  }
}

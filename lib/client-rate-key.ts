import "server-only";

import { createHmac } from "node:crypto";

/**
 * Per-client rate-limit identity for the anonymous POST routes that
 * forward to the contract-builder backend with one shared ingest key.
 *
 * The client IP comes from `x-real-ip`, which Vercel's edge sets on every
 * request (the same header `ipAddress()` in @vercel/functions reads); a
 * value sent by the browser is overwritten. The backend never sees the
 * raw IP: it receives a keyed hash (HMAC with the route's own ingest key)
 * in `X-Client-Id` and keys its per-client buckets on that, alongside its
 * endpoint-wide backstop. No IP -> no header -> only the global cap.
 */

export const CLIENT_ID_HEADER = "x-client-id";

const MAX_IP_LENGTH = 64;

export function trustedClientIp(headers: Headers): string | null {
  const ip = headers.get("x-real-ip")?.trim() ?? "";
  return ip && ip.length <= MAX_IP_LENGTH ? ip : null;
}

export function clientRateKey(ip: string, secret: string): string {
  return createHmac("sha256", secret)
    .update(`seasaba-web:client-rate-key:v1:${ip.toLowerCase()}`)
    .digest("hex")
    .slice(0, 32);
}

/** Headers to add to a backend request; empty when no trusted IP is known. */
export function clientIdHeaders(
  clientIp: string | null | undefined,
  secret: string,
): Record<string, string> {
  return clientIp
    ? { [CLIENT_ID_HEADER]: clientRateKey(clientIp, secret) }
    : {};
}

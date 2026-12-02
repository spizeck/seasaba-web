import { describe, expect, it } from "vitest";
import {
  CLIENT_ID_HEADER,
  clientIdHeaders,
  clientRateKey,
  trustedClientIp,
} from "@/lib/client-rate-key";

const SECRET = "test-ingest-key-0123456789abcdef";

describe("trustedClientIp", () => {
  it("reads Vercel's x-real-ip and ignores x-forwarded-for", () => {
    expect(trustedClientIp(new Headers({ "x-real-ip": " 203.0.113.7 " }))).toBe(
      "203.0.113.7",
    );
    expect(
      trustedClientIp(new Headers({ "x-forwarded-for": "198.51.100.1" })),
    ).toBeNull();
    expect(trustedClientIp(new Headers())).toBeNull();
    expect(
      trustedClientIp(new Headers({ "x-real-ip": "x".repeat(65) })),
    ).toBeNull();
  });
});

describe("clientRateKey", () => {
  it("is a stable 32-char hex digest that never contains the IP", () => {
    const key = clientRateKey("203.0.113.7", SECRET);
    expect(key).toMatch(/^[a-f0-9]{32}$/);
    expect(clientRateKey("203.0.113.7", SECRET)).toBe(key);
    expect(key).not.toContain("203");
  });

  it("separates clients and depends on the secret", () => {
    const a = clientRateKey("203.0.113.7", SECRET);
    expect(clientRateKey("203.0.113.8", SECRET)).not.toBe(a);
    expect(clientRateKey("203.0.113.7", `${SECRET}x`)).not.toBe(a);
    expect(clientRateKey("2001:DB8::1", SECRET)).toBe(
      clientRateKey("2001:db8::1", SECRET),
    );
  });
});

describe("clientIdHeaders", () => {
  it("adds X-Client-Id only when a trusted IP is known", () => {
    expect(clientIdHeaders("203.0.113.7", SECRET)).toEqual({
      [CLIENT_ID_HEADER]: clientRateKey("203.0.113.7", SECRET),
    });
    expect(clientIdHeaders(null, SECRET)).toEqual({});
    expect(clientIdHeaders(undefined, SECRET)).toEqual({});
  });
});

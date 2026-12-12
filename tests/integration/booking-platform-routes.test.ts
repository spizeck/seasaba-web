import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

import { GET as departuresGET } from "@/app/api/booking/departures/route";
import { POST as quotePOST } from "@/app/api/booking/quote/route";

const BASE = "https://platform.test";
const INSTANCE_ID = "f71d94cf-8a51-4d19-a8f3-c3e97801ec5c";
const PRODUCT_ID = "9c3f1c2a-1111-4b2c-9d3e-2f6a1b8c7d5e";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function getReq(path: string): NextRequest {
  return new NextRequest(`https://seasaba.test${path}`);
}

function postReq(body: unknown): NextRequest {
  return new NextRequest("https://seasaba.test/api/booking/quote", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn());
  vi.stubEnv("BOOKING_PLATFORM_API_BASE_URL", BASE);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("GET /api/booking/departures", () => {
  it("rejects malformed input before calling the platform", async () => {
    for (const path of [
      "/api/booking/departures?productId=bad&from=2026-12-09&to=2026-12-10",
      "/api/booking/departures?from=not-a-date&to=2026-12-10",
      "/api/booking/departures?from=2026-12-10&to=2026-12-09",
      "/api/booking/departures?from=2026-12-09&to=2026-12-10&partySize=0",
    ]) {
      const response = await departuresGET(getReq(path));
      expect(response.status).toBe(400);
    }
    expect(fetch).not.toHaveBeenCalled();
  });

  it("proxies a valid availability query without caching", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({ departures: [] }));
    const response = await departuresGET(
      getReq(`/api/booking/departures?productId=${PRODUCT_ID}&from=2026-12-09&to=2026-12-10&partySize=2`),
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toContain("no-store");
    const [url, init] = vi.mocked(fetch).mock.calls[0] as [string, RequestInit];
    expect(url).toContain(`${BASE}/api/public/departures?`);
    expect(url).toContain(`productId=${PRODUCT_ID}`);
    expect(url).toContain("from=2026-12-09");
    expect(url).toContain("to=2026-12-10");
    expect(init.cache).toBe("no-store");
  });

  it("forwards the request-scoped OIDC identity and trusted client IP upstream", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({ departures: [] }));
    const request = new NextRequest(
      "https://seasaba.test/api/booking/departures?from=2026-12-09&to=2026-12-10&partySize=2",
      { headers: { "x-real-ip": "203.0.113.10", "x-vercel-oidc-token": "request-oidc-token" } },
    );
    await departuresGET(request);
    const [, init] = vi.mocked(fetch).mock.calls[0] as [string, RequestInit];
    expect(init.headers).toMatchObject({
      "x-forwarded-for": "203.0.113.10",
      "x-vercel-trusted-oidc-idp-token": "request-oidc-token",
    });
  });

  it("returns an honest unavailable category when the platform fails", async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new Error("network down"));
    const response = await departuresGET(
      getReq("/api/booking/departures?from=2026-12-09&to=2026-12-10&partySize=2"),
    );
    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toEqual({ error: "booking_unavailable" });
  });

  it("rejects explicit cross-site browser metadata before proxying", async () => {
    const response = await departuresGET(
      new NextRequest(
        "https://seasaba.test/api/booking/departures?from=2026-12-09&to=2026-12-10&partySize=2",
        { headers: { "sec-fetch-site": "cross-site" } },
      ),
    );
    expect(response.status).toBe(403);
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe("POST /api/booking/quote", () => {
  const validService = {
    activityInstanceId: INSTANCE_ID,
    namedParticipants: [],
    unidentifiedCount: 2,
  };

  it("rejects malformed services before calling the platform", async () => {
    for (const services of [
      [],
      [{ ...validService, activityInstanceId: "not-a-uuid" }],
      [{ ...validService, unidentifiedCount: 0 }],
      [{ ...validService, unidentifiedCount: 65 }],
      [validService, validService],
    ]) {
      const response = await quotePOST(postReq({ services }));
      expect(response.status).toBe(400);
    }
    expect(fetch).not.toHaveBeenCalled();
  });

  it("proxies a valid quote intent and strips unexpected client fields", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({
      quote: {
        bookable: true,
        currency: "USD",
        services: [],
        totalMinorUnits: 0,
        depositDueMinorUnits: 0,
        balanceDueMinorUnits: 0,
        amountDueTodayMinorUnits: 0,
        balanceDueDate: "2026-12-01",
        warnings: [],
        fingerprint: "abc",
        pricedAt: "2026-12-08T00:00:00.000Z",
      },
    }));
    const response = await quotePOST(postReq({
      services: [{ ...validService, evil: "ignored" }],
      amount: 1,
    }));
    expect(response.status).toBe(200);
    const [, init] = vi.mocked(fetch).mock.calls[0] as [string, RequestInit];
    expect(JSON.parse(String(init.body))).toEqual({ services: [validService] });
  });

  it("rejects an oversized streamed body even without a truthful content length", async () => {
    const payload = JSON.stringify({
      services: [validService],
      padding: "x".repeat(9000),
    });
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new TextEncoder().encode(payload));
        controller.close();
      },
    });
    const request = new Request("https://seasaba.test/api/booking/quote", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: stream,
      duplex: "half",
    } as RequestInit & { duplex: "half" });
    const response = await quotePOST(request as NextRequest);
    expect(response.status).toBe(413);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("rejects explicit cross-site browser metadata before parsing or proxying", async () => {
    const request = new NextRequest("https://seasaba.test/api/booking/quote", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: "https://attacker.example",
      },
      body: JSON.stringify({ services: [validService] }),
    });
    const response = await quotePOST(request);
    expect(response.status).toBe(403);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("normalizes platform failures without leaking internals", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({ error: "database exploded" }, 500));
    const response = await quotePOST(postReq({ services: [validService] }));
    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toEqual({ error: "booking_unavailable" });

    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({ error: "rate" }, 429));
    const limited = await quotePOST(postReq({ services: [validService] }));
    expect(limited.status).toBe(429);
    await expect(limited.json()).resolves.toEqual({ error: "rate_limited" });
  });
});

import type { NextRequest } from "next/server";

/**
 * First-party booking routes exist for the website's own browser flow. They
 * are anonymous, but explicit cross-site browser metadata must fail closed so
 * an attacker-controlled page cannot spend a visitor's upstream rate quota.
 * Absent metadata is tolerated for older/non-browser clients; modern browsers
 * send either Sec-Fetch-Site or Origin on these requests.
 */
export function firstPartyBrowserRequestAllowed(request: NextRequest): boolean {
  const fetchSite = request.headers.get("sec-fetch-site")?.toLowerCase();
  if (
    fetchSite &&
    !["same-origin", "same-site", "none"].includes(fetchSite)
  ) {
    return false;
  }

  const origin = request.headers.get("origin");
  if (!origin) return true;
  if (origin === "null") return false;
  try {
    return new URL(origin).host.toLowerCase() === request.nextUrl.host.toLowerCase();
  } catch {
    return false;
  }
}

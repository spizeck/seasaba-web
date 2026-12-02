"use server";

import { diveLogRangeStartDate } from "@/lib/dive-log-dates";
import {
  isPublicDivingApiEnabled,
  loadDiveSitesFromApi,
  loadPublicDivesFromApi,
} from "@/lib/public-diving/client";
import { createSharedLoader } from "@/lib/public-diving/shared-load";

// Wider Dive Log ranges, loaded when a visitor asks for them (issue #325).
// Public and unauthenticated like the page itself: these accept only the
// inputs below and return the same public data the page renders. Every
// upstream page comes from the shared Next data cache (hourly), and
// identical loads on one instance are coalesced and briefly reused, so
// anonymous callers cannot force repeated multi-page upstream walks. The
// client merges these lists with the page's own list by dive id, so a
// cached wider list never hides dives the page already shows.
const HISTORY_DAYS: Record<string, number | undefined> = {
  "30": 30,
  "90": 90,
  all: undefined,
};

const sharedLoad = createSharedLoader<Awaited<ReturnType<typeof loadPublicDivesFromApi>>>({
  ttlMs: 5 * 60_000,
  maxEntries: 64,
});

export async function loadDiveLogHistory(range: string) {
  if (!isPublicDivingApiEnabled() || !Object.hasOwn(HISTORY_DAYS, range)) {
    throw new Error("Dive log history is unavailable");
  }
  const days = HISTORY_DAYS[range];
  const startDate = days === undefined ? undefined : diveLogRangeStartDate(days, Date.now());
  return sharedLoad(`range:${startDate ?? "all"}`, () => loadPublicDivesFromApi({ startDate }));
}

/**
 * All history for one dive site, for `?site=` deep links and site-filtered
 * all-time views — much smaller than full history. Returns null when no
 * site matches the name, so the caller can fall back to a full load.
 */
export async function loadDiveLogSiteHistory(siteName: string) {
  const name = typeof siteName === "string" ? siteName.trim() : "";
  if (!isPublicDivingApiEnabled() || !name || name.length > 128) {
    throw new Error("Dive log history is unavailable");
  }
  const sites = await loadDiveSitesFromApi();
  const match = sites.find((s) => s.name === name);
  if (!match) return null;
  return sharedLoad(`site:${match.siteId}`, () => loadPublicDivesFromApi({ siteId: match.siteId }));
}

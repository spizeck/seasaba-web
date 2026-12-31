/**
 * Genuine dates of the latest substantive content edit for high-value
 * informational pages. Update a date only when that page's visible guidance
 * is materially edited or reviewed against current operational facts; never
 * bump dates mechanically at build or deploy time.
 */
export const CONTENT_REVISIONS = {
  home: "2026-12-31",
  diving: "2026-12-31",
  planYourTrip: "2026-12-31",
} as const;

# Operational Facts — Source of Truth

This site communicates real operational facts (schedules, requirements,
ratios, contact details). Those facts must not drift between pages. The rule:
**centralize facts, not prose.** Typed data lives in TypeScript; each page
keeps its own wording and context.

Approved Sea Saba Canon is the authority for business policy and public facts; the website owns their presentation, not the transactional truth. During the Checkfront transition, preserve the existing booking handoff. See [the suite boundary](../AI_INSTRUCTIONS.md#suite-boundary) for Web, Booking and Ops ownership and the prohibition on administrative commands from the public website.

## Where facts live

| Source | Owns |
| --- | --- |
| `data/operations.ts` | `OPERATIONS` (founding year, recreational guide ratio, nitrox blend, harbor, refresher thresholds, junior-diver private-guide guidance, conservation fees, rental gear), `DIVE_PRODUCTS` and `CRUISE_PRODUCTS` (slugs, Checkfront ids, schedules, `diveSlots`, requirements, nitrox policy, capacity), `BOOKABLE_PRODUCTS` (combined `/book?item=` registry), `CHECKFRONT_EXTRA_ITEMS`, `CHECKFRONT_ALL_ITEM_IDS`, `INQUIRY_TYPES` (`/contact?interest=` routing plus per-inquiry `fields`/`partyLabel` driving the contact form's progressive contextual fields), `resolveBookingItem` (`/book?item=` validation) |
| `lib/constants.ts` | `SITE_*`, `BOOKING_URL`, `CONTACT` (phone/WhatsApp/email/address), `SOCIAL_LINKS`, `OG_IMAGE`, `NAV_ITEMS` |
| `lib/contact.ts` | Contact-form field limits and the inquiry email builders (subject, structured body, `mailto:` URI). The form opens the visitor's own email app addressed to `CONTACT.email` — server-side sending was removed because a common `From` address collapsed all visitors into one Respond.io contact. Direct Respond.io ingestion is deferred pending a plan upgrade; see issue #104. WhatsApp stays a client-side handoff |
| `lib/respond-io.ts` + `components/respond-io-widget.tsx` | Website Chat channel — the native Respond.io launcher (channel `451154`, public widget cId via `NEXT_PUBLIC_RESPOND_IO_CID`) injected after window load. Widget appearance, pre-chat fields, popup message, workflow routing, and launcher position are Respond.io dashboard settings (Alignment / Vertical / Horizontal Spacing), not website code — no JS writes `transform`, `right`, or `bottom` on the widget iframe; the only stylesheet positioning touch is one fixed `translate(18px, 18px) !important` nudge toward the corner (skipped for `state="widgetOpen"` at viewport widths ≤600px, where the vendor renders the panel edge-to-edge). Per-visitor identity is handled inside the widget's own iframe. `app/globals.css` also clips the launcher's transparent hit area — scoped to `data-launcher-only`, which the `lib/respond-io.ts` watcher (started by `respond-io-widget.tsx`) sets while the iframe measures launcher-sized (~90x90); the promotional prompt reuses the same `state="widgetClose"` iframe at ~330x178, so keying off `state` alone would clip the prompt. On the homepage the closed launcher (and greeting popup, same iframe) is hidden while the `[data-hero]` hero region is in view — `respond-io-widget.tsx` toggles `data-hero-in-view` on `<html>` via IntersectionObserver and `app/globals.css` hides `iframe[state="widgetClose"]`; an open conversation (`widgetOpen`) is never hidden, and other routes show the launcher normally |
| `lib/anchors.ts` | Route section ids shared by pages and `data/redirects.ts` |
| `data/donations.ts` | `DONATION_RECIPIENTS` — the code-owned registry of owner-approved organizations/causes shown on `/donate` (currently Sea & Learn Foundation and Saba Conservation Foundation, card wording pending each organization's review before publication; the page still renders an in-progress state if the registry is emptied). Recipient content is maintained here, not in sea-saba-ops. Entries link out to each organization's own site — Sea Saba never processes donations |
| `data/community-support.ts` | Community-giving program content for `/donate` — who may request support from Sea Saba, request categories, support types, review standards, and process steps. DRAFT wording pending owner review; edit there, not in the page. No dollar caps, budgets, deadlines, or funding guarantees without owner approval |
| `lib/support-request.ts` | Support-request field limits and client-side validation, plus the email/WhatsApp handoff builders (`mailto:` / `wa.me`) used as the explicit fallback when the Community Support backend can't be reached. The form's primary path is the server boundary below; do not reintroduce a shared-sender server endpoint (see issue #104) |
| `lib/community-support/` | Wire contract shared with sea-saba-ops#148 (`contract.ts` — pure, client-safe) and the server-only backend client (`server.ts` — env-gated submit; no recipient reads — donation content stays in `data/donations.ts`). See docs/COMMUNITY_SUPPORT.md |
| `app/api/support-requests/route.ts` | First-party submission boundary for the `/donate` request form: validates, rejects honeypot/oversize bodies, sanitizes the idempotency key, forwards to the backend with the server-only ingest key, and maps failures onto a safe `validation`/`rate_limited`/`unavailable` vocabulary. Never logs request bodies or applicant PII |
| `app/(en)/(content)/terms/page.tsx` | Deposit, cancellation, reschedule, refund, safety-cancellation, private charter, course, and multi-day package policy — the canonical legal terms. Reconciled against approved public Sea Saba Canon; other pages link to its `termsAnchors` sections |
| Checkfront | Live availability, bookable inventory, transactional pricing. The site intentionally shows no package or trip prices; `/book` links into Checkfront. The one rental rate shown is the standalone dive computer (see the dive-computer rule below) |

## Updating a fact

- **A product's time, requirement, or capacity:** edit its entry in
  `DIVE_PRODUCTS`. Pages and `ExperienceSelector` pick it up automatically.
- **Contact details:** edit `CONTACT` in `lib/constants.ts`. Everything —
  footer, contact page, contact delivery, privacy page, structured data —
  derives from it.
- **A new `/contact?interest=` link:** the slug must exist in
  `INQUIRY_TYPES`, or the form silently ignores it. `tests/unit/operations.test.ts`
  scans the source tree and fails on unknown slugs.
- **A new Checkfront item:** add it to `DIVE_PRODUCTS` or `CRUISE_PRODUCTS`
  (with a `/book?item=` slug) or `CHECKFRONT_EXTRA_ITEMS`, and update
  `CHECKFRONT_ALL_ITEM_IDS` in `data/operations.ts`. `/book?item=` values
  that match neither are rejected by `resolveBookingItem` — the widget shows
  the full inventory with a notice rather than handing a bogus id to
  Checkfront.

## Intentionally page-specific

- Marketing copy, descriptions, FAQ phrasing, and course/safety explanations.
- Per-dive depth chips on `/diving` (single location — wording varies by card).
- Try Scuba session times in `ExperienceSelector` (a course schedule, not a
  bookable boat product; its afternoon dive shares the Afternoon product's times).
- Course minimum ages and open-water ratios (`ageLimits` in `/courses`) —
  Sea Saba's own limits, never presented as SDI/TDI rules. Confined-water
  training follows agency standards.
- Terms/policy prose on `/terms`. Marketing pages link to it rather than
  duplicating policy rules.
- Biographical and historical details (e.g. an individual's certification
  year in `about-page-client.tsx`) even when the year matches the founding year.

## Business-owner approval required

Anything in `DIVE_PRODUCTS`, `OPERATIONS`, `CONTACT`, or the Terms page is a
real business claim. Changing a schedule, requirement, ratio, fee, or policy
wording needs owner sign-off — the code change is one line, the decision is not.

### Owner-confirmed rules

- **Safety cancellations** — when Sea Saba cancels for safety, no 5%
  administrative fee is deducted from the refund (owner-confirmed
  2026-12-29). Individual denial of participation and guest itinerary
  changes are separate cases, and force majeure wording must not override
  the safety-cancellation refund right.
- **Private charter terms** — apply to new reservations made from January 1,
  2027 where published and disclosed at booking, whatever the guest count,
  unless a separate group contract is explicitly agreed (owner-confirmed
  2026-12-29).
- **Course refunds** — deduct delivered eLearning once, then calculate the 5%
  fee on the remaining refundable balance (owner-confirmed 2026-12-29).
- **Surcharges** — the $10 fuel surcharge applies once per eligible
  recreational diver per reservation; local residents and courses are
  exempt. Existing reservations keep their base price, and may only take an
  added surcharge where law and their terms permit, with notice and
  disclosure (owner-confirmed 2026-12-29).
- **Guide ratio wording** — use `OPERATIONS.guideRatioStatement`. Exceptions
  are at management's discretion and are never advertised
  (owner-confirmed 2026-12-29).
- **Private charter capacity** — eight guests is a recommendation, not a
  limit. Keep `DIVE_PRODUCTS.private.capacity` worded that way.
- **Technical diving** — guided technical dives and three TDI courses
  (Intro to Tech, Advanced Nitrox, Decompression Procedures) are by advance
  arrangement (owner-confirmed 2026-12-29). Do not list other TDI courses.
- **Classic / Afternoon certification rule** — Scuba Diver-certified guests
  may book either product with no logged-dive minimum, but they are not
  autonomous Open Water-level divers: they require a private guide. This is
  deliberately **not** a `DIVE_PRODUCTS.requirement` value — a single
  requirement string would imply Scuba Diver divers can join the normal
  guided group autonomously. The diving page carries the wording
  "Scuba Diver minimum — private guide required" as page copy.
- **`OPERATIONS.maxRecreationalDiversPerGuide`** applies to recreational
  guided dives only (owner-confirmed). Course ratios on `/courses` are
  separate, course-specific facts.
- **Dive computers are required** for diving with Sea Saba. Full rental gear
  includes one, and a computer can be rented on its own (approved Canon). Use
  `OPERATIONS.rentalGear`; its daily rate is a deliberate exception to the
  no-prices rule. Dive package prices stay off the site.
- **Taxi pickup times** — `DIVE_PRODUCTS.*.schedule.taxiPickup` is the time
  pickups BEGIN, not a guaranteed per-guest pickup time. Guests must be
  ready by that time; actual taxi arrival varies with the route and pickup
  order. UI must never present these as exact arrival times (the
  `ExperienceSelector` timeline labels them "Be ready for taxi pickup").
- **Shared dive-day slots** — `DIVE_PRODUCTS.*.diveSlots` records which of
  the day's three dives each product covers: Advanced = Dives 1–2, Classic =
  Dives 2–3, Afternoon = Dive 3. Advanced and Classic therefore share Dive 2,
  and Classic and the afternoon dive share Dive 3 (owner-confirmed). The
  `/diving` mixed-experience section relies on this overlap.
- **Refresher guidance** — `OPERATIONS.refresher`: recommended after more
  than 1 year out of the water, generally required past roughly 3 years
  (owner-confirmed). The decision is always Sea Saba's — experience,
  comfort, conditions, and the planned dives factor in, and a private guide
  can be the alternative. Guidance, not an agency rule; don't present the
  thresholds as immutable.
- **Junior divers** — `OPERATIONS.juniorPrivateGuideRecommendedUnderAge`:
  Sea Saba particularly recommends a private guide for families diving with
  children under 12 (owner-confirmed). It is a recommendation, not a
  universal requirement — junior divers dive within the depth, supervision,
  and other limits of their certification. There is no Sea Saba-wide minimum
  age or depth rule for certified divers; training courses do have minimum
  ages (12 for advanced courses, 15 for Rescue Diver).
- **Conservation fees** — `OPERATIONS.conservationFees` (owner-confirmed
  amounts): $3/diver/dive Saba Marine Park fee + $1/diver/dive hyperbaric
  chamber contribution, presented to divers as a combined $4 per dive;
  snorkeling is $3 per person. These are externally set charges — update the
  values here if the park or chamber fund changes them rather than editing
  page copy. Do not describe the whole $4 as a Marine Park fee.

## Checkfront boundary

The website owns explanatory copy: eligibility, schedules, inclusions,
descriptions. Checkfront owns live availability, actual bookable inventory,
and prices at checkout. Do not scrape or sync Checkfront; the item ids in
`data/operations.ts` are a hand-maintained lookup for deep links only.

Owner-confirmed non-dive inventory (in `CRUISE_PRODUCTS`):

| Product | Slug | Checkfront item |
| --- | --- | --- |
| Shared Sunset Cruise | `sunset-cruise` | `247` |
| Private Sunset Cruise | `private-sunset-cruise` | `328` |

# Booking platform integration

Status: **protected-preview integration, quote-only website boundary**. The
existing Checkfront journey remains the production default until an explicit
cutover is authorized.

## Architecture

seasaba.com remains the marketing and customer-experience surface. The Sea
Saba booking platform remains the authoritative reservation engine. The
website does not duplicate inventory, vessel capacity, schedules, eligibility,
pricing tiers, multi-day discounts, fees, payment policy, or reservation
rules.

```
browser -> seasaba-web page / first-party /api/booking/*
       -> server-only lib/booking-platform/client.ts
       -> booking platform /api/public/*
```

The browser never calls the booking platform origin directly. On Vercel the
server-only client forwards the request-scoped short-lived Vercel OIDC
identity with `x-vercel-trusted-oidc-idp-token`, allowing Vercel Trusted
Sources to admit server-to-server preview traffic without sharing a static
protection bypass secret or adding a heavyweight token-helper dependency. The target platform project must explicitly trust the
`seasaba-web` project for preview-to-preview access; absence of a token or
trust rule fails closed.

The only integration configuration is server-side:

- `BOOKING_PLATFORM_API_BASE_URL` — platform deployment origin. HTTPS only,
  except loopback HTTP for local development. When unset, `/book` renders the
  existing Checkfront journey unchanged.
- `BOOKING_PLATFORM_PRODUCT_MAP` — JSON object mapping website `/book?item=`
  slugs to stable platform `Product.code` values. Mutable product display
  names are never used as integration keys.

Example disposable-preview mapping:

```json
{
  "classic": "preview-test-classic-2tank",
  "advanced": "preview-test-advanced-2tank",
  "afternoon": "preview-test-afternoon-1tank",
  "snorkel": "preview-test-snorkel-trip",
  "sunset-cruise": "preview-test-shared-sunset",
  "private-sunset-cruise": "preview-test-private-sunset"
}
```

## Public contract reused

The integration uses the platform's existing anonymous public surface:

| Capability | Platform endpoint | Website use |
| --- | --- | --- |
| Product catalog | `GET /api/public/catalog` | Server-rendered activity choices. Public `code` is the stable mapping key; `productId` is environment-specific inventory identity. |
| Availability | `GET /api/public/departures` | Proxied by `GET /api/booking/departures`; no-store; informational only. |
| Quote | `POST /api/public/booking/quote` | Proxied by `POST /api/booking/quote`; no-store; reprices the selected itinerary authoritatively and returns payment schedule facts. |
| Hold/reservation | `POST /api/public/booking/submit` | **Not commissioned in this stage**; see below. |
| Checkout/payment | platform payment invitation/Stripe flow | **Not commissioned in this stage**. |

Availability responses are never a guarantee. The quote is also informational;
the platform must re-evaluate inventory and pricing inside its locked hold
path before any future reservation is created.

## Published marketing rates and SEO

The current public catalog deliberately does **not** expose rate amounts. It
uses the presence of a published PUBLIC or generic baseline rate only as a
sellability gate, then returns stable product identity and display metadata.
There is no existing public endpoint that resolves published marketing prices
independently of a transactional quote.

Do not scrape quotes to render activity-page pricing: quotes are date- and
party-specific, uncached, rate-limited, and can include multi-day sequence or
payment timing context that is meaningless as a static marketing price. A
correct published-price contract must remain platform-owned because only the
platform can resolve effective-dated published revisions, PUBLIC/generic
channel precedence, rate-code ambiguity, exclusive-use products, participant
minima, and multi-day tier labels.

Recommended later contract: add a narrow additive catalog field or endpoint
that returns customer-safe display pricing such as integer minor units,
currency, rate code, effective window, pricing unit, and a platform-authored
label/context (for example one-day versus multi-day tier). The website should
then server-render a representative starting price with short-lived caching
and a marketing-content fallback when the platform is unavailable. Checkout,
customer details, confirmations, and arbitrary date-specific booking URLs
must remain non-indexed; canonical activity content remains on the existing
marketing pages.

That contract is not implemented in this quote-only stage because inventing a
"starting at" amount in seasaba-web would duplicate pricing policy.

## Quote input/output boundary

The website quote flow sends only departure ids and participant counts:

```json
{
  "services": [
    {
      "activityInstanceId": "uuid",
      "namedParticipants": [],
      "unidentifiedCount": 2
    }
  ]
}
```

The first-party route validates UUIDs, counts, array bounds, duplicate
participants, and duplicate departures before proxying. It strips unexpected
input rather than forwarding arbitrary objects. Platform errors are normalized
to safe customer-facing categories; raw platform errors, database details, and
staff vocabulary are never exposed.

The quote response rendered by the website contains only customer-safe public
facts: product names, dates/times/time zones, line totals, total, deposit,
balance, amount due today, balance due date, warnings, and bookability. The
platform's deposit and balance fields are the nominal schedule portions; near-term
departures can make the full total collectible today. The website therefore
presents the authoritative amount payable today and derives only the display
remainder as `total - amountDueToday`. It never invents payment policy or
independently calculates deposit terms. No internal rates, allocation
state, manifests, customer records, staff-only products, or payment internals
are requested or displayed.

## Freshness and failure behavior

Catalog, departures, and quotes are fetched with `no-store`. The planner
refetches availability when activity, date range, or party size changes and
invalidates the displayed quote whenever selections change. If the platform is
unavailable, the page says so and offers WhatsApp/contact recovery. The
website never fabricates availability or prices and never falls back silently
to stale data.

For abuse protection, first-party server code forwards Vercel's trusted
`x-real-ip` value upstream as `x-forwarded-for` when it is available. This
lets the platform apply its existing fixed-window public-endpoint limits to
the end customer rather than to the website server as one shared identity.
The first-party routes also reject explicit cross-site browser metadata,
bound availability windows and party sizes, and enforce quote request byte
caps on the actual streamed body before parsing. The browser still never
sees or handles any credential.

## Transactional work deliberately deferred

The platform already has the public submit, protected hold, payment
invitation, Stripe Checkout, webhook verification, idempotency, expiration,
and reconciliation architecture. Those contracts were not wired into the
website in this stage because the parallel allocation/composite-product work
must be available and validated before customer inventory is committed from
seasaba.com.

Concise transactional implementation plan for the separately authorized phase:

1. Gate the initial sellable scope to independently sellable products whose
   allocation semantics are settled. Keep composite/third-tank products and
   any exclusive-use vessel-sharing cases out of public checkout until issue
   #342/allocation work is merged and validated.
2. Extend the native itinerary UI with organizer contact details and any
   participant names/gear choices required by the platform submit schema.
   Website validation is only transport validation; eligibility, price,
   inventory, and acceptance remain platform decisions.
3. Add a first-party `/api/booking/submit` proxy with the same strict input,
   byte-limit, and cross-site metadata protections as the quote proxy. It
   must echo the authoritative quote fingerprint and carry a durable
   idempotency key and recovery token; it must never accept amount, currency,
   inventory, or payment facts from the browser.
4. Reuse the platform's existing public submit service. That service
   re-prices/revalidates the fingerprinted itinerary, creates or reuses
   contacts, applies the canonical proposal in one transaction, protects
   inventory with the owner-approved checkout hold, performs idempotent
   replay convergence, and returns the customer-safe booking/payment
   invitation facts.
5. Redirect the customer only to the platform-issued payment invitation URL.
   The platform payment invitation owns Stripe Checkout creation/reuse and
   exact commercial pinning. seasaba-web must not create Stripe objects or
   store Stripe secrets. A browser return from Stripe remains UX only, never
   evidence of payment.
6. Let the platform's signed Stripe webhook/reconciliation path re-fetch
   provider state, settle money exactly once, confirm the held booking through
   the canonical confirmation path, and trigger notification automation.
   Late, duplicate, out-of-order, or contradictory payment evidence remains a
   platform concern.
7. Use the platform's existing access-link, participant-completion, medical,
   guardian, waiver, and document flows for post-payment guest completion.
   Before launch, verify the active notification rules/templates actually
   deliver the correct organizer and participant `COMPLETE_DETAILS` links in
   each environment; coordinate unresolved waiver behavior with the waiver
   worker rather than recreating it in the website.
8. Verify staff operational truth in the platform: bookings, participant
   rosters, payment state, waivers/details status, and vessel/manifest views
   must come from the canonical reservation lines created by submit. No
   website-side manifest or operational copy is needed.
9. Validate the complete sandbox lifecycle before any production write:
   payment success, cancellation, expired hold, duplicate browser submit,
   retry after uncertain response, replayed/out-of-order webhooks, amount or
   currency mismatch quarantine, participant/waiver link completion, and
   staff-manifest rendering.
10. Obtain explicit owner approval for transactional activation, live
    inventory writes, real payment collection, production environment
    configuration, and the Checkfront cutover.

No new reservation engine, payment processor, webhook, database, or staff
manifest system is needed. The main missing work is careful contract wiring,
customer UX for contact/participant collection and recovery, environment
notification/access-link verification, allocation readiness for composite or
exclusive-use products, and sandbox lifecycle evidence.

## Preview commissioning

Set both variables only on protected preview deployments (or locally):

```bash
BOOKING_PLATFORM_API_BASE_URL=https://<protected-platform-preview>
BOOKING_PLATFORM_PRODUCT_MAP='{"classic":"preview-test-classic-2tank","advanced":"preview-test-advanced-2tank","afternoon":"preview-test-afternoon-1tank","snorkel":"preview-test-snorkel-trip","sunset-cruise":"preview-test-shared-sunset","private-sunset-cruise":"preview-test-private-sunset"}'
```

Do not set them in production. Production keeps Checkfront until a deliberate,
approved cutover.

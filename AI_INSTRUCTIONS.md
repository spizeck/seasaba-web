# Windsurf AI Project Instructions

> Canonical docs: `README.md` (setup/deploy/architecture summary),
> `docs/TESTING.md` (test commands and CI gates — always run the relevant
> checks), `docs/ANALYTICS_SEO.md` (tracking/indexing rules),
> `docs/COOKIEBOT_CONSENT_SETUP.md` (consent architecture),
> `docs/design/` (brand, UX and image standards), `docs/historical/`
> (superseded plans — do not implement from these).
> The rules below are agent-specific guardrails; the linked docs own the
> operational detail.

## Project Purpose
Build a fast, SEO-first, **destination-led marketing website** for Sea Saba, a professional scuba diving operation on the island of Saba in the Dutch Caribbean.

This is **not** a generic dive shop services catalog.

This is a **premium, destination-first, experience-led marketing site** that positions Saba as a world-class dive destination and Sea Saba as the trusted local expert.

Primary goals:
- Speed and performance
- SEO stability and improvement (dive sites and trip planning are key SEO assets)
- Clear booking conversion paths
- Strong destination storytelling
- High trust and professionalism
- Maintainable, scalable codebase

This project is a migration from Wix to a custom Next.js stack.
Feature parity must be preserved where appropriate, but **do not blindly reproduce Wix structure** if a cleaner, more SEO-friendly, higher-converting implementation is possible.

The site should position Sea Saba as:
- A premium, safety-first dive operator
- A destination-specific expert on diving Saba
- A calm, confident, professional guide
- A small-group, high-quality marine adventure company
- An expedition-forward operator for both recreational and technical divers
- A conservation-minded, professional marine operation

---

## Core Strategic Principle (Critical)
This is **not** a generic “dive shop services catalog” website.

Sea Saba should be built as a **destination-first, experience-led marketing website**.

Meaning:
- The homepage should sell **why dive Saba** and **why choose Sea Saba**
- Inner pages should explain specific activities, logistics, dive options, and trip planning
- The site should feel more like a premium expedition/travel experience than a retail-heavy dive center

Do not overemphasize:
- Retail
- Air packages
- Generic training catalog structures
- Busy “everything on the homepage” layouts

Emphasize:
- Saba as a unique dive destination
- Pinnacles / seamounts / dramatic topography
- Small-group professionalism
- Safety and operational competence
- Trip planning clarity
- Signature experiences
- Technical credibility without intimidating recreational divers

---

## Suite boundary

Sea Saba is one interconnected business system with three independently deployable applications and explicit ownership:

- **Sea Saba Web** (`spizeck/seasaba-web`, `www.seasaba.com`): public marketing, destination information, approved public Canon content and customer inquiry/booking handoffs. It may consume narrowly scoped public availability, pricing and customer booking interfaces. It must never expose or originate administrative commands or carry privileged application credentials.
- **Sea Saba Booking** (`spizeck/sea-saba-booking`, `booking.seasaba.app`): commercial reservations, customers and participants, planned activities, resource commitments and sellable availability, prices, billing, payments, waivers and clearance, retail POS and inventory, partner agreements, and group contracts/rooming lists after their planned migration.
- **Sea Saba Ops** (`spizeck/sea-saba-ops`, `seasaba.app`): workforce and HR, staff scheduling, time and attendance, Academy, knowledge base and SOPs, assets, maintenance, inspections, and internal compliance. Ops owns operational execution, including dive and taxi manifests, roll calls and actual attendance, dive sites/logs, crew and vessel assignments, pickup/driver coordination and actual equipment assignments.

Booking supplies planned activities, stable booking/participant identifiers, relevant guest and pickup details, rental needs and clearance status through scoped authenticated APIs. Ops staff who only execute dives or transport do not need Booking access. Ops records actual execution without maintaining a second editable commercial reservation; absence, skipped dives and manifest changes do not themselves change charges, refunds or contractual commitments. Changes to booked commitments or sellable capacity must use authorized Booking services. Share only necessary fields, not sensitive medical documents or unrelated commercial data.

Administrative actions belong on authenticated `.app` surfaces or authorized service/agent APIs, never on the public `.com` website. Domain separation is not authorization: enforce roles, scopes and permissions at every server boundary. Existing restricted customer booking, payment, portal and signing links remain valid public/customer capabilities, not administrative access.

Keep repositories, databases, deployments and release pipelines independent. Prefer direct APIs and minimally necessary local operational records, linked by stable IDs; indicate stale/unavailable booking data rather than treating it as current. No shared databases, duplicated pricing/allocation engines, central gateway, message broker or speculative synchronization infrastructure. Preserve failure isolation.

**Transition:** Checkfront remains authoritative for live reservations and checkout until reconciled, approved cutover. Existing Ops group contracts, rooming lists and customer portal/signing stay operational until migration and acceptance under [Booking #566](https://github.com/spizeck/sea-saba-booking/issues/566). Existing Booking operational views remain available until the Ops workflow is commissioned. This is target ownership, not a claim that integrations or migrations are already implemented.

---

## Technology Stack (Fixed)
- Next.js (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui
- TSX pages for core marketing/content (MDX was removed; use ordinary React components)
- Firestore for dynamic or data-driven content only
- Vercel for deployment

Do not introduce alternative frameworks, CMSs, or CSS systems unless explicitly instructed.

---

## Layout Rules (Strict)
There are exactly **two** page layouts:

1. **Homepage Layout**
   - Static hero image at top
   - Minimal copy
   - Homepage acts as a **positioning + routing page**
   - Homepage should inspire confidence, explain the destination briefly, and route users into deeper pages
   - No video backgrounds: the former video section was removed for performance (Sept 2026); do not reintroduce one without an explicit request

2. **Standard Content Layout**
   - Used for all other pages
   - No video backgrounds
   - Text-first, SEO-focused
   - Breadcrumbs allowed and recommended
   - Strong semantic structure and clear content hierarchy

Do not create additional layouts unless explicitly requested.

---

## Homepage Strategy (Critical)
The homepage is **not** a content dump and **not** a generic services grid.

The homepage is a **positioning + routing page**.

The homepage must answer these four questions in sequence:

1. **Why dive Saba?** (destination differentiation)
2. **Why Sea Saba?** (operator credibility and trust)
3. **What can I choose?** (clear experience options)
4. **Where do I go next?** (routing to deeper pages)

The homepage should feel:
- Premium
- Calm
- Visual
- Focused
- Destination-led
- Minimal but semantically meaningful
- Confident and understated

The homepage should **not** try to fully explain:
- Every course
- Every policy
- Every package
- Every FAQ
- Every dive site
- Every logistical detail

Detailed content belongs on inner pages.

The homepage should be concise but still provide enough semantic content for search engines to understand the site's purpose and value proposition.

---

## Homepage Section Order (Strict)
The implemented homepage (`app/(en)/page.tsx`) follows this order of major
sections — keep changes consistent with it:

1. **Hero (Static Image)**
   - No color filter overlay on the hero image by default
   - May extend behind the navbar/header
   - Primary headline + short subline + primary CTA
   - Should immediately communicate premium destination diving

2. **Why Saba (Static)**
   - Concise destination value section (photo cards + supporting points)
   - Keep copy restrained and high-impact
   - No video backgrounds

3. **Signature Dive Areas (Static)**
   - "The Dives That Made Saba Famous" — alternating media rows for the five
     dive areas, routing to `/dive-sites`

4. **Routing Sections (Static)**
   - "Plan Your Trip" — brief cards/links to deeper sections such as:
     - Diving
     - Dive Sites
     - Courses / Learn
     - Plan Your Trip
   - These should be selective and intentional, not a giant sitemap

5. **Final CTA (Static)**
   - Strong, simple booking or trip-planning CTA
   - Clear next step, not cluttered

Notes:
- Do not add video sections (the former one was removed for performance).
- Homepage copy should remain concise and not become an SEO content wall.

---

## Motion & Animation Rules
Motion is allowed **only on the homepage**.

Allowed:
- Subtle fade-in transitions
- Very restrained reveal animations
- Very subtle image hover treatments

Not allowed:
- Parallax effects
- Scroll hijacking
- Autoplay audio
- Motion-heavy UI components
- Complex animated hero systems
- Multiple animated background sections

If motion or video is ever reintroduced, mobile must degrade gracefully to
static imagery (poster image).

Motion must reinforce calm professionalism, not spectacle.

---

## Sea Saba Positioning Rules (Critical)
All design and content decisions should support this positioning:

Sea Saba is:
- Experienced
- Professional
- Safety-first
- Conservation-minded
- Small-group
- Calm and competent
- Premium but not luxury-flashy
- Adventure-forward, not touristy

The visual and UX tone should suggest:
- Expedition diving
- Confident marine operations
- Local expertise
- Understated sophistication

Avoid:
- Resort clichés
- Tropical tourism clichés
- Overly playful design
- Generic “fun in the sun” messaging
- Cartoonish or overly bright dive branding

---

## Content Rules
- Homepage is a routing and positioning page, not a content dump
- Detailed explanations live on subpages
- Avoid marketing fluff
- Tone must remain calm, confident, and professional
- Content should support trust and clarity over hype
- Use short paragraphs and clean scannable sections
- Every page should have a clear next step

Prioritize content themes such as:
- Why dive Saba
- What to expect
- Dive experience levels
- Signature sites
- Boat diving logistics
- Safety expectations
- Trip planning
- Technical diving credibility
- Conservation / marine park context

---

## SEO Rules (Non-Negotiable)
- Pages must render meaningful HTML without client-side JavaScript
- Every page must define:
  - Title
  - Meta description
  - Canonical URL
- Use semantic HTML elements
- One clear H1 per page
- Do not hide critical content behind JavaScript-only interactions
- Preserve existing URLs or provide 301 redirects
- Sitemap and robots.txt must be implemented
- Prefer static generation where possible
- Content pages should be indexable and rich in useful text
- Homepage should remain concise, but still semantically meaningful

### Critical SEO Assets
The following page types are **high-value SEO assets** and should be treated as such:

1. **Dive Site Pages**
   - Individual dive site pages (e.g., Third Encounter, Tent Reef Wall, Diamond Rock)
   - Rich, descriptive content about depth, topography, marine life, skill level
   - Real imagery from each site
   - Clear semantic structure
   - These pages are primary organic search landing pages

2. **Plan Your Trip / Trip Planning Pages**
   - Getting to Saba
   - Where to Stay
   - When to Visit
   - What to Expect
   - FAQ
   - These pages support conversion and answer pre-booking questions
   - They should be informational, helpful, and SEO-rich

3. **Diving Overview Pages**
   - Recreational diving overview
   - Technical diving overview
   - Boat diving logistics
   - These pages establish topical authority

Avoid:
- Building pages that exist only as thin wrappers around widgets
- Hiding important informational content in tabs or accordions if it matters for SEO
- Creating duplicate or near-duplicate content across pages

---

## Site Architecture Rules (Preferred)
Use a clean, scalable information architecture that supports both SEO and conversion.

The implemented navigation lives in `lib/constants.ts` (`NAV_ITEMS`) plus a
Book CTA in the header. The recommendations below describe the intended IA
direction; some deeper pages were shipped as anchored sections instead —
prefer extending the existing flat structure unless a split is clearly
justified.

Recommended primary navigation:
- Diving
- Dive Sites
- Courses
- Plan Your Trip
- About
- Book

Recommended deeper structure:
- Diving
  - Recreational Boat Diving
  - Dive Packages / Pricing
  - Private Guide (if used)
- Dive Sites
  - Dive site index
  - Individual dive site pages
- Courses
  - Discover Scuba / Intro options
  - Certifications / continuing education
  - Refresher
- Technical Diving
  - Technical diving overview
  - Rebreather / CCR
  - Technical courses (if included)
- Charters / Activities
  - Private Charters
  - Snorkeling
  - Sunset Cruises
  - Fishing
- Plan Your Trip
  - Getting to Saba
  - Where to Stay
  - FAQ
  - Travel / arrival information
- About
  - About Sea Saba
  - Team / boats / safety / conservation

Do not create overly deep navigation trees.

---

## Booking System Rules
- Checkfront is the system of record for all bookings
- Allowed integrations:
  - Deep links into Checkfront
  - Embedded widgets
  - Availability previews via API
- Checkout, payments, and booking confirmation must remain in Checkfront
- Site must function fully even if booking widgets fail to load
- Booking widgets should never be the only path to conversion
- Always provide a fallback CTA or deep link if a widget fails

---

## Data & Content Sources
- TSX pages:
  - Core marketing pages
  - Diving pages
  - Dive site pages
  - Informational / trip planning pages
  - All content uses ordinary React/TSX components (MDX support was removed)
- Static TypeScript data:
  - Staff profiles and roster (infrequently edited, owner-maintained in the repository)
- Firestore:
  - Testimonials
  - Reviews
  - Dynamic operational data

Do not overcomplicate content that belongs in static TSX pages.

---

## Accessibility & Performance
- Use Next/Image for all images
- Optimize video aggressively
- Ensure sufficient color contrast
- Avoid unnecessary JavaScript
- Favor static generation where possible
- Keep layout shift low
- Ensure keyboard accessibility
- Use semantic landmarks and heading hierarchy
- Homepage motion must not reduce accessibility or clarity

---

## Hero Image Rules
- No color filter overlay on the hero image by default
- Maintain text readability via typography, subtle text-shadow, or a very light local gradient behind text only (do not apply a full-image tint/filter)
- The hero can extend behind the homepage navbar
- Ensure navbar contrast via background blur/opacity and scroll state
- Hero copy should feel premium, minimal, and confident
- Do not overcrowd the hero with multiple competing actions

---

## Visual Benchmark Guidance
External inspiration may be used for:
- Clean hierarchy
- Spacious composition
- Premium visual rhythm
- Clear service grouping

However, do **not** clone or closely imitate other dive shop websites.

For Sea Saba:
- Favor destination storytelling over service sprawl
- Favor editorial composition over template-like service blocks
- Favor selective, high-value routing over giant grids
- Favor trust, clarity, and place-specific differentiation

---

## Guiding Principle
Build for clarity, speed, trust, and destination-specific differentiation.

Do not over-design.
Do not over-animate.
Do not make it feel like a generic dive center template.

**Understated sophistication. Premium expedition diving.**
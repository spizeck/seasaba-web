"use client";

import { Suspense } from "react";
import Link from "next/link";
import { CONTACT, SOCIAL_LINKS } from "@/lib/constants";
import { planYourTripAnchors } from "@/lib/anchors";
import { OPERATIONS } from "@/data/operations";
import { trackLinkClick } from "@/lib/analytics";
import { CookieSettingsButton } from "@/components/cookie-settings-button";
import { LanguageSwitcher } from "@/components/language-switcher";
import { NewsletterFooterCta } from "@/components/newsletter-footer-cta";

const PLAN_LINKS = [
  { label: "Where to Stay",  href: `/plan-your-trip#${planYourTripAnchors.whereToStay}` },
  { label: "Getting Here",   href: `/plan-your-trip#${planYourTripAnchors.gettingHere}` },
  { label: "When to Visit",  href: `/plan-your-trip#${planYourTripAnchors.whenToVisit}` },
  { label: "What to Bring",  href: `/plan-your-trip#${planYourTripAnchors.whatToBring}` },
  { label: "Good to Know",   href: `/plan-your-trip#${planYourTripAnchors.goodToKnow}` },
  { label: "Recommended Partners", href: "/partners" },
  { label: "Support Saba", href: "/donate" },
] as const;

const EXPLORE_LINKS = [
  { label: "Dive Sites",  href: "/dive-sites" },
  { label: "Diving",      href: "/diving" },
  { label: "Dive Log",    href: "/dive-log" },
  { label: "Journal",     href: "/journal" },
  { label: "Courses",     href: "/courses" },
  { label: "Visiting Yachts", href: "/visiting-yachts" },
  { label: "About",       href: "/about" },
  { label: "Contact",     href: "/contact" },
] as const;

const RESOURCE_LINKS: { label: string; href: string; external?: boolean; ariaLabel?: string }[] = [
  {
    label: "Travel Insurance",
    href: "https://app.diveassure.com/#/registration/main/process/0/int/0/8807/en",
    external: true,
    ariaLabel: "Get travel insurance through DiveAssure, opens in a new tab",
  },
  {
    label: "Dive Accident Insurance",
    href: "https://apps.dan.org/short-term/?token=~d243r01E0g0h0lydq0460v1e2J2h12Qf1o15t2d68r112g1706A7499s1763",
    external: true,
    ariaLabel: "Get short-term dive accident insurance through DAN, opens in a new tab",
  },
  { label: "FAQ",                href: `/plan-your-trip#${planYourTripAnchors.faq}` },
  { label: "Homepage Photo Credits", href: "/photography-credits" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Privacy Policy",     href: "/privacy" },
  { label: "Cookie Policy",      href: "/cookie-policy" },
];

const linkCls =
  "rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground focus-ring";
const headingCls = "text-xs font-semibold uppercase tracking-widest text-foreground";

export function Footer() {
  return (
    <footer className="border-t border-border/40 bg-muted/30">
      {/* pb clears the fixed launchers' clipped hit region (~74px above
          the chat iframe's vendor-anchored bottom edge) plus safe-area */}
      <div className="mx-auto max-w-6xl px-4 pt-10 pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] sm:px-6 lg:px-8">
        <NewsletterFooterCta />
        <div className="grid gap-8 sm:grid-cols-2 sm:gap-10 lg:grid-cols-4">

          {/* Plan Your Trip */}
          <div>
            <p className={headingCls}>Plan Your Trip</p>
            <nav aria-label="Trip planning links" className="mt-3 flex flex-col gap-2">
              {PLAN_LINKS.map((l) => (
                <Link key={l.label} href={l.href} className={linkCls}>
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Explore */}
          <div>
            <p className={headingCls}>Explore</p>
            <nav aria-label="Site navigation" className="mt-3 flex flex-col gap-2">
              {EXPLORE_LINKS.map((l) => (
                <Link key={l.label} href={l.href} className={linkCls}>
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Contact */}
          <div>
            <p className={headingCls}>Contact</p>
            <address className="mt-3 flex flex-col gap-2 not-italic text-sm text-muted-foreground">
              {CONTACT.address.displayLines.map((line) => (
                <span key={line}>{line}</span>
              ))}
              <a
                href={CONTACT.phoneHref}
                onClick={() => trackLinkClick("phone_click", CONTACT.phoneHref, "Phone")}
                className="mt-2 transition-colors hover:text-foreground"
              >
                Phone: {CONTACT.phone}
              </a>
              <a
                href={CONTACT.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackLinkClick("whatsapp_click", CONTACT.whatsappHref, "WhatsApp")}
                aria-label={`WhatsApp: ${CONTACT.whatsapp} (opens in a new tab)`}
                className="transition-colors hover:text-foreground"
              >
                WhatsApp: {CONTACT.whatsapp}
              </a>
              <a
                href={`mailto:${CONTACT.email}`}
                onClick={() => trackLinkClick("email_click", `mailto:${CONTACT.email}`, "Email")}
                className="transition-colors hover:text-foreground"
              >
                {CONTACT.email}
              </a>
            </address>
          </div>

          {/* Resources */}
          <div>
            <p className={headingCls}>Resources</p>
            <nav aria-label="Travel resources" className="mt-3 flex flex-col gap-2">
              {RESOURCE_LINKS.map((l) =>
                l.external ? (
                  <a
                    key={l.label}
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackLinkClick("social_click", l.href, l.label)}
                    aria-label={l.ariaLabel}
                    className={linkCls}
                  >
                    {l.label}
                  </a>
                ) : (
                  <Link key={l.label} href={l.href} className={linkCls}>
                    {l.label}
                  </Link>
                )
              )}
            </nav>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="mt-6 border-t border-border/30 pt-6">
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
            <p className="text-xs text-muted-foreground text-center sm:text-left">
              &copy; {OPERATIONS.establishedYear}&ndash;2026 Sea Saba, NV &bull; The Bottom, Saba, Caribbean Netherlands
            </p>
            <div className="flex flex-wrap items-center justify-center gap-5 sm:justify-end">
              {/* Renders only when the current route has a published translation */}
              <Suspense fallback={null}>
                <LanguageSwitcher className="text-xs text-muted-foreground" />
              </Suspense>
              <CookieSettingsButton className="rounded-md px-1 text-xs text-muted-foreground pressable hover:text-foreground focus-ring" />
              {SOCIAL_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackLinkClick("social_click", link.href, link.label)}
                  className="text-xs text-muted-foreground transition-colors hover:text-foreground"
                  aria-label={link.label}
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </div>

      </div>
    </footer>
  );
}

"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { trackLinkClick } from "@/lib/analytics";
import { partnersAnchors } from "@/lib/anchors";
import type { Partner } from "@/data/partners";

interface ConservationPartnersSectionProps {
  partners: Partner[];
}

export function ConservationPartnersSection({ partners }: ConservationPartnersSectionProps) {
  return (
    <section id={partnersAnchors.conservationPartners} className="mt-16 scroll-mt-40">
      <h2 className="text-xl font-semibold text-foreground">Conservation & Community</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Organizations protecting and promoting the extraordinary marine and terrestrial environments around Saba.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {partners.map((partner) => (
          <div
            key={partner.name}
            className="group flex flex-col rounded-xl border border-border/50 bg-background p-4 transition-card motion-safe:hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-sm"
          >
            <div className="flex flex-1 flex-col">
              <h3 className="text-sm font-semibold text-foreground">{partner.name}</h3>

              <div className="mt-auto pt-4">
                <Link
                  href={partner.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackLinkClick("outbound_referral_click", partner.website, `Visit ${partner.name}`, { referral_type: "conservation_partner", partner_name: partner.name, button_location: "conservation_partners" })}
                  aria-label={`Visit ${partner.name} website, opens in a new tab`}
                  className="inline-flex items-center gap-1.5 py-2 text-sm font-medium text-primary transition-colors hover:text-primary/80"
                >
                  Visit Website
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-6 text-sm text-muted-foreground">
        Want to support the island&apos;s conservation and community work?{" "}
        <Link
          href="/donate"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          See ways to give back to Saba
        </Link>
        .
      </p>
    </section>
  );
}

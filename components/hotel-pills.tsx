"use client";

import { useState } from "react";
import { Pill } from "@/components/ui/pill";
import { HotelModal } from "@/components/hotel-modal";
import { HOTELS, type Hotel } from "@/data/hotels";

export function HotelPills() {
  const [active, setActive] = useState<Hotel | null>(null);

  return (
    <>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {HOTELS.map((hotel) => (
          <article
            key={hotel.name}
            className="flex flex-col rounded-xl border border-border/50 bg-card p-5"
          >
            <div className="flex flex-col gap-1">
              <h4 className="text-base font-semibold text-foreground">{hotel.name}</h4>
              <p className="text-xs font-medium text-primary">
                {hotel.specs[0].label} · {hotel.specs[1].label}
              </p>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {hotel.description}
            </p>

            <ul className="mt-4 grid grid-cols-1 gap-2 text-xs text-muted-foreground min-[420px]:grid-cols-2">
              {hotel.specs.slice(2).map((spec) => (
                <li key={spec.label} className="flex min-w-0 items-start gap-2">
                  <span aria-hidden="true" className="shrink-0 leading-none">{spec.icon}</span>
                  <span className="min-w-0 break-words">{spec.label}</span>
                </li>
              ))}
            </ul>

            <div className="mt-auto pt-4">
              <Pill
                onClick={() => setActive(hotel)}
                aria-label={`View photos and details for ${hotel.name}`}
                className="min-h-10 px-4 text-sm"
              >
                Photos &amp; details
              </Pill>
            </div>
          </article>
        ))}
      </div>

      {active && (
        <HotelModal hotel={active} onClose={() => setActive(null)} />
      )}
    </>
  );
}

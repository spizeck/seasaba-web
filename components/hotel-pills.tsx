"use client";

import { useState } from "react";
import { Pill } from "@/components/ui/pill";
import { HotelModal } from "@/components/hotel-modal";
import { HOTELS } from "@/data/hotels";
import { trackEvent } from "@/lib/analytics";

export function HotelPills() {
  const [activeHotel, setActiveHotel] = useState<string | null>(null);

  return (
    <>
      {/* Shared Pill primitive (issue #215): one press/hover/focus language
          for every pill-shaped control on the site. */}
      <div className="mt-4 flex flex-wrap gap-2">
        {HOTELS.map((hotel) => (
          <Pill
            key={hotel.name}
            onClick={() => {
              trackEvent("accommodation_view", {
                content_type: "accommodation",
                interaction_type: "modal_open",
                partner_name: hotel.name,
                button_text: hotel.name,
                button_location: "plan_your_trip_accommodations",
              });
              setActiveHotel(hotel.name);
            }}
          >
            {hotel.name}
          </Pill>
        ))}
      </div>

      {/* Closed dialogs stay in the initial HTML so their substantive content
          is server-rendered, while remaining user-openable rather than hidden
          SEO copy. Only the selected dialog is active, focusable and visible. */}
      {HOTELS.map((hotel) => (
        <HotelModal
          key={hotel.name}
          hotel={hotel}
          open={activeHotel === hotel.name}
          onClose={() => setActiveHotel(null)}
        />
      ))}
    </>
  );
}

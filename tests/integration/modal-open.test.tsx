import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { HotelModal } from "@/components/hotel-modal";
import type { Hotel } from "@/data/hotels";

const HOTEL: Hotel = {
  name: "Test Hotel",
  description: "A useful hotel summary.",
  image: "/images/optimized/julianas-hotel.webp",
  imageAlt: "Test Hotel exterior",
  website: "https://example.com/",
  specs: [
    { icon: "📍", label: "Windwardside" },
    { icon: "⏱", label: "15 min to Fort Bay Harbor" },
    { icon: "🛏", label: "Rooms" },
    { icon: "❄️", label: "Air conditioning" },
    { icon: "🍽", label: "Restaurant" },
    { icon: "🏊", label: "Pool" },
  ],
  recommendation: "A useful recommendation.",
};

describe("modal open document marker", () => {
  it("sets data-modal-open only while a hotel dialog is open", () => {
    const { rerender, unmount } = render(<HotelModal hotel={HOTEL} open={false} onClose={() => {}} />);
    expect(document.documentElement.hasAttribute("data-modal-open")).toBe(false);
    rerender(<HotelModal hotel={HOTEL} open onClose={() => {}} />);
    expect(document.documentElement.hasAttribute("data-modal-open")).toBe(true);
    rerender(<HotelModal hotel={HOTEL} open={false} onClose={() => {}} />);
    expect(document.documentElement.hasAttribute("data-modal-open")).toBe(false);
    unmount();
    expect(document.documentElement.hasAttribute("data-modal-open")).toBe(false);
  });

  it("labels the dialog from its visible hotel title and keeps spec text wrappable", () => {
    render(<HotelModal hotel={HOTEL} onClose={() => {}} />);
    const dialog = screen.getByRole("dialog", { name: "Test Hotel" });
    expect(dialog).toBeTruthy();
    expect(dialog.className).toContain("overscroll-contain");
    for (const label of screen.getAllByText(/Windwardside|15 min to Fort Bay Harbor/)) {
      expect(label.className).not.toContain("truncate");
      expect(label.className).toContain("break-words");
    }
  });
});

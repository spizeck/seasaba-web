import { beforeEach, expect, it, vi } from "vitest";
import { sanitizeAnalyticsUrl, trackEvent, trackLinkClick, trackBookingClick } from "@/lib/analytics";

const layer = () => (window as unknown as { dataLayer: Record<string, unknown>[] }).dataLayer;
beforeEach(() => { (window as unknown as { dataLayer: unknown[] }).dataLayer = []; });
it.each([
  ["mailto:info@seasaba.com?subject=Private&body=Secret", "mailto:info@seasaba.com"],
  ["tel:+5994162246?name=Private", "tel:+5994162246"],
  ["https://wa.me/5994162246?text=Private#secret", "https://wa.me/5994162246"],
  ["https://api.whatsapp.com/send?text=Private", "https://api.whatsapp.com/send"],
  ["https://user:password@seasaba.checkfront.com/reserve/?item=244#private", "https://seasaba.checkfront.com/reserve/?item=244"],
])("sanitizes contact payload %s", (input, expected) => expect(sanitizeAnalyticsUrl(input)).toBe(expected));
it("keeps conversion events usable without leaking message bodies", () => {
  trackLinkClick("whatsapp_click", "https://wa.me/5994162246?text=Private customer message");
  expect(layer()[0]).toMatchObject({ event: "whatsapp_click", link_text: "WhatsApp", outbound: true, link_url: "https://wa.me/5994162246" });
  expect(JSON.stringify(layer())).not.toContain("Private");
});
it("records booking item, placement and internal-link status", () => {
  trackBookingClick("/book?item=classic", "Book", "header");
  expect(layer()[0]).toMatchObject({ event: "book_now_click", booking_item: "classic", button_location: "header", outbound: false });
});
it("records section, accommodation and referral taxonomy parameters without personal data", () => {
  trackEvent("section_nav_click", { section_id: "where-to-stay", section_label: "Where to Stay", button_location: "page_section_nav" });
  trackEvent("accommodation_view", { content_type: "accommodation", interaction_type: "modal_open", partner_name: "Juliana's Hotel" });
  trackLinkClick("outbound_referral_click", "https://www.example.com/partner", "Visit Partner", { referral_type: "accommodation", partner_name: "Example Hotel" });

  expect(layer()[0]).toMatchObject({ event: "section_nav_click", section_id: "where-to-stay", section_label: "Where to Stay" });
  expect(layer()[1]).toMatchObject({ event: "accommodation_view", content_type: "accommodation", partner_name: "Juliana's Hotel" });
  expect(layer()[2]).toMatchObject({ event: "outbound_referral_click", referral_type: "accommodation", partner_name: "Example Hotel", outbound: true });
});

it("strips query strings and fragments from page_location so URLs cannot leak PII", () => {
  window.history.replaceState({}, "", "/diving?email=alice@example.com&name=Alice#booking-ref");
  trackEvent("chat_open");
  expect(layer()[0]).toMatchObject({
    event: "chat_open",
    page_location: "http://localhost:3000/diving",
    page_path: "/diving",
  });
  const serialized = JSON.stringify(layer());
  expect(serialized).not.toContain("alice@example.com");
  expect(serialized).not.toContain("booking-ref");
});
it("strips query parameters from the page referrer", () => {
  vi.spyOn(document, "referrer", "get").mockReturnValue(
    "https://seasaba.checkfront.com/reserve/?email=alice@example.com&name=Alice"
  );
  trackEvent("contact_click");
  expect(layer()[0]).toMatchObject({
    page_referrer: "https://seasaba.checkfront.com/reserve/",
    referrer: "https://seasaba.checkfront.com/reserve/",
  });
  expect(JSON.stringify(layer())).not.toContain("alice@example.com");
});
it("removes undefined analytics values", () => {
  trackEvent("contact_click", { button_location: "footer", unused: undefined });
  expect(layer()[0]).not.toHaveProperty("unused");
  expect(layer()[0]).toHaveProperty("event", "contact_click");
});
it.each([
  ["mailto:info@seasaba.com", "Email", "email"], ["tel:+5994162246", "Phone", "phone"],
  ["https://seasaba.checkfront.com/reserve", "Checkfront", "seasaba.checkfront.com"],
  ["https://www.facebook.com/seasaba", "Facebook", "www.facebook.com"],
  ["https://instagram.com/seasaba", "Instagram", "instagram.com"],
  ["https://linkedin.com/company/seasaba", "LinkedIn", "linkedin.com"],
  ["https://x.com/seasaba", "Twitter/X", "x.com"],
  ["https://youtu.be/example", "YouTube", "youtu.be"],
  ["https://www.google.com/maps", "Directions", "www.google.com"],
  ["https://checkfront.com.evil.example", "Link", "checkfront.com.evil.example"],
])("classifies actual domains for %s", (href, text, domain) => {
  trackLinkClick("contact_click", href);
  expect(layer()[0]).toMatchObject({ link_text: text, link_domain: domain });
});

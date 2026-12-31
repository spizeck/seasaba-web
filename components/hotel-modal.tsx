"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { X, ExternalLink, Star } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { trackLinkClick } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { useModalOpenAttribute } from "@/lib/use-modal-open";
import type { Hotel } from "@/data/hotels";
import { formatImageCaption, imageAttributionByUrl } from "@/data/image-attribution";

interface HotelModalProps {
  hotel: Hotel;
  open?: boolean;
  onClose: () => void;
}

export function HotelModal({ hotel, open = true, onClose }: HotelModalProps) {
  useModalOpenAttribute(open);
  const imageAttribution = imageAttributionByUrl(hotel.image);
  const imageCaption = imageAttribution ? formatImageCaption(imageAttribution) : undefined;
  const modalRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = `hotel-modal-title-${hotel.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  // Focus close button on open; restore focus to the trigger on close.
  const triggerRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!open) return;
    triggerRef.current = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => triggerRef.current?.focus();
  }, [open]);

  // ESC to close + focus trap
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { onClose(); return; }
      if (e.key !== "Tab") return;
      const modal = modalRef.current;
      if (!modal) return;
      const focusable = Array.from(
        modal.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => !el.hasAttribute("disabled"));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus(); }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose, open]);

  // Lock body scroll
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open]);


  return (
    <div
      hidden={!open}
      className={open
        ? "fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-sm animate-overlay-in motion-reduce:animate-none"
        : "hidden"}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex max-h-[calc(100dvh-2rem)] w-full max-w-lg flex-col overflow-y-auto overscroll-contain rounded-2xl bg-card shadow-2xl animate-rise-in motion-reduce:animate-none sm:max-h-[calc(100dvh-3rem)]"
      >
        {/* Close button */}
        <button
          ref={closeRef}
          onClick={onClose}
          aria-label="Close hotel details"
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm pressable hover:bg-black/60 focus-ring-light"
        >
          <X className="h-4 w-4" />
        </button>

        {/* 16:9 hero image */}
        <figure className="relative aspect-video w-full shrink-0 overflow-hidden">
          <Image
            src={hotel.image}
            alt={hotel.imageAlt}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, 512px"
          />
          {imageCaption && (
            <figcaption className="absolute inset-x-0 bottom-0 break-words bg-gradient-to-t from-black/75 via-black/40 to-transparent px-3 pb-2 pt-8 text-left text-xs leading-snug text-white/90">
              {imageCaption}
            </figcaption>
          )}
        </figure>

        {/* Content */}
        <div className="flex flex-col gap-4 p-5 sm:p-6">
          <h2 id={titleId} className="text-lg font-semibold text-foreground">{hotel.name}</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">{hotel.description}</p>

          {/* Specs grid */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-lg border border-border/40 bg-muted/20 p-4 text-xs">
            {hotel.specs.map((spec) => (
              <div key={spec.label} className="flex min-w-0 items-start gap-2 text-muted-foreground">
                <span aria-hidden="true" className="shrink-0 text-sm leading-none">{spec.icon}</span>
                <span className="min-w-0 break-words">{spec.label}</span>
              </div>
            ))}
          </div>

          {/* Recommendation callout */}
          <div className="rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
            <div className="flex items-center gap-1.5 mb-1.5">
              <Star className="h-3.5 w-3.5 shrink-0 text-primary" />
              <span className="text-xs font-semibold text-primary">Sea Saba Recommendation</span>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">{hotel.recommendation}</p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <a
              href={hotel.website}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackLinkClick("outbound_referral_click", hotel.website, hotel.websiteLabel ?? `Visit ${hotel.name}`, { referral_type: "accommodation", partner_name: hotel.name, button_location: "hotel_modal" })}
              className={cn(buttonVariants(), "flex-1 gap-1.5 font-semibold")}
            >
              {hotel.websiteLabel ?? "Visit Hotel Website"}
              <ExternalLink className="size-3.5" />
            </a>
            <button
              onClick={onClose}
              className="inline-flex min-h-10 items-center justify-center rounded-md border border-border/60 px-4 py-2 text-sm font-medium text-muted-foreground pressable hover:bg-muted focus-ring"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

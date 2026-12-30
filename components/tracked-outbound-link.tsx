"use client";

import { trackLinkClick, type AnalyticsEvent, type EventParams } from "@/lib/analytics";

interface TrackedOutboundLinkProps {
  href: string;
  eventName: AnalyticsEvent;
  buttonText: string;
  eventParams?: EventParams;
  children: React.ReactNode;
  className?: string;
  ariaLabel?: string;
}

export function TrackedOutboundLink({
  href,
  eventName,
  buttonText,
  eventParams,
  children,
  className,
  ariaLabel,
}: TrackedOutboundLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackLinkClick(eventName, href, buttonText, eventParams)}
      aria-label={ariaLabel}
      className={className}
    >
      {children}
    </a>
  );
}

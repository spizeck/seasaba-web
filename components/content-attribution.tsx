import Link from "next/link";
import { cn } from "@/lib/utils";

interface ContentAttributionProps {
  /** Introductory label, e.g. "Written by" or "Maintained by". */
  label: string;
  name: string;
  href: string;
  role?: string;
  qualifications?: string;
  /** ISO date of the latest genuine substantive content revision. */
  updated: string;
  className?: string;
}

function formatRevisionDate(date: string): string {
  return new Intl.DateTimeFormat("en", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}

/**
 * Understated visible provenance for substantive informational pages. Use a
 * verified individual only where authorship is actually known; otherwise use
 * Sea Saba organization-level attribution. Never use this component to imply
 * a reviewer or publication process that has not happened.
 */
export function ContentAttribution({
  label,
  name,
  href,
  role,
  qualifications,
  updated,
  className,
}: ContentAttributionProps) {
  const attributionRole = [role, qualifications].filter(Boolean).join(" · ");

  return (
    <div className={cn("not-prose mt-4 text-sm text-muted-foreground", className)}>
      <p>
        {label}{" "}
        <Link
          href={href}
          className="rounded-md font-medium text-primary underline-offset-4 hover:underline focus-ring"
        >
          {name}
        </Link>
        {attributionRole ? `, ${attributionRole}` : ""}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        Updated{" "}
        <time dateTime={updated} className="font-medium text-foreground">
          {formatRevisionDate(updated)}
        </time>
      </p>
    </div>
  );
}

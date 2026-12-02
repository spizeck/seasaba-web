import Link from "next/link";
import { BreadcrumbListJsonLd } from "@/components/json-ld";

export function JournalBreadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  const all = [{ label: "Home", href: "/" }, ...items];
  return (
    <>
      <BreadcrumbListJsonLd items={all.map((item) => ({ name: item.label, path: item.href ?? "" }))} />
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-1.5">
          {all.map((item, index) => {
            const last = index === all.length - 1;
            return (
              <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">
                {index > 0 && <span aria-hidden="true" className="text-muted-foreground/60">/</span>}
                {last || !item.href ? (
                  <span className={last ? "text-foreground" : undefined} aria-current={last ? "page" : undefined}>{item.label}</span>
                ) : (
                  <Link href={item.href} className="rounded-sm transition-colors hover:text-foreground focus-ring">{item.label}</Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JournalIndex } from "@/components/journal/journal-index";
import { JournalBreadcrumbs } from "@/components/journal/breadcrumbs";
import { createMetadata } from "@/lib/metadata";
import {
  categoryFromSlug,
  categorySlug,
  fetchJournalArticles,
  isJournalApiConfigured,
  JOURNAL_CATEGORIES,
  JOURNAL_DESCRIPTION,
  JOURNAL_NAME,
  parseCursorTrail,
  validCursor,
} from "@/lib/journal";

interface Props {
  params: Promise<{ category: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export function generateStaticParams() {
  return JOURNAL_CATEGORIES.map((category) => ({ category: categorySlug(category) }));
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { category: slug } = await params;
  const category = categoryFromSlug(slug);
  if (!category) notFound();
  return createMetadata({
    title: `${category} | ${JOURNAL_NAME}`,
    description: JOURNAL_DESCRIPTION,
    path: `/journal/category/${slug}`,
    searchParams: await searchParams,
    rss: "/journal/feed.xml",
  });
}

export default async function JournalCategoryPage({ params, searchParams }: Props) {
  const [{ category: slug }, query] = await Promise.all([params, searchParams]);
  const category = categoryFromSlug(slug);
  if (!category) notFound();
  const cursor = validCursor(query.cursor);
  const trail = parseCursorTrail(query.trail);
  const basePath = `/journal/category/${slug}`;

  if (!isJournalApiConfigured()) {
    return <><JournalBreadcrumbs items={[{ label: "Journal", href: "/journal" }, { label: category, href: basePath }]} /><JournalIndex articles={[]} error basePath={basePath} activeCategory={category} /></>;
  }

  let page;
  try {
    page = await fetchJournalArticles({ category, cursor, limit: 12 });
  } catch {
    return <><JournalBreadcrumbs items={[{ label: "Journal", href: "/journal" }, { label: category, href: basePath }]} /><JournalIndex articles={[]} error basePath={basePath} activeCategory={category} /></>;
  }
  return (
    <>
      <JournalBreadcrumbs items={[{ label: "Journal", href: "/journal" }, { label: category, href: basePath }]} />
      <JournalIndex
      articles={page.articles}
      nextCursor={page.nextCursor}
      basePath={basePath}
      activeCategory={category}
      cursorTrail={trail}
        currentCursor={cursor}
      />
    </>
  );
}

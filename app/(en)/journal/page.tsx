import type { Metadata } from "next";
import { JournalIndex } from "@/components/journal/journal-index";
import { JournalBreadcrumbs } from "@/components/journal/breadcrumbs";
import { createMetadata } from "@/lib/metadata";
import {
  fetchJournalArticles,
  isJournalApiConfigured,
  JOURNAL_DESCRIPTION,
  JOURNAL_NAME,
  JOURNAL_PATH,
  parseCursorTrail,
  validCursor,
} from "@/lib/journal";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  return createMetadata({
    title: JOURNAL_NAME,
    description: JOURNAL_DESCRIPTION,
    path: JOURNAL_PATH,
    searchParams: await searchParams,
    rss: `${JOURNAL_PATH}/feed.xml`,
  });
}

export default async function JournalPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const cursor = validCursor(params.cursor);
  const trail = parseCursorTrail(params.trail);

  if (!isJournalApiConfigured()) {
    return <><JournalBreadcrumbs items={[{ label: "Journal", href: "/journal" }]} /><JournalIndex articles={[]} error /></>;
  }

  let page;
  try {
    page = await fetchJournalArticles({ cursor, limit: 12 });
  } catch {
    return <><JournalBreadcrumbs items={[{ label: "Journal", href: "/journal" }]} /><JournalIndex articles={[]} error /></>;
  }
  return <><JournalBreadcrumbs items={[{ label: "Journal", href: "/journal" }]} /><JournalIndex articles={page.articles} nextCursor={page.nextCursor} cursorTrail={trail} currentCursor={cursor} /></>;
}

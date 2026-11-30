import type { Metadata } from "next";
import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { JournalArticleBlocks } from "@/components/journal/article-blocks";
import { JournalBreadcrumbs } from "@/components/journal/breadcrumbs";
import { JournalArticleCard } from "@/components/journal/article-card";
import { JournalImage } from "@/components/journal/journal-image";
import { createMetadata } from "@/lib/metadata";
import {
  articleJsonLd,
  articlePath,
  categorySlug,
  fetchJournalArticle,
  formatJournalDate,
  isJournalApiConfigured,
  JOURNAL_PATH,
  type JournalArticle,
} from "@/lib/journal";
import { PROFILE_MEMBERS, teamMemberDisplayName, teamMemberProfilePath } from "@/data/team";

interface Props {
  params: Promise<{ slug: string }>;
}

function authorProfilePath(authorName: string): string | null {
  const member = PROFILE_MEMBERS.find((entry) => teamMemberDisplayName(entry) === authorName);
  return member ? teamMemberProfilePath(member) : null;
}

const loadArticle = cache(async (slug: string): Promise<JournalArticle | null> => {
  if (!isJournalApiConfigured()) throw new Error("Journal API is not configured");
  return fetchJournalArticle(slug);
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  let article: JournalArticle | null;
  try {
    article = await loadArticle(slug);
  } catch {
    return createMetadata({
      title: "Journal article temporarily unavailable",
      description: "This Journal article is temporarily unavailable.",
      path: `/journal/${slug}`,
      noIndex: true,
    });
  }
  if (!article) notFound();
  return createMetadata({
    title: article.seoTitle || article.title,
    description: article.metaDescription || article.excerpt,
    path: articlePath(article),
    ogType: "article",
    ...(article.featuredImage ? { ogImage: { url: article.featuredImage.url, alt: article.featuredImage.alt } } : {}),
    article: {
      ...(article.publishedAt ? { publishedTime: article.publishedAt } : {}),
      ...(article.updatedAt ? { modifiedTime: article.updatedAt } : {}),
      section: article.category,
      authors: [article.authorName],
    },
    rss: `${JOURNAL_PATH}/feed.xml`,
  });
}

async function relatedArticles(article: JournalArticle) {
  const wanted = article.relatedSlugs.slice(0, 3);
  const loaded = await Promise.all(wanted.map((slug) => fetchJournalArticle(slug).catch(() => null)));
  return loaded.filter((entry): entry is JournalArticle => entry !== null);
}

export default async function JournalArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await loadArticle(slug);
  if (!article) notFound();
  const related = await relatedArticles(article);
  const profilePath = authorProfilePath(article.authorName);

  return (
    <div className="not-prose">
      <JournalBreadcrumbs items={[{ label: "Journal", href: "/journal" }, { label: article.title, href: articlePath(article) }]} />
      <JsonLd data={articleJsonLd(article)} />
      <article className="mx-auto max-w-3xl">
        <header>
          <Link href={`/journal/category/${categorySlug(article.category)}`} className="text-xs font-semibold uppercase tracking-widest text-primary hover:underline">
            {article.category}
          </Link>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{article.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{article.excerpt}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span>
              By{" "}
              {profilePath ? (
                <Link href={profilePath} className="font-medium text-foreground hover:text-primary hover:underline">{article.authorName}</Link>
              ) : (
                <span className="font-medium text-foreground">{article.authorName}</span>
              )}
            </span>
            {article.publishedAt && (
              <>
                <span aria-hidden="true" className="text-muted-foreground/50">·</span>
                <span>Published <time dateTime={article.publishedAt}>{formatJournalDate(article.publishedAt)}</time></span>
              </>
            )}
            {article.updatedAt && article.updatedAt !== article.publishedAt && (
              <>
                <span aria-hidden="true" className="text-muted-foreground/50">·</span>
                <span>Updated <time dateTime={article.updatedAt}>{formatJournalDate(article.updatedAt)}</time></span>
              </>
            )}
          </div>
        </header>

        {article.featuredImage && (
          <figure className="mt-8">
            <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-muted">
              <JournalImage
                url={article.featuredImage.url}
                alt={article.featuredImage.alt}
                priority
                sizes="(min-width: 768px) 48rem, 100vw"
                className="object-cover"
              />
            </div>
            {(article.featuredImage.caption || article.featuredImage.credit) && (
              <figcaption className="mt-2 text-sm text-muted-foreground">
                {article.featuredImage.caption}
                {article.featuredImage.caption && article.featuredImage.credit ? " " : ""}
                {article.featuredImage.credit ? `Photo: ${article.featuredImage.credit}` : ""}
              </figcaption>
            )}
          </figure>
        )}

        <div className="prose prose-slate mt-10 max-w-none dark:prose-invert">
          <JournalArticleBlocks blocks={article.blocks} />
        </div>

        <footer className="mt-12 rounded-2xl border border-border/50 bg-muted/20 p-6">
          <h2 className="text-lg font-semibold text-foreground">Plan your diving with Sea Saba</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Ready to turn local knowledge into time underwater? Explore diving options or contact the crew for help matching the trip to your experience.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/diving" className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 focus-ring">Explore diving</Link>
            <Link href="/contact" className="rounded-full border border-border/60 px-4 py-2 text-sm font-medium text-foreground hover:border-primary/30 focus-ring">Contact Sea Saba</Link>
          </div>
        </footer>
      </article>

      {related.length > 0 && (
        <section className="mx-auto mt-14 max-w-6xl" aria-labelledby="related-heading">
          <h2 id="related-heading" className="text-2xl font-semibold text-foreground">Related articles</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((entry) => <JournalArticleCard key={entry.slug} article={entry} />)}
          </div>
        </section>
      )}
    </div>
  );
}

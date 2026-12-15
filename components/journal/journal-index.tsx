import Link from "next/link";
import type { JournalArticleSummary, JournalCategory } from "@/lib/journal";
import { JOURNAL_CATEGORIES, JOURNAL_DESCRIPTION, JOURNAL_NAME, categorySlug, paginationHref } from "@/lib/journal";
import { JournalArticleCard } from "./article-card";

export function JournalIndex({
  articles,
  nextCursor,
  basePath = "/journal",
  activeCategory,
  cursorTrail = [],
  currentCursor,
  error,
}: {
  articles: JournalArticleSummary[];
  nextCursor?: string;
  basePath?: string;
  activeCategory?: JournalCategory;
  cursorTrail?: string[];
  currentCursor?: string;
  error?: boolean;
}) {
  const previousCursor = cursorTrail.length ? cursorTrail[cursorTrail.length - 1] : undefined;
  const previousTrail = cursorTrail.slice(0, -1);
  const nextTrail = currentCursor ? [...cursorTrail, currentCursor] : cursorTrail;

  return (
    <div className="not-prose">
      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">{JOURNAL_NAME}</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {activeCategory ?? "Diving and travel knowledge from Saba"}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{JOURNAL_DESCRIPTION}</p>
      </header>

      <nav aria-label="Journal categories" className="mt-8 flex flex-wrap gap-2">
        <Link href="/journal" className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors focus-ring ${!activeCategory ? "border-primary bg-primary text-white" : "border-border/60 text-muted-foreground hover:text-foreground"}`}>All articles</Link>
        {JOURNAL_CATEGORIES.map((category) => (
          <Link
            key={category}
            href={`/journal/category/${categorySlug(category)}`}
            className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors focus-ring ${activeCategory === category ? "border-primary bg-primary text-white" : "border-border/60 text-muted-foreground hover:text-foreground"}`}
          >
            {category}
          </Link>
        ))}
      </nav>

      {error ? (
        <div className="mt-10 rounded-xl border border-border/60 bg-muted/20 p-6" role="alert">
          <h2 className="text-lg font-semibold text-foreground">Journal articles are temporarily unavailable</h2>
          <p className="mt-2 text-sm text-muted-foreground">Please try again later. The rest of the Sea Saba website is unaffected.</p>
        </div>
      ) : articles.length === 0 ? (
        <div className="mt-10 rounded-xl border border-border/60 bg-muted/20 p-6">
          <h2 className="text-lg font-semibold text-foreground">{activeCategory ? "No articles in this category yet" : "No articles are published yet"}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{activeCategory ? "Articles in other categories are available from the main Journal page." : "New Journal articles will appear here when they are published through Sea Saba&apos;s editorial system."}</p>
        </div>
      ) : (
        <>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article, index) => <JournalArticleCard key={article.slug} article={article} priority={index < 3} />)}
          </div>
          <nav aria-label="Journal pagination" className="mt-10 flex items-center justify-between gap-4">
            {currentCursor ? (
              <Link className="rounded-full border border-border/60 px-4 py-2 text-sm font-medium focus-ring" href={paginationHref(basePath, previousCursor, previousTrail)}>Newer articles</Link>
            ) : <span />}
            {nextCursor ? (
              <Link className="rounded-full border border-border/60 px-4 py-2 text-sm font-medium focus-ring" href={paginationHref(basePath, nextCursor, nextTrail)}>Older articles</Link>
            ) : <span />}
          </nav>
        </>
      )}
    </div>
  );
}

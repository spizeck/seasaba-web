import Link from "next/link";
import type { JournalArticleSummary } from "@/lib/journal";
import { JournalImage } from "./journal-image";
import { articlePath, formatJournalDate } from "@/lib/journal";

/** Shared Journal article card for index, category, related, and homepage use. */
export function JournalArticleCard({ article, priority = false }: { article: JournalArticleSummary; priority?: boolean }) {
  return (
    <Link
      href={articlePath(article)}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/50 bg-background transition-card hover:border-primary/25 focus-ring"
    >
      {article.featuredImage ? (
        <div className="relative aspect-[16/9] overflow-hidden bg-muted">
          <JournalImage
            url={article.featuredImage.url}
            alt={article.featuredImage.alt}
            priority={priority}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </div>
      ) : (
        <div className="flex aspect-[16/9] items-end bg-gradient-to-br from-primary/15 via-muted to-background p-5">
          <span className="text-xs font-semibold uppercase tracking-widest text-primary">Sea Saba Journal</span>
        </div>
      )}
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">{article.category}</p>
        <h2 className="mt-2 text-xl font-semibold leading-snug text-foreground group-hover:text-primary">
          {article.title}
        </h2>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{article.excerpt}</p>
        <div className="mt-4 flex flex-wrap gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <span>{article.authorName}</span>
          {article.publishedAt && (
            <>
              <span aria-hidden="true">·</span>
              <time dateTime={article.publishedAt}>{formatJournalDate(article.publishedAt)}</time>
            </>
          )}
        </div>
      </div>
    </Link>
  );
}

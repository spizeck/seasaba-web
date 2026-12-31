import { fetchJournalArticles, isJournalApiConfigured, JOURNAL_DESCRIPTION, JOURNAL_NAME, articlePath } from "@/lib/journal";
import { SITE_URL } from "@/lib/constants";

function escapeXml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

/** Journal RSS feed. no-store mirrors the publication-sensitive API contract. */
export async function GET() {
  if (!isJournalApiConfigured()) {
    return new Response("Journal API is not configured", { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  try {
    const page = await fetchJournalArticles({ limit: 50 });
    const items = page.articles.map((article) => `
      <item>
        <title>${escapeXml(article.title)}</title>
        <link>${SITE_URL}${articlePath(article)}</link>
        <guid>${SITE_URL}${articlePath(article)}</guid>
        <description>${escapeXml(article.excerpt)}</description>
        <category>${escapeXml(article.category)}</category>
        ${article.publishedAt ? `<pubDate>${new Date(article.publishedAt).toUTCString()}</pubDate>` : ""}
      </item>`).join("");
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(JOURNAL_NAME)}</title>
    <link>${SITE_URL}/journal</link>
    <description>${escapeXml(JOURNAL_DESCRIPTION)}</description>
    <language>en</language>
    ${items}
  </channel>
</rss>`;
    return new Response(xml, {
      headers: {
        "Content-Type": "application/rss+xml; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return new Response("Journal feed is temporarily unavailable", { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}

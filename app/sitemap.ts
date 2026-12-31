import type { MetadataRoute } from "next";
import { articlePath, categorySlug, fetchJournalArticles, isJournalApiConfigured, JOURNAL_CATEGORIES } from "@/lib/journal";
import { SITE_URL } from "@/lib/constants";
import { DIVE_SITES, diveSitePath } from "@/data/dive-site-videos";
import { PROFILE_MEMBERS, teamMemberProfilePath } from "@/data/team";

// Publication state changes outside website deployments; never freeze article URLs
// into the build-time sitemap.
export const dynamic = "force-dynamic";

/**
 * Canonical public routes only. Excludes: legacy redirect sources
 * (data/redirects.ts), query-param variants (`/book?item=…`,
 * `/contact?interest=…` — noindexed by createMetadata), and technical
 * endpoints. Keep this table in sync when a public page is added or
 * removed; tests/unit/seo.test.ts guards the list. Individual dive-site
 * and staff-profile pages are generated from their canonical catalogues,
 * not listed here.
 *
 * `lastModified` is deliberately omitted: there is no trustworthy source of
 * content modification dates in this repo, and a build-time `new Date()`
 * would emit a fake freshness signal that search engines discount anyway.
 */
const SITEMAP_ROUTES: {
  path: string;
  changeFrequency: "weekly" | "monthly" | "yearly";
  priority: number;
}[] = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/diving", changeFrequency: "weekly", priority: 0.9 },
  { path: "/dive-sites", changeFrequency: "monthly", priority: 0.9 },
  { path: "/book", changeFrequency: "weekly", priority: 0.9 },
  { path: "/plan-your-trip", changeFrequency: "monthly", priority: 0.85 },
  { path: "/courses", changeFrequency: "monthly", priority: 0.8 },
  { path: "/dive-log", changeFrequency: "weekly", priority: 0.7 },
  { path: "/journal", changeFrequency: "weekly", priority: 0.75 },
  { path: "/visiting-yachts", changeFrequency: "monthly", priority: 0.7 },
  { path: "/about", changeFrequency: "monthly", priority: 0.7 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.6 },
  { path: "/newsletter", changeFrequency: "yearly", priority: 0.4 },
  { path: "/partners", changeFrequency: "monthly", priority: 0.6 },
  { path: "/donate", changeFrequency: "monthly", priority: 0.6 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/cookie-policy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/photography-credits", changeFrequency: "yearly", priority: 0.2 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes = SITEMAP_ROUTES.map(({ path, changeFrequency, priority }) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency,
    priority,
  }));
  const sites = DIVE_SITES.map((site) => ({
    url: `${SITE_URL}${diveSitePath(site.name)}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));
  const profiles = PROFILE_MEMBERS.map((member) => ({
    url: `${SITE_URL}${teamMemberProfilePath(member)}`,
    changeFrequency: "monthly" as const,
    priority: 0.65,
  }));
  const journalCategories = JOURNAL_CATEGORIES.map((category) => ({
    url: `${SITE_URL}/journal/category/${categorySlug(category)}`,
    changeFrequency: "weekly" as const,
    priority: 0.65,
  }));
  let journalArticles: MetadataRoute.Sitemap = [];
  if (isJournalApiConfigured()) {
    try {
      // The first 100 published articles cover the initial collection and
      // reasonable near-term growth without an unbounded cursor crawl.
      const page = await fetchJournalArticles({ limit: 100 });
      journalArticles = page.articles.map((article) => ({
        url: `${SITE_URL}${articlePath(article)}`,
        ...(article.updatedAt ? { lastModified: article.updatedAt } : {}),
        changeFrequency: "monthly" as const,
        priority: 0.7,
      }));
    } catch {
      // Sitemap generation must remain available when the editorial API is down.
      journalArticles = [];
    }
  }
  return [...routes, ...journalCategories, ...journalArticles, ...sites, ...profiles];
}

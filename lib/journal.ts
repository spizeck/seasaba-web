import "server-only";

import { SITE_NAME, SITE_URL } from "@/lib/constants";

/**
 * Server-only client and public-view helpers for the seasaba.app Journal API.
 * The API contract lives in spizeck/contract-builder PUBLIC_API.md. This
 * website never reads private Firestore collections and never receives staff
 * UIDs, drafts, internal notes, or unpublished revisions.
 *
 * Publication correctness beats cache reuse here: article list/detail fetches
 * use no-store because the authoritative API intentionally re-checks
 * publication state live on every request. Immutable published versions are
 * already cached inside seasaba.app; adding a second mutable-state cache here
 * would make unpublishing correctness depend on cache expiry.
 */

export const JOURNAL_NAME = "Sea Saba Journal";
export const JOURNAL_PATH = "/journal";
export const JOURNAL_DESCRIPTION =
  "Practical guides and local knowledge about diving Saba, planning a trip, marine life, conservation, and life behind the scenes at Sea Saba.";

export const JOURNAL_CATEGORIES = [
  "Diving Saba",
  "Marine Life",
  "Trip Planning",
  "Dive Notes",
  "Conservation",
  "Sea Saba News",
  "Behind the Scenes",
] as const;
export type JournalCategory = (typeof JOURNAL_CATEGORIES)[number];

export interface JournalImage {
  url: string;
  alt: string;
  caption?: string;
  credit?: string;
}

export interface JournalArticleSummary {
  slug: string;
  title: string;
  category: JournalCategory;
  excerpt: string;
  featuredImage?: JournalImage;
  authorName: string;
  publishedAt?: string;
  updatedAt?: string;
  seoTitle: string;
  metaDescription: string;
}

export type JournalBlock = Record<string, unknown> & { id?: string; type?: string };

export interface JournalArticle extends JournalArticleSummary {
  blocks: JournalBlock[];
  relatedSlugs: string[];
}

export interface JournalPageResult {
  articles: JournalArticleSummary[];
  nextCursor?: string;
}

export class JournalApiError extends Error {
  constructor(message: string, readonly status?: number, readonly code?: string) {
    super(message);
    this.name = "JournalApiError";
  }
}

function isLoopbackHostname(hostname: string): boolean {
  const h = hostname.toLowerCase();
  return h === "localhost" || h === "127.0.0.1" || h === "[::1]" || h.endsWith(".localhost");
}

/** The public API origin. The variable name is historical: it is the whole v1 public API, not only diving. */
export function journalApiBaseUrl(): string | null {
  const raw = process.env.PUBLIC_DIVING_API_BASE_URL?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol === "https:") return url.origin;
    if (url.protocol === "http:" && isLoopbackHostname(url.hostname)) return url.origin;
    return null;
  } catch {
    return null;
  }
}

export function isJournalApiConfigured(): boolean {
  return journalApiBaseUrl() !== null;
}

function requireBaseUrl(): string {
  const base = journalApiBaseUrl();
  if (!base) throw new JournalApiError("Journal API is not configured");
  return base;
}

async function getJson(path: string): Promise<unknown> {
  const url = `${requireBaseUrl()}/api/public/v1/${path}`;
  let res: Response;
  try {
    res = await fetch(url, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    throw new JournalApiError(`Journal API request failed: ${error instanceof Error ? error.name : "unknown"}`);
  }
  if (!res.ok) {
    let code: string | undefined;
    try {
      const body = (await res.json()) as { error?: { code?: unknown } };
      if (typeof body?.error?.code === "string") code = body.error.code;
    } catch {
      // status alone is sufficient
    }
    throw new JournalApiError(`Journal API responded ${res.status}${code ? ` (${code})` : ""}`, res.status, code);
  }
  try {
    return await res.json();
  } catch {
    throw new JournalApiError("Journal API returned invalid JSON");
  }
}

type Json = Record<string, unknown>;
const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const malformed = (what: string): never => {
  throw new JournalApiError(`Journal API returned a malformed ${what}`);
};
const str = (value: unknown, what: string): string => {
  if (typeof value !== "string") throw new JournalApiError(`Journal API returned a malformed ${what}`);
  return value;
};
const optStr = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined;

function category(value: unknown): JournalCategory {
  if (typeof value === "string" && (JOURNAL_CATEGORIES as readonly string[]).includes(value)) {
    return value as JournalCategory;
  }
  throw new JournalApiError("Journal API returned a malformed article category");
}

function image(value: unknown, base: string): JournalImage | undefined {
  if (!isObject(value)) return undefined;
  const rawUrl = str(value.url, "image url");
  const url = rawUrl.startsWith("/") ? `${base}${rawUrl}` : rawUrl;
  const loopbackHttp = /^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(base);
  if (!/^https:\/\//.test(url) && !(loopbackHttp && url.startsWith(base))) malformed("image url");
  return {
    url,
    alt: typeof value.alt === "string" ? value.alt : "",
    ...(optStr(value.caption) ? { caption: optStr(value.caption) } : {}),
    ...(optStr(value.credit) ? { credit: optStr(value.credit) } : {}),
  };
}

function summary(value: unknown, base: string): JournalArticleSummary {
  if (!isObject(value)) malformed("article summary");
  const article = value as Json;
  return {
    slug: str(article.slug, "article slug"),
    title: str(article.title, "article title"),
    category: category(article.category),
    excerpt: str(article.excerpt, "article excerpt"),
    ...(image(article.featuredImage, base) ? { featuredImage: image(article.featuredImage, base) } : {}),
    authorName: str(article.authorName, "article author"),
    ...(optStr(article.publishedAt) ? { publishedAt: optStr(article.publishedAt) } : {}),
    ...(optStr(article.updatedAt) ? { updatedAt: optStr(article.updatedAt) } : {}),
    seoTitle: str(article.seoTitle, "article SEO title"),
    metaDescription: str(article.metaDescription, "article meta description"),
  };
}

export async function fetchJournalArticles(opts: {
  category?: JournalCategory;
  cursor?: string;
  limit?: number;
}): Promise<JournalPageResult> {
  const base = requireBaseUrl();
  const params = new URLSearchParams();
  params.set("limit", String(opts.limit ?? 12));
  if (opts.category) params.set("category", opts.category);
  if (opts.cursor) params.set("cursor", opts.cursor);
  const body = await getJson(`articles?${params.toString()}`);
  if (!isObject(body) || !Array.isArray(body.data) || !isObject(body.pagination)) malformed("article list");
  const list = body as Json;
  const pagination = list.pagination as Json;
  return {
    articles: (list.data as unknown[]).map((item: unknown) => summary(item, base)),
    ...(optStr(pagination.nextCursor) ? { nextCursor: optStr(pagination.nextCursor) } : {}),
  };
}

export async function fetchJournalArticle(slug: string): Promise<JournalArticle | null> {
  const base = requireBaseUrl();
  let body: unknown;
  try {
    body = await getJson(`articles/${encodeURIComponent(slug)}`);
  } catch (error) {
    if (error instanceof JournalApiError && error.status === 404) return null;
    throw error;
  }
  if (!isObject(body) || !isObject(body.data)) malformed("article detail");
  const data = (body as Json).data as Json;
  const baseSummary = summary(data, base);
  if (!Array.isArray(data.blocks)) malformed("article blocks");
  if (!Array.isArray(data.relatedSlugs)) malformed("article relatedSlugs");
  return {
    ...baseSummary,
    blocks: (data.blocks as unknown[]).filter(isObject) as JournalBlock[],
    relatedSlugs: (data.relatedSlugs as unknown[]).filter((s): s is string => typeof s === "string"),
  };
}

export function categorySlug(category: JournalCategory): string {
  return category.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function categoryFromSlug(slug: string): JournalCategory | null {
  return JOURNAL_CATEGORIES.find((cat) => categorySlug(cat) === slug) ?? null;
}

export function articlePath(article: Pick<JournalArticleSummary, "slug">): string {
  return `${JOURNAL_PATH}/${article.slug}`;
}

export function formatJournalDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(date);
}

export function articleJsonLd(article: JournalArticle): Record<string, unknown> {
  const url = `${SITE_URL}${articlePath(article)}`;
  const authorType = article.authorName === SITE_NAME || article.authorName === "Sea Saba" ? "Organization" : "Person";
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.metaDescription || article.excerpt,
    url,
    mainEntityOfPage: url,
    articleSection: article.category,
    inLanguage: "en",
    ...(article.publishedAt ? { datePublished: article.publishedAt } : {}),
    ...(article.updatedAt ? { dateModified: article.updatedAt } : {}),
    author: { "@type": authorType, name: article.authorName },
    publisher: { "@id": `${SITE_URL}/#business` },
    isPartOf: { "@type": "Blog", name: JOURNAL_NAME, url: `${SITE_URL}${JOURNAL_PATH}` },
    ...(article.featuredImage?.url ? { image: [article.featuredImage.url] } : {}),
  };
}

export function paginationHref(basePath: string, cursor?: string, trail: string[] = []): string {
  const params = new URLSearchParams();
  if (cursor) params.set("cursor", cursor);
  if (trail.length) params.set("trail", trail.join(","));
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export function parseCursorTrail(value: string | string[] | undefined): string[] {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw?.split(",").filter((part) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(part)) ?? [];
}

export function validCursor(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(raw) ? raw : undefined;
}

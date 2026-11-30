import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  categoryFromSlug,
  categorySlug,
  fetchJournalArticle,
  fetchJournalArticles,
  formatJournalDate,
  journalApiBaseUrl,
  paginationHref,
  parseCursorTrail,
  validCursor,
} from "@/lib/journal";
import { JournalArticleBlocks } from "@/components/journal/article-blocks";
import { JournalIndex } from "@/components/journal/journal-index";
import { JournalInlineText } from "@/components/journal/inline-text";

const fetchMock = vi.fn<typeof fetch>();

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

const summary = {
  slug: "test-article",
  title: "Test Article",
  category: "Trip Planning",
  excerpt: "A useful test excerpt.",
  authorName: "Sea Saba",
  publishedAt: "2026-01-15T12:00:00.000Z",
  updatedAt: "2026-01-20T12:00:00.000Z",
  seoTitle: "Test Article SEO",
  metaDescription: "A useful test excerpt.",
} as const;

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("PUBLIC_DIVING_API_BASE_URL", "https://seasaba.app");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("Journal API client", () => {
  it("validates the public API origin like the existing public diving client", () => {
    vi.stubEnv("PUBLIC_DIVING_API_BASE_URL", "https://seasaba.app/path");
    expect(journalApiBaseUrl()).toBe("https://seasaba.app");
    vi.stubEnv("PUBLIC_DIVING_API_BASE_URL", "http://seasaba.app");
    expect(journalApiBaseUrl()).toBeNull();
    vi.stubEnv("PUBLIC_DIVING_API_BASE_URL", "http://localhost:3000");
    expect(journalApiBaseUrl()).toBe("http://localhost:3000");
  });

  it("fetches article lists no-store with category, limit, and cursor", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({
      data: [summary],
      pagination: { limit: 12, count: 1, hasMore: true, nextCursor: "next-article" },
      meta: { version: "v1" },
    }));
    const page = await fetchJournalArticles({ category: "Trip Planning", cursor: "current-article", limit: 12 });
    expect(page.articles[0]).toMatchObject({ slug: "test-article", category: "Trip Planning" });
    expect(page.nextCursor).toBe("next-article");
    const url = new URL(String(fetchMock.mock.calls[0][0]));
    expect(url.pathname).toBe("/api/public/v1/articles");
    expect(url.searchParams.get("category")).toBe("Trip Planning");
    expect(url.searchParams.get("cursor")).toBe("current-article");
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ cache: "no-store" });
  });

  it("maps detail blocks and converts relative image proxies to absolute API URLs", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({
      data: {
        ...summary,
        featuredImage: { url: "/api/public/v1/article-images/a1/hero.webp", alt: "Hero alt", caption: "Hero caption", credit: "Photographer" },
        blocks: [{ id: "b1", type: "paragraph", text: "Body" }],
        relatedSlugs: ["other-article"],
      },
      meta: { version: "v1" },
    }));
    const article = await fetchJournalArticle("test-article");
    expect(article?.featuredImage?.url).toBe("https://seasaba.app/api/public/v1/article-images/a1/hero.webp");
    expect(article?.blocks).toHaveLength(1);
    expect(article?.relatedSlugs).toEqual(["other-article"]);
  });

  it("returns null only for a missing/unpublished 404", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ error: { code: "not_found" } }, 404));
    await expect(fetchJournalArticle("missing")).resolves.toBeNull();
    fetchMock.mockResolvedValueOnce(jsonResponse({ error: { code: "backend_unavailable" } }, 503));
    await expect(fetchJournalArticle("broken")).rejects.toThrow("503");
  });

  it("rejects malformed article payloads", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ data: [{ ...summary, category: "Invalid" }], pagination: {}, meta: { version: "v1" } }));
    await expect(fetchJournalArticles({})).rejects.toThrow("malformed");
  });
});

describe("Journal helpers", () => {
  it("maps categories to stable crawlable slugs", () => {
    expect(categorySlug("Behind the Scenes")).toBe("behind-the-scenes");
    expect(categoryFromSlug("behind-the-scenes")).toBe("Behind the Scenes");
    expect(categoryFromSlug("unknown")).toBeNull();
  });

  it("validates opaque cursor-shaped slugs and trail values", () => {
    expect(validCursor("valid-slug")).toBe("valid-slug");
    expect(validCursor("../bad")).toBeUndefined();
    expect(parseCursorTrail("one,two,../bad")).toEqual(["one", "two"]);
  });

  it("builds forward and backward cursor pagination hrefs", () => {
    expect(paginationHref("/journal", "next", ["current"])).toBe("/journal?cursor=next&trail=current");
    expect(paginationHref("/journal/category/trip-planning")).toBe("/journal/category/trip-planning");
  });

  it("formats ISO timestamps in UTC", () => {
    expect(formatJournalDate("2026-01-15T12:00:00.000Z")).toBe("January 15, 2026");
  });
});

describe("safe inline and block rendering", () => {
  it("renders documented inline markup without injecting HTML", () => {
    render(<JournalInlineText text={'**Bold** and [Diving](/diving) and <img src=x>'} />);
    expect(screen.getByText("Bold").tagName).toBe("STRONG");
    expect(screen.getByRole("link", { name: "Diving" })).toHaveAttribute("href", "/diving");
    expect(screen.getByText(/<img src=x>/)).toBeInTheDocument();
  });

  it("renders representative supported blocks and ignores unknown blocks", () => {
    render(
      <JournalArticleBlocks
        blocks={[
          { id: "h", type: "heading", level: 2, text: "A heading" },
          { id: "p", type: "paragraph", text: "A paragraph with *emphasis*." },
          { id: "l", type: "list", style: "bullet", items: ["One", "Two"] },
          { id: "t", type: "table", header: ["When"], rows: [{ cells: ["Winter"] }] },
          { id: "c", type: "callout", kind: "tip", text: "Useful tip" },
          { id: "d", type: "divider" },
          { id: "u", type: "futureBlock", text: "must not render" },
        ]}
      />
    );
    expect(screen.getByRole("heading", { name: "A heading" })).toBeInTheDocument();
    expect(screen.getByText("One")).toBeInTheDocument();
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByText("Useful tip")).toBeInTheDocument();
    expect(screen.queryByText("must not render")).not.toBeInTheDocument();
  });
});

describe("Journal index states", () => {
  it("renders empty, error, cards, category navigation, and pagination links", () => {
    const { rerender } = render(<JournalIndex articles={[]} />);
    expect(screen.getByText(/No articles are published yet/)).toBeInTheDocument();

    rerender(<JournalIndex articles={[]} error />);
    expect(screen.getByRole("alert")).toHaveTextContent("temporarily unavailable");

    rerender(
      <JournalIndex
        articles={[summary]}
        nextCursor="older"
        currentCursor="current"
        cursorTrail={[]}
      />
    );
    expect(screen.getByRole("link", { name: /Test Article/ })).toHaveAttribute("href", "/journal/test-article");
    expect(screen.getByRole("link", { name: "Trip Planning" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Older articles" })).toHaveAttribute("href", "/journal?cursor=older&trail=current");
  });
});

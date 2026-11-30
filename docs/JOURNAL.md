# Public Journal integration

The public Journal is rendered from the authoritative seasaba.app public API. seasaba.com does not read private Firestore collections, store article bodies, synchronize content, or implement a second CMS.

## API contract

- Base URL: `PUBLIC_DIVING_API_BASE_URL` (the existing seasaba.app public v1 API origin; despite the legacy variable name, it serves both diving and Journal endpoints).
- List: `GET /api/public/v1/articles?category=…&limit=…&cursor=…`
- Detail: `GET /api/public/v1/articles/{slug}`
- Images: `GET /api/public/v1/article-images/{articleId}/{fileName}`

Only published, publicly listed summaries/articles are exposed by the API. Missing or unpublished slugs return 404. Drafts, staff UIDs, internal notes, reviewer identity, and unpublished revisions are not part of the public response.

## Caching and publication lifecycle

The website deliberately uses `cache: "no-store"` for Journal list, detail, sitemap, and RSS fetches. seasaba.app already re-checks publication state live and caches immutable published versions internally for up to five minutes by version ID. Adding another mutable publication-state cache in seasaba.com would delay unpublishing and weaken correctness.

Practical freshness policy: publication, unpublishing, metadata edits, and body edits become visible on the next website request after seasaba.app exposes them. There is no website redeployment or content synchronization step. Image bytes may be cached by normal platform/browser image behavior, but image authorization remains mediated by seasaba.app's current published snapshot.

API failure behavior: Journal routes render a bounded unavailable/error state; unrelated pages do not depend on the Journal API. Sitemap generation omits Journal article URLs if the API cannot be reached rather than failing the whole sitemap.

## Rendering safety

Article bodies are structured blocks, not HTML. `components/journal/article-blocks.tsx` renders supported blocks and ignores unknown/staff-only blocks. Inline text supports only the documented markup vocabulary (`**bold**`, `*italic*`, `` `code` ``, and safe links) and never injects HTML.

## Missing public metadata capability

The current public API exposes `authorName` but intentionally does not expose reviewer identity. Reviewer attribution therefore cannot be rendered until contract-builder adds a reviewed public reviewer field to the API contract. Do not infer or fabricate it.

## #319 supporting documentation

The contract-builder importer preserves article title, slug, category, excerpt/meta description, publishable body blocks, review notes, source path, proposed author, proposed reviewer, content hash, and source commit. It does not preserve the public website's review-index publication order, consolidated initiative report, research source notes, photography assignment details as structured public metadata, or the raw dive-log research snapshot.

Before retiring PR #319, preserve the non-article supporting materials in one documentation-only location. Recommended: copy `docs/journal/review-index.md`, `docs/journal/evergreen-content-report.md`, and `docs/journal/research/source-and-audit-notes.md` into a permanent `docs/journal/` directory on master or into the contract-builder documentation, while leaving article bodies authoritative only in seasaba.app. Do not copy the 23 article Markdown bodies into a second authoritative store.

## PR #247 reuse assessment

Reused selectively:

- Article-card visual language: category eyebrow, title, excerpt, author/date metadata, responsive image-first card.
- Journal index composition: restrained editorial grid rather than carousel/search/filter infrastructure.
- Figure/callout rendering concepts, adapted to the structured public API block model.
- RSS feed route pattern and metadata enhancement concepts.

Superseded and not reused:

- Repo-local article modules, typed article registry, static content validation, and file-backed content API. seasaba.app is now authoritative.
- Static generation from local content. Publication state must be live without a website deployment.
- Any implementation path that would create a second content database, synchronization job, or editorial workflow.

## PR #319 import preservation assessment

The production importer preserves the publishable article title, slug, category, excerpt/meta description, converted body blocks, review notes, proposed author, proposed reviewer, source path, content hash, and source commit in staff-side/import metadata. It does not make reviewer identity public, does not import featured images, initializes author as the Sea Saba organization, and leaves related-article slugs empty.

Valuable materials not represented as publishable article content are the initiative-level publication order, consolidated report, research/source audit notes, photography requirements, and dive-log methodology/results. Preserve those supporting documents once, as documentation, before retiring PR #319. Do not preserve duplicate article bodies outside seasaba.app.

## Recommended initial publication sequence

Use the first six articles from the PR #319 review index after owner editorial approval, photography assignment, and seasaba.app metadata completion:

1. How to Get to Saba
2. What to Expect on a Diving Day With Sea Saba
3. Planning Your First Diving Vacation in Saba
4. Where to Stay on Saba for a Diving Vacation
5. The Best Time of Year to Dive in Saba
6. How Much Does a Diving Vacation in Saba Cost?

Do not publish any article merely because it exists in the import. Publication remains an explicit owner/editorial action in seasaba.app.

## Launch/commissioning requirements

Before merging or launching this website integration:

1. Confirm the production seasaba.com environment uses the intended `PUBLIC_DIVING_API_BASE_URL` origin (`https://seasaba.app`).
2. Confirm the seasaba.app public Journal API is commissioned in production.
3. Import/commission the PR #319 content in seasaba.app separately; PR #319 itself must remain unmodified and unmerged.
4. Use fictional test content only in Preview/local. Do not expose unpublished production drafts through a preview mechanism.
5. Decide reviewer-attribution requirements. The current public API omits reviewer identity; adding it requires a contract-builder API change and owner/editorial approval.
6. After merge, validate `/journal`, one published article, RSS, sitemap, image delivery, and publication/unpublication behavior in production.

## Navigation decision

Journal is added as one top-level navigation item and one footer Explore link. No homepage section is added in the initial implementation: the homepage already carries multiple high-priority commercial and operational pathways, and an additional editorial section would add crowding before the Journal has an established published corpus. Reconsider a restrained featured-articles homepage section after the first five or six articles are published and photography is available.

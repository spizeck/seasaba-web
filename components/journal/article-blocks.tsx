import type { JournalBlock } from "@/lib/journal";
import { JournalInlineText } from "./inline-text";
import { JournalImage } from "./journal-image";
import { YouTubeEmbed } from "@/components/youtube-embed";

/** Render the public Journal structured block union. Unknown or staff-only block types are ignored. */
export function JournalArticleBlocks({ blocks }: { blocks: JournalBlock[] }) {
  return (
    <div className="space-y-6">
      {blocks.map((block, index) => (
        <JournalBlockView key={typeof block.id === "string" ? block.id : index} block={block} />
      ))}
    </div>
  );
}

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function JournalBlockView({ block }: { block: JournalBlock }) {
  switch (block.type) {
    case "heading": {
      const content = <JournalInlineText text={text(block.text)} />;
      return block.level === 3 ? (
        <h3 className="pt-4 text-xl font-semibold text-foreground">{content}</h3>
      ) : (
        <h2 className="pt-6 text-2xl font-semibold text-foreground">{content}</h2>
      );
    }
    case "paragraph":
      return <p className="leading-relaxed text-foreground/90"><JournalInlineText text={text(block.text)} /></p>;
    case "list": {
      const items = Array.isArray(block.items) ? block.items.filter((item): item is string => typeof item === "string") : [];
      const children = items.map((item, i) => <li key={i}><JournalInlineText text={item} /></li>);
      return block.style === "numbered"
        ? <ol className="list-decimal space-y-2 pl-6">{children}</ol>
        : <ul className="list-disc space-y-2 pl-6">{children}</ul>;
    }
    case "checklist": {
      const items = Array.isArray(block.items) ? block.items : [];
      return (
        <ul className="space-y-2 pl-1">
          {items.map((item, i) => {
            if (typeof item !== "object" || item === null) return null;
            const row = item as { text?: unknown; checked?: unknown };
            return (
              <li key={i} className="flex gap-2">
                <span aria-hidden="true">{row.checked === true ? "☑" : "☐"}</span>
                <span className="sr-only">{row.checked === true ? "Checked" : "Unchecked"}</span>
                <span><JournalInlineText text={text(row.text)} /></span>
              </li>
            );
          })}
        </ul>
      );
    }
    case "table": {
      const header = Array.isArray(block.header) ? block.header.filter((v): v is string => typeof v === "string") : [];
      const rows = Array.isArray(block.rows) ? block.rows : [];
      return (
        <div tabIndex={0} className="not-prose overflow-x-auto rounded-xl border border-border/50">
          <table className="w-full min-w-[36rem] border-collapse text-sm">
            {header.length > 0 && (
              <thead className="bg-muted/50">
                <tr>{header.map((cell, i) => <th key={i} className="px-4 py-3 text-left font-semibold"><JournalInlineText text={cell} /></th>)}</tr>
              </thead>
            )}
            <tbody>
              {rows.map((row, r) => {
                const cells = typeof row === "object" && row !== null && Array.isArray((row as { cells?: unknown }).cells)
                  ? (row as { cells: unknown[] }).cells.filter((v): v is string => typeof v === "string")
                  : [];
                return <tr key={r} className="border-t border-border/40">{cells.map((cell, c) => <td key={c} className="px-4 py-3 align-top"><JournalInlineText text={cell} /></td>)}</tr>;
              })}
            </tbody>
          </table>
        </div>
      );
    }
    case "figure": {
      const url = text(block.imageUrl);
      if (!/^https:/.test(url)) return null;
      const caption = text(block.caption);
      return (
        <figure className="not-prose">
          <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-muted">
            <JournalImage url={url} alt={text(block.alt)} sizes="(min-width: 768px) 42rem, 100vw" className="object-cover" />
          </div>
          {(caption || text(block.credit)) && (
            <figcaption className="mt-2 text-sm text-muted-foreground">
              {caption}{caption && text(block.credit) ? " " : ""}{text(block.credit) ? `Photo: ${text(block.credit)}` : ""}
            </figcaption>
          )}
        </figure>
      );
    }
    case "videoEmbed":
      if (block.provider !== "youtube" || typeof block.videoId !== "string") return null;
      return <YouTubeEmbed videoId={block.videoId} title={text(block.title) || "Journal video"} />;
    case "callout": {
      const kind = text(block.kind) || "info";
      return (
        <aside className="rounded-xl border border-primary/20 bg-primary/5 p-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">{kind}</p>
          <p className="mt-2 leading-relaxed"><JournalInlineText text={text(block.text)} /></p>
        </aside>
      );
    }
    case "procedureSteps": {
      const steps = Array.isArray(block.steps) ? block.steps : [];
      return (
        <ol className="space-y-4">
          {steps.map((step, i) => {
            if (typeof step !== "object" || step === null) return null;
            const s = step as { text?: unknown; note?: unknown; warning?: unknown };
            return (
              <li key={i} className="rounded-xl border border-border/50 p-4">
                <JournalInlineText text={text(s.text)} />
                {text(s.note) && <p className="mt-2 text-sm text-muted-foreground">{text(s.note)}</p>}
                {text(s.warning) && <p className="mt-2 text-sm font-medium text-amber-700">{text(s.warning)}</p>}
              </li>
            );
          })}
        </ol>
      );
    }
    case "divider":
      return <hr className="border-border/60" />;
    case "code":
      return <pre tabIndex={0} className="overflow-x-auto rounded-xl bg-muted p-4 text-sm"><code>{text(block.code)}</code></pre>;
    case "externalRef": {
      const url = text(block.url);
      if (!/^https:/.test(url)) return null;
      return (
        <a href={url} target="_blank" rel="noopener noreferrer" className="block rounded-xl border border-border/50 p-4 no-underline transition-colors hover:border-primary/30">
          <span className="font-medium text-primary">{text(block.label) || url}</span>
          {text(block.description) && <span className="mt-1 block text-sm text-muted-foreground">{text(block.description)}</span>}
        </a>
      );
    }
    default:
      return null;
  }
}

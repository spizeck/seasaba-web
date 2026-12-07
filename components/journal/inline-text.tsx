import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Safe renderer for the Journal API's documented inline markup:
 * **bold**, *italic*, `code`, and [label](target). Text is never injected
 * as HTML. Malformed or unrecognized markup remains literal text.
 */
export function JournalInlineText({ text }: { text: string }) {
  return <>{renderInline(text)}</>;
}

function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let rest = text;
  let key = 0;
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/;
  while (rest) {
    const match = rest.match(pattern);
    if (!match || match.index === undefined) {
      nodes.push(rest);
      break;
    }
    if (match.index > 0) nodes.push(rest.slice(0, match.index));
    const token = match[0];
    if (token.startsWith("**")) {
      nodes.push(<strong key={key++}>{renderInline(token.slice(2, -2))}</strong>);
    } else if (token.startsWith("*")) {
      nodes.push(<em key={key++}>{renderInline(token.slice(1, -1))}</em>);
    } else if (token.startsWith("`")) {
      nodes.push(<code key={key++}>{token.slice(1, -1)}</code>);
    } else {
      const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(token);
      if (link) nodes.push(renderLink(link[1], link[2], key++));
      else nodes.push(token);
    }
    rest = rest.slice(match.index + token.length);
  }
  return nodes;
}

function renderLink(label: string, href: string, key: number): ReactNode {
  const body = renderInline(label);
  if (href.startsWith("/") || href.startsWith("#")) {
    return <Link key={key} href={href} className="font-medium text-primary underline decoration-primary/40 underline-offset-2 hover:text-primary/80 focus-ring">{body}</Link>;
  }
  if (/^https:/.test(href) || href.startsWith("mailto:")) {
    return (
      <a key={key} href={href} target={href.startsWith("https:") ? "_blank" : undefined} rel="noopener noreferrer" className="font-medium text-primary underline decoration-primary/40 underline-offset-2 hover:text-primary/80 focus-ring">
        {body}
      </a>
    );
  }
  return label;
}

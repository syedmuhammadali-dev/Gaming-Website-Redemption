import type { ReactNode } from "react";

/**
 * Renders author-written plain text as semantic HTML. Only a tiny, fixed set of
 * block types is produced and every string is emitted as a React text node, so
 * stored content can never inject markup or scripts.
 *   "## Heading" -> h2, "### Heading" -> h3, "- item" lines -> ul, anything else -> p
 */
export function renderContent(content: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  content.replace(/\r\n/g, "\n").split(/\n{2,}/).forEach((block, index) => {
    const text = block.trim();
    if (!text) return;
    if (text.startsWith("### ")) nodes.push(<h3 key={index}>{text.slice(4).trim()}</h3>);
    else if (text.startsWith("## ")) nodes.push(<h2 key={index}>{text.slice(3).trim()}</h2>);
    else if (text.split("\n").every((line) => line.trim().startsWith("- "))) nodes.push(<ul key={index}>{text.split("\n").map((line, i) => <li key={i}>{line.trim().slice(2)}</li>)}</ul>);
    else nodes.push(<p key={index}>{text}</p>);
  });
  return nodes;
}

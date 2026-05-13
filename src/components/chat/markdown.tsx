/**
 * Tiny inline markdown renderer for chat messages. Handles the limited
 * subset the agent emits: bold, italic, inline code, links, lists, and
 * paragraphs. Avoids the `react-markdown` bundle entirely.
 */

import { Fragment } from "react";

type InlineNode = string | React.ReactElement;

function renderInline(text: string, keyPrefix: string): InlineNode[] {
  const result: InlineNode[] = [];
  let i = 0;
  let buffer = "";

  const flush = (): void => {
    if (buffer.length > 0) {
      result.push(buffer);
      buffer = "";
    }
  };

  while (i < text.length) {
    const ch = text[i];

    // Inline code `…`
    if (ch === "`") {
      const end = text.indexOf("`", i + 1);
      if (end !== -1) {
        flush();
        result.push(
          <code
            key={`${keyPrefix}-c-${i}`}
            className="rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[0.85em] text-[var(--fg)]"
          >
            {text.slice(i + 1, end)}
          </code>,
        );
        i = end + 1;
        continue;
      }
    }

    // Bold **…**
    if (ch === "*" && text[i + 1] === "*") {
      const end = text.indexOf("**", i + 2);
      if (end !== -1) {
        flush();
        result.push(
          <strong key={`${keyPrefix}-b-${i}`} className="font-medium text-[var(--fg)]">
            {text.slice(i + 2, end)}
          </strong>,
        );
        i = end + 2;
        continue;
      }
    }

    // Italic _…_
    if (ch === "_") {
      const end = text.indexOf("_", i + 1);
      if (end !== -1 && end !== i + 1) {
        flush();
        result.push(
          <em key={`${keyPrefix}-i-${i}`} className="italic">
            {text.slice(i + 1, end)}
          </em>,
        );
        i = end + 1;
        continue;
      }
    }

    // Link [label](url)
    if (ch === "[") {
      const labelEnd = text.indexOf("]", i + 1);
      if (labelEnd !== -1 && text[labelEnd + 1] === "(") {
        const urlEnd = text.indexOf(")", labelEnd + 2);
        if (urlEnd !== -1) {
          flush();
          const href = text.slice(labelEnd + 2, urlEnd);
          const label = text.slice(i + 1, labelEnd);
          const isAnchor = href.startsWith("#");
          result.push(
            <a
              key={`${keyPrefix}-a-${i}`}
              href={href}
              target={isAnchor ? undefined : "_blank"}
              rel={isAnchor ? undefined : "noopener noreferrer"}
              className="underline decoration-[var(--accent)] decoration-1 underline-offset-2 hover:text-[var(--accent)]"
            >
              {label}
            </a>,
          );
          i = urlEnd + 1;
          continue;
        }
      }
    }

    buffer += ch;
    i += 1;
  }
  flush();
  return result;
}

export function Markdown({ children }: { children: string }): React.ReactElement {
  // Split into blocks separated by blank lines.
  const blocks: string[] = children.replace(/\r\n/g, "\n").split(/\n{2,}/);

  return (
    <div className="flex flex-col gap-3 text-[var(--fg)]">
      {blocks.map((block, bi) => {
        const lines: string[] = block.split("\n");
        const allBullets: boolean =
          lines.length > 0 && lines.every((l) => /^\s*- /.test(l));
        if (allBullets) {
          return (
            <ul
              key={bi}
              className="flex flex-col gap-1.5 text-sm leading-relaxed text-[var(--fg-muted)]"
            >
              {lines.map((line, li) => {
                const body = line.replace(/^\s*- /, "");
                return (
                  <li
                    key={`${bi}-${li}`}
                    className="relative pl-4 before:absolute before:left-0 before:top-[0.6em] before:h-px before:w-2 before:bg-[var(--fg-subtle)]"
                  >
                    {renderInline(body, `b${bi}l${li}`)}
                  </li>
                );
              })}
            </ul>
          );
        }
        return (
          <p
            key={bi}
            className="text-sm leading-relaxed text-[var(--fg-muted)] sm:text-[15px]"
          >
            {lines.map((line, li) => (
              <Fragment key={`${bi}-${li}`}>
                {renderInline(line, `b${bi}l${li}`)}
                {li < lines.length - 1 ? <br /> : null}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function inlineCode(value: string) {
  const code: string[] = [];
  const withPlaceholders = value.replace(/`([^`]+)`/g, (_match, content: string) => {
    const index = code.push(`<code>${escapeHtml(content)}</code>`) - 1;
    return `\u0000${index}\u0000`;
  });

  let escaped = escapeHtml(withPlaceholders);
  escaped = escaped.replace(
    /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>',
  );
  escaped = escaped.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  escaped = escaped.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
  escaped = escaped.replace(/~~([^~]+)~~/g, "<del>$1</del>");
  escaped = escaped.replace(
    /\u0000(\d+)\u0000/g,
    (_match, index: string) => code[Number(index)] ?? "",
  );
  return escaped;
}

function splitTableRow(line: string) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function isTableDivider(line: string) {
  return /^\s*\|?[\s:|-]+\|?\s*$/.test(line) && line.includes("-");
}

export function renderMarkdown(markdown: string) {
  const lines = markdown.replaceAll("\r\n", "\n").split("\n");
  const html: string[] = [];
  let index = 0;

  const isBlockStart = (line: string) =>
    /^(#{1,4}\s|```|>\s?|[-*]\s|\d+\.\s|---+$|\*\*\*+$)/.test(line);

  while (index < lines.length) {
    const line = lines[index] ?? "";

    if (!line.trim()) {
      index += 1;
      continue;
    }

    if (line.startsWith("```")) {
      const language = line.slice(3).trim();
      const buffer: string[] = [];
      index += 1;
      while (index < lines.length && !lines[index]?.startsWith("```")) {
        buffer.push(lines[index] ?? "");
        index += 1;
      }
      index += 1;
      html.push(
        `<pre><code${language ? ` class="language-${escapeHtml(language)}"` : ""}>${escapeHtml(buffer.join("\n"))}</code></pre>`,
      );
      continue;
    }

    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    if (heading) {
      const level = Math.min(Math.max(heading[1]?.length ?? 2, 2), 3);
      html.push(`<h${level}>${inlineCode(heading[2] ?? "")}</h${level}>`);
      index += 1;
      continue;
    }

    if (/^(---+|\*\*\*+)$/.test(line.trim())) {
      html.push("<hr />");
      index += 1;
      continue;
    }

    if (line.includes("|") && isTableDivider(lines[index + 1] ?? "")) {
      const header = splitTableRow(line);
      index += 2;
      const rows: string[][] = [];
      while (index < lines.length && (lines[index] ?? "").includes("|")) {
        rows.push(splitTableRow(lines[index] ?? ""));
        index += 1;
      }
      html.push("<table><thead><tr>");
      for (const cell of header) {
        html.push(`<th>${inlineCode(cell)}</th>`);
      }
      html.push("</tr></thead><tbody>");
      for (const row of rows) {
        html.push("<tr>");
        for (const cell of row) {
          html.push(`<td>${inlineCode(cell)}</td>`);
        }
        html.push("</tr>");
      }
      html.push("</tbody></table>");
      continue;
    }

    if (/^[-*]\s/.test(line)) {
      html.push("<ul>");
      while (index < lines.length && /^[-*]\s/.test(lines[index] ?? "")) {
        html.push(`<li>${inlineCode((lines[index] ?? "").replace(/^[-*]\s/, ""))}</li>`);
        index += 1;
      }
      html.push("</ul>");
      continue;
    }

    if (/^\d+\.\s/.test(line)) {
      html.push("<ol>");
      while (index < lines.length && /^\d+\.\s/.test(lines[index] ?? "")) {
        html.push(
          `<li>${inlineCode((lines[index] ?? "").replace(/^\d+\.\s/, ""))}</li>`,
        );
        index += 1;
      }
      html.push("</ol>");
      continue;
    }

    if (line.startsWith(">")) {
      const buffer: string[] = [];
      while (index < lines.length && (lines[index] ?? "").startsWith(">")) {
        buffer.push((lines[index] ?? "").replace(/^>\s?/, ""));
        index += 1;
      }
      html.push(`<blockquote>${inlineCode(buffer.join(" "))}</blockquote>`);
      continue;
    }

    const paragraph: string[] = [line];
    index += 1;
    while (
      index < lines.length &&
      (lines[index] ?? "").trim() &&
      !isBlockStart(lines[index] ?? "")
    ) {
      paragraph.push(lines[index] ?? "");
      index += 1;
    }
    html.push(`<p>${inlineCode(paragraph.join(" "))}</p>`);
  }

  return html.join("");
}

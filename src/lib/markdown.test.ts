import { describe, expect, it } from "vitest";
import { renderMarkdown } from "./markdown";

describe("renderMarkdown", () => {
  it("renders headings, paragraphs, and thematic breaks", () => {
    const html = renderMarkdown("# Title\n\nA paragraph.\n\n---\n\n### Section");
    expect(html).toContain("<h2>Title</h2>");
    expect(html).toContain("<p>A paragraph.</p>");
    expect(html).toContain("<hr />");
    expect(html).toContain("<h3>Section</h3>");
  });

  it("renders unordered and ordered lists", () => {
    const html = renderMarkdown("- one\n- two\n\n1. first\n2. second");
    expect(html).toContain("<ul><li>one</li><li>two</li></ul>");
    expect(html).toContain("<ol><li>first</li><li>second</li></ol>");
  });

  it("renders fenced code blocks and escapes their contents", () => {
    const html = renderMarkdown('```ts\nconst value = "<tag>";\n```');
    expect(html).toContain('<pre><code class="language-ts">');
    expect(html).toContain("&lt;tag&gt;");
    expect(html).not.toContain("<tag>");
  });

  it("renders inline code, links, bold, italic, and strikethrough", () => {
    const html = renderMarkdown(
      "Use `embed()` with [the docs](https://example.com) for **quality** and *speed* and ~~cost~~.",
    );
    expect(html).toContain("<code>embed()</code>");
    expect(html).toContain(
      '<a href="https://example.com" target="_blank" rel="noopener noreferrer">the docs</a>',
    );
    expect(html).toContain("<strong>quality</strong>");
    expect(html).toContain("<em>speed</em>");
    expect(html).toContain("<del>cost</del>");
  });

  it("renders blockquotes and tables", () => {
    const quote = renderMarkdown("> A thoughtful note\n> continued here");
    expect(quote).toBe("<blockquote>A thoughtful note continued here</blockquote>");

    const table = renderMarkdown(
      "| Model | Context |\n| --- | --- |\n| Alpha | 128k |",
    );
    expect(table).toContain("<table><thead><tr>");
    expect(table).toContain("<th>Model</th>");
    expect(table).toContain("<td>128k</td>");
  });

  it("escapes raw HTML in every text path", () => {
    const html = renderMarkdown(
      '# <script>alert("x")</script>\n\nText with <img src=x onerror=alert(1)> and `</code>`.',
    );
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img");
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain("&lt;/code&gt;");
  });

  it("does not render javascript: links", () => {
    const html = renderMarkdown("[click](javascript:alert(1))");
    expect(html).not.toContain('href="javascript:');
  });

  it("normalizes CRLF input", () => {
    const html = renderMarkdown("# One\r\n\r\nText\r\n- item");
    expect(html).toContain("<h2>One</h2>");
    expect(html).toContain("<ul><li>item</li></ul>");
  });
});

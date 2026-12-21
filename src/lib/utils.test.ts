import { describe, expect, it } from "vitest";
import {
  chunk,
  cn,
  completionPercent,
  formatDate,
  isHttpUrl,
  parseGithubUrl,
  parseTags,
  safeRedirectPath,
  searchDocument,
  slugify,
  youtubeIdFromUrl,
  youtubeThumbnail,
} from "./utils";

describe("cn", () => {
  it("joins class names and drops empty values", () => {
    expect(cn("card", false, null, undefined, "is-active")).toBe(
      "card is-active",
    );
  });
});

describe("slugify", () => {
  it("produces lowercase hyphenated slugs", () => {
    expect(slugify("Retrieval-Augmented Generation")).toBe(
      "retrieval-augmented-generation",
    );
    expect(slugify("  Agents & Tools  ")).toBe("agents-tools");
  });

  it("strips leading and trailing separators", () => {
    expect(slugify("--Hello World!--")).toBe("hello-world");
  });
});

describe("completionPercent", () => {
  it("rounds percentages", () => {
    expect(completionPercent(1, 3)).toBe(33);
    expect(completionPercent(2, 3)).toBe(67);
  });

  it("returns zero for an empty or invalid total", () => {
    expect(completionPercent(0, 0)).toBe(0);
    expect(completionPercent(3, -1)).toBe(0);
  });
});

describe("formatDate", () => {
  it("formats ISO strings and Date objects consistently", () => {
    const expected = "Mar 5, 2026";
    expect(formatDate("2026-03-05T12:00:00.000Z")).toBe(expected);
    expect(formatDate(new Date("2026-03-05T12:00:00.000Z"))).toBe(expected);
  });
});

describe("youtube helpers", () => {
  it("extracts video IDs from common URL shapes", () => {
    expect(youtubeIdFromUrl("https://www.youtube.com/watch?v=abc123")).toBe(
      "abc123",
    );
    expect(youtubeIdFromUrl("https://youtu.be/abc123")).toBe("abc123");
    expect(youtubeIdFromUrl("https://www.youtube.com/embed/abc123")).toBe(
      "abc123",
    );
    expect(youtubeIdFromUrl("https://www.youtube.com/shorts/abc123")).toBe(
      "abc123",
    );
  });

  it("returns null for non-video URLs", () => {
    expect(youtubeIdFromUrl("https://example.com/watch")).toBeNull();
    expect(youtubeIdFromUrl("not a url")).toBeNull();
  });

  it("builds a thumbnail only when a video ID exists", () => {
    expect(youtubeThumbnail("https://youtu.be/abc123")).toBe(
      "https://img.youtube.com/vi/abc123/hqdefault.jpg",
    );
    expect(youtubeThumbnail("https://example.com")).toBeNull();
  });
});

describe("parseGithubUrl", () => {
  it("extracts owner and repository", () => {
    expect(parseGithubUrl("https://github.com/openai/openai-cookbook")).toEqual({
      owner: "openai",
      repo: "openai-cookbook",
    });
    expect(parseGithubUrl("https://github.com/owner/repo.git")).toEqual({
      owner: "owner",
      repo: "repo",
    });
  });

  it("rejects non-GitHub and incomplete URLs", () => {
    expect(parseGithubUrl("https://gitlab.com/owner/repo")).toBeNull();
    expect(parseGithubUrl("https://github.com/owner")).toBeNull();
    expect(parseGithubUrl("nope")).toBeNull();
  });
});

describe("safeRedirectPath", () => {
  it("keeps same-origin paths and drops fragments", () => {
    expect(safeRedirectPath("/dashboard")).toBe("/dashboard");
    expect(safeRedirectPath("/topics/x?tab=notes")).toBe("/topics/x?tab=notes");
    expect(safeRedirectPath("/topics/x?tab=notes#section")).toBe(
      "/topics/x?tab=notes",
    );
    expect(safeRedirectPath("/#topics")).toBe("/");
  });

  it("rejects protocol-relative, absolute, and backslash paths", () => {
    expect(safeRedirectPath("https://evil.example")).toBe("/");
    expect(safeRedirectPath("//evil.example")).toBe("/");
    expect(safeRedirectPath("\\\\evil.example")).toBe("/");
    expect(safeRedirectPath("/path\\to")).toBe("/");
    expect(safeRedirectPath(null)).toBe("/");
  });
});

describe("searchDocument", () => {
  it("joins defined parts and lowercases the result", () => {
    expect(searchDocument("Transformers", null, "Attention Is All You Need")).toBe(
      "transformers attention is all you need",
    );
  });
});

describe("parseTags", () => {
  it("splits, trims, and drops empty tags", () => {
    expect(parseTags("rag, evaluation ,, agents ")).toEqual([
      "rag",
      "evaluation",
      "agents",
    ]);
    expect(parseTags(null)).toEqual([]);
  });
});

describe("isHttpUrl", () => {
  it("accepts only http(s) URLs", () => {
    expect(isHttpUrl("https://example.com")).toBe(true);
    expect(isHttpUrl("http://example.com")).toBe(true);
    expect(isHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isHttpUrl("ftp://example.com")).toBe(false);
  });
});

describe("chunk", () => {
  it("splits arrays into fixed-size chunks", () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
  });

  it("returns an empty array for empty input", () => {
    expect(chunk([], 3)).toEqual([]);
  });
});

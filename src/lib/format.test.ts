import { describe, expect, it } from "vitest";
import {
  articleKindLabel,
  compactNumber,
  difficultyLabel,
  domainFromUrl,
  formatMinutes,
  formatNumber,
  formatReadingTime,
  initials,
  languageLabel,
  pluralize,
  relativeTime,
  stageLabel,
  truncate,
  typeLabel,
} from "./format";

describe("number formatting", () => {
  it("formats and compacts numbers", () => {
    expect(formatNumber(12345)).toBe("12,345");
    expect(compactNumber(12500)).toBe("12.5K");
  });
});

describe("formatMinutes", () => {
  it("uses minutes below an hour", () => {
    expect(formatMinutes(45)).toBe("45 min");
  });

  it("uses hours and optional remainder", () => {
    expect(formatMinutes(120)).toBe("2 hr");
    expect(formatMinutes(135)).toBe("2 hr 15 min");
  });
});

describe("formatReadingTime", () => {
  it("renders a reading-time label", () => {
    expect(formatReadingTime(7)).toBe("7 min read");
  });
});

describe("initials", () => {
  it("builds initials from names", () => {
    expect(initials("Ada Lovelace")).toBe("AL");
    expect(initials("Grace Brewster Hopper")).toBe("GH");
    expect(initials("Lin")).toBe("LI");
  });

  it("falls back for blank names", () => {
    expect(initials("   ")).toBe("M");
  });
});

describe("domainFromUrl", () => {
  it("strips the www prefix", () => {
    expect(domainFromUrl("https://www.example.com/path")).toBe("example.com");
  });

  it("returns the original value when parsing fails", () => {
    expect(domainFromUrl("not a url")).toBe("not a url");
  });
});

describe("pluralize", () => {
  it("handles singular, default plural, and explicit plural", () => {
    expect(pluralize(1, "resource")).toBe("resource");
    expect(pluralize(2, "resource")).toBe("resources");
    expect(pluralize(2, "category", "categories")).toBe("categories");
  });
});

describe("label maps", () => {
  it("maps known values and falls back to raw values", () => {
    expect(typeLabel("research_paper")).toBe("Research paper");
    expect(typeLabel("unknown")).toBe("unknown");
    expect(difficultyLabel("advanced")).toBe("Advanced");
    expect(stageLabel("production")).toBe("Production");
    expect(articleKindLabel("editorial")).toBe("Field note");
    expect(languageLabel("en")).toBe("English");
    expect(languageLabel("hi")).toBe("Hindi");
  });
});

describe("relativeTime", () => {
  const now = new Date("2026-06-15T12:00:00.000Z");

  it("describes past and future dates", () => {
    expect(relativeTime("2026-06-14T12:00:00.000Z", now)).toBe("yesterday");
    expect(relativeTime("2026-06-18T12:00:00.000Z", now)).toBe("in 3 days");
  });

  it("returns just now for very recent dates", () => {
    expect(relativeTime("2026-06-15T11:59:30.000Z", now)).toBe("just now");
  });
});

describe("truncate", () => {
  it("leaves short values untouched", () => {
    expect(truncate("short", 10)).toBe("short");
  });

  it("truncates with an ellipsis within the limit", () => {
    const result = truncate("a long sentence that must shrink", 12);
    expect(result.endsWith("…")).toBe(true);
    expect(result.length).toBeLessThanOrEqual(12);
  });
});

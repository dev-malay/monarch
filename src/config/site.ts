export const site = {
  name: "Monarch",
  wordmark: "Monarch",
  description:
    "A curated AI engineering learning and discovery platform. Roadmaps, topics, resources, repositories, and field notes for people who build with models.",
  url: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
  tagline: "The AI engineering field guide.",
} as const;

export const primaryNav = [
  { href: "/roadmaps", label: "Roadmaps" },
  { href: "/library", label: "Library" },
  { href: "/github", label: "GitHub" },
  { href: "/videos", label: "Videos" },
  { href: "/companies", label: "Companies" },
] as const;

export const secondaryNav = [
  { href: "/blog", label: "Field notes" },
  { href: "/compare", label: "Comparisons" },
  { href: "/students", label: "Students" },
  { href: "/faq", label: "FAQ & support" },
] as const;

export const footerGroups = [
  {
    title: "Learn",
    links: [
      { href: "/roadmaps", label: "Learning roadmaps" },
      { href: "/library", label: "Resource library" },
      { href: "/videos", label: "Videos & guides" },
      { href: "/students", label: "Student hub" },
    ],
  },
  {
    title: "Discover",
    links: [
      { href: "/github", label: "GitHub repositories" },
      { href: "/companies", label: "AI companies" },
      { href: "/blog", label: "Field notes" },
      { href: "/compare", label: "Comparisons" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/dashboard", label: "Dashboard" },
      { href: "/bookmarks", label: "Bookmarks" },
      { href: "/collections", label: "Collections" },
      { href: "/settings", label: "Settings" },
    ],
  },
  {
    title: "Monarch",
    links: [
      { href: "/faq", label: "FAQ & support" },
      { href: "/search", label: "Search" },
    ],
  },
] as const;

export const languageOptions = [
  { value: "en", label: "English" },
  { value: "en-hi", label: "English + Hindi" },
] as const;

export const stages = [
  { value: "foundations", label: "Foundations" },
  { value: "core", label: "Core concepts" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
  { value: "production", label: "Production engineering" },
] as const;

export const resourceTypes = [
  { value: "documentation", label: "Documentation" },
  { value: "article", label: "Article" },
  { value: "research_paper", label: "Research paper" },
  { value: "github", label: "GitHub repository" },
  { value: "youtube", label: "YouTube video" },
  { value: "course", label: "Course" },
  { value: "tutorial", label: "Tutorial" },
  { value: "tool", label: "Tool" },
  { value: "open_source", label: "Open source" },
] as const;

export const difficulties = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
] as const;

export const companyCategories = [
  { value: "foundation_models", label: "Foundation models" },
  { value: "infrastructure", label: "AI infrastructure" },
  { value: "developer_tools", label: "Developer tools" },
  { value: "agent_platforms", label: "Agent platforms" },
  { value: "applications", label: "AI applications" },
  { value: "research", label: "Research organizations" },
] as const;

export type LanguagePreference = (typeof languageOptions)[number]["value"];
export type ResourceType = (typeof resourceTypes)[number]["value"];
export type Difficulty = (typeof difficulties)[number]["value"];
export type CompanyCategory = (typeof companyCategories)[number]["value"];
export type Stage = (typeof stages)[number]["value"];

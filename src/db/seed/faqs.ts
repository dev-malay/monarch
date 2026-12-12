import type { SeedFaq } from "./types";

export const seedFaqs: SeedFaq[] = [
  {
    question: "What is Monarch?",
    answer:
      "Monarch is a curated learning and discovery platform for AI engineering. It combines structured roadmaps, a library of documentation and courses, GitHub projects, video recommendations, company profiles, and original field notes so you can move from concepts to working systems without assembling a curriculum from scratch.",
  },
  {
    question: "Is Monarch free to use?",
    answer:
      "Yes. Reading roadmaps, browsing the library, and accessing field notes and company profiles does not require payment. There is no paid tier or locked lesson in the current product.",
  },
  {
    question: "Do I need an account?",
    answer:
      "You can browse Monarch without an account. An account is required to bookmark resources, create collections, mark topics complete, and keep roadmap progress; you can sign up with an email address and password, or with GitHub where that option is configured.",
  },
  {
    question: "How do bookmarks and collections work?",
    answer:
      "Bookmarks save individual resources or topics to your account for later. Collections group saved resources under a title and description, and they are private to you; they are a personal workspace rather than a public playlist.",
  },
  {
    question: "How is progress tracked?",
    answer:
      "Progress is counted from the topics you explicitly mark complete, shown as completed versus total topics for a module or roadmap. Monarch records completion and your last visited topic; it does not measure time spent, quiz scores, or reading history.",
  },
  {
    question: "How are resources chosen?",
    answer:
      "The editorial team selects resources from official documentation, research papers, maintained open-source projects, and established courses. Each entry is judged on accuracy, practical usefulness, and whether it still reflects how the technology is used; entries are not ranked by popularity alone.",
  },
  {
    question: "How often are roadmaps updated?",
    answer:
      "Roadmaps are reviewed as models, frameworks, and serving tools change, with corrections made when a resource becomes outdated or misleading. Updates do not follow a fixed schedule, and individual roadmap pages do not yet show a public changelog.",
  },
  {
    question: "How fresh is the GitHub data?",
    answer:
      "Repository stars, primary language, and topics are fetched from the GitHub API and cached for 12 hours. If GitHub rate-limits a refresh, Monarch keeps the last successful values rather than showing an error or invented number.",
  },
  {
    question: "How can I suggest a resource?",
    answer:
      "Send the resource link, a one-line summary, and the roadmap or category it belongs in through the support contact on this page. Suggestions are reviewed against the same criteria as existing entries, and not every submission is added; a link being new or popular is not enough on its own.",
  },
  {
    question: "How do I get support?",
    answer:
      "Use the support contact on this page for account problems, content corrections, broken links, or accessibility issues. Include the email address on your account and the page URL so the issue can be reproduced; every message is read, though response times vary.",
  },
];

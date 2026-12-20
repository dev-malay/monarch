export type RoadmapGroup = {
  slug: string;
  title: string;
  description: string;
  /** Roadmap slugs in the order tracks should be presented. */
  tracks: readonly string[];
};

export const roadmapGroups: readonly RoadmapGroup[] = [
  {
    slug: "ai-engineering",
    title: "AI Engineer + Applied AI Engineer",
    description:
      "Two routes into building on top of foundation models. Take the broader AI Engineer path from programming foundations through agents and production, or the product-focused Applied AI Engineer path for shipping reliable AI features in existing applications.",
    tracks: ["ai-engineer", "applied-ai-engineer"],
  },
  {
    slug: "machine-learning",
    title: "Machine Learning + Deep Learning",
    description:
      "Two routes into owning models end to end. Take the Machine Learning Engineer path from statistical foundations through serving and monitoring, or the Deep Learning path through architectures, training, and compression.",
    tracks: ["ml-engineer", "deep-learning"],
  },
  {
    slug: "agents-and-infrastructure",
    title: "AI Agent Engineer + AI Infrastructure Engineer",
    description:
      "Two routes into the systems around models. Take the AI Agent Engineer path for tool-using agents, MCP, and guardrails, or the AI Infrastructure Engineer path for inference serving, GPU scheduling, and reliability.",
    tracks: ["ai-agent-engineer", "ai-infrastructure-engineer"],
  },
];

export type RoadmapDisplayRef =
  | { kind: "group"; slug: string }
  | { kind: "roadmap"; slug: string };

/** Homepage and listing order. Unlisted published roadmaps append as standalone cards. */
export const roadmapDisplayOrder: readonly RoadmapDisplayRef[] = [
  { kind: "group", slug: "ai-engineering" },
  { kind: "group", slug: "machine-learning" },
  { kind: "roadmap", slug: "llm-engineer" },
  { kind: "group", slug: "agents-and-infrastructure" },
];

export function getRoadmapGroup(slug: string): RoadmapGroup | null {
  return roadmapGroups.find((group) => group.slug === slug) ?? null;
}

export type RoadmapDisplayItem<T extends { slug: string }> =
  | { kind: "group"; group: RoadmapGroup; roadmaps: T[] }
  | { kind: "single"; roadmap: T };

/**
 * Arranges published roadmaps into the configured group and standalone order,
 * dropping empty groups and appending any roadmap not named in the config.
 */
export function arrangeRoadmapsForDisplay<T extends { slug: string }>(
  roadmaps: readonly T[],
): Array<RoadmapDisplayItem<T>> {
  const bySlug = new Map(roadmaps.map((roadmap) => [roadmap.slug, roadmap]));
  const placed = new Set<string>();
  const items: Array<RoadmapDisplayItem<T>> = [];

  for (const entry of roadmapDisplayOrder) {
    if (entry.kind === "group") {
      const group = getRoadmapGroup(entry.slug);
      if (!group) continue;
      const tracks = group.tracks
        .map((slug) => bySlug.get(slug))
        .filter(
          (roadmap): roadmap is T =>
            Boolean(roadmap && !placed.has(roadmap.slug)),
        );
      if (tracks.length === 0) continue;
      for (const track of tracks) placed.add(track.slug);
      items.push({ kind: "group", group, roadmaps: tracks });
    } else {
      const roadmap = bySlug.get(entry.slug);
      if (!roadmap || placed.has(roadmap.slug)) continue;
      placed.add(roadmap.slug);
      items.push({ kind: "single", roadmap });
    }
  }

  for (const roadmap of roadmaps) {
    if (placed.has(roadmap.slug)) continue;
    placed.add(roadmap.slug);
    items.push({ kind: "single", roadmap });
  }

  return items;
}

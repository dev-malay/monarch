import type { Metadata } from "next";
import { ArticleIndex } from "@/components/articles/article-index";

export const metadata: Metadata = {
  title: "Comparisons",
  description:
    "Honest comparisons of agent frameworks, inference runtimes, vector databases, tracing tools, and adaptation strategies.",
};

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <ArticleIndex
      kind="comparison"
      eyebrow="Comparisons"
      title="Choose tools on trade-offs, not charts."
      description="Side-by-side notes on the frameworks and infrastructure AI engineers actually choose between. We focus on operating model, constraints, and the kind of team each option fits. Products move quickly; treat specifics as a starting point for your own evaluation."
      basePath="/compare"
      searchParams={await searchParams}
    />
  );
}

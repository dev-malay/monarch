import type { Metadata } from "next";
import { ArticleIndex } from "@/components/articles/article-index";

export const metadata: Metadata = {
  title: "Field notes",
  description:
    "Editorial notes on context engineering, retrieval, agents, evaluation, and the work of building AI systems.",
};

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <ArticleIndex
      kind="editorial"
      eyebrow="Field notes"
      title="Notes from the work of building with models."
      description="Essays on the engineering that sits between a model API and a reliable product: context assembly, ranking, tool design, evaluation, cost, and operations. Written to be useful after the demo."
      basePath="/blog"
      searchParams={await searchParams}
    />
  );
}

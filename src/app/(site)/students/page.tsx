import type { Metadata } from "next";
import { ArticleIndex } from "@/components/articles/article-index";

export const metadata: Metadata = {
  title: "Student hub",
  description:
    "Practical guidance for students learning AI engineering: portfolios, projects, study habits, and interviews.",
};

export default async function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <ArticleIndex
      kind="student"
      eyebrow="Student hub"
      title="Build evidence that you can do the work."
      description="Guidance for people learning AI engineering without a team around them: what to build, how to document it, how to study a roadmap without burning out, and how to talk about your work in interviews."
      basePath="/students"
      searchParams={await searchParams}
    />
  );
}

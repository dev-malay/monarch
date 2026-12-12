import type { Metadata } from "next";
import { ResourceDetailView } from "@/components/resources/resource-detail-view";
import { getResourceBySlug } from "@/services/resources";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getResourceBySlug(slug);
  return data
    ? { title: data.resource.title, description: data.resource.description }
    : { title: "Repository not found" };
}

export default async function GithubResourcePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ResourceDetailView slug={slug} section="github" expectType="github" />;
}

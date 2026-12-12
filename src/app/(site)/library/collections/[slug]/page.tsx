import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Layers3 } from "lucide-react";
import { ResourceGrid } from "@/components/resources/resource-grid";
import { getSession } from "@/lib/auth/session";
import { listBookmarks } from "@/services/bookmarks";
import { getFeaturedCollectionBySlug } from "@/services/content";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getFeaturedCollectionBySlug(slug);
  return data
    ? { title: data.collection.title, description: data.collection.description }
    : { title: "Collection not found" };
}

export default async function FeaturedCollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [session, data] = await Promise.all([
    getSession(),
    getFeaturedCollectionBySlug(slug),
  ]);
  if (!data) notFound();

  const savedIds = session
    ? new Set((await listBookmarks(session.user.id)).map((item) => item.id))
    : new Set<string>();
  const resources = data.resources.map((resource) => ({
    ...resource,
    bookmarked: savedIds.has(resource.id),
  }));

  return (
    <>
      <div className="border-b border-line">
        <div className="shell-wide flex items-center gap-2 py-3 text-[11px] text-[#666]">
          <Link href="/library" className="transition-colors hover:text-white">
            Library
          </Link>
          <span className="text-[#3d3d3d]">/</span>
          <span className="truncate text-[#a5a5a5]">{data.collection.title}</span>
        </div>
      </div>
      <header className="border-b border-line">
        <div className="shell-wide py-10 md:py-14">
          <p className="eyebrow mb-4">Curated collection</p>
          <h1 className="h1 max-w-3xl">{data.collection.title}</h1>
          <p className="mt-4 max-w-2xl text-[14.5px] leading-relaxed text-muted">
            {data.collection.description}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-4 text-[11.5px] text-[#6f6f6f]">
            <span className="inline-flex items-center gap-1.5">
              <Layers3 size={12} /> {resources.length} resources
            </span>
            <Link
              href="/library"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
            >
              <ArrowLeft size={12} /> Back to library
            </Link>
          </div>
        </div>
      </header>
      <div className="shell-wide py-10 md:py-12">
        <ResourceGrid resources={resources} priorityCount={4} />
      </div>
    </>
  );
}

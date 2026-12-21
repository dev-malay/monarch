import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ArrowRight, FolderOpen } from "lucide-react";
import { CollectionManage } from "@/components/collections/collection-manage";
import { RemoveFromCollectionButton } from "@/components/collections/remove-from-collection-button";
import { ResourceCard } from "@/components/resources/resource-card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { getSession } from "@/lib/auth/session";
import { formatDate } from "@/lib/format";
import { getCollection } from "@/services/bookmarks";

type Params = { id: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { id } = await params;
  const session = await getSession();
  if (!session) return { title: "Collection" };
  const data = await getCollection(session.user.id, id);
  return data
    ? { title: data.collection.title, description: data.collection.description ?? undefined }
    : { title: "Collection not found" };
}

export default async function CollectionDetailPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { id } = await params;
  const session = await getSession();
  if (!session) redirect(`/sign-in?next=/collections/${id}`);

  const data = await getCollection(session.user.id, id);
  if (!data) notFound();
  const { collection, resources } = data;

  return (
    <>
      <PageHeader
        eyebrow="Collection"
        title={collection.title}
        description={
          <>
            {collection.description ? `${collection.description} ` : ""}
            <span className="text-muted">
              {resources.length} {resources.length === 1 ? "resource" : "resources"} ·
              created {formatDate(collection.createdAt)}
            </span>
          </>
        }
        actions={<CollectionManage id={collection.id} title={collection.title} description={collection.description} />}
      />

      <div className="shell-wide py-10 md:py-12">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
          <Link
            href="/collections"
            className="inline-flex items-center gap-1.5 text-xs text-muted transition-colors hover:text-accent"
          >
            <ArrowLeft size={13} /> All collections
          </Link>
          <Link href="/library" className="text-xs text-muted hover:text-accent">
            Add from the library →
          </Link>
        </div>

        {resources.length === 0 ? (
          <EmptyState
            icon={<FolderOpen size={24} />}
            title="This collection is empty"
            description="Open any resource in the library and use “Add to collection” to put it here."
            action={
              <Link href="/library" className="btn btn-primary">
                Browse the library <ArrowRight size={14} />
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {resources.map((resource, index) => (
              <div key={resource.id} className="relative">
                <ResourceCard
                  resource={resource}
                  priority={index < 4}
                  showBookmark={false}
                />
                <RemoveFromCollectionButton
                  collectionId={collection.id}
                  resourceId={resource.id}
                  title={resource.title}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

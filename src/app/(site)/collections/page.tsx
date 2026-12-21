import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, FolderOpen, Library } from "lucide-react";
import { CollectionCreateForm } from "@/components/collections/collection-create-form";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { getSession } from "@/lib/auth/session";
import { formatDate } from "@/lib/format";
import { listCollections } from "@/services/bookmarks";

export const metadata: Metadata = {
  title: "Collections",
  description: "Your personal reading lists and grouped resources.",
};

export default async function CollectionsPage() {
  const session = await getSession();
  if (!session) redirect("/sign-in?next=/collections");

  const collections = await listCollections(session.user.id);

  return (
    <>
      <PageHeader
        eyebrow="Your library"
        title="Collections."
        description="Group resources into reading lists that match how you work: one per project, paper trail, or learning goal."
        actions={
          <Link href="/library" className="btn">
            <Library size={14} /> Add resources
          </Link>
        }
      />

      <div className="shell-wide grid gap-8 py-10 md:py-12 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div>
          <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
            <p className="text-xs text-muted">
              {collections.length} {collections.length === 1 ? "collection" : "collections"}
            </p>
            <span className="text-xs text-muted">Private to your account</span>
          </div>

          {collections.length === 0 ? (
            <EmptyState
              icon={<FolderOpen size={24} />}
              title="No collections yet"
              description="Create one here, then add resources from any library card or resource page."
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {collections.map((collection) => (
                <Link
                  key={collection.id}
                  href={`/collections/${collection.id}`}
                  className="card group flex flex-col p-4 transition-colors hover:bg-card-hover"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="h3">
                      {collection.title}
                    </h2>
                    <span className="mono shrink-0 text-xs text-muted">
                      {String(collection.count).padStart(2, "0")}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 min-h-[2.6em] text-sm leading-relaxed text-muted">
                    {collection.description || "No description."}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs text-muted">
                    <span>
                      {collection.count} {collection.count === 1 ? "resource" : "resources"} ·
                      updated {formatDate(collection.updatedAt)}
                    </span>
                    <ArrowRight
                      size={13}
                      className="text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
                    />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <aside className="lg:sticky lg:top-20 lg:self-start">
          <CollectionCreateForm />
          <div className="mt-4 rounded-[10px] border border-line p-4">
            <p className="eyebrow mb-2">How collections work</p>
            <p className="text-xs leading-relaxed text-muted">
              Collections are private. Add a resource from the picker on any
              resource page, or create the collection first and add sources as
              you find them. Deleting a collection never deletes the resources.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}

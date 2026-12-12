"use client";

import { Check, FolderPlus, Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  addToCollectionAction,
  createCollectionAction,
  removeFromCollectionAction,
} from "@/actions/bookmarks";

type PickerCollection = {
  id: string;
  title: string;
  count: number;
  contains: boolean;
};

export function CollectionPicker({
  resourceId,
  collections: initialCollections,
}: {
  resourceId: string;
  collections: PickerCollection[];
}) {
  const [open, setOpen] = useState(false);
  const [collections, setCollections] = useState(initialCollections);
  const [title, setTitle] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [creating, startCreate] = useTransition();
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  function toggleMembership(collection: PickerCollection) {
    setPendingId(collection.id);
    void (async () => {
      const result = collection.contains
        ? await removeFromCollectionAction(collection.id, resourceId)
        : await addToCollectionAction(collection.id, resourceId);
      setPendingId(null);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      setCollections((current) =>
        current.map((item) =>
          item.id === collection.id
            ? {
                ...item,
                contains: !collection.contains,
                count: item.count + (collection.contains ? -1 : 1),
              }
            : item,
        ),
      );
      toast.success(result.message ?? "Collection updated");
      router.refresh();
    })();
  }

  function createAndAdd(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = title.trim();
    if (trimmed.length < 2) {
      toast.error("Give the collection a name first.");
      return;
    }
    startCreate(async () => {
      const created = await createCollectionAction({ title: trimmed });
      if (!created.ok || !created.collectionId) {
        toast.error(created.ok ? "Could not create that collection." : created.message);
        return;
      }
      await addToCollectionAction(created.collectionId, resourceId);
      setCollections((current) => [
        ...current,
        {
          id: created.collectionId!,
          title: trimmed,
          count: 1,
          contains: true,
        },
      ]);
      setTitle("");
      toast.success("Collection created with this resource.");
      router.refresh();
    });
  }

  return (
    <>
      <button type="button" className="btn" onClick={() => setOpen(true)}>
        <FolderPlus size={14} /> Add to collection
      </button>
      {open ? (
        <div
          className="fixed inset-0 z-[80] grid place-items-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Add to collection"
            className="w-full max-w-md rounded-xl border border-line bg-[#080808] shadow-2xl shadow-black"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <div>
                <h2 className="text-[15px] font-medium">Add to collection</h2>
                <p className="mt-0.5 text-[11.5px] text-muted">
                  Keep related sources in one place.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-square-sm"
                onClick={() => setOpen(false)}
                aria-label="Close"
              >
                <X size={15} />
              </button>
            </div>
            <div className="max-h-[46vh] overflow-y-auto p-2">
              {collections.length === 0 ? (
                <p className="px-2 py-6 text-center text-[13px] text-muted">
                  No collections yet. Create your first below.
                </p>
              ) : (
                collections.map((collection) => (
                  <button
                    key={collection.id}
                    type="button"
                    onClick={() => toggleMembership(collection)}
                    disabled={pendingId === collection.id}
                    className="flex w-full items-center justify-between gap-3 rounded-md px-2.5 py-2.5 text-left transition-colors hover:bg-card-hover disabled:opacity-50"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-[13px]">{collection.title}</span>
                      <span className="text-[11px] text-muted">
                        {collection.count} {collection.count === 1 ? "resource" : "resources"}
                      </span>
                    </span>
                    <span
                      className={`grid h-6 w-6 shrink-0 place-items-center rounded border ${
                        collection.contains
                          ? "border-white bg-white text-black"
                          : "border-line text-muted"
                      }`}
                    >
                      {collection.contains ? <Check size={13} /> : <Plus size={13} />}
                    </span>
                  </button>
                ))
              )}
            </div>
            <form onSubmit={createAndAdd} className="border-t border-line p-3">
              <label className="label" htmlFor="new-collection">
                New collection
              </label>
              <div className="flex gap-2">
                <input
                  id="new-collection"
                  className="input h-9"
                  value={title}
                  maxLength={80}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="e.g. RAG reading list"
                />
                <button type="submit" className="btn btn-primary" disabled={creating}>
                  {creating ? "Creating…" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}

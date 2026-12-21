"use client";

import { Pencil, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { deleteCollectionAction, updateCollectionAction } from "@/actions/bookmarks";

export function CollectionManage({
  id,
  title,
  description,
}: {
  id: string;
  title: string;
  description: string | null;
}) {
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [nextTitle, setNextTitle] = useState(title);
  const [nextDescription, setNextDescription] = useState(description ?? "");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function save(event: React.FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      const result = await updateCollectionAction(id, {
        title: nextTitle,
        description: nextDescription || undefined,
      });
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success(result.message ?? "Collection updated.");
      setEditing(false);
      router.refresh();
    });
  }

  function remove() {
    startTransition(async () => {
      const result = await deleteCollectionAction(id);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success(result.message ?? "Collection deleted.");
      router.push("/collections");
      router.refresh();
    });
  }

  if (!editing && !confirming) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn btn-sm" onClick={() => setEditing(true)}>
          <Pencil size={13} /> Edit
        </button>
        <button
          type="button"
          className="btn btn-sm text-[#c98a8a]"
          onClick={() => setConfirming(true)}
        >
          <Trash2 size={13} /> Delete
        </button>
      </div>
    );
  }

  if (confirming) {
    return (
      <div className="rounded-lg border border-[#3a2525] bg-[#100b0b] p-3">
        <p className="text-sm leading-relaxed text-[#c9a5a5]">
          Delete “{title}”? The resources stay in your library; only this
          collection is removed.
        </p>
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={remove}
            disabled={pending}
            className="btn btn-sm bg-[#2a1414] text-[#e0b4b4]"
          >
            {pending ? "Deleting…" : "Delete collection"}
          </button>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => setConfirming(false)}
            disabled={pending}
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={save} className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="h3">Edit collection</h2>
        <button
          type="button"
          className="grid h-7 w-7 place-items-center rounded border border-line text-muted hover:text-accent"
          onClick={() => setEditing(false)}
          aria-label="Close editor"
        >
          <X size={13} />
        </button>
      </div>
      <div>
        <label htmlFor="edit-collection-title" className="label">
          Title
        </label>
        <input
          id="edit-collection-title"
          className="input"
          value={nextTitle}
          maxLength={80}
          onChange={(event) => setNextTitle(event.target.value)}
          required
        />
      </div>
      <div>
        <label htmlFor="edit-collection-description" className="label">
          Description
        </label>
        <input
          id="edit-collection-description"
          className="input"
          value={nextDescription}
          maxLength={240}
          onChange={(event) => setNextDescription(event.target.value)}
        />
      </div>
      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}

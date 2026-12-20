"use client";

import { FolderPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { createCollectionAction } from "@/actions/bookmarks";

export function CollectionCreateForm() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      const result = await createCollectionAction({
        title,
        description: description || undefined,
      });
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      setTitle("");
      setDescription("");
      toast.success(result.message ?? "Collection created.");
      router.refresh();
      if (result.collectionId) router.push(`/collections/${result.collectionId}`);
    });
  }

  return (
    <form onSubmit={submit} className="card p-4">
      <div className="flex items-center gap-2 border-b border-line pb-3">
        <FolderPlus size={15} className="text-muted" />
        <h2 className="h3">New collection</h2>
      </div>
      <div className="mt-4 grid gap-3">
        <div>
          <label htmlFor="collection-title" className="label">
            Title
          </label>
          <input
            id="collection-title"
            className="input"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={80}
            placeholder="e.g. Evaluation reading list"
            required
          />
        </div>
        <div>
          <label htmlFor="collection-description" className="label">
            Description <span className="font-normal text-muted">optional</span>
          </label>
          <input
            id="collection-description"
            className="input"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            maxLength={240}
            placeholder="What belongs in this collection?"
          />
        </div>
        <button type="submit" className="btn btn-primary w-full" disabled={pending}>
          {pending ? "Creating…" : "Create collection"}
        </button>
      </div>
    </form>
  );
}

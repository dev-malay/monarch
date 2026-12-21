"use client";

import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { removeFromCollectionAction } from "@/actions/bookmarks";

export function RemoveFromCollectionButton({
  collectionId,
  resourceId,
  title,
}: {
  collectionId: string;
  resourceId: string;
  title: string;
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <button
      type="button"
      disabled={pending}
      aria-label={`Remove ${title} from this collection`}
      title="Remove from collection"
      className="absolute right-2 top-2 z-10 grid h-7 w-7 place-items-center rounded-md border border-line bg-black/80 text-muted backdrop-blur transition-colors hover:border-accent-deep hover:text-accent disabled:opacity-50"
      onClick={() => {
        startTransition(async () => {
          const result = await removeFromCollectionAction(collectionId, resourceId);
          if (!result.ok) {
            toast.error(result.message);
            return;
          }
          toast.success("Removed from collection.");
          router.refresh();
        });
      }}
    >
      <X size={13} />
    </button>
  );
}

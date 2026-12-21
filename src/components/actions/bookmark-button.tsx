"use client";

import { Bookmark } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { toggleBookmarkAction } from "@/actions/bookmarks";
import { cn } from "@/lib/utils";

export function BookmarkButton({
  resourceId,
  initialBookmarked,
  className,
  compact = false,
}: {
  resourceId: string;
  initialBookmarked: boolean;
  className?: string;
  compact?: boolean;
}) {
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const pathname = usePathname();

  function onClick(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    startTransition(async () => {
      const result = await toggleBookmarkAction(resourceId);
      if (!result.ok) {
        if (result.requiresAuth) {
          toast("Sign in to save resources", {
            description: "Your bookmarks and collections follow you across devices.",
            action: {
              label: "Sign in",
              onClick: () => router.push(`/sign-in?next=${encodeURIComponent(pathname)}`),
            },
          });
        } else {
          toast.error(result.message);
        }
        return;
      }
      setBookmarked(Boolean(result.bookmarked));
      toast.success(result.message ?? "Bookmark updated");
    });
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      aria-pressed={bookmarked}
      aria-label={bookmarked ? "Remove bookmark" : "Bookmark this resource"}
      title={bookmarked ? "Remove bookmark" : "Bookmark"}
      className={cn(
        "grid place-items-center rounded-md border transition-colors",
        compact ? "h-7 w-7" : "h-8 w-8",
        bookmarked
          ? "border-white/40 bg-white text-black hover:bg-[#e8e8e4]"
          : "border-line bg-black/75 text-muted backdrop-blur hover:border-accent-deep hover:text-accent",
        pending && "opacity-60",
        className,
      )}
    >
      <Bookmark size={compact ? 13 : 14} fill={bookmarked ? "currentColor" : "none"} />
    </button>
  );
}

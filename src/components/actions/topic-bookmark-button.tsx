"use client";

import { Bookmark } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { toggleTopicBookmarkAction } from "@/actions/bookmarks";
import { cn } from "@/lib/utils";

export function TopicBookmarkButton({
  topicId,
  initialBookmarked,
  className,
}: {
  topicId: string;
  initialBookmarked: boolean;
  className?: string;
}) {
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const pathname = usePathname();

  return (
    <button
      type="button"
      disabled={pending}
      aria-pressed={bookmarked}
      onClick={() => {
        startTransition(async () => {
          const result = await toggleTopicBookmarkAction(topicId);
          if (!result.ok) {
            if (result.requiresAuth) {
              toast("Sign in to save topics", {
                action: {
                  label: "Sign in",
                  onClick: () =>
                    router.push(`/sign-in?next=${encodeURIComponent(pathname)}`),
                },
              });
            } else {
              toast.error(result.message);
            }
            return;
          }
          setBookmarked(Boolean(result.bookmarked));
          toast.success(result.message ?? "Topic updated");
        });
      }}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-[12px] transition-colors",
        bookmarked
          ? "border-white bg-white text-black hover:bg-[#e8e8e8]"
          : "border-line text-muted hover:border-[#4a4a4a] hover:text-white",
        pending && "opacity-60",
        className,
      )}
    >
      <Bookmark size={13} fill={bookmarked ? "currentColor" : "none"} />
      {bookmarked ? "Saved" : "Save topic"}
    </button>
  );
}

"use client";

import { Check, Circle } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { toggleTopicCompletionAction } from "@/actions/progress";
import { cn } from "@/lib/utils";

export function CompleteTopicButton({
  topicId,
  initialCompleted,
  className,
  requireSignIn = true,
}: {
  topicId: string;
  initialCompleted: boolean;
  className?: string;
  requireSignIn?: boolean;
}) {
  const [completed, setCompleted] = useState(initialCompleted);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const pathname = usePathname();

  function toggle() {
    startTransition(async () => {
      const result = await toggleTopicCompletionAction(topicId, !completed);
      if (!result.ok) {
        if (result.requiresAuth) {
          toast("Sign in to track progress", {
            description: "Mark topics complete and pick up where you left off.",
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
      setCompleted(Boolean(result.completed));
      toast.success(result.message ?? "Progress updated");
      router.refresh();
    });
  }

  if (!requireSignIn) {
    return (
      <span
        className={cn(
          "inline-flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-xs text-muted",
          className,
        )}
      >
        <Circle size={14} /> Sign in to track
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs transition-colors",
        completed
          ? "border-[#43549b] bg-[#202024] text-[#a3b3ff] hover:bg-[#2c3860]"
          : "border-line text-muted hover:border-accent-deep hover:text-accent",
        pending && "opacity-60",
        className,
      )}
    >
      {completed ? <Check size={14} /> : <Circle size={14} />}
      {completed ? "Completed" : "Mark complete"}
    </button>
  );
}

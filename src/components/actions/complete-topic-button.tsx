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
          "inline-flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-[12px] text-muted",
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
        "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-[12px] transition-colors",
        completed
          ? "border-[#314a37] bg-[#0c150e] text-[#b7d8bf] hover:bg-[#111c13]"
          : "border-line text-muted hover:border-[#4a4a4a] hover:text-white",
        pending && "opacity-60",
        className,
      )}
    >
      {completed ? <Check size={14} /> : <Circle size={14} />}
      {completed ? "Completed" : "Mark complete"}
    </button>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { clearSearchHistoryAction } from "@/actions/search";

export function ClearSearchHistoryButton() {
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  return (
    <button
      type="button"
      disabled={pending}
      className="text-xs text-muted transition-colors hover:text-accent disabled:opacity-50"
      onClick={() => {
        startTransition(async () => {
          const result = await clearSearchHistoryAction();
          if (!result.ok) {
            toast.error(result.message);
            return;
          }
          toast.success(result.message ?? "History cleared");
          router.refresh();
        });
      }}
    >
      Clear
    </button>
  );
}

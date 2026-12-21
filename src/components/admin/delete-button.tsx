"use client";

import { useState } from "react";

export function DeleteButton({
  label = "Delete",
  confirmLabel = "Confirm delete",
  className,
}: {
  label?: string;
  confirmLabel?: string;
  className?: string;
}) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className={className ?? "text-xs text-[#c98a8a] transition-colors hover:text-[#f0b4b4]"}
      >
        {label}
      </button>
    );
  }

  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="submit"
        className="rounded border border-[#4a2424] bg-[#1a0d0d] px-2 py-1 text-xs text-[#e7a5a5]"
      >
        {confirmLabel}
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className="text-xs text-muted hover:text-accent"
      >
        Cancel
      </button>
    </span>
  );
}

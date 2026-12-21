"use client";

import { Check, Link2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export function CopyLinkButton({ label = "Copy link" }: { label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="btn"
      onClick={async () => {
        try {
          const url = new URL(window.location.href);
          url.hash = "";
          await navigator.clipboard.writeText(url.toString());
          setCopied(true);
          toast.success("Link copied.");
          setTimeout(() => setCopied(false), 1800);
        } catch {
          toast.error("Could not copy the link.");
        }
      }}
    >
      {copied ? <Check size={14} /> : <Link2 size={14} />}
      {copied ? "Copied" : label}
    </button>
  );
}

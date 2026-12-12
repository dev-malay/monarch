"use client";

import { useEffect, useRef } from "react";
import { recordSearchAction } from "@/actions/search";

export function SearchRecorder({ query }: { query: string }) {
  const recorded = useRef<string | null>(null);
  useEffect(() => {
    if (!query || recorded.current === query) return;
    recorded.current = query;
    void recordSearchAction(query);
  }, [query]);
  return null;
}

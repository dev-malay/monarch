import type { ResourceCardData } from "@/services/roadmaps";
import { ResourceCard } from "./resource-card";

export function ResourceGrid({
  resources,
  priorityCount = 0,
  className,
  showBookmark = true,
}: {
  resources: ResourceCardData[];
  priorityCount?: number;
  className?: string;
  showBookmark?: boolean;
}) {
  return (
    <div
      className={`grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${className ?? ""}`}
    >
      {resources.map((resource, index) => (
        <ResourceCard
          key={resource.id}
          resource={resource}
          priority={index < priorityCount}
          showBookmark={showBookmark}
        />
      ))}
    </div>
  );
}

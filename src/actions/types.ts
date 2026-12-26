export type AtlasActionProgress = {
  checkedFiles: number;
  totalFiles: number;
  correctCheckpoints: number;
  answeredCheckpoints: number;
  totalCheckpoints: number;
  percent: number;
  completed: boolean;
  started: boolean;
};

export type ActionResult =
  | {
      ok: true;
      message?: string;
      bookmarked?: boolean;
      completed?: boolean;
      collectionId?: string;
      correct?: boolean;
      explanation?: string;
      progress?: AtlasActionProgress;
    }
  | { ok: false; message: string; requiresAuth?: boolean };

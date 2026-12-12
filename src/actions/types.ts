export type ActionResult =
  | {
      ok: true;
      message?: string;
      bookmarked?: boolean;
      completed?: boolean;
      collectionId?: string;
    }
  | { ok: false; message: string; requiresAuth?: boolean };

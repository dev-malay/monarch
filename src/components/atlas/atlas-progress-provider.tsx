"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  submitAtlasCheckpointAction,
  toggleAtlasFileAction,
} from "@/actions/atlas";
import type { AtlasProgressSummary } from "@/services/atlas";
import { completionPercent } from "@/lib/utils";

type AnswerState = {
  selectedIndex: number;
  correct: boolean;
};

type AtlasProgressContextValue = {
  signedIn: boolean;
  checkedFileIds: ReadonlySet<string>;
  answers: Readonly<Record<string, AnswerState>>;
  progress: AtlasProgressSummary;
  pending: boolean;
  toggleFile: (fileId: string, checked: boolean) => void;
  answerCheckpoint: (
    checkpointId: string,
    selectedIndex: number,
    correct: boolean,
  ) => void;
};

const AtlasProgressContext =
  createContext<AtlasProgressContextValue | null>(null);

export function useAtlasProgress() {
  const context = useContext(AtlasProgressContext);
  if (!context) {
    throw new Error("useAtlasProgress must be used inside AtlasProgressProvider");
  }
  return context;
}

export function AtlasProgressProvider({
  signedIn,
  initialFiles,
  initialCheckpoints,
  children,
}: {
  signedIn: boolean;
  initialFiles: Array<{ id: string; checked: boolean }>;
  initialCheckpoints: Array<{
    id: string;
    selectedIndex: number | null;
    correct: boolean | null;
  }>;
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [checkedFileIds, setCheckedFileIds] = useState<Set<string>>(
    () =>
      new Set(
        initialFiles.filter((file) => file.checked).map((file) => file.id),
      ),
  );
  const [answers, setAnswers] = useState<Record<string, AnswerState>>(() => {
    const initial: Record<string, AnswerState> = {};
    for (const checkpoint of initialCheckpoints) {
      if (checkpoint.selectedIndex !== null) {
        initial[checkpoint.id] = {
          selectedIndex: checkpoint.selectedIndex,
          correct: Boolean(checkpoint.correct),
        };
      }
    }
    return initial;
  });

  const totalFiles = initialFiles.length;
  const totalCheckpoints = initialCheckpoints.length;

  const progress = useMemo<AtlasProgressSummary>(() => {
    const checkedFiles = checkedFileIds.size;
    const answered = Object.values(answers);
    const answeredCheckpoints = answered.length;
    const correctCheckpoints = answered.filter((answer) => answer.correct).length;
    const totalSteps = totalFiles + totalCheckpoints;
    const doneSteps = checkedFiles + correctCheckpoints;
    const completed =
      totalFiles > 0 &&
      totalCheckpoints > 0 &&
      checkedFiles === totalFiles &&
      correctCheckpoints === totalCheckpoints;
    return {
      checkedFiles,
      totalFiles,
      correctCheckpoints,
      answeredCheckpoints,
      totalCheckpoints,
      percent: completionPercent(doneSteps, totalSteps),
      completed,
      started: checkedFiles > 0 || answeredCheckpoints > 0 || completed,
    };
  }, [
    answers,
    checkedFileIds,
    totalCheckpoints,
    totalFiles,
  ]);

  function promptSignIn() {
    toast("Sign in to save your progress", {
      description:
        "Checklist checks, checkpoint answers, and completed Atlas guides sync across devices.",
      action: {
        label: "Sign in",
        onClick: () =>
          router.push(`/sign-in?next=${encodeURIComponent(pathname)}`),
      },
    });
  }

  function handleAuthFailure(message?: string, requiresAuth?: boolean) {
    if (requiresAuth) {
      promptSignIn();
      return;
    }
    toast.error(message ?? "Could not update your progress.");
  }

  function toggleFile(fileId: string, checked: boolean) {
    if (pending) return;
    if (!signedIn) {
      promptSignIn();
      return;
    }
    const previous = checkedFileIds;
    const wasCompleted = progress.completed;
    const next = new Set(previous);
    if (checked) next.add(fileId);
    else next.delete(fileId);
    setCheckedFileIds(next);

    startTransition(async () => {
      const result = await toggleAtlasFileAction(fileId, checked);
      if (!result.ok) {
        setCheckedFileIds(previous);
        handleAuthFailure(result.message, result.requiresAuth);
        return;
      }
      if (result.progress?.completed && !wasCompleted) {
        toast.success(
          result.message ?? "Atlas complete. Every file and checkpoint is done.",
        );
      }
    });
  }

  function answerCheckpoint(
    checkpointId: string,
    selectedIndex: number,
    correct: boolean,
  ) {
    if (pending) return;
    if (!signedIn) {
      promptSignIn();
      return;
    }
    const previous = answers;
    const wasCompleted = progress.completed;
    setAnswers((current) => ({
      ...current,
      [checkpointId]: { selectedIndex, correct },
    }));

    startTransition(async () => {
      const result = await submitAtlasCheckpointAction(
        checkpointId,
        selectedIndex,
      );
      if (!result.ok) {
        setAnswers(previous);
        handleAuthFailure(result.message, result.requiresAuth);
        return;
      }
      const serverCorrect = Boolean(result.correct);
      if (serverCorrect !== correct) {
        setAnswers((current) => ({
          ...current,
          [checkpointId]: { selectedIndex, correct: serverCorrect },
        }));
      }
      if (result.progress?.completed && !wasCompleted) {
        toast.success(
          result.message ?? "Atlas complete. Every file and checkpoint is done.",
        );
      }
    });
  }

  return (
    <AtlasProgressContext.Provider
      value={{
        signedIn,
        checkedFileIds,
        answers,
        progress,
        pending,
        toggleFile,
        answerCheckpoint,
      }}
    >
      {children}
    </AtlasProgressContext.Provider>
  );
}

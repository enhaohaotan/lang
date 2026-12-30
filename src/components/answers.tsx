"use client";

import { createContext, type ReactNode, useContext, useState } from "react";

export type Answer = {
  text?: string;
  recording?: { src: string; seconds: number };
  submitted?: boolean;
};

const AnswersContext = createContext<{
  answers: Record<number, Answer>;
  update: (materialId: number, changes: Answer) => void;
} | null>(null);

/** Lives in the root layout, so answers survive moving between pages. */
export function AnswersProvider({ children }: { children: ReactNode }) {
  const [answers, setAnswers] = useState<Record<number, Answer>>({});
  const update = (materialId: number, changes: Answer) =>
    setAnswers((all) => ({
      ...all,
      [materialId]: { ...all[materialId], ...changes },
    }));

  return (
    <AnswersContext value={{ answers, update }}>{children}</AnswersContext>
  );
}

export function useAnswer(materialId: number) {
  const context = useContext(AnswersContext);
  if (!context) throw new Error("AnswersProvider is missing.");
  return {
    answer: context.answers[materialId] ?? {},
    updateAnswer: (changes: Answer) => context.update(materialId, changes),
  };
}

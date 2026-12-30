"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  type ReactNode,
  startTransition,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { generateAction } from "@/app/actions";
import type { Messages } from "@/lib/messages";
import type { Skill } from "@/types";

type Generation = { pending?: boolean; error?: string };

const GenerationContext = createContext<{
  generations: Partial<Record<Skill, Generation>>;
  generate: (skill: Skill) => void;
} | null>(null);

/** Lives in the root layout, so a generation survives moving between pages. */
export function GenerationProvider({
  t,
  children,
}: {
  t: Messages;
  children: ReactNode;
}) {
  const [generations, setGenerations] = useState<
    Partial<Record<Skill, Generation>>
  >({});
  const router = useRouter();
  const pathname = usePathname();
  const currentPath = useRef(pathname);
  useEffect(() => {
    currentPath.current = pathname;
  }, [pathname]);

  const update = (skill: Skill, generation: Generation) =>
    setGenerations((all) => ({ ...all, [skill]: generation }));

  async function generate(skill: Skill) {
    update(skill, { pending: true });
    const { id, error } = await generateAction(skill).catch(() => ({
      id: undefined,
      error: t.generationFailed,
    }));
    startTransition(() => {
      update(skill, { error });
      if (id !== undefined && currentPath.current === `/${skill}`) {
        router.push(`/${skill}?id=${id}`);
      }
    });
  }

  return (
    <GenerationContext value={{ generations, generate }}>
      {children}
    </GenerationContext>
  );
}

export function useGeneration(skill: Skill) {
  const context = useContext(GenerationContext);
  if (!context) throw new Error("GenerationProvider is missing.");
  return {
    ...context.generations[skill],
    generate: () => context.generate(skill),
  };
}

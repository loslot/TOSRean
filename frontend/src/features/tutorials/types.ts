import type { Locale } from "@/lib/locale";
import type { CodeLanguage } from "@/features/playground";

type Text = Record<Locale, string>;

export type TutorialStep = { title: Text; text: Text; code: string };

/** `correct` is the position of the correct option. */
export type TutorialQuestion = { question: Text; options: Text[]; correct: number; explanation: Text };

export type Tutorial = {
  slug: string;
  language: CodeLanguage;
  title: Text;
  summary: Text;
  steps: TutorialStep[];
};

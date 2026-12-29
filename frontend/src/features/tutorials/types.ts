import type { Locale } from "@/lib/locale";
import type { CodeLanguage } from "@/features/playground";

type Text = Record<Locale, string>;

export type TutorialStep = { title: Text; text: Text; code: string };

export type Tutorial = {
  slug: string;
  language: CodeLanguage;
  title: Text;
  summary: Text;
  steps: TutorialStep[];
};

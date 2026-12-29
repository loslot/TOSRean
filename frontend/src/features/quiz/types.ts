import type { CourseQuiz } from "@/features/courses";

export type QuizInfo = {
  title: string;
  instructions: string | null;
  pass_score: number;
  questions_count: number;
  attempts_used: number;
  /** Empty means unlimited. */
  max_attempts: number | null;
  best_score: number | null;
  is_unlocked: boolean;
};

export type Attempt = {
  id: number;
  started_at: string;
  questions: { id: number; question_text: string; options: { id: number; option_text: string }[] }[];
};

export type Answer = { question_id: number; option_id: number | null };

export type Score = {
  score_percent: number;
  is_passed: boolean;
  pass_score: number;
  attempts_left: number | null;
  certificate_code: string | null;
};

export type AttemptReview = {
  id: number;
  question_text: string;
  explanation: string | null;
  selected_option_id: number | null;
  options: { id: number; option_text: string; is_correct: boolean }[];
};

export type BuilderQuiz = { id: number; title: string; quiz: CourseQuiz | null };
export type Question = CourseQuiz["questions"][number];

/** A question of a tutorial. The website has the answers, because the browser grades it. */
export type PracticeQuestion = {
  question: string;
  options: string[];
  /** The position of the correct option. */
  correct: number;
  explanation: string;
};

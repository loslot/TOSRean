import { z } from "zod";

export const ATTEMPT_MINUTES = 60;
export const MIN_OPTIONS = 2;
export const MAX_OPTIONS = 6;

/** Messages are keys of common.errors. Number fields are text in the form. */
export const quizSchema = z.object({
  title: z.string().trim().min(1, "required").max(200, "too_long"),
  instructions: z.string().trim().max(5000, "too_long"),
  pass_score: z.string().regex(/^([1-9]\d?|100)$/, "percent"),
  max_attempts: z.string().regex(/^([1-9]\d?)?$/, "number"),
});

export const questionSchema = z.object({
  question_text: z.string().trim().min(1, "required"),
  explanation: z.string().trim(),
  /** The position of the correct option. */
  correct: z.string().min(1, "correct_option"),
  options: z.array(z.object({ option_text: z.string().trim().min(1, "required").max(500, "too_long") })),
});

export type QuizFormResult = z.output<typeof quizSchema>;
export type QuestionFormResult = z.output<typeof questionSchema>;

export const quizBody = ({ pass_score, max_attempts, ...quiz }: QuizFormResult) => ({
  ...quiz,
  pass_score: Number(pass_score),
  max_attempts: max_attempts ? Number(max_attempts) : null,
});

export const questionBody = ({ correct, options, ...question }: QuestionFormResult) => ({
  ...question,
  options: options.map((option, index) => ({ ...option, is_correct: String(index) === correct })),
});

import type { Answer, Attempt, AttemptReview, BuilderQuiz, Question, QuizInfo, Score } from "./types";

const QUESTIONS: Question[] = [
  {
    id: 1,
    question_text: "Which line shows text in the console?",
    explanation: "console.log writes its value to the console.",
    options: [
      { id: 1, option_text: 'console.log("Hello")', is_correct: true },
      { id: 2, option_text: 'show("Hello")', is_correct: false },
      { id: 3, option_text: 'text = "Hello"', is_correct: false },
    ],
  },
  {
    id: 2,
    question_text: "What does average([80, 90]) return?",
    explanation: "80 + 90 is 170, and 170 divided by 2 is 85.",
    options: [
      { id: 4, option_text: "170", is_correct: false },
      { id: 5, option_text: "85", is_correct: true },
    ],
  },
  {
    id: 3,
    question_text: "How many times does this loop run?\n\nfor (let i = 0; i < 3; i++) { }",
    explanation: "i is 0, 1 and 2. The loop stops when i is 3.",
    options: [
      { id: 6, option_text: "2", is_correct: false },
      { id: 7, option_text: "3", is_correct: true },
      { id: 8, option_text: "4", is_correct: false },
    ],
  },
];
const PASS_SCORE = 60;

export const sampleInfo = (): QuizInfo => ({
  title: "Final quiz",
  instructions: "Choose one answer for each question.",
  pass_score: PASS_SCORE,
  questions_count: QUESTIONS.length,
  attempts_used: 0,
  max_attempts: null,
  best_score: null,
  is_unlocked: true,
});

export const sampleAttempt = (): Attempt => ({
  id: 1,
  started_at: new Date().toISOString(),
  questions: QUESTIONS.map(({ id, question_text, options }) => ({
    id,
    question_text,
    options: options.map(({ id: optionId, option_text }) => ({ id: optionId, option_text })),
  })),
});

const optionOf = (answers: Answer[], questionId: number) => answers.find((answer) => answer.question_id === questionId)?.option_id ?? null;

export function sampleScore(answers: Answer[]): Score {
  const correct = QUESTIONS.filter((question) => question.options.find((option) => option.is_correct)?.id === optionOf(answers, question.id));
  const score = Math.round((correct.length / QUESTIONS.length) * 100);
  return { score_percent: score, is_passed: score >= PASS_SCORE, pass_score: PASS_SCORE, attempts_left: null, certificate_code: null };
}

export const sampleReview = (answers: Answer[]): AttemptReview[] =>
  QUESTIONS.map((question) => ({ ...question, selected_option_id: optionOf(answers, question.id) }));

export const sampleBuilder = (id: number): BuilderQuiz => ({
  id,
  title: "JavaScript សម្រាប់អ្នកចាប់ផ្ដើម",
  quiz: { id: 1, title: "Final quiz", instructions: "Choose one answer for each question.", pass_score: PASS_SCORE, max_attempts: null, questions: QUESTIONS },
});

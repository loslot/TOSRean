import { featureApi } from "@/lib/feature-api";
import { sampleAttempt, sampleBuilder, sampleInfo, sampleReview, sampleScore } from "./sample";
import { questionBody, quizBody, type QuestionFormResult, type QuizFormResult } from "./schemas";
import type { Answer, Attempt, AttemptReview, BuilderQuiz, QuizInfo, Score } from "./types";

/** Change to true when backend/app/Features/Quiz is finished. */
const api = featureApi(false);
export const isSample = api.isSample;

export const getQuiz = (courseId: number) => api.get<QuizInfo>(`/learn/${courseId}/quiz`, sampleInfo);

/** The sample quiz is graded in the browser and nothing is saved. The real one is graded by the server. */
export const startAttempt = (courseId: number) =>
  isSample ? Promise.resolve(sampleAttempt()) : api.send<Attempt>("POST", `/learn/${courseId}/quiz/attempts`);
export const submitAttempt = (id: number, answers: Answer[]) =>
  isSample ? Promise.resolve(sampleScore(answers)) : api.send<Score>("POST", `/quiz-attempts/${id}/submit`, { answers });
export const getReview = (id: number, answers: Answer[]) =>
  isSample
    ? Promise.resolve(sampleReview(answers))
    : api.get<{ questions: AttemptReview[] }>(`/quiz-attempts/${id}`, () => ({ questions: [] })).then((attempt) => attempt.questions);

export const getBuilder = (courseId: number) => api.get<BuilderQuiz>(`/instructor/courses/${courseId}`, () => sampleBuilder(courseId));
export const saveQuiz = (courseId: number, input: QuizFormResult) => api.send("PUT", `/instructor/courses/${courseId}/quiz`, quizBody(input));
export const deleteQuiz = (courseId: number) => api.send("DELETE", `/instructor/courses/${courseId}/quiz`);
export const addQuestion = (quizId: number, input: QuestionFormResult) =>
  api.send("POST", `/instructor/quizzes/${quizId}/questions`, questionBody(input));
export const updateQuestion = (id: number, input: QuestionFormResult) => api.send("PUT", `/instructor/questions/${id}`, questionBody(input));
export const deleteQuestion = (id: number) => api.send("DELETE", `/instructor/questions/${id}`);

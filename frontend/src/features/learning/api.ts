import { featureApi, queryString } from "@/lib/feature-api";
import { sampleEnrollments, sampleLesson, sampleOutline, sampleSubmissions } from "./sample";
import type { Enrollment, EnrollmentStatus, LearningLesson, Outline, Submission } from "./types";

/** Change to true when backend/app/Features/Learning is finished. */
const api = featureApi(false);
export const isSample = api.isSample;

export const enroll = (courseId: number) => api.send("POST", `/courses/${courseId}/enroll`);
export const getEnrollments = (status: EnrollmentStatus) =>
  api.get<Enrollment[]>(`/my/enrollments${queryString({ status })}`, () => sampleEnrollments(status));

export const getOutline = (courseId: number) => api.get<Outline>(`/learn/${courseId}`, () => sampleOutline(courseId));
export const getLesson = (courseId: number, lessonId: number) =>
  api.get<LearningLesson>(`/learn/${courseId}/lessons/${lessonId}`, () => sampleLesson(lessonId));
export const completeLesson = (courseId: number, lessonId: number) => api.send("POST", `/learn/${courseId}/lessons/${lessonId}/complete`);

export const getSubmissions = (courseId: number, lessonId: number) =>
  api.get<Submission[]>(`/learn/${courseId}/lessons/${lessonId}/submissions`, sampleSubmissions);
export const submitCode = (courseId: number, lessonId: number, input: { code: string; passed_tests: number }) =>
  api.send("POST", `/learn/${courseId}/lessons/${lessonId}/submissions`, input);

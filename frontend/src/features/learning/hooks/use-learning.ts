"use client";

import { useQuery } from "@tanstack/react-query";
import { useSend } from "@/lib/hooks";
import * as api from "../api";
import type { EnrollmentStatus } from "../types";

/** One key for all of it, because progress shows on every page. */
const KEY = "learning";

export const useEnrollments = (status: EnrollmentStatus) =>
  useQuery({ queryKey: [KEY, "enrollments", status], queryFn: () => api.getEnrollments(status) });
export const useEnroll = () => useSend(KEY, api.enroll);

export const useOutline = (courseId: number) => useQuery({ queryKey: [KEY, "outline", courseId], queryFn: () => api.getOutline(courseId) });
export const useLesson = (courseId: number, lessonId: number) =>
  useQuery({ queryKey: [KEY, "lesson", courseId, lessonId], queryFn: () => api.getLesson(courseId, lessonId) });
export const useSubmissions = (courseId: number, lessonId: number) =>
  useQuery({ queryKey: [KEY, "submissions", courseId, lessonId], queryFn: () => api.getSubmissions(courseId, lessonId) });

export const useCompleteLesson = (courseId: number, lessonId: number) => useSend<void>(KEY, () => api.completeLesson(courseId, lessonId));
export const useSubmitCode = (courseId: number, lessonId: number) =>
  useSend(KEY, (input: { code: string; passed_tests: number }) => api.submitCode(courseId, lessonId, input));

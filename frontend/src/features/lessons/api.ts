import type { FullCourse } from "@/features/courses";
import { apiFetch } from "@/lib/api-client";
import { queryString } from "@/lib/feature-api";
import { lessonBody, type LessonFormResult } from "./schemas";
import type { VideoLesson, YouTubeVideo } from "./types";

const get = <T>(path: string) => apiFetch<{ data: T }>(path).then((response) => response.data);

export const getPreview = (id: number) => get<VideoLesson>(`/lessons/${id}/preview`);

export type EditorCourse = Pick<FullCourse, "id" | "title" | "status" | "sections">;
export const getEditorCourse = (id: number) => get<EditorCourse>(`/instructor/courses/${id}`);

export const addSection = (courseId: number, title: string) =>
  apiFetch(`/instructor/courses/${courseId}/sections`, { method: "POST", body: { title } });
export const updateSection = (id: number, body: { title?: string; position?: number }) =>
  apiFetch(`/instructor/sections/${id}`, { method: "PUT", body });
export const deleteSection = (id: number) => apiFetch(`/instructor/sections/${id}`, { method: "DELETE" });

export const addLesson = (sectionId: number, input: LessonFormResult) =>
  apiFetch(`/instructor/sections/${sectionId}/lessons`, { method: "POST", body: lessonBody(input) });
export const updateLesson = (id: number, input: LessonFormResult) =>
  apiFetch(`/instructor/lessons/${id}`, { method: "PUT", body: lessonBody(input) });
export const moveLesson = (id: number, position: number) => apiFetch(`/instructor/lessons/${id}`, { method: "PUT", body: { position } });
export const deleteLesson = (id: number) => apiFetch(`/instructor/lessons/${id}`, { method: "DELETE" });

export const checkVideo = (url: string) => get<YouTubeVideo>(`/instructor/youtube/video${queryString({ url })}`);

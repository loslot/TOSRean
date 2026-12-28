import type { FullCourse } from "@/features/courses";
import { featureApi, queryString } from "@/lib/feature-api";
import { sampleFullCourse, samplePreview } from "./sample";
import { lessonBody, type LessonFormResult } from "./schemas";
import type { StudentLesson, YouTubeVideo } from "./types";

/** Change to true when backend/app/Features/Lessons is finished. */
const api = featureApi(false);
export const isSample = api.isSample;

export const getPreview = (id: number) => api.get<StudentLesson>(`/lessons/${id}/preview`, () => samplePreview(id));

export type EditorCourse = Pick<FullCourse, "id" | "title" | "status" | "sections">;
export const getEditorCourse = (id: number) => api.get<EditorCourse>(`/instructor/courses/${id}`, () => sampleFullCourse(id));

export const addSection = (courseId: number, title: string) => api.send("POST", `/instructor/courses/${courseId}/sections`, { title });
export const updateSection = (id: number, input: { title?: string; position?: number }) => api.send("PUT", `/instructor/sections/${id}`, input);
export const deleteSection = (id: number) => api.send("DELETE", `/instructor/sections/${id}`);

export const addLesson = (sectionId: number, input: LessonFormResult) =>
  api.send("POST", `/instructor/sections/${sectionId}/lessons`, lessonBody(input));
export const updateLesson = (id: number, input: LessonFormResult) => api.send("PUT", `/instructor/lessons/${id}`, lessonBody(input));
export const deleteLesson = (id: number) => api.send("DELETE", `/instructor/lessons/${id}`);

export const checkVideo = (url: string) =>
  api.get<YouTubeVideo | null>(`/instructor/youtube/video${queryString({ url })}`, () => null);

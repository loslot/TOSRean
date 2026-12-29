import { ApiError } from "@/lib/api-client";
import type { FullCourse } from "@/features/courses";
import type { VideoLesson } from "./types";

/** The lessons of sample course 1. Also used by the lesson player. */
export const SAMPLE_LESSONS: VideoLesson[] = [
  { id: 1, title: "Your first step in JavaScript", video_url: "https://www.youtube.com/watch?v=W6NZfCO5SIk", content: "Video: Programming with Mosh", duration_minutes: 48 },
  { id: 2, title: "JavaScript crash course", video_url: "https://www.youtube.com/watch?v=hdI2bqOjy3c", content: "Video: Traversy Media", duration_minutes: 100 },
  { id: 3, title: "The full JavaScript course", video_url: "https://www.youtube.com/watch?v=PkZNo7MFNFg", content: "Video: freeCodeCamp.org", duration_minutes: 207 },
];

const PREVIEWS = [1];

export function samplePreview(id: number) {
  const lesson = SAMPLE_LESSONS.find((item) => item.id === id && PREVIEWS.includes(id));
  if (!lesson) throw new ApiError(404, "Not found");
  return lesson;
}

export function sampleFullCourse(id: number): Pick<FullCourse, "id" | "title" | "status" | "sections"> {
  const lessons = SAMPLE_LESSONS.map((lesson) => ({ ...lesson, is_preview: PREVIEWS.includes(lesson.id) }));
  return {
    id,
    title: "JavaScript សម្រាប់អ្នកចាប់ផ្ដើម",
    status: "DRAFT",
    sections: [
      { id: 1, title: "Start here", lessons: lessons.slice(0, 1) },
      { id: 2, title: "Go further", lessons: lessons.slice(1) },
    ],
  };
}

import { SAMPLE_LESSONS } from "@/features/lessons";
import { ApiError } from "@/lib/api-client";
import type { Enrollment, EnrollmentStatus, LearningLesson, Outline, Submission } from "./types";

const DONE = [1, 2];

const ENROLLMENTS: Enrollment[] = [
  { id: 1, status: "ACTIVE", progress_percent: 50, completed_at: null, course: { id: 1, title: "JavaScript សម្រាប់អ្នកចាប់ផ្ដើម", slug: "javascript-basics", thumbnail_url: null } },
  { id: 2, status: "COMPLETED", progress_percent: 100, completed_at: "2026-12-30T04:00:00Z", course: { id: 2, title: "Build your first web page", slug: "first-web-page", thumbnail_url: null } },
];

export const sampleEnrollments = (status: EnrollmentStatus) => ENROLLMENTS.filter((item) => item.status === status);

const item = (id: number) => {
  const { title, type } = SAMPLE_LESSONS[id - 1];
  return { id, title, type, is_completed: DONE.includes(id) };
};

export const sampleOutline = (courseId: number): Outline => ({
  course: { id: courseId, title: ENROLLMENTS[0].course.title },
  progress_percent: 50,
  continue_lesson_id: 3,
  has_quiz: true,
  sections: [
    { id: 1, title: "Start here", lessons: [item(1), item(2)] },
    { id: 2, title: "Functions", lessons: [item(3), item(4)] },
  ],
});

export function sampleLesson(id: number): LearningLesson {
  const lesson = SAMPLE_LESSONS.find((value) => value.id === id);
  if (!lesson) throw new ApiError(404, "Not found");
  return { ...lesson, is_completed: DONE.includes(id), last_code: null };
}

export const sampleSubmissions = (): Submission[] => [
  { id: 1, passed_tests: 1, total_tests: 2, is_passed: false, submitted_at: "2026-12-30T03:00:00Z" },
];

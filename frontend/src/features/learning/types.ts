import type { VideoLesson } from "@/features/lessons";

export type EnrollmentStatus = "ACTIVE" | "COMPLETED";

export type Enrollment = {
  id: number;
  status: EnrollmentStatus;
  progress_percent: number;
  completed_at: string | null;
  course: { id: number; title: string; slug: string; thumbnail_url: string | null };
};

export type Outline = {
  course: { id: number; title: string };
  progress_percent: number;
  /** The lesson to continue with. */
  continue_lesson_id: number | null;
  has_quiz: boolean;
  sections: { id: number; title: string; lessons: { id: number; title: string; is_completed: boolean }[] }[];
};

export type LearningLesson = VideoLesson & { is_completed: boolean };

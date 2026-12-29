export type CourseStatus = "DRAFT" | "PENDING" | "PUBLISHED" | "REJECTED";
export type CourseLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
/** Beginner courses are free, other courses need a Plus plan. Same rule as CourseLevel::requiresPlus() in the backend. */
export const requiresPlus = (level: CourseLevel) => level !== "BEGINNER";

export type CourseLanguage = "km" | "en";

export type Category = { id: number; name_km: string; name_en: string; slug?: string };

export type Course = {
  id: number;
  title: string;
  slug: string;
  short_description: string;
  description: string | null;
  thumbnail_url: string | null;
  level: CourseLevel;
  language: CourseLanguage;
  status: CourseStatus;
  rejection_reason: string | null;
  published_at: string | null;
  updated_at: string;
  category: Category;
  instructor?: { id: number; full_name: string };
  students_count: number;
  lessons_count: number;
};

export type ChallengeTest = { id: number; name: string; code: string; position: number };

export type CourseLesson = {
  id: number;
  title: string;
  type: "VIDEO" | "TEXT" | "CODE";
  video_url: string | null;
  content: string | null;
  duration_minutes: number | null;
  is_preview: boolean;
  challenge: {
    id: number;
    language: "javascript" | "python" | "html";
    starter_code: string;
    solution_code: string;
    tests: ChallengeTest[];
  } | null;
};

export type CourseQuiz = {
  id: number;
  title: string;
  instructions: string | null;
  pass_score: number;
  max_attempts: number | null;
  questions: {
    id: number;
    question_text: string;
    explanation: string | null;
    options: { id: number; option_text: string; is_correct: boolean }[];
  }[];
};

export type FullCourse = Course & {
  sections: { id: number; title: string; lessons: CourseLesson[] }[];
  quiz: CourseQuiz | null;
};

import type { Category, CourseLanguage, CourseLevel } from "@/features/courses";

export type CatalogCourse = {
  id: number;
  title: string;
  slug: string;
  short_description: string;
  thumbnail_url: string | null;
  level: CourseLevel;
  language: CourseLanguage;
  category: Category;
  instructor: { id: number; full_name: string };
  lessons_count: number;
  students_count: number;
};

export type OutlineLesson = {
  id: number;
  title: string;
  type: "VIDEO" | "TEXT" | "CODE";
  duration_minutes: number | null;
  is_preview: boolean;
};

export type CatalogCourseDetail = CatalogCourse & {
  description: string | null;
  instructor: { id: number; full_name: string; bio: string | null };
  sections: { id: number; title: string; lessons: OutlineLesson[] }[];
};

export type CatalogFilters = {
  q: string;
  category: string;
  level: CourseLevel | "";
  language: CourseLanguage | "";
  sort: "newest" | "popular";
  page: number;
};

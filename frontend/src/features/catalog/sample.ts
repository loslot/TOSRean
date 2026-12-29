import { ApiError } from "@/lib/api-client";
import type { CatalogCourse, CatalogCourseDetail, CatalogFilters } from "./types";

const web = { id: 1, name_km: "គេហទំព័រ", name_en: "Web", slug: "web" };
const js = { id: 2, name_km: "JavaScript", name_en: "JavaScript", slug: "javascript" };
const python = { id: 3, name_km: "Python", name_en: "Python", slug: "python" };
const instructor = { id: 2, full_name: "Sample Instructor" };

const COURSES: CatalogCourse[] = [
  { id: 1, title: "JavaScript សម្រាប់អ្នកចាប់ផ្ដើម", slug: "javascript-basics", short_description: "Variables, conditions, loops and functions, with a small exercise in every lesson.", thumbnail_url: null, level: "BEGINNER", language: "km", category: js, instructor, lessons_count: 4, students_count: 24 },
  { id: 2, title: "Build your first web page", slug: "first-web-page", short_description: "Write HTML and CSS, and finish with a page about yourself.", thumbnail_url: null, level: "BEGINNER", language: "en", category: web, instructor, lessons_count: 6, students_count: 41 },
  { id: 3, title: "Python: work with data", slug: "python-data", short_description: "Lists, dictionaries and files. For students who know the basics.", thumbnail_url: null, level: "INTERMEDIATE", language: "en", category: python, instructor, lessons_count: 8, students_count: 12 },
  { id: 4, title: "JavaScript: build a real app", slug: "javascript-app", short_description: "Work with an API, organize your code and publish a finished project.", thumbnail_url: null, level: "ADVANCED", language: "en", category: js, instructor, lessons_count: 12, students_count: 7 },
];

/** Newest is the order of the list. */
export function sampleCourses({ q, category, level, language, sort }: CatalogFilters) {
  const found = COURSES.filter(
    (course) =>
      course.title.toLowerCase().includes(q.toLowerCase()) &&
      (!category || course.category.slug === category) &&
      (!level || course.level === level) &&
      (!language || course.language === language),
  );
  return sort === "popular" ? found.toSorted((a, b) => b.students_count - a.students_count) : found;
}

export function sampleCourse(slug: string): CatalogCourseDetail {
  const course = COURSES.find((item) => item.slug === slug);
  if (!course) throw new ApiError(404, "Not found");
  return {
    ...course,
    description: "You will learn to:\n• read and write simple code\n• find and fix your own errors\n• finish a small project",
    instructor: { ...instructor, bio: "Teaches web development." },
    sections: [
      {
        id: 1,
        title: "Start here",
        lessons: [
          { id: 1, title: "What is code?", type: "TEXT", duration_minutes: 5, is_preview: true },
          { id: 2, title: "Your first program", type: "VIDEO", duration_minutes: 8, is_preview: false },
        ],
      },
      {
        id: 2,
        title: "Functions",
        lessons: [
          { id: 3, title: "Calculate an average", type: "CODE", duration_minutes: 15, is_preview: true },
          { id: 4, title: "Clean code", type: "TEXT", duration_minutes: 6, is_preview: false },
        ],
      },
    ],
  };
}

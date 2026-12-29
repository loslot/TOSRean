import { ApiError } from "@/lib/api-client";
import { sampleFullCourse } from "@/features/lessons";
import type { CatalogCourse, CatalogCourseDetail, CatalogFilters } from "./types";

const web = { id: 1, name_km: "គេហទំព័រ", name_en: "Web", slug: "web" };
const js = { id: 2, name_km: "JavaScript", name_en: "JavaScript", slug: "javascript" };
const python = { id: 3, name_km: "Python", name_en: "Python", slug: "python" };
const instructor = { id: 2, full_name: "Sample Instructor" };

const COURSES: CatalogCourse[] = [
  { id: 1, title: "JavaScript សម្រាប់អ្នកចាប់ផ្ដើម", slug: "javascript-basics", short_description: "Variables, conditions, loops and functions, explained step by step in videos.", thumbnail_url: null, level: "BEGINNER", language: "km", category: js, instructor, lessons_count: 3, students_count: 24 },
  { id: 2, title: "Build your first web page", slug: "first-web-page", short_description: "Learn HTML and CSS from videos, and finish with a page about yourself.", thumbnail_url: null, level: "BEGINNER", language: "en", category: web, instructor, lessons_count: 6, students_count: 41 },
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
    sections: sampleFullCourse(course.id).sections,
  };
}

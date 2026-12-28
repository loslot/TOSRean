import { apiFetch, type Paginated } from "@/lib/api-client";
import type { CourseInput } from "./schemas";
import type { Category, Course, CourseStatus, FullCourse } from "./types";

export type CourseFilters = { status: CourseStatus | ""; q?: string; page: number };
export type Area = "instructor" | "admin";

type One = { data: FullCourse };

export function getCategories() {
  return apiFetch<{ data: Category[] }>("/categories").then((r) => r.data);
}

export function getCourses(area: Area, { status, q, page }: CourseFilters) {
  const params = new URLSearchParams({ page: String(page) });
  if (status) params.set("status", status);
  if (q) params.set("q", q);
  return apiFetch<Paginated<Course>>(`/${area}/courses?${params}`);
}

export function getCourse(area: Area, id: number) {
  return apiFetch<One>(`/${area}/courses/${id}`).then((r) => r.data);
}

export function createCourse(input: CourseInput) {
  return apiFetch<One>("/instructor/courses", { method: "POST", body: input }).then((r) => r.data);
}

export function updateCourse(id: number, input: CourseInput) {
  return apiFetch<One>(`/instructor/courses/${id}`, { method: "PUT", body: input }).then((r) => r.data);
}

export function uploadThumbnail(id: number, file: File) {
  const body = new FormData();
  body.append("thumbnail", file);
  return apiFetch<One>(`/instructor/courses/${id}/thumbnail`, { method: "POST", body }).then((r) => r.data);
}

export function deleteCourse(id: number) {
  return apiFetch<{ data: null }>(`/instructor/courses/${id}`, { method: "DELETE" });
}

export function submitCourse(id: number) {
  return apiFetch<One>(`/instructor/courses/${id}/submit`, { method: "POST" }).then((r) => r.data);
}

export type Review = { action: "approve" | "unpublish" } | { action: "reject"; reason: string };

export function reviewCourse(id: number, review: Review) {
  const body = review.action === "reject" ? { reason: review.reason } : undefined;
  return apiFetch<One>(`/admin/courses/${id}/${review.action}`, { method: "POST", body }).then((r) => r.data);
}

import { apiFetch, type Paginated } from "@/lib/api-client";
import { queryString } from "@/lib/feature-api";
import type { CatalogCourse, CatalogCourseDetail, CatalogFilters } from "./types";

export const getCourses = (filters: CatalogFilters) => apiFetch<Paginated<CatalogCourse>>(`/courses${queryString(filters)}`);

export const getCourse = (slug: string) =>
  apiFetch<{ data: CatalogCourseDetail }>(`/courses/${encodeURIComponent(slug)}`).then((response) => response.data);

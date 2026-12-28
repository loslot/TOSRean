import { featureApi, queryString } from "@/lib/feature-api";
import { sampleCourse, sampleCourses } from "./sample";
import type { CatalogCourse, CatalogCourseDetail, CatalogFilters } from "./types";

/** Change to true when GET /courses and GET /courses/{slug} are finished. */
const api = featureApi(false);
export const isSample = api.isSample;

export const getCourses = (filters: CatalogFilters) =>
  api.getPage<CatalogCourse>(`/courses${queryString(filters)}`, () => sampleCourses(filters));

export const getCourse = (slug: string) =>
  api.get<CatalogCourseDetail>(`/courses/${encodeURIComponent(slug)}`, () => sampleCourse(slug));

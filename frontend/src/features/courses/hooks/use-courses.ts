"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { ApiError } from "@/lib/api-client";
import * as api from "../api";
import type { CourseInput } from "../schemas";
import type { FullCourse } from "../types";

const LIST = "course-list";
const DETAIL = "course";

export function useCategories() {
  return useQuery({ queryKey: ["categories"], queryFn: api.getCategories });
}

export function useCourses(area: api.Area, filters: api.CourseFilters) {
  return useQuery({
    queryKey: [LIST, area, filters],
    queryFn: () => api.getCourses(area, filters),
    placeholderData: keepPreviousData,
  });
}

export function useCourse(area: api.Area, id: number) {
  return useQuery({ queryKey: [DETAIL, area, id], queryFn: () => api.getCourse(area, id) });
}

/** After a change, show the returned course and load the lists again. */
function useCourseMutation<T>(area: api.Area, mutationFn: (input: T) => Promise<FullCourse>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (course) => {
      client.setQueryData([DETAIL, area, course.id], course);
      return client.invalidateQueries({ queryKey: [LIST] });
    },
  });
}

export const useCreateCourse = () => useCourseMutation("instructor", api.createCourse);

export const useUpdateCourse = (id: number) =>
  useCourseMutation("instructor", (input: CourseInput) => api.updateCourse(id, input));

export const useUploadThumbnail = (id: number) =>
  useCourseMutation("instructor", (file: File) => api.uploadThumbnail(id, file));

export const useSubmitCourse = (id: number) => useCourseMutation<void>("instructor", () => api.submitCourse(id));

export const useReviewCourse = (id: number) =>
  useCourseMutation("admin", (review: api.Review) => api.reviewCourse(id, review));

export function useDeleteCourse(id: number) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => api.deleteCourse(id),
    onSuccess: () => client.invalidateQueries({ queryKey: [LIST] }),
  });
}

/** Turns an API error into a translated sentence. */
export function useCourseError() {
  const t = useTranslations("courses.errors");
  return (error: unknown): string => {
    if (!(error instanceof ApiError)) return t("unknown");
    if (error.code && t.has(error.code)) return t(error.code);
    const key = `http_${error.status}`;
    return t.has(key) ? t(key) : t("unknown");
  };
}

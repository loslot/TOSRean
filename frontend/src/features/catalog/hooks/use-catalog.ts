"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getCourse, getCourses } from "../api";
import type { CatalogFilters } from "../types";

export const useCatalog = (filters: CatalogFilters) =>
  useQuery({ queryKey: ["catalog", filters], queryFn: () => getCourses(filters), placeholderData: keepPreviousData });

export const useCatalogCourse = (slug: string) => useQuery({ queryKey: ["catalog", slug], queryFn: () => getCourse(slug) });

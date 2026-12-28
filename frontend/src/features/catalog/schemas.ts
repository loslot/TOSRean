import type { CatalogFilters } from "./types";

export const NO_FILTERS: CatalogFilters = { q: "", category: "", level: "", language: "", sort: "newest", page: 1 };
export const LEVELS = ["BEGINNER", "INTERMEDIATE", "ADVANCED"] as const;
export const SORTS = ["newest", "popular"] as const;

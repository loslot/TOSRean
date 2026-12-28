import { featureApi } from "@/lib/feature-api";
import { sampleBadges } from "./sample";
import type { Badge } from "./types";

/** Change to true when backend/app/Features/Badges is finished. */
const api = featureApi(false);
export const isSample = api.isSample;

export const getBadges = () => api.get<Badge[]>("/badges", sampleBadges);

export type BadgeRule = "LESSONS_DONE" | "CHALLENGES_PASSED" | "SOLO_PASSED" | "QUIZ_PERFECT" | "COURSES_COMPLETED";

export type Badge = {
  id: number;
  code: string;
  name_km: string;
  name_en: string;
  description_km: string;
  description_en: string;
  rule_type: BadgeRule;
  rule_value: number;
  /** Empty while the badge is not earned. */
  earned_at: string | null;
};

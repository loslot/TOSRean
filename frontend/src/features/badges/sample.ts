import type { Badge } from "./types";

/** The 6 badges of the project overview. */
export const sampleBadges = (): Badge[] => [
  { id: 1, code: "FIRST_CODE", name_km: "កូដដំបូង", name_en: "First Code", description_km: "ធ្វើលំហាត់កូដ 1 ឱ្យជាប់", description_en: "Pass 1 code challenge", rule_type: "CHALLENGES_PASSED", rule_value: 1, earned_at: "2026-12-30T03:00:00Z" },
  { id: 2, code: "CODE_BUILDER", name_km: "អ្នកសរសេរកូដ", name_en: "Code Builder", description_km: "ធ្វើលំហាត់កូដ 10 ឱ្យជាប់", description_en: "Pass 10 code challenges", rule_type: "CHALLENGES_PASSED", rule_value: 10, earned_at: null },
  { id: 3, code: "SOLO_SOLVER", name_km: "ធ្វើដោយខ្លួនឯង", name_en: "Solo Solver", description_km: "ធ្វើលំហាត់ 5 ឱ្យជាប់ ដោយមិនឱ្យ AI កែកូដ", description_en: "Pass 5 challenges without the AI fix", rule_type: "SOLO_PASSED", rule_value: 5, earned_at: null },
  { id: 4, code: "STEADY_LEARNER", name_km: "អ្នកខិតខំរៀន", name_en: "Steady Learner", description_km: "រៀនចប់ 10 មេរៀន", description_en: "Complete 10 lessons", rule_type: "LESSONS_DONE", rule_value: 10, earned_at: null },
  { id: 5, code: "PERFECT_QUIZ", name_km: "ពិន្ទុពេញ", name_en: "Perfect Quiz", description_km: "បានពិន្ទុ 100% ក្នុងតេស្តចុងក្រោយ", description_en: "Score 100% in a final quiz", rule_type: "QUIZ_PERFECT", rule_value: 1, earned_at: null },
  { id: 6, code: "COURSE_FINISHER", name_km: "អ្នកបញ្ចប់វគ្គ", name_en: "Course Finisher", description_km: "រៀនចប់ 1 វគ្គសិក្សា", description_en: "Complete 1 course", rule_type: "COURSES_COMPLETED", rule_value: 1, earned_at: "2026-12-30T04:00:00Z" },
];

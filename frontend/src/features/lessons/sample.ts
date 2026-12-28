import { ApiError } from "@/lib/api-client";
import type { FullCourse } from "@/features/courses";
import type { StudentLesson } from "./types";

/** The lessons of sample course 1. Also used by the lesson player. */
export const SAMPLE_LESSONS: StudentLesson[] = [
  { id: 1, title: "What is code?", type: "TEXT", content: "Code is a list of instructions for a computer.\n\nThe computer reads the list from top to bottom and does exactly what it says.", video_url: null, duration_minutes: 5, challenge: null },
  { id: 2, title: "Your first program", type: "VIDEO", content: "The video of the course appears here. This sample has no video link.", video_url: null, duration_minutes: 8, challenge: null },
  {
    id: 3,
    title: "Calculate an average",
    type: "CODE",
    content: "Write a function average(scores) that returns the average of a list of numbers.\n\nExample: average([80, 90]) returns 85.",
    video_url: null,
    duration_minutes: 15,
    challenge: {
      id: 1,
      language: "javascript",
      starter_code: "function average(scores) {\n  return 0;\n}\n\nconsole.log(average([80, 90]));\n",
      tests: [
        { name: "average of 80 and 90 is 85", code: "average([80, 90]) === 85" },
        { name: "works with one score", code: "average([70]) === 70" },
      ],
    },
  },
  { id: 4, title: "Clean code", type: "TEXT", content: "Give your variables names that say what they hold.\n\nscore is better than x.", video_url: null, duration_minutes: 6, challenge: null },
];

const PREVIEWS = [1, 3];

export function samplePreview(id: number) {
  const lesson = SAMPLE_LESSONS.find((item) => item.id === id && PREVIEWS.includes(id));
  if (!lesson) throw new ApiError(404, "Not found");
  return lesson;
}

export function sampleFullCourse(id: number): Pick<FullCourse, "id" | "title" | "status" | "sections"> {
  const lesson = (index: number) => {
    const { challenge, ...rest } = SAMPLE_LESSONS[index];
    return {
      ...rest,
      is_preview: PREVIEWS.includes(rest.id),
      challenge: challenge && {
        ...challenge,
        solution_code: "function average(scores) {\n  const total = scores.reduce((sum, score) => sum + score, 0);\n  return total / scores.length;\n}\n",
        tests: challenge.tests.map((test, position) => ({ ...test, id: position + 1, position: position + 1 })),
      },
    };
  };
  return {
    id,
    title: "JavaScript សម្រាប់អ្នកចាប់ផ្ដើម",
    status: "DRAFT",
    sections: [
      { id: 1, title: "Start here", lessons: [lesson(0), lesson(1)] },
      { id: 2, title: "Functions", lessons: [lesson(2), lesson(3)] },
    ],
  };
}

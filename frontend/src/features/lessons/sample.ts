import type { VideoLesson } from "./types";

/** Only for the sample lesson player. Delete this file when backend/app/Features/Learning is finished. */
export const SAMPLE_LESSONS: VideoLesson[] = [
  { id: 1, title: "Your first step in JavaScript", video_url: "https://www.youtube.com/watch?v=W6NZfCO5SIk", content: "Video: Programming with Mosh", duration_minutes: 48 },
  { id: 2, title: "JavaScript crash course", video_url: "https://www.youtube.com/watch?v=hdI2bqOjy3c", content: "Video: Traversy Media", duration_minutes: 100 },
  { id: 3, title: "The full JavaScript course", video_url: "https://www.youtube.com/watch?v=PkZNo7MFNFg", content: "Video: freeCodeCamp.org", duration_minutes: 207 },
];

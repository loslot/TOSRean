/** Every lesson is a YouTube video with optional notes. */
export type VideoLesson = {
  id: number;
  title: string;
  video_url: string | null;
  content: string | null;
  duration_minutes: number | null;
};

export type YouTubeVideo = {
  video_id: string;
  title: string;
  channel: string;
  thumbnail_url: string;
  duration_minutes: number;
  can_embed: boolean;
};

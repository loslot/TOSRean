"use client";

import { useTranslations } from "next-intl";
import { youtubeId } from "@/lib/utils";
import type { VideoLesson } from "../types";

/** The video of a lesson and the notes under it. Notes are shown as text, never as HTML. */
export function LessonContent({ lesson }: { lesson: Pick<VideoLesson, "title" | "content" | "video_url"> }) {
  const t = useTranslations("lessons");
  const videoId = lesson.video_url && youtubeId(lesson.video_url);
  return (
    <div className="space-y-4">
      {videoId && (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}`}
          title={t("video", { title: lesson.title })}
          allow="fullscreen; encrypted-media; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          className="aspect-video w-full rounded-md border border-line"
        />
      )}
      {lesson.content && <p className="max-w-prose leading-relaxed break-words whitespace-pre-wrap">{lesson.content}</p>}
    </div>
  );
}

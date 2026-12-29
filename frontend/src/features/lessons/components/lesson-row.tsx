"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { badge, enter, focus, tones } from "@/components/ui/styles";
import type { CourseLesson } from "@/features/courses";
import { youtubeId } from "@/lib/utils";
import { MoveButtons, smallButton } from "./move-buttons";

type Props = {
  lesson: CourseLesson;
  index: number;
  count: number;
  isOpen: boolean;
  disabled: boolean;
  isBusy: boolean;
  onOpen: () => void;
  onMove: (position: number) => void;
  onDelete: () => Promise<unknown>;
};

export function LessonRow({ lesson, index, count, isOpen, disabled, isBusy, onOpen, onMove, onDelete }: Props) {
  const t = useTranslations("lessons");
  const videoId = lesson.video_url && youtubeId(lesson.video_url);
  return (
    <li className={`${enter} flex flex-wrap items-center gap-x-2 p-2 ${isOpen ? "bg-brand-soft" : ""}`}>
      <button
        type="button"
        disabled={disabled}
        aria-pressed={isOpen}
        className={`flex min-w-0 flex-1 basis-60 items-center gap-3 rounded-md p-2 text-left transition-colors enabled:hover:bg-brand-soft ${focus}`}
        onClick={onOpen}
      >
        <span className="w-5 shrink-0 text-center text-sm text-muted tabular-nums">{index + 1}</span>
        <span className="relative aspect-video w-24 shrink-0 overflow-hidden rounded-md border border-line bg-background">
          {videoId && <Image src={`https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`} alt="" fill unoptimized className="object-cover" />}
        </span>
        <span className="min-w-0 space-y-1">
          <span className="line-clamp-2 text-sm font-medium break-words">{lesson.title}</span>
          <span className="flex flex-wrap items-center gap-2 text-xs text-muted">
            {lesson.duration_minutes !== null && t("minutes_count", { count: lesson.duration_minutes })}
            {lesson.is_preview && <span className={`${badge} ${tones.success}`}>{t("free_preview")}</span>}
          </span>
        </span>
      </button>
      {!disabled && (
        <div className="ml-auto flex">
          <MoveButtons title={lesson.title} index={index} count={count} disabled={isBusy} onMove={onMove} />
          <ConfirmButton
            label={t("delete")}
            title={t("delete_lesson", { title: lesson.title })}
            danger
            className={smallButton}
            onConfirm={onDelete}
          />
        </div>
      )}
    </li>
  );
}

"use client";

import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { UseFormReturn } from "react-hook-form";
import { Field } from "@/components/ui/form";
import { errorText, muted, secondaryButton } from "@/components/ui/styles";
import { ApiError } from "@/lib/api-client";
import { useApiError } from "@/lib/hooks";
import { youtubeId } from "@/lib/utils";
import { checkVideo } from "../api";
import type { LessonFormResult, LessonFormValues } from "../schemas";
import { LessonContent } from "./lesson-content";

/** Checks the link with the server and shows the video. */
export function YoutubePicker({ form }: { form: UseFormReturn<LessonFormValues, unknown, LessonFormResult> }) {
  const t = useTranslations("lessons");
  const errorMessage = useApiError();
  const [url, setUrl] = useState<string | null>(null);
  const video = useMutation({
    mutationFn: checkVideo,
    // Fills only what is still empty, so nothing that was typed is lost.
    onSuccess: ({ title, duration_minutes }) => {
      if (!form.getValues("title").trim()) form.setValue("title", title.slice(0, 200), { shouldDirty: true });
      if (duration_minutes !== null && duration_minutes <= 999 && !form.getValues("duration_minutes").trim()) {
        form.setValue("duration_minutes", String(duration_minutes), { shouldDirty: true });
      }
    },
  });

  function check() {
    const value = form.getValues("video_url").trim();
    const isValid = youtubeId(value) !== null;
    if (!isValid) form.setError("video_url", { message: "youtube" });
    else form.clearErrors("video_url");
    setUrl(isValid ? value : null);
    if (isValid) video.mutate(value);
    else video.reset();
  }

  function problem(error: unknown) {
    const code = error instanceof ApiError ? error.code : null;
    if (code === "VIDEO_NOT_FOUND") return t("video_not_found");
    if (code === "VIDEO_NOT_EMBEDDABLE") return t("cannot_embed");
    return errorMessage(error);
  }

  return (
    <div className="space-y-3">
      <Field form={form} name="video_url" type="url" label={t("video_url")} hint={t("video_help")} />
      <button type="button" className={secondaryButton} disabled={video.isPending} onClick={check}>
        {video.isPending ? t("checking") : t("check_video")}
      </button>
      {url && <LessonContent lesson={{ title: video.data?.title ?? url, content: null, video_url: url }} />}
      {video.data && (
        <p className={muted}>
          {video.data.title} · {video.data.channel}
          {video.data.duration_minutes !== null && ` · ${t("minutes_count", { count: video.data.duration_minutes })}`}
        </p>
      )}
      <p role="alert" className={errorText}>
        {video.isError ? problem(video.error) : video.data?.can_embed === false && t("cannot_embed")}
      </p>
    </div>
  );
}

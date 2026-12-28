"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { UseFormReturn } from "react-hook-form";
import { Field } from "@/components/ui/form";
import { errorText, muted, secondaryButton } from "@/components/ui/styles";
import { useApiError } from "@/lib/hooks";
import { youtubeId } from "@/lib/utils";
import { checkVideo, isSample } from "../api";
import type { LessonFormResult, LessonFormValues } from "../schemas";
import { LessonContent } from "./lesson-content";

/** Checks the link with the server and shows the video. */
export function YoutubePicker({ form }: { form: UseFormReturn<LessonFormValues, unknown, LessonFormResult> }) {
  const t = useTranslations("lessons");
  const errorMessage = useApiError();
  const [url, setUrl] = useState<string | null>(null);
  const video = useQuery({ queryKey: ["youtube", url], queryFn: () => checkVideo(url!), enabled: url !== null && !isSample });

  function check() {
    const value = form.getValues("video_url").trim();
    const isValid = youtubeId(value) !== null;
    if (!isValid) form.setError("video_url", { message: "youtube" });
    else form.clearErrors("video_url");
    setUrl(isValid ? value : null);
  }

  return (
    <div className="space-y-3">
      <Field form={form} name="video_url" type="url" label={t("video_url")} />
      <button type="button" className={secondaryButton} onClick={check}>
        {t("check_video")}
      </button>
      {url && <LessonContent lesson={{ title: video.data?.title ?? url, content: null, video_url: url }} />}
      {video.data && (
        <p className={muted}>
          {video.data.title} · {video.data.channel} · {t("minutes_count", { count: video.data.duration_minutes })}
        </p>
      )}
      <p role="alert" className={errorText}>
        {video.isError ? errorMessage(video.error) : video.data?.can_embed === false && t("cannot_embed")}
      </p>
    </div>
  );
}

"use client";

import { useTranslations } from "next-intl";
import { useId, useState, type ChangeEvent } from "react";
import { useCourseError, useUploadThumbnail } from "../hooks/use-courses";
import { THUMBNAIL_MAX_BYTES, THUMBNAIL_TYPES } from "../schemas";
import * as styles from "../styles";
import type { Course } from "../types";
import { CourseCover } from "./course-cover";

export function ThumbnailField({ course, disabled }: { course: Course; disabled: boolean }) {
  const t = useTranslations("courses");
  const id = useId();
  const errorMessage = useCourseError();
  const upload = useUploadThumbnail(course.id);
  const [invalid, setInvalid] = useState(false);

  function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const isValid = THUMBNAIL_TYPES.includes(file.type) && file.size <= THUMBNAIL_MAX_BYTES;
    setInvalid(!isValid);
    if (isValid) upload.mutate(file);
  }

  return (
    <section className={`${styles.card} space-y-3`}>
      <h2 className="font-semibold">{t("thumbnail")}</h2>
      <CourseCover url={course.thumbnail_url} className="w-full" />
      <div>
        <input
          id={id}
          type="file"
          accept={THUMBNAIL_TYPES.join(",")}
          disabled={disabled || upload.isPending}
          onChange={choose}
          aria-describedby={`${id}-help`}
          className="peer sr-only"
        />
        <label
          htmlFor={id}
          className={`${styles.secondaryButton} w-full cursor-pointer hover:bg-brand-soft peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand peer-disabled:pointer-events-none peer-disabled:opacity-50`}
        >
          {t("thumbnail_choose")}
        </label>
      </div>
      <p id={`${id}-help`} className={styles.muted}>
        {upload.isPending ? t("saving") : t("thumbnail_help")}
      </p>
      <p role="alert" className={styles.errorText}>
        {invalid ? t("thumbnail_invalid") : upload.isError && errorMessage(upload.error)}
      </p>
    </section>
  );
}

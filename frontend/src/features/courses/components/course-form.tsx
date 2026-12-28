"use client";

import { useLocale, useTranslations } from "next-intl";
import { useId, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { ApiError } from "@/lib/api-client";
import { useCategories, useCourseError } from "../hooks/use-courses";
import { courseSchema, type CourseFormValues, type CourseInput } from "../schemas";
import * as styles from "../styles";
import type { Course } from "../types";

type Props = {
  course?: Course;
  disabled?: boolean;
  submitLabel: string;
  onSave: (input: CourseInput) => Promise<unknown>;
};

type FieldName = keyof CourseInput;

export function CourseForm({ course, disabled = false, submitLabel, onSave }: Props) {
  const t = useTranslations("courses");
  const locale = useLocale();
  // Next.js keeps earlier pages hidden in the document, so fixed ids could be there twice.
  const formId = useId();
  const categories = useCategories();
  const errorMessage = useCourseError();
  const { register, handleSubmit, setError, formState } = useForm<CourseFormValues>({
    defaultValues: {
      title: course?.title ?? "",
      category_id: course?.category.id ?? "",
      short_description: course?.short_description ?? "",
      description: course?.description ?? "",
      level: course?.level ?? "BEGINNER",
      language: course?.language ?? "km",
    },
  });
  const { errors, isSubmitting } = formState;

  async function save(values: CourseFormValues) {
    const result = courseSchema.safeParse(values);
    if (!result.success) {
      for (const issue of result.error.issues) {
        setError(issue.path[0] as FieldName, { message: t(issue.message) });
      }
      return;
    }
    try {
      await onSave(result.data);
    } catch (error) {
      if (error instanceof ApiError && error.status === 422) {
        for (const field of Object.keys(error.errors)) {
          if (field in courseSchema.shape) setError(field as FieldName, { message: t("errors.invalid") });
        }
      }
      setError("root", { message: errorMessage(error) });
    }
  }

  const field = (name: FieldName, control: ReactNode) => (
    <div>
      <label htmlFor={`${formId}-${name}`} className="mb-1 block text-sm font-medium">
        {t(`fields.${name}`)}
      </label>
      {control}
      <p id={`${formId}-${name}-error`} role="alert" className={styles.errorText}>
        {errors[name]?.message}
      </p>
    </div>
  );
  const control = (name: FieldName) => ({
    ...register(name),
    id: `${formId}-${name}`,
    className: styles.input,
    "aria-invalid": !!errors[name],
    "aria-describedby": `${formId}-${name}-error`,
  });

  return (
    <form onSubmit={handleSubmit(save)} noValidate>
      <fieldset disabled={disabled || isSubmitting} className="space-y-4">
        {field("title", <input {...control("title")} maxLength={200} />)}
        {categories.isError && (
          <p role="alert" className={styles.errorText}>
            {t("categories_error")}
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-3">
          {field(
            "category_id",
            // The key lets the browser select the saved category after the options have loaded.
            <select key={categories.data ? "ready" : "loading"} {...control("category_id")}>
              <option value="">{t("choose")}</option>
              {categories.data?.map((category) => (
                <option key={category.id} value={category.id}>
                  {locale === "km" ? category.name_km : category.name_en}
                </option>
              ))}
            </select>,
          )}
          {field(
            "level",
            <select {...control("level")}>
              {courseSchema.shape.level.options.map((level) => (
                <option key={level} value={level}>
                  {t(`level.${level}`)}
                </option>
              ))}
            </select>,
          )}
          {field(
            "language",
            <select {...control("language")}>
              <option value="km">{t("language.km")}</option>
              <option value="en">{t("language.en")}</option>
            </select>,
          )}
        </div>
        {field("short_description", <textarea {...control("short_description")} rows={2} maxLength={300} />)}
        {field("description", <textarea {...control("description")} rows={8} />)}
        <p role="alert" className={styles.errorText}>
          {errors.root?.message}
        </p>
        <button className={styles.primaryButton}>{isSubmitting ? t("saving") : submitLabel}</button>
      </fieldset>
    </form>
  );
}

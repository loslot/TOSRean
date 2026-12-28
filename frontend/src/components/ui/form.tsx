"use client";

import { useTranslations } from "next-intl";
import { useId, useState, type ReactNode } from "react";
import {
  get, set, useForm, useFormState,
  type Control, type DefaultValues, type FieldErrors, type FieldValues, type Path, type UseFormReturn,
} from "react-hook-form";
import type { z } from "zod";
import { ApiError } from "@/lib/api-client";
import { useApiError } from "@/lib/hooks";
import { errorText, input, muted, primaryButton } from "./styles";

/** Zod messages are keys of common.errors, for example "required". */
export function useZodForm<In extends FieldValues, Out extends FieldValues>(schema: z.ZodType<Out, In>, defaultValues: DefaultValues<In>) {
  return useForm<In, unknown, Out>({
    defaultValues,
    resolver: (values) => {
      const result = schema.safeParse(values);
      if (result.success) return { values: result.data, errors: {} };
      const errors: FieldErrors<In> = {};
      for (const { path, message } of result.error.issues) {
        const name = path.join(".");
        if (!get(errors, name)) set(errors, name, { type: "zod", message });
      }
      return { values: {}, errors };
    },
  });
}

type FormProps<In extends FieldValues, Out extends FieldValues> = {
  form: UseFormReturn<In, unknown, Out>;
  submitLabel: string;
  /** Shown after saving. */
  doneMessage?: string;
  onSave: (values: Out) => Promise<unknown>;
  children: ReactNode;
};

export function Form<In extends FieldValues, Out extends FieldValues>({ form, submitLabel, doneMessage, onSave, children }: FormProps<In, Out>) {
  const t = useTranslations("common");
  const errorMessage = useApiError();
  const { errors, isSubmitting } = useFormState({ control: form.control });
  const [isDone, setIsDone] = useState(false);

  const save = form.handleSubmit(async (values) => {
    setIsDone(false);
    try {
      await onSave(values);
      setIsDone(true);
    } catch (error) {
      if (error instanceof ApiError && error.status === 422) {
        for (const name of Object.keys(error.errors)) form.setError(name as Path<In>, { message: "invalid" });
      }
      form.setError("root", { message: errorMessage(error) });
    }
  });

  return (
    <form
      noValidate
      onSubmit={(event) => {
        // A dialog form inside another React tree must not submit its parent.
        event.stopPropagation();
        return save(event);
      }}
    >
      <fieldset disabled={isSubmitting} className="min-w-0 space-y-4">
        {children}
        <p role="alert" className={errorText}>
          {errors.root?.message}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button className={primaryButton}>{isSubmitting ? t("saving") : submitLabel}</button>
          <p role="status" className="text-sm text-success">
            {isDone && doneMessage}
          </p>
        </div>
      </fieldset>
    </form>
  );
}

/** The error of one field, also for nested names such as "tests.0.name". */
export function FieldError<In extends FieldValues>({ control, name, id }: { control: Control<In, unknown, FieldValues>; name: string; id?: string }) {
  const t = useTranslations("common.errors");
  const { errors } = useFormState({ control });
  const error = get(errors, name) as { message?: string; root?: { message?: string } } | undefined;
  const message: string | undefined = error?.message ?? error?.root?.message;
  return (
    <p id={id} role="alert" className={errorText}>
      {message && t(message)}
    </p>
  );
}

type FieldProps<In extends FieldValues, Out extends FieldValues> = {
  form: UseFormReturn<In, unknown, Out>;
  name: Path<In>;
  label: string;
  hint?: string;
  type?: "text" | "email" | "password" | "tel" | "number" | "url" | "checkbox";
  autoComplete?: string;
  /** With rows it is a textarea, with options a select. */
  rows?: number;
  options?: { value: string; label: string }[];
  isCode?: boolean;
};

export function Field<In extends FieldValues, Out extends FieldValues>({
  form, name, label, hint, type = "text", autoComplete, rows, options, isCode = false,
}: FieldProps<In, Out>) {
  // Next.js keeps earlier pages hidden in the document, so fixed ids could be there twice.
  const id = useId();
  const { errors } = useFormState({ control: form.control });
  const isCheckbox = type === "checkbox";
  const control = {
    ...form.register(name),
    id,
    className: isCheckbox ? "mt-1 size-4 shrink-0 accent-brand" : `${input} ${isCode ? "font-mono text-sm" : ""}`,
    "aria-invalid": !!get(errors, name),
    "aria-describedby": `${id}-help`,
  };
  const field = options ? (
    <select {...control}>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  ) : rows ? (
    <textarea {...control} rows={rows} spellCheck={!isCode} />
  ) : (
    <input {...control} type={type} autoComplete={autoComplete} />
  );

  return (
    <div>
      <div className={isCheckbox ? "flex flex-row-reverse items-start justify-end gap-2" : ""}>
        <label htmlFor={id} className={isCheckbox ? "text-sm" : "mb-1 block text-sm font-medium"}>
          {label}
        </label>
        {field}
      </div>
      <div id={`${id}-help`}>
        {hint && <p className={`${muted} mt-1`}>{hint}</p>}
        <FieldError control={form.control as unknown as Control<In, unknown, FieldValues>} name={name} />
      </div>
    </div>
  );
}

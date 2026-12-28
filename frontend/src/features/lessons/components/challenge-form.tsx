"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { useFieldArray, useWatch, type UseFormReturn } from "react-hook-form";
import { Field } from "@/components/ui/form";
import { muted, secondaryButton } from "@/components/ui/styles";
import { CodeRunner, LANGUAGES } from "@/features/playground";
import { MAX_TESTS, type LessonFormResult, type LessonFormValues } from "../schemas";

/** The code task: language, starter code, solution and 1 to 10 tests. */
export function ChallengeForm({ form }: { form: UseFormReturn<LessonFormValues, unknown, LessonFormResult> }) {
  const t = useTranslations("lessons");
  const tests = useFieldArray({ control: form.control, name: "challenge.tests" });
  const language = useWatch({ control: form.control, name: "challenge.language" });
  const [isTrying, setIsTrying] = useState(false);

  return (
    <fieldset className="space-y-4 border-t border-line pt-4">
      <legend className="float-left w-full font-semibold">{t("challenge")}</legend>
      <div className="clear-both" />
      <Field form={form} name="challenge.language" label={t("code_language")} options={LANGUAGES} />
      <Field form={form} name="challenge.starter_code" rows={7} isCode label={t("starter_code")} hint={t("starter_code_help")} />
      <Field form={form} name="challenge.solution_code" rows={7} isCode label={t("solution_code")} hint={t("solution_code_help")} />
      <div className="space-y-3">
        <h3 className="text-sm font-medium">{t("tests")}</h3>
        <p className={muted}>{t(language === "html" ? "tests_help_html" : "tests_help")}</p>
        {tests.fields.map((test, index) => (
          <div key={test.id} className="grid items-start gap-3 rounded-md border border-line p-3 sm:grid-cols-[1fr_1fr_auto]">
            <Field form={form} name={`challenge.tests.${index}.name`} label={t("test_name")} />
            <Field form={form} name={`challenge.tests.${index}.code`} isCode label={t("test_code")} />
            <button
              type="button"
              className={`${secondaryButton} sm:mt-6`}
              disabled={tests.fields.length === 1}
              aria-label={t("remove_test", { number: index + 1 })}
              onClick={() => tests.remove(index)}
            >
              {t("delete")}
            </button>
          </div>
        ))}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={secondaryButton}
            disabled={tests.fields.length >= MAX_TESTS}
            onClick={() => tests.append({ name: "", code: "" })}
          >
            {t("add_test")}
          </button>
          <button type="button" className={secondaryButton} aria-expanded={isTrying} onClick={() => setIsTrying(!isTrying)}>
            {isTrying ? t("hide_try") : t("try")}
          </button>
        </div>
        {isTrying && <TrySolution key={language} form={form} />}
      </div>
    </fieldset>
  );
}

/** Runs the tests on the solution, so the instructor finds mistakes before students do. */
function TrySolution({ form }: { form: UseFormReturn<LessonFormValues, unknown, LessonFormResult> }) {
  const challenge = useWatch({ control: form.control, name: "challenge" });
  return (
    <CodeRunner
      language={challenge.language}
      code={challenge.solution_code}
      onChange={(code) => form.setValue("challenge.solution_code", code, { shouldDirty: true })}
      tests={challenge.tests.filter((test) => test.code.trim())}
      height="12rem"
    />
  );
}

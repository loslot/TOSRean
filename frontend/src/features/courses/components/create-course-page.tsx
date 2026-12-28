"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useCreateCourse } from "../hooks/use-courses";
import * as styles from "../styles";
import { CourseForm } from "./course-form";

export function CreateCoursePage() {
  const t = useTranslations("courses");
  const router = useRouter();
  // Next.js keeps this page after navigation. A new key gives an empty form for the next course.
  const [formKey, setFormKey] = useState(0);
  const create = useCreateCourse();

  return (
    <main className={styles.page}>
      <div className="space-y-1">
        <h1 className={styles.title}>{t("create")}</h1>
        <p className={styles.muted}>{t("create_help")}</p>
      </div>
      <div className={`${styles.card} max-w-3xl`}>
        <CourseForm
          key={formKey}
          submitLabel={t("create")}
          onSave={async (input) => {
            const course = await create.mutateAsync(input);
            setFormKey((key) => key + 1);
            router.push(`/instructor/courses/${course.id}/edit`);
          }}
        />
      </div>
    </main>
  );
}

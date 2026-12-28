"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Field, Form, useZodForm } from "@/components/ui/form";
import { LOCALES, saveLocale } from "@/lib/locale";
import { useUpdateMe } from "../hooks/use-users";
import { profileSchema } from "../schemas";
import type { Me } from "../types";

export function ProfileForm({ user }: { user: Me }) {
  const t = useTranslations("users");
  const router = useRouter();
  const update = useUpdateMe();
  const form = useZodForm(profileSchema, {
    full_name: user.full_name,
    phone_number: user.phone_number ?? "",
    bio: user.bio ?? "",
    locale: user.locale,
  });

  return (
    <Form
      form={form}
      submitLabel={t("save")}
      doneMessage={t("saved")}
      onSave={async (values) => {
        await update.mutateAsync(values);
        saveLocale(values.locale);
        router.refresh();
      }}
    >
      <Field form={form} name="full_name" autoComplete="name" label={t("full_name")} hint={t("full_name_help")} />
      <Field form={form} name="phone_number" type="tel" autoComplete="tel" label={t("phone")} />
      <Field
        form={form}
        name="locale"
        label={t("language")}
        options={Object.entries(LOCALES).map(([value, label]) => ({ value, label }))}
      />
      <Field form={form} name="bio" rows={4} label={t("bio")} hint={t("bio_help")} />
    </Form>
  );
}

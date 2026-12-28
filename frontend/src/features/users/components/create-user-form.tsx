"use client";

import { useTranslations } from "next-intl";
import { Field, Form, useZodForm } from "@/components/ui/form";
import { useCreateUser } from "../hooks/use-users";
import { createUserSchema } from "../schemas";

/** Students register themselves. Admins create the other accounts. */
export function CreateUserForm({ onDone }: { onDone: () => void }) {
  const t = useTranslations("users");
  const create = useCreateUser();
  const form = useZodForm(createUserSchema, { full_name: "", email: "", role: "INSTRUCTOR", password: "" });

  return (
    <Form
      form={form}
      submitLabel={t("create")}
      onSave={async (values) => {
        await create.mutateAsync(values);
        onDone();
      }}
    >
      <Field form={form} name="full_name" label={t("full_name")} />
      <Field form={form} name="email" type="email" label={t("email")} />
      <Field
        form={form}
        name="role"
        label={t("role_label")}
        options={(["INSTRUCTOR", "ADMIN"] as const).map((value) => ({ value, label: t(`role.${value}`) }))}
      />
      <Field form={form} name="password" autoComplete="off" label={t("temporary_password")} hint={t("temporary_password_help")} />
    </Form>
  );
}

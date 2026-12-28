"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { QueryView, SampleNotice } from "@/components/ui/states";
import { badge, card, muted, page, secondaryButton, title, tones } from "@/components/ui/styles";
import { ChangePasswordForm, LogoutButton } from "@/features/auth";
import { formatDate } from "@/lib/utils";
import { isSample } from "../api";
import { useMe } from "../hooks/use-users";
import { ProfileForm } from "./profile-form";

export function ProfilePage() {
  const t = useTranslations("users");
  const locale = useLocale();
  const me = useMe();

  return (
    <main className={page}>
      <SampleNotice show={isSample} />
      <h1 className={title}>{t("profile")}</h1>
      <QueryView query={me}>
        {(user) => (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <div className="space-y-6">
              <section className={card}>
                <ProfileForm user={user} />
              </section>
              <section className={`${card} space-y-4`}>
                <h2 className="font-semibold">{t("password_title")}</h2>
                <ChangePasswordForm />
              </section>
            </div>
            <section className={`${card} space-y-4`}>
              <div>
                <p className="font-semibold break-words">{user.full_name}</p>
                <p className={`${muted} break-words`}>{user.email}</p>
                <p className={`${badge} ${tones.brand} mt-2`}>{t(`role.${user.role}`)}</p>
              </div>
              <div className="space-y-3 border-t border-line pt-4">
                <p>
                  {t("plan")}: <strong>{user.plan.name}</strong>
                </p>
                {user.plan.ends_at && <p className={muted}>{t("plan_ends", { date: formatDate(user.plan.ends_at, locale) })}</p>}
                <Link href="/plans" className={secondaryButton}>
                  {t("see_plans")}
                </Link>
              </div>
              <div className="border-t border-line pt-4">
                <LogoutButton />
              </div>
            </section>
          </div>
        )}
      </QueryView>
    </main>
  );
}

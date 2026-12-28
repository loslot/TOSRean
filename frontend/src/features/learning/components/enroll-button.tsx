"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { errorText, link, primaryButton } from "@/components/ui/styles";
import { ApiError } from "@/lib/api-client";
import { useApiError } from "@/lib/hooks";
import { useEnroll } from "../hooks/use-learning";

/** Enrolling twice returns the same enrollment, so this also works as "continue". */
export function EnrollButton({ courseId }: { courseId: number }) {
  const t = useTranslations("learning");
  const router = useRouter();
  const errorMessage = useApiError();
  const enroll = useEnroll();
  const isLoggedOut = enroll.error instanceof ApiError && enroll.error.status === 401;

  return (
    <div className="space-y-2">
      <button
        type="button"
        className={`${primaryButton} w-full`}
        disabled={enroll.isPending}
        onClick={() => enroll.mutate(courseId, { onSuccess: () => router.push(`/learn/${courseId}`) })}
      >
        {t("enroll")}
      </button>
      <p role="alert" className={errorText}>
        {enroll.isError && errorMessage(enroll.error)}{" "}
        {isLoggedOut && (
          <Link href="/login" className={link}>
            {t("login")}
          </Link>
        )}
      </p>
    </div>
  );
}

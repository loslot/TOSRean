import { Suspense, type ReactNode } from "react";
import { card, title as titleClass } from "@/components/ui/styles";
import { AuthError } from "./auth-error";

export function AuthCard({ title, children, footer }: { title: string; children: ReactNode; footer: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-md space-y-4 px-4 py-10">
      <div className={`${card} space-y-5 p-6`}>
        <h1 className={titleClass}>{title}</h1>
        <Suspense>
          <AuthError />
        </Suspense>
        {children}
      </div>
      <p className="text-center text-sm text-muted">{footer}</p>
    </main>
  );
}

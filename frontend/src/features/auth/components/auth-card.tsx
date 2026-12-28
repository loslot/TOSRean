import type { ReactNode } from "react";
import { SampleNotice } from "@/components/ui/states";
import { card, title as titleClass } from "@/components/ui/styles";
import { isSample } from "../api";

export function AuthCard({ title, children, footer }: { title: string; children: ReactNode; footer: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-md space-y-4 px-4 py-10">
      <SampleNotice show={isSample} />
      <div className={`${card} space-y-5 p-6`}>
        <h1 className={titleClass}>{title}</h1>
        {children}
      </div>
      <p className="text-center text-sm text-muted">{footer}</p>
    </main>
  );
}

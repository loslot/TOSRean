import type { ReactNode } from "react";
import { Sidebar } from "@/components/layout/sidebar";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col md:flex-row">
      <Sidebar area="instructor" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

import type { ReactNode } from "react";
import { AngkorScene } from "@/components/layout/angkor-scene";

export default function Layout({ children }: { children: ReactNode }) {
  return <AngkorScene className="flex-1">{children}</AngkorScene>;
}

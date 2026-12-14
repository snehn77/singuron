import type { ReactNode } from "react";
import { OriginFrame } from "@/components/origin/OriginFrame";

export default function Layout({ children }: { children: ReactNode }) {
  return <OriginFrame>{children}</OriginFrame>;
}

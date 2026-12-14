import type { ReactNode } from "react";
import { Ysabeau } from "next/font/google";
import { OriginShell } from "./OriginShell";

const font = Ysabeau({ subsets: ["latin"], display: "swap" });

/** The typeface, background and navigation around every page of the site. */
export function OriginFrame({ lost, children }: { lost?: boolean; children: ReactNode }) {
  return (
    <>
      <style>{"html,body{background:#050506}"}</style>
      <OriginShell font={font.className} lost={lost}>{children}</OriginShell>
    </>
  );
}

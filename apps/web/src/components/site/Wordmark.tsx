import Link from "next/link";
import { LogoMark } from "./LogoMark";
import { c, mono } from "./theme";

export function Wordmark({ spacing = "0.18em" }: { spacing?: string }) {
  return (
    <Link
      href="/"
      aria-label="Singuron home"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        color: c.ink,
        textDecoration: "none",
        fontFamily: mono,
        fontSize: 15,
        letterSpacing: spacing,
      }}
    >
      <LogoMark size={40} color={c.gold} title="" />
      <span>SINGURON</span>
    </Link>
  );
}

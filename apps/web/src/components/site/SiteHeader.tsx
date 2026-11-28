import Link from "next/link";
import type { CSSProperties } from "react";
import { LogoMark } from "./LogoMark";
import { c, mono } from "./theme";

type Active = "research" | "vertex" | "contact" | null;

export function SiteNav({ active = null }: { active?: Active }) {
  const link = (key: Active): CSSProperties => ({
    color: active === key ? c.gold : c.soft,
    textDecoration: "none",
  });
  const joinActive = active === "contact";
  return (
    <nav
      aria-label="Main"
      className="sg-nav"
      style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 28, fontSize: 15 }}
    >
      <Link href="/research" className={active === "research" ? undefined : "nav-link"} style={link("research")}>
        Research
      </Link>
      <Link href="/vertex" className={active === "vertex" ? undefined : "nav-link"} style={link("vertex")}>
        Vertex
      </Link>
      <Link
        href="/contact"
        style={{
          display: "inline-flex",
          alignItems: "center",
          minHeight: 44,
          padding: "0 20px",
          border: `1px solid ${c.gold}`,
          background: joinActive ? c.gold : "transparent",
          color: joinActive ? c.bg : c.gold,
          textDecoration: "none",
          borderRadius: 999,
        }}
      >
        Join us
      </Link>
    </nav>
  );
}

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

/** Header used on the inner pages (Research, Vertex, Contact). */
export function SiteHeader({ active = null }: { active?: Active }) {
  return (
    <header
      style={{
        maxWidth: 1240,
        margin: "0 auto",
        padding: "28px 24px",
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
      }}
    >
      <Wordmark />
      <SiteNav active={active} />
    </header>
  );
}

/** Footer used on the inner pages. */
export function SiteFooter() {
  return (
    <footer
      style={{
        maxWidth: 1240,
        margin: "0 auto",
        padding: "48px 24px",
        borderTop: `1px solid ${c.line}`,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "space-between",
        gap: 24,
        color: c.faint,
        fontSize: 14,
      }}
    >
      <span style={{ display: "inline-flex", alignItems: "center", gap: 10, fontFamily: mono, letterSpacing: "0.1em" }}>
        <LogoMark size={22} color={c.faint} title="" />
        SINGURON · STEP 1 OF ∞
      </span>
      <span>© 2026 Singuron</span>
    </footer>
  );
}

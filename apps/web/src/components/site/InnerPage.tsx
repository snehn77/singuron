import { SiteFooter, SiteHeader } from "./SiteHeader";
import { c, sans } from "./theme";

/** Wrapper for the inner pages: dark #0C0E13 canvas, header and footer. */
export function InnerPage({
  active,
  children,
}: {
  active: "research" | "vertex" | "contact" | null;
  children: React.ReactNode;
}) {
  return (
    <div
      className="sg"
      style={{
        background: c.bgInner,
        color: c.ink,
        fontFamily: sans,
        fontSize: 17,
        lineHeight: 1.6,
        minHeight: "100vh",
      }}
    >
      <SiteHeader active={active} />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}

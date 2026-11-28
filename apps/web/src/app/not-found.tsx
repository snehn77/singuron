import Link from "next/link";
import { InnerPage } from "@/components/site/InnerPage";
import { c, eyebrow, serif } from "@/components/site/theme";

export default function NotFound() {
  return (
    <InnerPage active={null}>
      <section style={{ maxWidth: 1240, margin: "0 auto", padding: "120px 24px 160px", textAlign: "center" }}>
        <p style={eyebrow}>404</p>
        <h1 style={{ margin: 0, fontFamily: serif, fontWeight: 400, fontSize: "clamp(48px, 7vw, 96px)", lineHeight: 1 }}>
          This page drifted away.
        </h1>
        <p style={{ margin: "24px 0 40px", fontSize: 20, color: c.soft }}>It does not exist, or it never did.</p>
        <Link
          href="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            minHeight: 52,
            padding: "0 28px",
            background: c.gold,
            color: c.bg,
            textDecoration: "none",
            fontWeight: 600,
            borderRadius: 999,
          }}
        >
          Back to home
        </Link>
      </section>
    </InnerPage>
  );
}

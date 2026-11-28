import Link from "next/link";
import { InnerPage } from "@/components/site/InnerPage";
import { ScreenshotViewer } from "@/components/site/ScreenshotViewer";
import { c, eyebrow, mono, primaryBtn, serif } from "@/components/site/theme";
import { agents, type Shot } from "@/lib/agents";

export const metadata = {
  title: "Vertex — Singuron",
  description:
    "The research, running in real agents. Vertex agents run on your own API key, your data stays yours, and every memory write passes the identity gate.",
};

const shotsFor = (slug: string): Shot[] => {
  const a = agents.find((x) => x.slug === slug);
  return a ? [{ src: a.hero, label: a.heroLabel }, ...a.gallery] : [];
};

const AGENTS = [
  {
    n: "01",
    shots: shotsFor("finance"),
    name: "Finance Agent",
    body: "A research terminal for public markets. The identity layer keeps it from being talked into advice it shouldn't give.",
    href: "/vertex/finance",
    cta: "Explore the Finance Agent →",
  },
  {
    n: "02",
    shots: shotsFor("career"),
    name: "Career Assistant",
    body: "Local-first job-search help that knows what it knows, and says when it doesn't.",
    href: "/vertex/career",
    cta: "Explore the Career Assistant →",
  },
];

const SHARED = [
  { title: "Your key", body: "Bring your own model API key. We never resell model access." },
  { title: "Your data", body: "Conversations and memory stay with you." },
  { title: "The identity layer", body: "Every memory write passes the same gate we publish in our research." },
];

const section = { maxWidth: 1240, margin: "0 auto", padding: "24px 24px 56px" } as const;

export default function VertexPage() {
  return (
    <InnerPage active="vertex">
      <section style={{ maxWidth: 1240, margin: "0 auto", padding: "72px 24px 40px" }}>
        <p style={eyebrow}>VERTEX · STEP 01 IN USE</p>
        <h1 style={{ margin: 0, fontFamily: serif, fontWeight: 400, fontSize: "clamp(48px, 7vw, 96px)", lineHeight: 1, maxWidth: 1000 }}>
          The research, running in real agents.
        </h1>
        <p style={{ margin: "28px 0 0", fontSize: 21, color: c.soft, maxWidth: 700 }}>
          Vertex agents are where we test the identity layer outside the lab. They run on your own API key, and your data stays
          yours. Both are early.
        </p>
      </section>

      <section aria-label="Agents" style={section}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(340px, 100%), 1fr))", gap: 24 }}>
          {AGENTS.map((a) => (
            <article
              key={a.n}
              style={{
                background: c.panel,
                border: `1px solid ${c.line}`,
                padding: 32,
                display: "flex",
                flexDirection: "column",
                gap: 16,
              }}
            >
              <ScreenshotViewer shots={a.shots} />
              <span style={{ fontFamily: mono, fontSize: 12, color: c.muted }}>{a.n} · [STATUS: preview / waitlist]</span>
              <h2 style={{ margin: 0, fontFamily: serif, fontWeight: 400, fontSize: 40, lineHeight: 1 }}>{a.name}</h2>
              <p style={{ margin: 0, color: c.muted }}>{a.body}</p>
              <Link href={a.href} style={{ fontSize: 15 }}>
                {a.cta}
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section aria-label="How it works" style={section}>
        <p style={{ ...eyebrow, margin: "0 0 16px" }}>WHAT EVERY VERTEX AGENT SHARES</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 20 }}>
          {SHARED.map((s) => (
            <div key={s.title} style={{ borderTop: `1px solid ${c.lineStrong}`, paddingTop: 18 }}>
              <h3 style={{ margin: "0 0 6px", fontSize: 20, fontWeight: 500 }}>{s.title}</h3>
              <p style={{ margin: 0, color: c.muted }}>{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ maxWidth: 1240, margin: "0 auto", padding: "24px 24px 72px" }}>
        <div
          style={{
            border: `1px solid ${c.lineStrong}`,
            padding: 36,
            display: "flex",
            flexWrap: "wrap",
            gap: 24,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <p style={{ margin: 0, fontFamily: serif, fontSize: 32, lineHeight: 1.15, maxWidth: 640 }}>
            Building an agent that has to stay on mandate? Let&apos;s test it.
          </p>
          <Link href="/contact" style={primaryBtn}>
            Talk to us
          </Link>
        </div>
      </section>
    </InnerPage>
  );
}

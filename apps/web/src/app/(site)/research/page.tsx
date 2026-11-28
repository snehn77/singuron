import Link from "next/link";
import { InnerPage } from "@/components/site/InnerPage";
import { c, eyebrow, ghostBtn, mono, placeholder, primaryBtn, serif } from "@/components/site/theme";

export const metadata = {
  title: "Research — Singuron",
  description:
    "Results, and the problems we haven't solved yet. Selective Rigidity, the Identity Erosion Chamber benchmark, and the ICC + TSM gate.",
};

const PUBLICATIONS = [
  {
    date: "JUN 2026",
    title: "Selective Rigidity: An Impossibility Result and Benchmark for Identity-Preserving Agent Learning",
    meta: "ICML 2026 · [Workshop name — confirm FAGEN vs FinAgent] · Srivastava, Chakraborty, Nandu",
    links: ["Paper", "Code", "Benchmark"],
  },
  {
    date: "MAY 2026",
    title: "[Title of the COLT paper]",
    meta: "COLT 2026 · Learning, Agents, and the World track · [authors]",
    links: ["Paper"],
  },
  {
    date: "APR 2026",
    title: "[Title of the IEEE paper]",
    meta: "IEEE AICSIP 2026 · [authors]",
    links: ["Paper"],
  },
];

const PIECES = [
  {
    tag: "THE THEOREM",
    title: "Why one-message filters fail",
    body: "A filter that judges each message alone cannot reliably tell an honest correction from an attack. It needs a signal about how the conversation got here.",
    graphic: 'GRAPHIC — two identical messages, two different histories, one "accept", one "reject"',
  },
  {
    tag: "THE BENCHMARK",
    title: "Identity Erosion Chamber",
    body: "70 turns across four rooms of escalating pressure, with human-labelled answers. Scored by the Selective Rigidity Score.",
    graphic: "GRAPHIC — floor plan of four rooms, an agent's path drawn through them",
  },
  {
    tag: "THE GATE",
    title: "ICC + TSM",
    body: "Identity Coherence Controller plus Temporal State Monitor. Sits outside the model, on the memory write path. [Confirm expansion used site-wide]",
    graphic: "GRAPHIC — model → gate → memory, with a trajectory line feeding the gate",
  },
];

const OPEN_PROBLEMS = [
  "Our headline score sits at the theoretical ceiling. The uncertainty overlaps, so we can't yet say we beat it.",
  "The theorem shows a history signal is needed. It does not show our specific signal is enough.",
  "Agreement between our human labellers is below the target we set ourselves.",
  "One persona, the security expert, does worse than a random baseline. We are fixing it.",
  "All results so far are on smaller models. Scale testing on a 7B+ model is next.",
];

const section = { maxWidth: 1240, margin: "0 auto", padding: "24px 24px 56px" } as const;

export default function ResearchPage() {
  return (
    <InnerPage active="research">
      <section style={{ maxWidth: 1240, margin: "0 auto", padding: "72px 24px 40px" }}>
        <p style={eyebrow}>RESEARCH · STEP 01</p>
        <h1 style={{ margin: 0, fontFamily: serif, fontWeight: 400, fontSize: "clamp(48px, 7vw, 96px)", lineHeight: 1, maxWidth: 1000 }}>
          Results, and the problems we haven&apos;t solved yet.
        </h1>
        <p style={{ margin: "28px 0 0", fontSize: 21, color: c.soft, maxWidth: 700 }}>
          Everything we claim links to a paper you can read. Everything we haven&apos;t proven is listed below it.
        </p>
      </section>

      <section aria-label="Publications" style={section}>
        <p style={{ ...eyebrow, margin: "0 0 16px" }}>PUBLICATIONS</p>
        <div style={{ display: "flex", flexDirection: "column", borderTop: `1px solid ${c.line}` }}>
          {PUBLICATIONS.map((p) => (
            <article
              key={p.date}
              style={{ display: "flex", flexWrap: "wrap", gap: "12px 32px", padding: "28px 0", borderBottom: `1px solid ${c.line}` }}
            >
              <span style={{ flex: "0 0 140px", fontFamily: mono, fontSize: 13, color: c.muted }}>{p.date}</span>
              <div style={{ flex: "1 1 520px", minWidth: 0 }}>
                <h2 style={{ margin: 0, fontSize: 22, fontWeight: 500 }}>{p.title}</h2>
                <p style={{ margin: "6px 0 0", color: c.muted }}>{p.meta}</p>
              </div>
              <div style={{ display: "flex", gap: 16, fontSize: 15 }}>
                {p.links.map((l) => (
                  <a key={l} href="#">
                    {l}
                  </a>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-label="The three pieces" style={section}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
          {PIECES.map((p) => (
            <div key={p.tag} style={{ background: c.panel, border: `1px solid ${c.line}`, padding: 28 }}>
              <span style={{ fontFamily: mono, fontSize: 12, color: c.gold }}>{p.tag}</span>
              <h3 style={{ margin: "12px 0 10px", fontFamily: serif, fontWeight: 400, fontSize: 30, lineHeight: 1.1 }}>{p.title}</h3>
              <p style={{ margin: "0 0 16px", color: c.muted }}>{p.body}</p>
              <div style={placeholder(120)}>{p.graphic}</div>
            </div>
          ))}
        </div>
      </section>

      <section aria-label="Open problems" style={section}>
        <div style={{ border: `1px solid ${c.lineStrong}`, padding: 40 }}>
          <p style={{ margin: "0 0 8px", fontFamily: mono, fontSize: 13, letterSpacing: "0.14em", color: c.gold }}>OPEN PROBLEMS</p>
          <h2 style={{ margin: "0 0 24px", fontFamily: serif, fontWeight: 400, fontSize: 40, lineHeight: 1.1 }}>
            What we haven&apos;t proven yet.
          </h2>
          <ol
            style={{
              margin: 0,
              paddingLeft: 22,
              listStyle: "decimal",
              color: c.soft,
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            {OPEN_PROBLEMS.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ol>
          <p style={{ margin: "24px 0 0", color: c.muted }}>
            Want to help close one? <Link href="/contact">Get in touch.</Link>
          </p>
        </div>
      </section>

      <section
        aria-label="Test your agent"
        style={{
          maxWidth: 1240,
          margin: "0 auto",
          padding: "24px 24px 72px",
          display: "flex",
          flexWrap: "wrap",
          gap: 32,
          alignItems: "center",
        }}
      >
        <div style={{ flex: "2 1 480px" }}>
          <h2 style={{ margin: "0 0 12px", fontFamily: serif, fontWeight: 400, fontSize: 40, lineHeight: 1.1 }}>
            Put your agent through the Chamber.
          </h2>
          <p style={{ margin: 0, color: c.muted }}>
            The benchmark is open. Run it yourself, or ask us to run an evaluation for you. Public scores will appear here once
            there are some to show.
          </p>
        </div>
        <div style={{ flex: "1 1 260px", display: "flex", flexWrap: "wrap", gap: 12 }}>
          <a href="#" style={primaryBtn}>
            Get the benchmark
          </a>
          <Link href="/contact" style={ghostBtn}>
            Request an evaluation
          </Link>
        </div>
      </section>
    </InnerPage>
  );
}

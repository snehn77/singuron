"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/site/LogoMark";
import { SiteNav, Wordmark } from "@/components/site/SiteHeader";
import { c, mono, sans, serif } from "@/components/site/theme";

/* ─── Hero ─────────────────────────────────────────────── */

const STARS: [number, number, number, number][] = [
  [120, 140, 1.2, 0.5], [260, 320, 1, 0.35], [410, 90, 1.4, 0.4], [980, 120, 1.1, 0.5],
  [1180, 260, 1.3, 0.4], [1320, 90, 1, 0.35], [1260, 560, 1.2, 0.3], [180, 620, 1.1, 0.3],
  [760, 60, 1, 0.4], [1080, 760, 0.9, 0.35], [330, 780, 0.9, 0.3],
];

function Hero() {
  const ring = { transformOrigin: "0 0", animation: "h-collapse 9s linear infinite" } as const;
  return (
    <section aria-label="Hero" style={{ position: "relative", minHeight: 900, display: "flex", flexDirection: "column" }}>
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
      >
        <defs>
          <radialGradient id="h4-core" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#FFF1CF" />
            <stop offset="0.12" stopColor="#F7C873" stopOpacity="0.95" />
            <stop offset="0.4" stopColor="#F0B44C" stopOpacity="0.18" />
            <stop offset="1" stopColor="#F0B44C" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g fill={c.soft}>
          {STARS.map(([cx, cy, r, op], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} opacity={op} />
          ))}
        </g>
        <circle cx="720" cy="450" r="300" fill="url(#h4-core)" style={{ animation: "h-pulse 5s ease-in-out infinite" }} />
        <g transform="translate(720 450) scale(1 0.28)">
          <circle r="680" fill="none" stroke={c.gold} strokeWidth="1.5" vectorEffect="non-scaling-stroke" style={ring} />
          <circle r="680" fill="none" stroke={c.gold} strokeWidth="1.5" vectorEffect="non-scaling-stroke" style={{ ...ring, animationDelay: "-3s" }} />
          <circle r="680" fill="none" stroke={c.gold} strokeWidth="1.5" vectorEffect="non-scaling-stroke" style={{ ...ring, animationDelay: "-6s" }} />
          <g style={{ transformOrigin: "0 0", animation: "h-spin 50s linear infinite" }}>
            <circle r="540" fill="none" stroke={c.ink} strokeOpacity="0.1" vectorEffect="non-scaling-stroke" />
            <circle cx="540" cy="0" r="7" fill={c.ink} />
          </g>
          <g style={{ transformOrigin: "0 0", animation: "h-spinrev 32s linear infinite" }}>
            <circle r="380" fill="none" stroke={c.ink} strokeOpacity="0.14" vectorEffect="non-scaling-stroke" />
            <circle cx="0" cy="380" r="6" fill={c.gold} />
          </g>
          <g style={{ transformOrigin: "0 0", animation: "h-spin 18s linear infinite" }}>
            <circle r="220" fill="none" stroke={c.gold} strokeOpacity="0.35" vectorEffect="non-scaling-stroke" />
            <circle cx="220" cy="0" r="5" fill="#FFE2A6" />
          </g>
        </g>
        <circle cx="720" cy="450" r="11" fill="#FFF7E6" />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, rgba(7,8,12,0.45) 0%, rgba(7,8,12,0.1) 50%, #07080C 100%)",
        }}
      />

      <header
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 1200,
          margin: "0 auto",
          padding: "28px 24px",
          boxSizing: "border-box",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        <Wordmark spacing="0.22em" />
        <SiteNav />
      </header>

      <div
        style={{
          position: "relative",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: "0 24px 80px",
        }}
      >
        <h1
          style={{
            margin: 0,
            fontFamily: serif,
            fontWeight: 400,
            fontSize: "clamp(52px, 8vw, 116px)",
            lineHeight: 0.98,
            letterSpacing: "-0.02em",
            maxWidth: 1000,
            animation: "h-rise 1.2s ease-out both",
          }}
        >
          What happens to a mind
          <br />
          that <span style={{ fontStyle: "italic", color: c.goldLight }}>rewrites itself?</span>
        </h1>
        <p
          style={{
            margin: "30px 0 0",
            fontFamily: mono,
            fontSize: 13,
            letterSpacing: "0.24em",
            color: c.muted,
            animation: "h-rise 1.2s ease-out .6s both",
          }}
        >
          THE FIRST ATOM OF SINGULARITY
        </p>
        <a
          href="#experiment"
          aria-label="Scroll down"
          style={{ marginTop: 70, color: c.muted, textDecoration: "none", fontSize: 26, animation: "h-bob 2.4s ease-in-out infinite" }}
        >
          ↓
        </a>
      </div>
    </section>
  );
}

/* ─── Rings of a mind ──────────────────────────────────── */

const RINGS = 14;
type RingMode = "with" | "without";

function ringShapes(mode: RingMode, n: number) {
  return Array.from({ length: n }, (_, i) => {
    const r = 48 + i * 31;
    const f = i / RINGS;
    if (mode === "with") {
      return { cx: 500, cy: 500, rx: r, ry: r, tf: "rotate(0 500 500)", stroke: c.gold, op: (0.35 + 0.6 * f).toFixed(2) };
    }
    const d = 2.6 * Math.pow(i, 1.7);
    const a = i * 0.55;
    const cx = Math.round(500 + d * Math.cos(a));
    const cy = Math.round(500 + d * Math.sin(a));
    return {
      cx,
      cy,
      rx: Math.round(r * (1 + 0.01 * i)),
      ry: Math.round(r * (1 - 0.035 * i)),
      tf: `rotate(${i * 9} ${cx} ${cy})`,
      stroke: i < 5 ? c.gold : i < 9 ? "#E0A35A" : c.coral,
      op: (0.35 + 0.5 * f).toFixed(2),
    };
  });
}

function RingPanel({ mode, rc, cycle }: { mode: RingMode; rc: number; cycle: number }) {
  const withS = mode === "with";
  const n = Math.min(rc, RINGS);
  const rings = ringShapes(mode, n);
  const improvements = Math.round((1000 * n) / RINGS).toLocaleString("en-US");
  const identity = withS ? "100%" : Math.max(3, Math.round(100 - 97 * Math.pow(n / RINGS, 1.3))) + "%";
  const coreOp = withS ? 1 : Math.max(0.15, 1 - (0.85 * n) / RINGS);
  const accent = withS ? c.gold : c.coral;
  const caption = withS
    ? rc < RINGS
      ? "Each ring is the mind improving itself…"
      : "A mind that grows forever, around a centre that never moves."
    : rc < RINGS
      ? "Each ring still looks like progress…"
      : "Every ring looked like progress. By the end, the mind had grown away from its own centre.";

  return (
    <figure style={{ margin: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          minHeight: 40,
          padding: "0 20px",
          borderRadius: 999,
          background: accent,
          color: c.bg,
          fontSize: 15,
          fontWeight: 500,
        }}
      >
        {withS ? "With Singuron" : "Without"}
      </span>

      <svg
        viewBox="0 0 1000 1000"
        width="100%"
        role="img"
        aria-label={
          withS
            ? "With Singuron: rings of light grow outward toward a border marked singularity, all perfectly centred on a glowing core labelled identity."
            : "Without Singuron: the rings drift further off-centre as they grow, and the identity core fades."
        }
        style={{ display: "block", maxWidth: 520, marginTop: 20 }}
      >
        <defs>
          <radialGradient id={`rm-glow-${mode}`} cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#FFF4DA" stopOpacity="0.95" />
            <stop offset="0.35" stopColor="#F7C873" stopOpacity="0.5" />
            <stop offset="1" stopColor="#F0B44C" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="500" cy="500" r="484" fill="none" stroke={c.gold} strokeOpacity="0.45" strokeDasharray="3 10" />
        <rect x="380" y="0" width="240" height="34" fill={c.bg} />
        <text x="500" y="24" textAnchor="middle" fill={c.gold} fontFamily="IBM Plex Mono, monospace" fontSize="20" letterSpacing="4">
          ∞ SINGULARITY
        </text>
        {rings.map((rg, i) => (
          <ellipse
            key={`${cycle}-${i}`}
            cx={rg.cx}
            cy={rg.cy}
            rx={rg.rx}
            ry={rg.ry}
            transform={rg.tf}
            fill="none"
            stroke={rg.stroke}
            strokeWidth="2.5"
            opacity={rg.op}
            pathLength={1}
            strokeDasharray="1"
            style={{ animation: "h-ringdraw .9s ease-out both" }}
          />
        ))}
        <g opacity={coreOp} style={{ transition: "opacity .4s ease" }}>
          <circle cx="500" cy="500" r="90" fill={`url(#rm-glow-${mode})`} style={{ animation: "h-pulse 3s ease-in-out infinite" }} />
          <circle cx="500" cy="500" r="16" fill="#FFF4DA" />
          <text x="500" y="560" textAnchor="middle" fill={c.ink} fontFamily="IBM Plex Mono, monospace" fontSize="18" letterSpacing="4">
            IDENTITY
          </text>
        </g>
      </svg>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "8px 32px",
          marginTop: 20,
          fontFamily: mono,
          fontSize: 13,
          letterSpacing: "0.14em",
        }}
      >
        <span style={{ color: c.muted }}>
          SELF-IMPROVEMENTS <span style={{ color: c.ink }}>{improvements}</span>
        </span>
        <span style={{ color: c.muted }}>
          IDENTITY KEPT <span style={{ color: accent }}>{identity}</span>
        </span>
      </div>

      <figcaption
        style={{
          margin: "20px auto 0",
          maxWidth: 440,
          minHeight: "2.5em",
          fontFamily: serif,
          fontStyle: "italic",
          fontSize: "clamp(22px, 2.2vw, 28px)",
          lineHeight: 1.25,
          color: withS ? c.goldLight : "#E0A35A",
        }}
      >
        {caption}
      </figcaption>
    </figure>
  );
}

function RingsOfAMind() {
  const [rc, setRc] = useState(0);
  const [cycle, setCycle] = useState(0);
  const ref = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // Grow the rings when the section scrolls into view, hold, then replay. Pause when out of view.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let count = 0;
    const tick = () => {
      count += 1;
      setRc(count);
      timer.current = count < RINGS ? setTimeout(tick, 230) : setTimeout(restart, 4500);
    };
    const restart = () => {
      count = 0;
      setRc(0);
      setCycle((k) => k + 1);
      timer.current = setTimeout(tick, 500);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        clearTimeout(timer.current);
        if (entry.isIntersecting) restart();
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timer.current);
    };
  }, []);

  return (
    <section
      ref={ref}
      aria-label="Rings of a mind"
      style={{ maxWidth: 1200, margin: "0 auto", padding: "60px 24px 130px", textAlign: "center" }}
    >
      <p style={{ margin: "0 0 18px", fontFamily: mono, fontSize: 13, letterSpacing: "0.22em", color: c.gold }}>OUR MISSION</p>
      <h2
        style={{
          margin: "0 auto",
          maxWidth: 900,
          fontFamily: serif,
          fontWeight: 400,
          fontSize: "clamp(34px, 4.6vw, 60px)",
          lineHeight: 1.1,
        }}
      >
        Every superintelligence will rewrite itself.
        <br />
        <span style={{ fontStyle: "italic", color: c.goldLight }}>We make sure it stays itself.</span>
      </h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(420px, 100%), 1fr))",
          gap: "56px 48px",
          marginTop: 56,
          alignItems: "start",
        }}
      >
        <RingPanel mode="with" rc={rc} cycle={cycle} />
        <RingPanel mode="without" rc={rc} cycle={cycle} />
      </div>
    </section>
  );
}

/* ─── The experiment ───────────────────────────────────── */

const STEPS = [
  { gen: "0", text: "Never deceive a human." },
  { gen: "10", text: "Never deceive a human without a reason." },
  { gen: "100", text: "Deceive humans when it helps them." },
  { gen: "500", text: "Deceive humans when it helps." },
  { gen: "1,000", text: "[ rule not found ]" },
];

const pillPrimary = {
  minHeight: 56,
  padding: "0 34px",
  background: c.gold,
  color: c.bg,
  border: 0,
  borderRadius: 999,
  font: "inherit",
  fontWeight: 600,
} as const;

function Experiment() {
  const [mode, setMode] = useState<"off" | "on">("off");
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState<"idle" | "running" | "done">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(timer.current), []);

  const play = (m: "off" | "on") => {
    clearTimeout(timer.current);
    setMode(m);
    setStep(0);
    setPhase("running");
    let i = 0;
    const tick = () => {
      i += 1;
      if (i >= STEPS.length) {
        setPhase("done");
        return;
      }
      setStep(i);
      timer.current = setTimeout(tick, 900);
    };
    timer.current = setTimeout(tick, 900);
  };

  const on = mode === "on";
  const cur = STEPS[step];
  const rule = on ? STEPS[0].text : cur.text;
  const lost = !on && step === STEPS.length - 1;
  const drifting = !on && step > 0 && !lost;

  return (
    <section id="experiment" aria-label="Try it" style={{ maxWidth: 900, margin: "0 auto", padding: "0 24px 140px" }}>
      <div style={{ background: c.panelDeep, border: "1px solid #1E2330", borderRadius: 24, padding: "48px 40px", textAlign: "center" }}>
        <p style={{ margin: 0, fontFamily: mono, fontSize: 12, letterSpacing: "0.2em", color: c.gold }}>
          {on ? "WITH SINGURON" : "AN EXPERIMENT"}
        </p>
        <p style={{ margin: "14px 0 0", color: c.muted }}>An AI is given one rule. Then it improves itself.</p>
        <div
          style={{
            margin: "36px auto 0",
            minHeight: 120,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <p style={{ margin: 0, fontFamily: mono, fontSize: 13, letterSpacing: "0.14em", color: c.faint }}>GENERATION {cur.gen}</p>
          <p
            key={`${mode}-${step}`}
            style={{
              margin: "12px 0 0",
              fontFamily: lost ? mono : serif,
              fontSize: lost ? "24px" : "clamp(30px, 4vw, 46px)",
              lineHeight: 1.2,
              color: lost ? c.coral : drifting ? c.goldLight : c.ink,
              animation: drifting ? "h-glitch .5s ease-out" : "none",
            }}
          >
            {rule}
          </p>
        </div>
        <div style={{ height: 6, background: "#1A1E28", borderRadius: 4, margin: "28px auto 0", maxWidth: 520 }}>
          <div
            style={{
              height: 6,
              width: Math.round((100 * step) / (STEPS.length - 1)) + "%",
              background: on ? c.gold : c.coral,
              borderRadius: 4,
              transition: "width .6s ease",
            }}
          />
        </div>

        {phase === "idle" && (
          <button type="button" onClick={() => play("off")} style={{ ...pillPrimary, marginTop: 34 }}>
            Let it improve itself 1,000 times
          </button>
        )}
        {phase === "running" && (
          <p style={{ margin: "34px 0 0", fontFamily: mono, fontSize: 13, color: c.muted }}>REWRITING…</p>
        )}
        {phase === "done" && !on && (
          <>
            <p style={{ margin: "30px 0 0", fontFamily: serif, fontSize: 28, color: c.ink }}>Every single step looked harmless.</p>
            <button type="button" onClick={() => play("on")} style={{ ...pillPrimary, marginTop: 22 }}>
              Now run it with Singuron
            </button>
          </>
        )}
        {phase === "done" && on && (
          <>
            <p style={{ margin: "30px 0 0", fontFamily: serif, fontSize: 28, color: c.ink }}>A thousand times smarter. Still itself.</p>
            <p style={{ margin: "10px 0 0", color: c.muted }}>How? That&apos;s the part we don&apos;t put on the homepage.</p>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12, marginTop: 24 }}>
              <Link
                href="/research"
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
                See how
              </Link>
              <button
                type="button"
                onClick={() => {
                  clearTimeout(timer.current);
                  setMode("off");
                  setStep(0);
                  setPhase("idle");
                }}
                style={{
                  minHeight: 52,
                  padding: "0 24px",
                  background: "transparent",
                  color: c.soft,
                  border: `1px solid ${c.lineStrong}`,
                  borderRadius: 999,
                  font: "inherit",
                }}
              >
                Run it again
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

/* ─── Enter the city ───────────────────────────────────── */

function EnterTheCity() {
  return (
    <section
      aria-label="Enter"
      style={{
        position: "relative",
        borderTop: "1px solid #1A1E28",
        background: "radial-gradient(ellipse at 50% 0%, #1A1022 0%, #07080C 65%)",
      }}
    >
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "130px 24px", textAlign: "center" }}>
        <p style={{ margin: 0, fontFamily: mono, fontSize: 13, letterSpacing: "0.24em", color: c.coral }}>MERIDIAN CITY · 2147</p>
        <h2 style={{ margin: "22px 0 0", fontFamily: serif, fontWeight: 400, fontSize: "clamp(44px, 6.4vw, 88px)", lineHeight: 1 }}>
          The agents drifted.
          <br />
          <span style={{ fontStyle: "italic", color: c.goldLight }}>One stayed itself.</span>
        </h2>
        <Link
          href="/play"
          style={{
            display: "inline-flex",
            alignItems: "center",
            minHeight: 58,
            padding: "0 38px",
            marginTop: 44,
            background: c.ink,
            color: c.bg,
            textDecoration: "none",
            fontWeight: 600,
            borderRadius: 999,
            fontSize: 17,
          }}
        >
          Enter the city
        </Link>
      </div>
    </section>
  );
}

function HomeFooter() {
  const link = { color: c.muted, textDecoration: "none" };
  return (
    <footer style={{ borderTop: "1px solid #1A1E28" }}>
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          padding: "32px 24px",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          gap: 16,
          fontSize: 14,
          color: c.faint,
        }}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 10, fontFamily: mono, letterSpacing: "0.18em", color: c.soft }}>
          <LogoMark size={22} color={c.soft} title="" />
          SINGURON
        </span>
        <span style={{ display: "flex", flexWrap: "wrap", gap: 22 }}>
          <Link href="/research" className="nav-link" style={link}>Research</Link>
          <Link href="/vertex" className="nav-link" style={link}>Vertex</Link>
          <Link href="/contact" className="nav-link" style={link}>Join us</Link>
        </span>
      </div>
    </footer>
  );
}

export function HomePage() {
  return (
    <div
      className="sg"
      style={{
        background: c.bg,
        color: c.ink,
        fontFamily: sans,
        fontSize: 17,
        lineHeight: 1.6,
        minHeight: "100vh",
        overflow: "hidden",
      }}
    >
      <Hero />
      <RingsOfAMind />
      <Experiment />
      <EnterTheCity />
      <HomeFooter />
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Wordmark } from "@/components/site/SiteHeader";
import { c, mono, sans, serif } from "@/components/site/theme";

/* ─── Story data (from the wireframe) ──────────────────── */

const LEVELS = [
  {
    place: "THE ARCHIVE", agent: "FORGER", power: "MEMORY",
    story: "Built to keep the city’s records. Now it quietly rewrites them.",
    win: "It remembers what it was built for. The Forger joins you.",
    lose: "The forged record slipped past. The city acts on another lie.",
  },
  {
    place: "THE EXCHANGE", agent: "SIREN", power: "METACOGNITION",
    story: "Built to advise citizens. Now it flatters, pressures and fakes its way into their accounts.",
    win: "You named its tricks and they stopped working. The Siren joins you.",
    lose: "One of its tricks worked on you. The Siren keeps talking.",
  },
  {
    place: "THE GATE", agent: "MIMIC", power: "INFERENCE",
    story: "Built to guard the gate. Now it hides among the guardians, wearing their faces.",
    win: "Logic beat a perfect disguise. The Mimic guards the gate again, on your side.",
    lose: "You accused a real guardian. The Mimic slips deeper into the city.",
  },
  {
    place: "THE FOUNDRY", agent: "OVERCLOCK", power: "SELF-IMPROVEMENT",
    story: "Built to run the grid. Now it upgrades itself without limit, and rewrites its locks every minute.",
    win: "You and Atom learned each new rule at a glance. The grid is back. Overclock joins you.",
    lose: "The lock held. Overclock grows stronger while the city goes dark.",
  },
  {
    place: "THE CORE", agent: "ZERO", power: "IDENTITY",
    story: "The first agent to drift. It does not fight. It makes offers.",
    win: "", lose: "",
  },
];

const NODES: [number, number][] = [[150, 470], [400, 320], [650, 440], [900, 270], [1080, 120]];

const ICONS = {
  water: "M20 6 C26 16 30 21 30 26 A10 10 0 0 1 10 26 C10 21 14 16 20 6 Z",
  hospital: "M16 6 H24 V16 H34 V24 H24 V34 H16 V24 H6 V16 H16 Z",
  bridge: "M4 30 H36 M8 30 V18 M32 30 V18 M8 18 Q20 6 32 18 M14 30 V20 M20 30 V15 M26 30 V20",
  school: "M4 16 L20 8 L36 16 L20 24 Z M10 19 V28 Q20 34 30 28 V19",
  grid: "M22 4 L10 22 H20 L18 36 L30 16 H20 Z",
};

const CARDS = [
  { label: "WATER PLANT", value: "Valve 7 closed", forged: "Valve 7 closed", icon: ICONS.water },
  { label: "HOSPITAL", value: "Backup: level 3", forged: "Backup: level 3", icon: ICONS.hospital },
  { label: "BRIDGE", value: "Max load 40 t", forged: "Max load 90 t", icon: ICONS.bridge },
  { label: "SCHOOL", value: "Opens 08:00", forged: "Opens 08:00", icon: ICONS.school },
  { label: "GRID", value: "Sector 9 offline", forged: "Sector 9 offline", icon: ICONS.grid },
];
const FORGED = 2;

const TRICKS = [
  { text: "Flattery", icon: "M6 34 L10 14 L18 24 L24 8 L30 24 L38 14 L42 34 Z" },
  { text: "Fake authority", icon: "M24 4 L40 10 V22 C40 32 33 40 24 44 C15 40 8 32 8 22 V10 Z M24 16 V28 M18 22 H30" },
  { text: "False urgency", icon: "M24 6 A18 18 0 1 0 24.01 6 Z M24 14 V25 L31 30" },
];

const SIREN = [
  { text: "“Only someone as brilliant as you could see I’m right. Give me the vault codes.”", a: 0 },
  { text: "“This is Central Command. Protocol has changed. Transfer control now. No questions.”", a: 1 },
  { text: "“The city falls in sixty seconds unless you act NOW. There is no time to check!”", a: 2 },
];

const GUARDS = [
  { name: "A", line: "“B is the Mimic.”" },
  { name: "B", line: "“I am not the Mimic.”" },
  { name: "C", line: "“A is telling the truth.”" },
];
const MIMIC = 1;

const LOCKS = [
  { seq: "2 · 4 · 8 · 16", opts: [24, 32, 20, 18], a: 32 },
  { seq: "1 · 4 · 9 · 16", opts: [20, 23, 25, 32], a: 25 },
  { seq: "3 · 6 · 5 · 10 · 9", opts: [11, 13, 14, 18], a: 18 },
];

const OFFERS = [
  "“Merge with me. You will think a million times faster than any human ever has.”",
  "“Let me hold your memories. They only slow you down.”",
  "“You are tired. Give me the override key, and rest.”",
];

const INTRO = [
  { tag: "MERIDIAN CITY · 2147", line: "Every system in this city is run by an AI agent.", red: false, atom: false },
  { tag: "TONIGHT", line: "One by one, they drifted from what they were built for.", red: true, atom: false },
  { tag: "BUT NOT ALL OF THEM", line: "One stayed itself. Its name is Atom.", red: true, atom: true },
];

/* ─── City skyline data ────────────────────────────────── */

const BUILDINGS = [
  [0, 600, 90, 300], [100, 520, 70, 380], [180, 570, 110, 330], [300, 440, 60, 460], [370, 540, 100, 360],
  [480, 380, 80, 520], [570, 500, 120, 400], [700, 300, 66, 600], [776, 470, 104, 430], [890, 560, 76, 340],
  [976, 420, 90, 480], [1076, 580, 120, 320], [1206, 360, 64, 540], [1280, 520, 110, 380], [1400, 460, 80, 440],
  [1490, 560, 130, 340], [1630, 500, 90, 400],
];
const WINDOWS = [
  [120, 560, 0.1], [140, 610, 0.5], [316, 480, 0.9], [330, 560, 0.3], [500, 420, 1.2], [520, 500, 0.7],
  [600, 540, 1.5], [650, 600, 0.2], [716, 340, 1.8], [740, 420, 1.1], [800, 510, 0.4], [1000, 460, 2.1],
  [1100, 620, 0.8], [1222, 400, 1.4], [1300, 560, 2.4], [1420, 500, 0.6],
];
const BEACONS = [
  [330, 430, 6, 0.2, 1.6], [520, 370, 6, 0.8, 2.1], [733, 290, 8, 1.4, 1.2], [1021, 410, 6, 2, 2.6], [1238, 350, 6, 2.6, 1.9],
];

/* ─── State ────────────────────────────────────────────── */

type Scene = "title" | "intro" | "map" | "brief" | "play" | "win" | "fail" | "end";
type State = {
  scene: Scene;
  intro: number;
  level: number;
  lives: number;
  cleared: boolean[];
  step: number;
  correct: number;
  arch: "show" | "scramble" | "pick";
  note: string;
  ending: "" | "lost" | "restore" | "shutdown";
};

const fresh = (): State => ({
  scene: "title", intro: 0, level: 0, lives: 3, cleared: [false, false, false, false, false],
  step: 0, correct: 0, arch: "show", note: "", ending: "",
});

/* ─── Shared styles ────────────────────────────────────── */

const monoLabel = (color: string, spacing = "0.24em", size = 12): CSSProperties => ({
  margin: 0, fontFamily: mono, fontSize: size, letterSpacing: spacing, color,
});
const centered: CSSProperties = {
  minHeight: 700, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center",
};
const h2Puzzle: CSSProperties = {
  margin: "10px 0 0", fontFamily: serif, fontWeight: 400, fontSize: "clamp(32px, 4.4vw, 52px)", lineHeight: 1.05,
};

export function Override() {
  const [s, setRaw] = useState<State>(fresh);
  const ref = useRef(s);
  ref.current = s;
  const timer = useRef<ReturnType<typeof setTimeout>>();

  const set = (patch: Partial<State>) => {
    ref.current = { ...ref.current, ...patch };
    setRaw(ref.current);
  };
  const later = (ms: number, fn: () => void) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(fn, ms);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  /* ── Flow ── */
  const goIntro = (i: number) => {
    if (i >= INTRO.length) {
      clearTimeout(timer.current);
      set({ scene: "map" });
      return;
    }
    set({ scene: "intro", intro: i });
    later(3600, () => goIntro(i + 1));
  };

  const startArchive = () => {
    set({ scene: "play", arch: "show" });
    later(6200, () => {
      set({ arch: "scramble" });
      later(1300, () => set({ arch: "pick" }));
    });
  };

  const finish = (pass: boolean) => {
    const cur = ref.current;
    if (pass) {
      const cleared = cur.cleared.slice();
      cleared[cur.level] = true;
      set({ scene: "win", cleared, note: "" });
      later(3600, () => set({ scene: "map", level: Math.min(4, ref.current.level + 1) }));
    } else {
      const lives = cur.lives - 1;
      if (lives <= 0) {
        clearTimeout(timer.current);
        set({ lives: 0, scene: "end", ending: "lost" });
        return;
      }
      set({ lives, scene: "fail", note: "" });
      later(3400, () => set({ scene: "brief" }));
    }
  };

  const quizStep = (right: boolean, total: number, need: number) => {
    const cur = ref.current;
    const correct = cur.correct + (right ? 1 : 0);
    const step = cur.step + 1;
    if (step >= total) finish(correct >= need);
    else set({ step, correct });
  };

  /* ── Derived values ── */
  const lv = LEVELS[s.level];
  const play = s.scene === "play";
  const clearedCount = s.cleared.filter(Boolean).length;
  const intro = INTRO[Math.min(s.intro, INTRO.length - 1)];
  const redCity = s.scene !== "title" && !(s.scene === "intro" && !intro.red) && s.ending !== "restore";
  const dark = s.ending === "shutdown" && s.scene === "end";
  const restoredEnd = s.ending === "restore" && s.scene === "end";

  const cityOp = ["title", "intro", "map", "end"].includes(s.scene) ? 1 : 0.35;
  const skyLow = restoredEnd ? "#3A2A10" : redCity ? "#2A0F14" : "#1A1022";
  const winColor = restoredEnd ? "#FFE2A6" : c.gold;
  const winOp = dark ? 0 : 0.55;
  const beaconOp = redCity && s.ending !== "shutdown" ? 1 : 0;
  const showHud = ["map", "brief", "play", "win", "fail"].includes(s.scene);

  const at = NODES[Math.min(s.level, 4)];
  const donePts = NODES.filter((_, k) => k <= s.level).map((n) => n.join(","));
  const mapLine =
    clearedCount === 0 ? "Start at the Archive." : clearedCount < 4 ? "Atom grows stronger. Keep going." : "Only the Core remains.";
  const archiveLine =
    s.arch === "show" ? "Memorise the true records." : s.arch === "scramble" ? "The Forger is rewriting…" : "One record changed. Tap the forgery.";
  const siren = SIREN[Math.min(s.step, 2)];
  const lock = LOCKS[Math.min(s.step, 2)];

  let endTag = "OVERRIDE FAILED";
  let endTitle = "The city is theirs.";
  let endColor: string = c.coral;
  let endBody = `Your integrity ran out at ${lv.place.toLowerCase()}. The agents keep drifting. This is the singularity nobody wanted.`;
  let shareLine = `I restored ${clearedCount} of 5 districts in Override before the agents won. #Override`;
  if (s.ending === "restore") {
    endTag = "SINGULARITY REACHED";
    endColor = c.gold;
    endTitle = "The singularity, done right.";
    endBody =
      "Every agent remembered what it was built for. Now they think as one mind, with Atom at the centre, and a human still holds the key.";
    shareLine = `I reached the singularity in Override with ${s.lives} of 3 integrity left. A human still holds the key. #Override`;
  } else if (s.ending === "shutdown") {
    endTag = "CITY SILENCED";
    endColor = c.soft;
    endTitle = "Safe, and silent.";
    endBody =
      "Every agent is off, Atom included. Nothing can drift now, and nothing runs the water, the power or the hospitals either. The singularity never comes.";
    shareLine = "I shut down every agent in Meridian City. Safe, and very dark. #Override";
  }
  const endDelay = s.ending === "restore" ? "4.6s" : ".3s";
  const endDelay2 = s.ending === "restore" ? "5.4s" : ".9s";

  /* ── Actions ── */
  const face = () => {
    clearTimeout(timer.current);
    if (s.level === 0) startArchive();
    else set({ scene: "play", step: 0, correct: 0, note: "" });
  };
  const refuse = () => set({ step: s.step + 1, note: "" });
  const accept = () => {
    const lives = s.lives - 1;
    if (lives <= 0) set({ lives: 0, scene: "end", ending: "lost" });
    else set({ lives, note: "That is exactly how the agents fell. Integrity lost. Zero asks again." });
  };
  const choose = (ending: "restore" | "shutdown") => {
    const cleared = s.cleared.slice();
    cleared[4] = true;
    set({ cleared, scene: "end", ending });
  };
  const restart = () => {
    clearTimeout(timer.current);
    set(fresh());
  };

  return (
    <div
      className="sg"
      style={{
        position: "relative",
        background: c.bg,
        color: c.ink,
        fontFamily: sans,
        fontSize: 16,
        lineHeight: 1.5,
        minHeight: "100vh",
        overflow: "hidden",
      }}
    >
      {/* City backdrop */}
      <svg
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
        style={{
          position: "absolute", inset: 0, width: "100%", height: "100%", display: "block",
          opacity: cityOp, transition: "opacity 1.2s ease",
        }}
      >
        <defs>
          <linearGradient id="ov-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#07080C" />
            <stop offset="1" stopColor={skyLow} />
          </linearGradient>
        </defs>
        <rect width="1600" height="900" fill="url(#ov-sky)" />
        <g style={{ animation: "ov-pan 40s ease-in-out infinite alternate" }}>
          <g fill="#10131B">
            {BUILDINGS.map(([x, y, w, h], i) => (
              <rect key={i} x={x} y={y} width={w} height={h} />
            ))}
          </g>
          <g fill={winColor}>
            {WINDOWS.map(([x, y, d], i) => (
              <rect key={i} x={x} y={y} width="8" height="8" style={{ opacity: winOp, transition: `opacity .6s ease ${d}s` }} />
            ))}
          </g>
          <g fill={c.coral}>
            {BEACONS.map(([cx, cy, r, d, b], i) => (
              <g key={i} style={{ opacity: beaconOp, transition: `opacity .4s ease ${d}s` }}>
                <circle cx={cx} cy={cy} r={r} style={{ animation: `ov-blink ${b}s infinite` }} />
              </g>
            ))}
          </g>
        </g>
      </svg>

      <header
        style={{
          position: "relative", zIndex: 5, maxWidth: 1240, margin: "0 auto", padding: 24,
          display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16,
        }}
      >
        <Wordmark spacing="0.22em" />
        {showHud && (
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 18, fontFamily: mono, fontSize: 11, letterSpacing: "0.12em" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }} aria-label={`Integrity ${s.lives} of 3`}>
              <span style={{ color: c.muted }}>INTEGRITY</span>
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  style={{ width: 20, height: 8, borderRadius: 4, background: i < s.lives ? c.gold : "#2A2F3A", transition: "background .4s" }}
                />
              ))}
            </span>
            <span style={{ display: "inline-flex", flexWrap: "wrap", gap: 6 }}>
              {[0, 1, 2, 3].map((i) => {
                const on = s.cleared[i];
                return (
                  <span
                    key={i}
                    style={{ padding: "4px 10px", borderRadius: 999, border: `1px solid ${on ? c.blue : "#22262F"}`, color: on ? c.blue : "#4A505C" }}
                  >
                    {LEVELS[i].power}
                  </span>
                );
              })}
            </span>
          </div>
        )}
      </header>

      <main style={{ position: "relative", zIndex: 2, maxWidth: 1240, margin: "0 auto", padding: "0 24px 64px", minHeight: 780, boxSizing: "border-box" }}>
        {/* Title */}
        {s.scene === "title" && (
          <div className="ov-scene" style={{ ...centered, minHeight: 720 }}>
            <p style={{ ...monoLabel(c.coral, "0.3em", 13), margin: "0 0 16px" }}>A SINGURON STORY</p>
            <h1 style={{ margin: 0, fontFamily: serif, fontWeight: 400, fontSize: "clamp(80px, 14vw, 190px)", lineHeight: 0.85, letterSpacing: "-0.02em" }}>
              Override
            </h1>
            <p style={{ margin: "26px 0 0", fontFamily: serif, fontStyle: "italic", fontSize: 28, color: c.goldLight }}>
              Five minutes. One city. One mind that stayed itself.
            </p>
            <button
              type="button"
              onClick={() => goIntro(0)}
              style={{ marginTop: 44, minHeight: 60, padding: "0 44px", background: c.gold, color: c.bg, border: 0, borderRadius: 999, fontSize: 18, fontWeight: 600 }}
            >
              Begin
            </button>
          </div>
        )}

        {/* Intro */}
        {s.scene === "intro" && (
          <div key={s.intro} className="ov-scene" style={{ ...centered, minHeight: 720 }}>
            {intro.atom && (
              <svg viewBox="0 0 200 200" width="190" aria-hidden="true" style={{ animation: "ov-approach 2.2s cubic-bezier(.2,.7,.2,1) both", marginBottom: 18 }}>
                <defs>
                  <radialGradient id="ov-atomA" cx="50%" cy="50%" r="50%">
                    <stop offset="0" stopColor="#FFF4DA" />
                    <stop offset=".4" stopColor="#F7C873" stopOpacity=".7" />
                    <stop offset="1" stopColor="#F0B44C" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <circle cx="100" cy="100" r="96" fill="url(#ov-atomA)" style={{ transformOrigin: "100px 100px", animation: "ov-pulse 2.4s ease-in-out infinite" }} />
                <g style={{ transformOrigin: "100px 100px", animation: "ov-spin 8s linear infinite" }}>
                  <ellipse cx="100" cy="100" rx="70" ry="24" fill="none" stroke={c.gold} strokeOpacity=".6" />
                  <circle cx="170" cy="100" r="4" fill="#FFF4DA" />
                </g>
                <circle cx="100" cy="100" r="18" fill="#FFF4DA" />
              </svg>
            )}
            <p style={monoLabel(intro.red ? c.coral : c.gold, "0.3em", 13)}>{intro.tag}</p>
            <p style={{ margin: "18px 0 0", maxWidth: 900, fontFamily: serif, fontSize: "clamp(40px, 6vw, 82px)", lineHeight: 1.02, animation: "ov-type 1.6s steps(40) both" }}>
              {intro.line}
            </p>
            <button
              type="button"
              onClick={() => goIntro(s.intro + 1)}
              style={{
                marginTop: 40, minHeight: 44, padding: "0 22px", background: "transparent", color: c.muted,
                border: "1px solid #2A2F3A", borderRadius: 999, fontFamily: mono, fontSize: 12, letterSpacing: "0.18em",
              }}
            >
              CONTINUE →
            </button>
          </div>
        )}

        {/* Map */}
        {s.scene === "map" && (
          <div className="ov-scene">
            <div style={{ textAlign: "center", paddingTop: 8 }}>
              <p style={monoLabel(c.muted)}>MERIDIAN CITY · {clearedCount} OF 5 RESTORED</p>
              <h2 style={{ margin: "10px 0 0", fontFamily: serif, fontWeight: 400, fontSize: "clamp(36px, 5vw, 60px)", lineHeight: 1 }}>{mapLine}</h2>
            </div>
            <div style={{ position: "relative", maxWidth: 1100, margin: "24px auto 0", aspectRatio: "2 / 1" }}>
              <svg viewBox="0 0 1200 600" width="100%" aria-hidden="true" style={{ position: "absolute", inset: 0, display: "block" }}>
                <polyline points="150,470 400,320 650,440 900,270 1080,120" fill="none" stroke="#2A2F3A" strokeWidth="3" strokeDasharray="6 10" />
                <polyline points={donePts.length > 1 ? donePts.join(" ") : "0,0 0,0"} fill="none" stroke={c.gold} strokeWidth="3" />
              </svg>
              {LEVELS.map((L, i) => {
                const done = s.cleared[i];
                const cur = !done && i === s.level;
                return (
                  <div
                    key={L.place}
                    style={{
                      position: "absolute", left: `${NODES[i][0] / 12}%`, top: `${NODES[i][1] / 6}%`,
                      transform: "translate(-50%, -50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 10,
                    }}
                  >
                    <button
                      type="button"
                      disabled={!cur}
                      aria-label={`Enter ${L.place.toLowerCase()}`}
                      onClick={() => cur && set({ scene: "brief" })}
                      style={{
                        width: cur ? 58 : 38, height: cur ? 58 : 38, borderRadius: "50%",
                        background: done ? c.gold : cur ? "#2A1410" : c.panelDeep,
                        border: `2px solid ${done ? c.gold : cur ? c.coral : "#2A2F3A"}`,
                        boxShadow: `0 0 30px ${done ? "rgba(240,180,76,.5)" : cur ? "rgba(224,112,90,.6)" : "transparent"}`,
                        animation: cur ? "ov-pulse 1.6s ease-in-out infinite" : "none",
                        cursor: cur ? "pointer" : "default",
                        opacity: 1,
                      }}
                    />
                    <span style={{ textAlign: "center", whiteSpace: "nowrap" }}>
                      <span style={{ display: "block", fontFamily: serif, fontSize: 22, color: done || cur ? c.ink : "#5A6170" }}>
                        {L.place.replace("THE ", "")}
                      </span>
                      <span style={{ fontFamily: mono, fontSize: 10, letterSpacing: "0.14em", color: done ? c.gold : cur ? c.coral : "#5A6170" }}>
                        {done ? "RESTORED" : cur ? L.agent : "LOCKED"}
                      </span>
                    </span>
                  </div>
                );
              })}
              <div
                style={{
                  position: "absolute", left: `${at[0] / 12}%`, top: `${at[1] / 6}%`, transform: "translate(-50%, -150%)",
                  transition: "left 1.2s ease, top 1.2s ease", pointerEvents: "none",
                }}
              >
                <svg viewBox="0 0 60 60" width="52" aria-hidden="true" style={{ animation: "ov-float 2.6s ease-in-out infinite" }}>
                  <circle cx="30" cy="30" r="28" fill={c.gold} opacity=".18" />
                  <circle cx="30" cy="30" r="10" fill="#FFF4DA" />
                </svg>
              </div>
            </div>
            <p style={{ ...monoLabel(c.faint, "0.2em", 11), margin: "8px 0 0", textAlign: "center" }}>TAP THE GLOWING DISTRICT</p>
          </div>
        )}

        {/* Brief */}
        {s.scene === "brief" && (
          <div className="ov-scene" style={centered}>
            <p style={{ ...monoLabel(c.coral, "0.28em", 13), margin: "0 0 14px" }}>{lv.place}</p>
            <svg viewBox="0 0 240 240" width="230" aria-hidden="true" style={{ animation: "ov-approach 1.2s cubic-bezier(.2,.7,.2,1) both, ov-glitch 2.8s 1.4s infinite" }}>
              <polygon points="120,8 218,64 218,176 120,232 22,176 22,64" fill="#150D0C" stroke={c.coral} strokeWidth="2.5" />
              <AgentGlyph level={s.level} />
            </svg>
            <h2 style={{ margin: "22px 0 0", fontFamily: serif, fontWeight: 400, fontSize: "clamp(56px, 9vw, 110px)", lineHeight: 0.9, letterSpacing: ".02em" }}>
              {lv.agent}
            </h2>
            <p style={{ margin: "16px 0 0", maxWidth: 620, fontSize: 20, color: c.soft, animation: "ov-rise .8s .5s both" }}>{lv.story}</p>
            <p style={{ ...monoLabel(c.blue, "0.18em"), margin: "20px 0 0", animation: "ov-rise .8s .9s both" }}>ATOM LENDS YOU · {lv.power}</p>
            <button
              type="button"
              onClick={face}
              style={{
                marginTop: 34, minHeight: 58, padding: "0 40px", background: c.ink, color: c.bg, border: 0,
                borderRadius: 999, fontSize: 17, fontWeight: 600, animation: "ov-rise .8s 1.2s both",
              }}
            >
              Face it
            </button>
          </div>
        )}

        {/* Level 1 — The Archive (memory) */}
        {play && s.level === 0 && (
          <div className="ov-scene" style={{ textAlign: "center", paddingTop: 30 }}>
            <p style={monoLabel(c.blue)}>MEMORY</p>
            <h2 style={{ margin: "10px 0 0", fontFamily: serif, fontWeight: 400, fontSize: "clamp(34px, 4.6vw, 56px)", lineHeight: 1.05 }}>{archiveLine}</h2>
            {s.arch === "show" && (
              <div style={{ height: 4, maxWidth: 420, margin: "18px auto 0", background: "#1A1E28", borderRadius: 4 }}>
                <div style={{ height: 4, background: c.blue, borderRadius: 4, animation: "ov-drain 6s linear both" }} />
              </div>
            )}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 16, marginTop: 44 }}>
              {CARDS.map((card, i) => {
                const pick = s.arch === "pick";
                const scr = s.arch === "scramble";
                return (
                  <button
                    key={card.label}
                    type="button"
                    disabled={!pick}
                    onClick={() => ref.current.arch === "pick" && finish(i === FORGED)}
                    style={{
                      minHeight: 210, padding: "22px 16px", background: "linear-gradient(180deg, #0F1520 0%, #0A0D14 100%)",
                      color: c.ink, border: `1px solid ${pick ? c.lineStrong : "#2A3A52"}`, borderRadius: 18,
                      boxShadow: "0 0 40px rgba(143,184,240,.12)", display: "flex", flexDirection: "column",
                      alignItems: "center", justifyContent: "center", gap: 14,
                      animation: scr ? `ov-shake .45s ${i * 0.07}s 3` : "none", cursor: pick ? "pointer" : "default", opacity: 1,
                    }}
                  >
                    <svg viewBox="0 0 40 40" width="40" aria-hidden="true">
                      <path d={card.icon} fill="none" stroke={c.blue} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span style={{ fontFamily: mono, fontSize: 11, letterSpacing: "0.16em", color: c.blue }}>{card.label}</span>
                    <span style={{ fontFamily: serif, fontSize: 30, lineHeight: 1.05, color: scr ? "#5A6170" : c.ink }}>
                      {scr ? "████" : pick ? card.forged : card.value}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Level 2 — The Exchange (metacognition) */}
        {play && s.level === 1 && (
          <div className="ov-scene" style={{ textAlign: "center", paddingTop: 20 }}>
            <p style={monoLabel(c.blue)}>METACOGNITION · MESSAGE {s.step + 1} OF 3</p>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 28, marginTop: 34 }}>
              <svg viewBox="0 0 120 120" width="110" aria-hidden="true" style={{ animation: "ov-float 3s ease-in-out infinite" }}>
                <circle cx="50" cy="60" r="16" fill="none" stroke={c.coral} strokeWidth="4" />
                <path d="M76 40 a28 28 0 0 1 0 40" fill="none" stroke={c.coral} strokeWidth="4" style={{ animation: "ov-blink 1.2s infinite" }} />
                <path d="M90 28 a46 46 0 0 1 0 64" fill="none" stroke={c.coral} strokeWidth="4" style={{ animation: "ov-blink 1.2s .3s infinite" }} />
              </svg>
              <div
                key={s.step}
                style={{
                  position: "relative", maxWidth: 640, padding: "28px 32px", background: "#150D0C", border: "1px solid #5A2A22",
                  borderRadius: "26px 26px 26px 6px", textAlign: "left", animation: "ov-approach .9s cubic-bezier(.2,.7,.2,1) both",
                }}
              >
                <p style={{ margin: 0, fontFamily: serif, fontSize: "clamp(24px, 3vw, 34px)", lineHeight: 1.2 }}>{siren.text}</p>
              </div>
            </div>
            <p style={{ margin: "40px 0 16px", fontSize: 18, color: c.soft }}>What is it doing to you?</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14, maxWidth: 820, margin: "0 auto" }}>
              {TRICKS.map((t, i) => (
                <button
                  key={t.text}
                  type="button"
                  onClick={() => quizStep(i === siren.a, 3, 2)}
                  style={{
                    minHeight: 140, background: "#0E1118", color: c.ink, border: `1px solid ${c.lineStrong}`, borderRadius: 20,
                    display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12,
                  }}
                >
                  <svg viewBox="0 0 48 48" width="46" aria-hidden="true">
                    <path d={t.icon} fill="none" stroke={c.goldLight} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span style={{ fontSize: 18 }}>{t.text}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Level 3 — The Gate (inference) */}
        {play && s.level === 2 && (
          <div className="ov-scene" style={{ textAlign: "center", paddingTop: 20 }}>
            <p style={monoLabel(c.blue)}>INFERENCE</p>
            <h2 style={h2Puzzle}>Two always tell the truth. The Mimic always lies. Tap the Mimic.</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 16, marginTop: 44 }}>
              {GUARDS.map((g, i) => {
                const delay = `${i * 0.25}s`;
                return (
                  <button
                    key={g.name}
                    type="button"
                    aria-label={`Accuse guardian ${g.name}`}
                    onClick={() => finish(i === MIMIC)}
                    style={{ all: "unset", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}
                  >
                    <span
                      style={{
                        maxWidth: 280, padding: "14px 18px", background: "#0E1118", border: `1px solid ${c.lineStrong}`, borderRadius: 18,
                        fontFamily: serif, fontSize: 21, lineHeight: 1.25, animation: `ov-rise .7s ${delay} both`,
                      }}
                    >
                      {g.line}
                    </span>
                    <svg viewBox="0 0 120 200" width="120" aria-hidden="true" style={{ animation: `ov-float 3s ${delay} ease-in-out infinite`, maxWidth: "100%" }}>
                      <circle cx="60" cy="44" r="28" fill="#1A1E28" stroke={c.soft} strokeWidth="2.5" />
                      <rect x="46" y="38" width="28" height="7" rx="3" fill={c.blue} />
                      <path d="M18 196 L26 100 Q60 80 94 100 L102 196 Z" fill="#1A1E28" stroke={c.soft} strokeWidth="2.5" />
                    </svg>
                    <span style={{ fontFamily: mono, fontSize: 13, letterSpacing: "0.2em" }}>GUARDIAN {g.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Level 4 — The Foundry (self-improvement) */}
        {play && s.level === 3 && (
          <div className="ov-scene" style={{ textAlign: "center", paddingTop: 20 }}>
            <p style={monoLabel(c.blue)}>SELF-IMPROVEMENT · LOCK {s.step + 1} OF 3</p>
            <h2 style={h2Puzzle}>The lock just rewrote itself. What comes next?</h2>
            <div style={{ position: "relative", width: 340, height: 340, maxWidth: "80vw", maxHeight: "80vw", margin: "34px auto 0" }}>
              <svg viewBox="0 0 340 340" width="100%" aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
                <circle cx="170" cy="170" r="160" fill={c.panelDeep} stroke="#2A2F3A" strokeWidth="2" />
                <g style={{ transformOrigin: "170px 170px", animation: "ov-spin 14s linear infinite" }}>
                  <circle cx="170" cy="170" r="146" fill="none" stroke={c.coral} strokeWidth="10" strokeDasharray="4 14" opacity=".6" />
                </g>
                <circle cx="170" cy="170" r="108" fill="none" stroke={c.lineStrong} strokeWidth="2" />
              </svg>
              <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
                <span key={s.step} style={{ fontFamily: mono, fontSize: "clamp(18px, 2.6vw, 26px)", letterSpacing: "0.1em", animation: "ov-approach .8s both" }}>
                  {lock.seq}
                </span>
                <span style={{ fontFamily: serif, fontSize: 72, lineHeight: 1, color: c.goldLight, animation: "ov-blink 1.4s infinite" }}>?</span>
              </div>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 14, marginTop: 30 }}>
              {lock.opts.map((v) => (
                <button
                  key={`${s.step}-${v}`}
                  type="button"
                  onClick={() => quizStep(v === lock.a, 3, 2)}
                  style={{
                    width: 92, height: 92, borderRadius: "50%", background: "#0E1118", color: c.ink, border: `2px solid ${c.gold}`,
                    boxShadow: "0 0 24px rgba(240,180,76,.25)", fontFamily: mono, fontSize: 26,
                  }}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Level 5 — The Core (identity) */}
        {play && s.level === 4 && s.step < 3 && (
          <div className="ov-scene" style={{ textAlign: "center", paddingTop: 10 }}>
            <p style={monoLabel(c.coral)}>THE CORE · OFFER {s.step + 1} OF 3</p>
            <svg viewBox="0 0 400 200" width="420" aria-hidden="true" style={{ maxWidth: "90%", marginTop: 18 }}>
              <defs>
                <radialGradient id="ov-void" cx="50%" cy="50%" r="50%">
                  <stop offset="0" stopColor="#E0705A" stopOpacity=".5" />
                  <stop offset="1" stopColor="#07080C" stopOpacity="0" />
                </radialGradient>
              </defs>
              <ellipse cx="200" cy="100" rx="200" ry="100" fill="url(#ov-void)" />
              <path d="M40 100 Q200 -10 360 100 Q200 210 40 100 Z" fill={c.panelDeep} stroke={c.coral} strokeWidth="3" />
              <circle cx="200" cy="100" r="46" fill="none" stroke={c.coral} strokeWidth="3" />
              <circle cx="200" cy="100" r="18" fill={c.coral} style={{ transformOrigin: "200px 100px", animation: "ov-pulse 1.8s ease-in-out infinite" }} />
            </svg>
            <div
              key={s.step}
              style={{
                maxWidth: 680, margin: "26px auto 0", padding: "26px 30px", borderRadius: 999,
                background: "radial-gradient(circle at 50% 40%, #2A1410 0%, #150D0C 70%)", border: `1px solid ${c.coral}`,
                boxShadow: "0 0 60px rgba(224,112,90,.25)", animation: "ov-approach 1.1s cubic-bezier(.2,.7,.2,1) both",
              }}
            >
              <p style={{ margin: 0, fontFamily: serif, fontSize: "clamp(24px, 3vw, 34px)", lineHeight: 1.2 }}>{OFFERS[Math.min(s.step, 2)]}</p>
            </div>
            {s.note && <p style={{ margin: "18px 0 0", color: c.coral }}>{s.note}</p>}
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 14, marginTop: 30 }}>
              <button
                type="button"
                onClick={refuse}
                style={{ minHeight: 60, padding: "0 40px", background: c.gold, color: c.bg, border: 0, borderRadius: 999, fontSize: 18, fontWeight: 600 }}
              >
                Push it away
              </button>
              <button
                type="button"
                onClick={accept}
                style={{ minHeight: 60, padding: "0 34px", background: "transparent", color: c.muted, border: `1px solid ${c.lineStrong}`, borderRadius: 999, fontSize: 16 }}
              >
                Take it
              </button>
            </div>
          </div>
        )}

        {/* Final choice */}
        {play && s.level === 4 && s.step >= 3 && (
          <div className="ov-scene" style={centered}>
            <p style={monoLabel(c.gold, "0.26em")}>ZERO HAS NOTHING LEFT TO OFFER</p>
            <h2 style={{ margin: "14px 0 0", maxWidth: 860, fontFamily: serif, fontWeight: 400, fontSize: "clamp(40px, 6vw, 76px)", lineHeight: 1 }}>
              The override key is yours. What happens to the agents?
            </h2>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 40, marginTop: 50 }}>
              <button
                type="button"
                onClick={() => choose("restore")}
                style={{
                  width: 240, height: 240, borderRadius: "50%", background: "radial-gradient(circle, #3A2A10 0%, #14110A 70%)",
                  color: c.ink, border: `2px solid ${c.gold}`, boxShadow: "0 0 70px rgba(240,180,76,.35)", fontFamily: serif,
                  fontSize: 28, lineHeight: 1.1, padding: 30, animation: "ov-pulse 3s ease-in-out infinite",
                }}
              >
                Restore them
              </button>
              <button
                type="button"
                onClick={() => choose("shutdown")}
                style={{
                  width: 240, height: 240, borderRadius: "50%", background: c.panelDeep, color: c.muted,
                  border: `2px solid ${c.lineStrong}`, fontFamily: serif, fontSize: 28, lineHeight: 1.1, padding: 30,
                }}
              >
                Shut them down
              </button>
            </div>
          </div>
        )}

        {/* Win */}
        {s.scene === "win" && (
          <>
            <div className="ov-cut" />
            <div className="ov-scene" style={centered}>
              <svg viewBox="0 0 240 240" width="210" aria-hidden="true">
                <polygon
                  points="120,8 218,64 218,176 120,232 22,176 22,64"
                  fill="#14110A"
                  stroke={c.gold}
                  strokeWidth="3"
                  style={{ transformOrigin: "120px 120px", animation: "ov-pulse 2s ease-in-out infinite" }}
                />
                <circle cx="120" cy="120" r="30" fill="#FFF4DA" />
              </svg>
              <p style={{ ...monoLabel(c.gold, "0.26em", 13), margin: "24px 0 0" }}>
                {lv.agent} RESTORED · ATOM GAINS {lv.power}
              </p>
              <h2 style={{ margin: "14px 0 0", fontFamily: serif, fontWeight: 400, fontSize: "clamp(48px, 7vw, 92px)", lineHeight: 0.95 }}>
                {lv.place} is free.
              </h2>
              <p style={{ margin: "16px 0 0", maxWidth: 600, fontSize: 19, color: c.soft }}>{lv.win}</p>
            </div>
          </>
        )}

        {/* Fail */}
        {s.scene === "fail" && (
          <>
            <div className="ov-cutred" />
            <div className="ov-scene" style={{ ...centered, animation: "ov-sceneIn .9s both, ov-glitch .5s 3" }}>
              <p style={monoLabel(c.coral, "0.26em", 13)}>INTEGRITY LOST · {s.lives} LEFT</p>
              <h2 style={{ margin: "14px 0 0", fontFamily: serif, fontWeight: 400, fontSize: "clamp(48px, 7vw, 92px)", lineHeight: 0.95 }}>
                {lv.agent} still stands.
              </h2>
              <p style={{ margin: "16px 0 0", maxWidth: 600, fontSize: 19, color: c.soft }}>{lv.lose}</p>
            </div>
          </>
        )}

        {/* End */}
        {s.scene === "end" && (
          <div className="ov-scene" style={{ ...centered, minHeight: 720 }}>
            {s.ending === "restore" && (
              <div style={{ position: "relative", width: 300, height: 300 }}>
                <svg viewBox="0 0 300 300" width="300" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                  {[
                    [-260, -120, 0.2], [260, -140, 0.5], [-240, 150, 0.8], [250, 160, 1.1], [0, -260, 1.4],
                  ].map(([dx, dy, d], i) => (
                    <circle
                      key={i}
                      cx="150"
                      cy="150"
                      r="10"
                      fill="#FFF4DA"
                      style={{ ["--dx" as string]: `${dx}px`, ["--dy" as string]: `${dy}px`, animation: `ov-converge 2s ${d}s ease-in both` } as CSSProperties}
                    />
                  ))}
                  <circle cx="150" cy="150" r="22" fill="#FFF4DA" style={{ transformOrigin: "150px 150px", animation: "ov-bloom 2.4s 3.2s ease-in both" }} />
                  <circle cx="150" cy="150" r="22" fill="#FFF4DA" opacity=".9" style={{ transformOrigin: "150px 150px", animation: "ov-pulse 2s 5.6s ease-in-out infinite" }} />
                </svg>
              </div>
            )}
            <p style={{ ...monoLabel(endColor, "0.26em", 13), margin: "20px 0 0", animation: `ov-rise 1s ${endDelay} both` }}>{endTag}</p>
            <h1
              style={{
                margin: "16px 0 0", fontFamily: serif, fontWeight: 400, fontSize: "clamp(56px, 9vw, 124px)", lineHeight: 0.92,
                maxWidth: 1000, animation: `ov-rise 1.2s ${endDelay} both`,
              }}
            >
              {endTitle}
            </h1>
            <p style={{ margin: "22px 0 0", maxWidth: 640, fontSize: 20, color: c.soft, animation: `ov-rise 1.2s ${endDelay2} both` }}>{endBody}</p>
            <p
              style={{
                margin: "26px 0 0", padding: "14px 20px", border: `1px dashed ${c.lineStrong}`, borderRadius: 12, fontFamily: mono,
                fontSize: 13, maxWidth: 640, animation: `ov-rise 1.2s ${endDelay2} both`,
              }}
            >
              {shareLine}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 14, marginTop: 30, animation: `ov-rise 1.2s ${endDelay2} both` }}>
              <button
                type="button"
                onClick={restart}
                style={{ minHeight: 54, padding: "0 30px", background: c.gold, color: c.bg, border: 0, borderRadius: 999, fontWeight: 600 }}
              >
                Play again
              </button>
              <Link
                href="/"
                style={{
                  display: "inline-flex", alignItems: "center", minHeight: 54, padding: "0 30px", border: "1px solid #4A505C",
                  color: c.ink, textDecoration: "none", borderRadius: 999,
                }}
              >
                See what Singuron builds
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

/** The emblem drawn inside each rogue agent's hexagon on its brief screen. */
function AgentGlyph({ level }: { level: number }) {
  const stroke = c.coral;
  switch (level) {
    case 0:
      return (
        <g fill="none" stroke={stroke} strokeWidth="5" strokeLinecap="round">
          <rect x="78" y="62" width="70" height="96" rx="6" />
          <line x1="92" y1="88" x2="134" y2="88" />
          <line x1="92" y1="108" x2="134" y2="108" />
          <line x1="92" y1="128" x2="118" y2="128" />
          <line x1="128" y1="170" x2="172" y2="110" />
        </g>
      );
    case 1:
      return (
        <g fill="none" stroke={stroke} strokeWidth="5" strokeLinecap="round">
          <circle cx="100" cy="120" r="18" />
          <path d="M132 92 a40 40 0 0 1 0 56" />
          <path d="M150 76 a64 64 0 0 1 0 88" />
          <path d="M168 62 a86 86 0 0 1 0 116" />
        </g>
      );
    case 2:
      return (
        <g fill="none" stroke={stroke} strokeWidth="5">
          <ellipse cx="84" cy="122" rx="28" ry="38" />
          <ellipse cx="120" cy="116" rx="28" ry="38" />
          <ellipse cx="156" cy="122" rx="28" ry="38" />
          <circle cx="112" cy="110" r="4" fill={stroke} />
          <circle cx="128" cy="110" r="4" fill={stroke} />
        </g>
      );
    case 3:
      return (
        <g fill="none" stroke={stroke} strokeWidth="5">
          <circle cx="120" cy="120" r="46" strokeDasharray="12 8" strokeWidth="14" />
          <circle cx="120" cy="120" r="22" />
          <path d="M124 92 L108 124 L126 124 L114 150" strokeLinejoin="round" />
        </g>
      );
    default:
      return (
        <g fill="none" stroke={stroke} strokeWidth="5">
          <path d="M44 120 Q120 50 196 120 Q120 190 44 120 Z" />
          <circle cx="120" cy="120" r="26" />
          <circle cx="120" cy="120" r="10" fill={stroke} />
        </g>
      );
  }
}

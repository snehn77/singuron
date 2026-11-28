import type { CSSProperties } from "react";

/** Design tokens from the Singuron website wireframe. */
export const c = {
  bg: "#07080C",
  bgInner: "#0C0E13",
  panel: "#10131A",
  panelDeep: "#0B0D13",
  ink: "#ECEAE4",
  soft: "#C9CCD3",
  muted: "#9AA0AB",
  faint: "#7A8090",
  line: "#222733",
  lineStrong: "#3A404C",
  gold: "#F0B44C",
  goldLight: "#F7C873",
  goldPale: "#FFF4DA",
  coral: "#E0705A",
  blue: "#8FB8F0",
} as const;

export const serif = "'Instrument Serif', serif";
export const sans = "'IBM Plex Sans', sans-serif";
export const mono = "'IBM Plex Mono', monospace";

export const eyebrow: CSSProperties = {
  margin: "0 0 20px",
  fontFamily: mono,
  fontSize: 13,
  letterSpacing: "0.14em",
  color: c.muted,
};

export const container: CSSProperties = {
  maxWidth: 1240,
  margin: "0 auto",
};

export const primaryBtn: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: 48,
  padding: "0 22px",
  background: c.gold,
  color: c.bgInner,
  textDecoration: "none",
  fontWeight: 600,
  borderRadius: 2,
};

export const ghostBtn: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: 48,
  padding: "0 22px",
  border: `1px solid ${c.lineStrong}`,
  color: c.ink,
  textDecoration: "none",
  borderRadius: 2,
};

export const placeholder = (height: number): CSSProperties => ({
  border: `1px dashed ${c.lineStrong}`,
  height,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontFamily: mono,
  fontSize: 12,
  color: c.faint,
  textAlign: "center",
  padding: "0 12px",
});

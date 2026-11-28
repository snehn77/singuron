"use client";

import type { CSSProperties, FormEvent } from "react";
import { c, mono } from "./theme";

export const CONTACT_EMAIL = "asi.research.development@gmail.com";

const REASONS = [
  "Research collaboration",
  "Evaluating my agent",
  "Vertex agents",
  "Investing",
  "Joining the lab",
  "Something else",
];

const field: CSSProperties = {
  minHeight: 48,
  padding: "0 14px",
  background: c.panel,
  border: `1px solid ${c.lineStrong}`,
  color: c.ink,
  font: "inherit",
  borderRadius: 2,
};

const label: CSSProperties = { fontFamily: mono, fontSize: 12, color: c.muted };
const row: CSSProperties = { display: "flex", flexDirection: "column", gap: 6 };

/** The site is a static export with no backend, so Send opens the visitor's mail app with the message filled in. */
export function ContactForm() {
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") || "");
    const email = String(data.get("email") || "");
    const why = String(data.get("why") || "");
    const msg = String(data.get("message") || "");
    const subject = `${why}${name ? ` — ${name}` : ""}`;
    const body = `${msg}\n\n— ${name}${email ? ` <${email}>` : ""}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <form onSubmit={onSubmit} style={{ flex: "1 1 460px", display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={row}>
        <label htmlFor="c-name" style={label}>NAME</label>
        <input id="c-name" name="name" type="text" required style={field} />
      </div>
      <div style={row}>
        <label htmlFor="c-email" style={label}>EMAIL</label>
        <input id="c-email" name="email" type="email" required style={field} />
      </div>
      <div style={row}>
        <label htmlFor="c-why" style={label}>I&apos;M REACHING OUT ABOUT</label>
        <select id="c-why" name="why" style={field}>
          {REASONS.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </div>
      <div style={row}>
        <label htmlFor="c-msg" style={label}>MESSAGE</label>
        <textarea id="c-msg" name="message" rows={6} style={{ ...field, minHeight: 0, padding: "12px 14px", resize: "vertical" }} />
      </div>
      <button
        type="submit"
        style={{
          alignSelf: "flex-start",
          minHeight: 48,
          padding: "0 26px",
          background: c.gold,
          color: c.bgInner,
          border: 0,
          font: "inherit",
          fontWeight: 600,
          borderRadius: 2,
        }}
      >
        Send
      </button>
    </form>
  );
}

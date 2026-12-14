"use client";

import type { FormEvent } from "react";
import { EMAIL } from "./copy";
import s from "./ContactForm.module.css";

const REASONS = ["Research collaboration", "Evaluating my agent", "Vertex agents", "Investing", "Joining the lab", "Something else"];

/** There is no backend, so sending opens the visitor's mail app with everything filled in. */
export function ContactForm() {
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const get = (k: string) => String(d.get(k) ?? "");
    const subject = `${get("why")}: ${get("name")}`;
    const body = `${get("message")}\n\n${get("name")} <${get("email")}>`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };
  return (
    <form onSubmit={submit} className={s.form}>
      <label>Name<input name="name" autoComplete="name" required /></label>
      <label>Email<input name="email" type="email" autoComplete="email" required /></label>
      <label>
        I&apos;m reaching out about
        <select name="why">{REASONS.map((r) => <option key={r}>{r}</option>)}</select>
      </label>
      <label>Message<textarea name="message" rows={5} required /></label>
      <button type="submit">Open in your mail app</button>
    </form>
  );
}

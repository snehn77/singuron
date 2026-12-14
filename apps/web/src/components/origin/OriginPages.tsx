import Link from "next/link";
import { EMAIL, OPEN_PROBLEMS, PAPER, PIECES } from "./copy";
import { Figure } from "./Figures";
import { ContactForm } from "./ContactForm";
import { Stage } from "./Origin";
import s from "./Origin.module.css";

export function OriginResearch() {
  return (
    <Stage acts={["research", "open", "gate"]}>
      <section data-act className={s.research}>
        <div>
          <h1>Results, and the problems we haven&apos;t solved yet.</h1>
          <p>Everything we claim links to a paper you can read. Everything we haven&apos;t proven is listed below it.</p>
          <article>
            <p>June 2026</p>
            <h2 className={s.paper}>{PAPER.title}</h2>
            <p>{PAPER.meta}</p>
          </article>
          {PIECES.map((p) => (
            <article key={p.id}>
              <Figure id={p.id} />
              <h3>{p.title}</h3>
              <p>{p.body}</p>
            </article>
          ))}
        </div>
      </section>
      <section data-act className={s.open}>
        <div>
          <h2>What we haven&apos;t proven yet.</h2>
          <p>Each gap in the face is one of these.</p>
          <ul>{OPEN_PROBLEMS.map((o) => <li key={o}>{o}</li>)}</ul>
        </div>
      </section>
      <section data-act className={s.chapter}>
        <div>
          <h2>Put your agent through the Chamber.</h2>
          <p>The benchmark is open. Run it yourself, or ask us to run an evaluation for you. Public scores will appear here once there are some to show.</p>
          <Link href="/contact" className={s.button}>Request an evaluation</Link>
        </div>
      </section>
    </Stage>
  );
}

export function OriginJoin() {
  return (
    <Stage acts={["join"]}>
      <section data-act className={s.join}>
        <div>
          <h1>Climb with us.</h1>
          <p>We read everything. Tell us who you are and which step you care about.</p>
          <p><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
        </div>
        <ContactForm />
      </section>
    </Stage>
  );
}

import Link from "next/link";
import { agents, getAgentBySlug } from "@/lib/agents";
import { AGENTS, SHARED } from "./copy";
import s from "./Origin.module.css";
import v from "./Vertex.module.css";

/* Kept apart from the pages with artwork, so that visitors here never download it. */

export function Vertex() {
  return (
    <div className={`${s.page} ${v.page}`} data-ink data-plain>
      <main className={v.vertex}>
        <header className={v.intro}>
          <h1>The research, running in real agents.</h1>
          <p>Vertex agents are where we test the identity layer outside the lab. They run on your own API key, and your data stays yours. Both are early.</p>
        </header>
        {AGENTS.map((a, i) => (
          <article key={a.slug} className={v.agent}>
            <div>
              <h2>{a.name}</h2>
              <p>{a.body}</p>
              <ul>{getAgentBySlug(a.slug)?.features.map((f) => <li key={f.title}>{f.title}</li>)}</ul>
              <Link href={`/vertex/${a.slug}`}>{a.cta}</Link>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={a.src} width={a.w} height={a.h} alt={`${a.name} dashboard`} style={{ objectPosition: getAgentBySlug(a.slug)?.crop }} loading={i ? "lazy" : undefined} />
          </article>
        ))}
        <dl className={v.shared}>
          {SHARED.map((x) => (
            <div key={x.title}>
              <dt>{x.title}</dt>
              <dd>{x.body}</dd>
            </div>
          ))}
        </dl>
        <section className={v.ask}>
          <h2>Building an agent that has to stay on mandate? Let&apos;s test it.</h2>
          <Link href="/contact" className={s.button}>Talk to us</Link>
        </section>
      </main>
    </div>
  );
}

export function VertexAgent({ slug }: { slug: string }) {
  const a = getAgentBySlug(slug);
  if (!a) return null;
  const other = agents.find((x) => x.slug !== slug)!;
  return (
    <div className={`${s.page} ${v.page}`} data-ink data-plain>
      <main className={v.vertex}>
        <header className={v.intro}>
          <h1>{a.name}</h1>
          <p>{a.tagline}</p>
        </header>
        <section className={v.agent}>
          <div>
            <p>{a.summary}</p>
            {a.features.filter((f) => !f.shot).map((f) => (
              <div key={f.title} className={v.aside}>
                <h3>{f.title}</h3>
                <p>{f.body}</p>
              </div>
            ))}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={a.hero} alt={`${a.name}: ${a.heroLabel}`} style={{ objectPosition: a.crop }} />
        </section>
        {a.features.filter((f) => f.shot).map((f) => (
          <section key={f.title} className={v.agent}>
            <div>
              <h2>{f.title}</h2>
              <p>{f.body}</p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f.shot} alt={a.gallery.find((g) => g.src === f.shot)?.label ?? ""} style={{ objectPosition: f.crop ?? a.crop }} loading="lazy" />
          </section>
        ))}
        <section className={v.ask}>
          <h2>{other.name}</h2>
          <Link href={`/vertex/${other.slug}`} className={s.button}>Next agent</Link>
        </section>
      </main>
    </div>
  );
}

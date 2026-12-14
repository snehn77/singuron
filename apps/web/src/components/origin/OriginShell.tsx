"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { LogoMark } from "@/components/site/LogoMark";
import s from "./OriginShell.module.css";
import page from "./Origin.module.css";

const HOME = "/";
/** The story's chapters, then the pages that follow it. All are stops on one line. */
const CHAPTERS = [
  ["big-bang", "Big Bang"], ["atoms", "Atoms"], ["life", "Life"], ["mind", "A mind"], ["metacognition", "Metacognition"],
  ["machines", "AI"], ["mission", "Our mission"], ["singuron", "Singuron"], ["2147", "2147"],
];
const PAGES = [["research", "Research"], ["vertex", "Vertex"], ["contact", "Join us"]];
const FIRST_PAGE = CHAPTERS.length + 1;

/** How far down the page you are, counted in sections. */
function chapter() {
  let at = 0;
  document.querySelectorAll<HTMLElement>("[data-act]").forEach((el, i) => {
    const r = el.getBoundingClientRect();
    if (r.top <= 2) at = i + Math.min(0.999, -Math.min(0, r.top) / r.height);
  });
  return at;
}

/** `lost` is for pages that are not on the line: not found, and errors. */
export function OriginShell({ font, lost = false, children }: { font: string; lost?: boolean; children: ReactNode }) {
  const path = usePathname(), home = path === HOME && !lost;
  const here = lost ? -1 : PAGES.findIndex(([id]) => path.split("/")[1] === id);
  const list = useRef<HTMLOListElement>(null), light = useRef<HTMLSpanElement>(null), body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (lost) return;
    const ol = list.current!, items = Array.from(ol.children) as HTMLElement[];
    const y = (i: number) => items[i].offsetTop + items[i].offsetHeight / 2;
    let raf = 0;
    const set = () => {
      raf = 0;
      let at: number;
      if (home) at = chapter();
      else {
        // On a page, the light sets off toward the next stop as you read.
        const el = document.documentElement, room = el.scrollHeight - window.innerHeight;
        at = FIRST_PAGE + here + (here < PAGES.length - 1 && room > 0 ? 0.7 * Math.min(1, window.scrollY / room) : 0);
      }
      const i = Math.min(items.length - 1, Math.floor(at)), next = Math.min(items.length - 1, i + 1);
      // The story ends between 2147 and the pages: today.
      const top = home && at >= FIRST_PAGE ? (y(FIRST_PAGE - 1) + y(FIRST_PAGE)) / 2 : home && i === FIRST_PAGE - 1 ? y(i) + (at - i) * (y(next) - y(i)) * 0.5 : y(i) + (at - i) * (y(next) - y(i));
      light.current!.style.transform = `translateY(${top}px)`;
      ol.style.setProperty("--done", `${top}px`);
      items.forEach((li, n) => li.toggleAttribute("data-on", home ? n === i && at < FIRST_PAGE : n === FIRST_PAGE + here));
    };
    const ask = () => (raf ||= requestAnimationFrame(set));
    set();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, [home, here, lost, path]);

  /** Within the story a stop is a cut, not a ride past everything in between. */
  const jump = (e: MouseEvent, id: string) => {
    if (!home || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const el = document.getElementById(id)!;
    window.scrollTo({ top: id === "singularity" ? 0 : el.getBoundingClientRect().top + window.scrollY + (id === "mission" ? window.innerHeight * 0.5 : 1), behavior: "instant" });
    window.history.replaceState(null, "", id === "singularity" ? HOME : `#${id}`);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) body.current!.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: "ease-out" });
  };

  return (
    <div className={`${font} ${page.shell}`}>
      <header className={s.bar}>
        <Link href={HOME} className={s.brand} onClick={(e) => jump(e, "singularity")}><LogoMark size={30} title="" /> Singuron</Link>
        <nav aria-label="Pages">
          {PAGES.map(([id, label], i) => <Link key={id} href={`/${id}`} aria-current={i === here ? "page" : undefined}>{label}</Link>)}
        </nav>
      </header>
      <nav className={s.rail} aria-label="Main">
        <ol ref={list}>
          <li data-big><Link href={HOME} onClick={(e) => jump(e, "singularity")} aria-current={home ? "page" : undefined}>Story</Link></li>
          {CHAPTERS.map(([id, label]) => <li key={id}><Link href={`/#${id}`} onClick={(e) => jump(e, id)}>{label}</Link></li>)}
          {PAGES.map(([id, label], i) => <li key={id} data-big><Link href={`/${id}`} aria-current={i === here ? "page" : undefined}>{label}</Link></li>)}
        </ol>
        {!lost && <span ref={light} className={s.light} aria-hidden />}
      </nav>
      <div ref={body}>{children}</div>
    </div>
  );
}

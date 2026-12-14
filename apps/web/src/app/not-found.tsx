import Link from "next/link";
import { OriginFrame } from "@/components/origin/OriginFrame";
import { Stage } from "@/components/origin/Origin";
import s from "@/components/origin/Origin.module.css";

export const metadata = { title: "Page not found — Singuron" };

export default function NotFound() {
  return (
    <OriginFrame lost>
      <Stage acts={["end"]}>
        <section data-act className={s.closing}>
          <h1>This page drifted away.</h1>
          <p>It does not exist, or it never did.</p>
          <Link href="/" className={s.button}>Back to home</Link>
        </section>
      </Stage>
    </OriginFrame>
  );
}

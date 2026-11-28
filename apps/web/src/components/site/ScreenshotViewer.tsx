"use client";

import { useState } from "react";
import type { Shot } from "@/lib/agents";
import { c, mono } from "./theme";

/** A dark app-window frame showing one screenshot, with thumbnails to switch between them. */
export function ScreenshotViewer({ shots }: { shots: Shot[] }) {
  const [active, setActive] = useState(0);
  const shot = shots[active];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <figure
        style={{
          margin: 0,
          overflow: "hidden",
          border: `1px solid ${c.lineStrong}`,
          background: "#0d0d10",
          boxShadow: "0 20px 60px rgba(0,0,0,0.45)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "9px 14px",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
            background: "#15171D",
          }}
        >
          <span style={{ width: 9, height: 9, borderRadius: "50%", background: "#3A404C" }} />
          <span style={{ width: 9, height: 9, borderRadius: "50%", background: "#3A404C" }} />
          <span style={{ width: 9, height: 9, borderRadius: "50%", background: "#3A404C" }} />
          <span
            style={{
              marginLeft: 10,
              fontFamily: mono,
              fontSize: 11,
              letterSpacing: "0.08em",
              color: c.faint,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {shot.label}
          </span>
        </div>
        <div style={{ aspectRatio: "16 / 10", width: "100%", overflow: "hidden" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={shot.src}
            src={shot.src}
            alt={shot.label}
            loading="lazy"
            style={{
              display: "block",
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "left top",
              animation: "h-rise .4s ease-out both",
            }}
          />
        </div>
      </figure>

      {shots.length > 1 && (
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${shots.length}, minmax(0, 1fr))`, gap: 8 }}>
          {shots.map((s, i) => {
            const on = i === active;
            return (
              <button
                key={s.src}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show screenshot: ${s.label}`}
                aria-pressed={on}
                title={s.label}
                style={{
                  padding: 0,
                  aspectRatio: "16 / 10",
                  overflow: "hidden",
                  background: "#0d0d10",
                  border: `1px solid ${on ? c.gold : c.line}`,
                  opacity: on ? 1 : 0.55,
                  transition: "opacity .2s ease, border-color .2s ease",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={s.src}
                  alt=""
                  loading="lazy"
                  style={{ display: "block", width: "100%", height: "100%", objectFit: "cover", objectPosition: "left top" }}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

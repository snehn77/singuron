import type { CSSProperties } from "react";

/**
 * The Singuron mark (orbital swoosh pierced by the vertical axis), from the brand logo.
 * Rendered as a CSS mask over a solid colour, so it can be any colour at any size.
 * Source art: /public/brand/singuron-mark.png (white on transparent).
 */
const MARK_RATIO = 1316 / 1350; // width / height of the source art
const LOGO_RATIO = 1581 / 1366;

function masked(src: string, width: number, height: number, color: string, extra?: CSSProperties): CSSProperties {
  return {
    display: "block",
    flex: "none",
    width,
    height,
    backgroundColor: color,
    WebkitMaskImage: `url(${src})`,
    maskImage: `url(${src})`,
    WebkitMaskSize: "contain",
    maskSize: "contain",
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
    WebkitMaskPosition: "center",
    maskPosition: "center",
    ...extra,
  };
}

/** The mark on its own. `size` is the height in px. */
export function LogoMark({
  size = 28,
  color = "currentColor",
  title = "Singuron",
  spin = false,
  style,
}: {
  size?: number;
  color?: string;
  title?: string;
  /** Slowly turn the orbit around the axis. */
  spin?: boolean;
  style?: CSSProperties;
}) {
  return (
    <span
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
      style={masked("/brand/singuron-mark.png", Math.round(size * MARK_RATIO), size, color, {
        ...(spin ? { animation: "logo-orbit 9s ease-in-out infinite" } : null),
        ...style,
      })}
    />
  );
}

/** The full lockup: mark with the SINGURON wordmark. `size` is the height in px. */
export function LogoLockup({ size = 120, color = "currentColor", style }: { size?: number; color?: string; style?: CSSProperties }) {
  return (
    <span
      role="img"
      aria-label="Singuron"
      style={masked("/brand/singuron-logo.png", Math.round(size * LOGO_RATIO), size, color, style)}
    />
  );
}

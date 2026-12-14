import type { CSSProperties } from "react";

/**
 * The Singuron mark (orbital swoosh pierced by the vertical axis), from the brand logo.
 * Rendered as a CSS mask over a solid colour, so it can be any colour at any size.
 * Source art: /public/brand/singuron-mark.png (white on transparent).
 */
const MARK_RATIO = 1316 / 1350; // width / height of the source art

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
  style,
}: {
  size?: number;
  color?: string;
  title?: string;
  style?: CSSProperties;
}) {
  return (
    <span
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
      style={masked("/brand/singuron-mark.png", Math.round(size * MARK_RATIO), size, color, style)}
    />
  );
}

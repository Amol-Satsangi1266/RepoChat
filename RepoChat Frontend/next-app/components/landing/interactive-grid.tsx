"use client";

import { useEffect, useRef } from "react";

// Background grid that reacts to the mouse:
//  1. the whole grid drifts a few pixels toward the cursor (parallax)
//  2. a soft "spotlight" lights up the grid lines in the theme color under the cursor
// It writes CSS variables straight onto the element (no React state), so moving
// the mouse never re-renders the page.
const GRID_SIZE = 48; // px between lines
const MAX_SHIFT = 12; // max px the grid drifts

const gridLines = (color: string) =>
  `linear-gradient(to right, ${color} 1px, transparent 1px),` +
  `linear-gradient(to bottom, ${color} 1px, transparent 1px)`;

export function InteractiveGrid() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Respect users who turned off animations in their OS settings.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // -1 .. 1 from the centre of the screen
        const nx = (e.clientX / window.innerWidth) * 2 - 1;
        const ny = (e.clientY / window.innerHeight) * 2 - 1;
        el.style.setProperty("--mx", `${e.clientX}px`);
        el.style.setProperty("--my", `${e.clientY}px`);
        el.style.setProperty("--shift-x", `${nx * MAX_SHIFT}px`);
        el.style.setProperty("--shift-y", `${ny * MAX_SHIFT}px`);
        el.style.setProperty("--spot", "1");
      });
    };
    const onLeave = () => el.style.setProperty("--spot", "0");

    window.addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const layer: React.CSSProperties = {
    position: "absolute",
    inset: -MAX_SHIFT * 2, // bigger than the screen so edges never show while drifting
    backgroundSize: `${GRID_SIZE}px ${GRID_SIZE}px`,
    transform: "translate3d(var(--shift-x, 0px), var(--shift-y, 0px), 0)",
    transition: "transform 400ms ease-out",
  };

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden [mask-image:radial-gradient(ellipse_at_top,black_40%,transparent_85%)]"
    >
      {/* base grid in the normal border color */}
      <div style={{ ...layer, backgroundImage: gridLines("var(--border)") }} />

      {/* same grid in the theme color, only visible in a circle around the cursor */}
      <div
        style={{
          ...layer,
          backgroundImage: gridLines("color-mix(in oklch, var(--primary) 70%, transparent)"),
          opacity: "var(--spot, 0)",
          transition: "transform 400ms ease-out, opacity 300ms ease-out",
          // the mask is in screen coordinates, so offset it by the layer's inset
          maskImage: `radial-gradient(220px circle at calc(var(--mx, -999px) + ${MAX_SHIFT * 2}px) calc(var(--my, -999px) + ${MAX_SHIFT * 2}px), black, transparent 70%)`,
        }}
      />
    </div>
  );
}

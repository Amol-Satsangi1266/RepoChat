"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

// Falling streams of code tokens drawn on a <canvas>, in the theme's primary color.
// Canvas instead of DOM elements: hundreds of moving words stay smooth.
// TEST FEATURE: to remove it, delete <CodeRain /> from app/page.tsx and this file.

// Tokens from lots of languages: Java, TS/JS, Python, Go, Rust, C/C++, SQL, shell...
const TOKENS = [
  // Java / Spring
  "public", "class", "@Service", "@Autowired", "@RestController", "@GetMapping",
  "@Transactional", "void", "final", "static", "extends", "implements", "List<T>",
  "Optional<>", "throws", "new", "this", "super", "@Override", "record",
  // TypeScript / JavaScript / React
  "const", "let", "=>", "async", "await", "export", "import", "useState()",
  "useEffect", "interface", "type", "Promise<T>", "?.", "??", "===", "...props",
  "<div/>", "fetch()", "JSON.parse", "map()", "filter()",
  // Python
  "def", "lambda", "self", "yield", "None", "elif", "__init__", "import numpy",
  "with open()", "print()", "[x for x in]",
  // Go / Rust / C / C++
  "func", "go", "chan", ":=", "defer", "fn", "impl", "mut", "&str", "match",
  "Vec<T>", "unwrap()", "#include", "int main()", "std::", "nullptr", "->",
  "malloc()", "struct", "enum", "trait",
  // SQL / shell / misc
  "SELECT *", "FROM", "JOIN", "WHERE", "GROUP BY", "git commit", "git push",
  "npm i", "docker up", "sudo", "grep", "| xargs", "0x1F", "{ }", "( )", "[ ]",
  "</>", "&&", "||", "++", "!=", "<=", ";", "0101", "null", "true", "false",
  "return", "if", "else", "for", "while", "try", "catch", "throw",
];

// Two layers give a sense of depth: far = small, dim, slow; near = big, bright, fast.
const LAYERS = [
  { fontSize: 11, lineHeight: 18, columnWidth: 70, speed: [0.3, 0.6], alpha: 0.4 },
  { fontSize: 14, lineHeight: 24, columnWidth: 120, speed: [0.6, 1.2], alpha: 0.7 },
] as const;

type Stream = {
  x: number;
  y: number; // y of the newest (bottom) token
  speed: number; // px per frame at 60fps
  tokens: string[];
  layer: number;
};

const pick = () => TOKENS[Math.floor(Math.random() * TOKENS.length)];

function makeStream(x: number, layer: number, height: number, startAbove: boolean): Stream {
  const { speed } = LAYERS[layer];
  const length = 6 + Math.floor(Math.random() * 10);
  return {
    x,
    layer,
    y: startAbove ? -Math.random() * height * 0.5 : Math.random() * height,
    speed: speed[0] + Math.random() * (speed[1] - speed[0]),
    tokens: Array.from({ length }, pick),
  };
}

export function CodeRain({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let streams: Stream[] = [];
    let color = "";
    let frame = 0;
    let last = performance.now();

    // Read the theme's green from the page, so it follows light/dark mode.
    // --sidebar-primary is the brighter emerald in dark mode (--primary is quite dim there).
    const readColor = () => {
      const styles = getComputedStyle(document.documentElement);
      color =
        styles.getPropertyValue("--sidebar-primary").trim() ||
        styles.getPropertyValue("--primary").trim() ||
        "#10b981";
    };

    // Match the canvas to its box (and the screen's pixel density).
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      streams = LAYERS.flatMap((l, layer) => {
        const columns = Math.ceil(width / l.columnWidth) + 1;
        // far layer is shifted half a column so the two layers interleave
        const offset = layer === 0 ? l.columnWidth / 2 : 0;
        return Array.from({ length: columns }, (_, i) =>
          makeStream(i * l.columnWidth + offset + Math.random() * 20, layer, height, false)
        );
      });
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      for (const s of streams) {
        const l = LAYERS[s.layer];
        ctx.font = `${l.fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        s.tokens.forEach((token, i) => {
          // newest token (last in the array) is brightest and glows; older ones fade
          const age = s.tokens.length - 1 - i;
          const fade = age === 0 ? 1 : Math.max(0.08, 0.7 - age * 0.06);
          ctx.globalAlpha = fade * l.alpha;
          ctx.shadowBlur = age === 0 ? 8 : 0;
          ctx.fillText(token, s.x, s.y - age * l.lineHeight);
        });
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 16.67, 3); // frame-rate independent speed
      last = now;
      for (const s of streams) {
        const lineHeight = LAYERS[s.layer].lineHeight;
        const before = Math.floor(s.y / lineHeight);
        s.y += s.speed * dt;
        // every time it moves down one line, add a new token and drop the oldest
        if (Math.floor(s.y / lineHeight) !== before) {
          s.tokens.push(pick());
          s.tokens.shift();
        }
        // fully off the bottom: restart above the top
        if (s.y - s.tokens.length * lineHeight > height) {
          Object.assign(s, makeStream(s.x, s.layer, height, true));
        }
      }
      draw();
      frame = requestAnimationFrame(tick);
    };

    readColor();
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    // next-themes switches dark mode by changing <html class="...">
    const themeObserver = new MutationObserver(() => {
      readColor();
      draw();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(); // still frame only
    } else {
      frame = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      themeObserver.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none h-full w-full",
        // fade out toward the bottom so it blends into the page
        "[mask-image:linear-gradient(to_bottom,black_0%,black_45%,transparent_100%)]",
        className
      )}
    />
  );
}

"use client";

import { useEffect, useState } from "react";
import {
  Check,
  FolderGit2,
  Gauge,
  Layers,
  Network,
  Quote,
  Search,
  type LucideIcon,
} from "lucide-react";

import { LanguageIcon } from "@/components/icons/language-icon";
import { cn } from "@/lib/utils";

// Features section: list on the left, an animated "clip" for the selected
// feature on the right. It auto-advances every 4 seconds, and clicking a
// feature jumps to it (the 4-second timer restarts from there).

const DURATION = 4000; // ms each feature stays selected

// Returns false on the first render and true a moment later. Toggling a CSS
// value from "before" to "after" this way makes its `transition` play.
// Each visual is re-mounted (via `key`) when selected, so it replays.
function useStarted(delay = 50) {
  const [started, setStarted] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setStarted(true), delay);
    return () => clearTimeout(id);
  }, [delay]);
  return started;
}

/* ---------- 1. Connect GitHub: repos appear, one gets indexed ---------- */
function ConnectVisual() {
  const started = useStarted(400);
  const repos = [
    { name: "repochat", lang: "Java" },
    { name: "portfolio-site", lang: "TypeScript" },
    { name: "ml-notebooks", lang: "Python" },
    { name: "shop-api", lang: "Go" },
  ];
  return (
    <div className="flex flex-col gap-2">
      {repos.map((r, i) => (
        <div
          key={r.name}
          className="flex animate-in items-center gap-3 rounded-xl border bg-background px-4 py-3 fade-in slide-in-from-right-4"
          style={{ animationDelay: `${i * 150}ms`, animationFillMode: "both" }}
        >
          <FolderGit2 className="size-4 text-muted-foreground" />
          <span className="font-mono text-sm">{r.name}</span>
          <span className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground">
            <LanguageIcon language={r.lang} className="size-2.5" />
            {r.lang}
          </span>
          {i === 0 && (
            <span className="ml-3 w-24">
              <span className="block h-1.5 overflow-hidden rounded-full bg-muted">
                <span
                  className="block h-full rounded-full bg-primary transition-[width] duration-[1800ms] ease-out"
                  style={{ width: started ? "100%" : "0%" }}
                />
              </span>
            </span>
          )}
        </div>
      ))}
      <p
        className={cn(
          "mt-2 flex items-center gap-1.5 text-xs text-primary transition-opacity delay-[1900ms] duration-500",
          started ? "opacity-100" : "opacity-0"
        )}
      >
        <Check className="size-3.5" /> repochat indexed · 1,284 chunks
      </p>
    </div>
  );
}

/* ---------- 2. Structure-aware chunks: code split by method ---------- */
function ChunksVisual() {
  const lines = [
    "public class OrderService {",
    "",
    "  public Order place(Cart cart) {",
    "    validate(cart);",
    "    return orders.save(cart.toOrder());",
    "  }",
    "",
    "  private void validate(Cart cart) {",
    "    if (cart.isEmpty())",
    "      throw new BadRequestException();",
    "  }",
    "}",
  ];
  // [first line, last line, label] (0-based, inclusive)
  const chunks: [number, number, string][] = [
    [2, 5, "chunk 1 · place() · L3–6"],
    [7, 10, "chunk 2 · validate() · L8–11"],
  ];
  return (
    <div className="relative rounded-xl border bg-background p-4 font-mono text-xs leading-6">
      {chunks.map(([from, to, label], i) => (
        <div
          key={label}
          className="absolute right-3 left-3 animate-in rounded-lg border border-primary/50 bg-primary/10 fade-in zoom-in-95 duration-500"
          style={{
            top: `calc(1rem + ${from} * 1.5rem)`,
            height: `calc(${to - from + 1} * 1.5rem)`,
            animationDelay: `${400 + i * 700}ms`,
            animationFillMode: "both",
          }}
        >
          <span className="absolute -top-2.5 right-2 rounded bg-primary px-1.5 text-[10px] leading-5 text-primary-foreground">
            {label}
          </span>
        </div>
      ))}
      {lines.map((line, i) => (
        <div key={i} className="relative flex gap-4 whitespace-pre">
          <span className="w-4 text-right text-muted-foreground/60">{i + 1}</span>
          <span>{line}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------- 3. Hybrid retrieval: vector + keyword scores merge ---------- */
function HybridVisual() {
  const started = useStarted(400);
  const results = [
    { file: "PaymentService.java", vector: 82, keyword: 95 },
    { file: "CheckoutController.java", vector: 76, keyword: 64 },
    { file: "RetryJob.java", vector: 41, keyword: 88 },
  ];
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 rounded-xl border bg-background px-4 py-3 text-sm">
        <Search className="size-4 text-muted-foreground" />
        <span className="font-mono">who calls PaymentService.charge()?</span>
      </div>
      <div className="flex gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-primary" /> vector (meaning)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-sky-500" /> BM25 (exact words)
        </span>
      </div>
      {results.map((r, i) => (
        <div
          key={r.file}
          className="animate-in rounded-xl border bg-background p-3 fade-in slide-in-from-bottom-2"
          style={{ animationDelay: `${i * 200}ms`, animationFillMode: "both" }}
        >
          <div className="mb-2 flex justify-between font-mono text-xs">
            <span>{r.file}</span>
            <span className="text-muted-foreground">#{i + 1}</span>
          </div>
          {[
            { value: r.vector, color: "bg-primary" },
            { value: r.keyword, color: "bg-sky-500" },
          ].map((bar, j) => (
            <div key={j} className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
              <div
                className={cn("h-full rounded-full transition-[width] duration-1000 ease-out", bar.color)}
                style={{
                  width: started ? `${bar.value}%` : "0%",
                  transitionDelay: `${300 + i * 200 + j * 150}ms`,
                }}
              />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/* ---------- 4. Dependency graph: edges draw out from the hit ---------- */
function GraphVisual() {
  const started = useStarted(300);
  const center = { x: 200, y: 130, label: "OrderService" };
  const nodes = [
    { x: 70, y: 50, label: "CheckoutController" },
    { x: 330, y: 50, label: "PaymentService" },
    { x: 60, y: 215, label: "OrderRepository" },
    { x: 340, y: 215, label: "Cart" },
  ];
  return (
    <div className="rounded-xl border bg-background p-2">
      <svg viewBox="0 0 400 260" className="w-full">
        {nodes.map((n, i) => {
          const length = Math.hypot(n.x - center.x, n.y - center.y);
          return (
            <line
              key={n.label}
              x1={center.x}
              y1={center.y}
              x2={n.x}
              y2={n.y}
              className="stroke-primary"
              strokeWidth={2}
              strokeDasharray={length}
              style={{
                strokeDashoffset: started ? 0 : length,
                transition: `stroke-dashoffset 700ms ease-out ${400 + i * 400}ms`,
              }}
            />
          );
        })}
        {[center, ...nodes].map((n, i) => (
          <g
            key={n.label}
            style={{
              opacity: started || i === 0 ? 1 : 0,
              transition: `opacity 400ms ease-out ${i === 0 ? 0 : 700 + (i - 1) * 400}ms`,
            }}
          >
            <rect
              x={n.x - 62}
              y={n.y - 15}
              width={124}
              height={30}
              rx={10}
              className={i === 0 ? "fill-primary" : "fill-card stroke-border"}
            />
            <text
              x={n.x}
              y={n.y + 4}
              textAnchor="middle"
              className={cn("font-mono text-[10px]", i === 0 ? "fill-primary-foreground" : "fill-foreground")}
            >
              {n.label}
            </text>
          </g>
        ))}
      </svg>
      <p className="px-2 pb-1 text-center text-xs text-muted-foreground">
        The search hit <span className="text-primary">OrderService</span>, so its callers and
        dependencies come along too.
      </p>
    </div>
  );
}

/* ---------- 5. Cited answers: a citation opens the exact line ---------- */
function CitedVisual() {
  const started = useStarted(1000);
  return (
    <div className="flex flex-col gap-3">
      <div className="animate-in rounded-2xl rounded-bl-sm bg-muted px-4 py-3 text-sm fade-in slide-in-from-bottom-2">
        Orders are validated in <code className="font-mono">OrderService.validate()</code>,
        which throws <code className="font-mono">BadRequestException</code> for an empty cart.
        <div className="mt-3">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-xs transition-colors duration-300",
              started ? "border-primary bg-primary/10 text-primary" : "bg-background"
            )}
          >
            <Quote className="size-3" /> OrderService.java:9
          </span>
        </div>
      </div>
      <div
        className={cn(
          "rounded-xl border bg-background p-3 font-mono text-xs leading-6 transition-all duration-500",
          started ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
        )}
      >
        <div className="mb-1 text-[10px] text-muted-foreground">OrderService.java</div>
        {[
          [8, "  private void validate(Cart cart) {"],
          [9, "    if (cart.isEmpty())"],
          [10, "      throw new BadRequestException();"],
        ].map(([n, code]) => (
          <div
            key={n}
            className={cn(
              "flex gap-4 rounded px-1 whitespace-pre",
              n === 9 && "bg-primary/15 ring-1 ring-primary/40"
            )}
          >
            <span className="w-4 text-right text-muted-foreground/60">{n}</span>
            <span>{code}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- 6. Measured: RepoChat vs plain RAG baseline ---------- */
function MeasuredVisual() {
  const started = useStarted(300);
  // Illustrative numbers for the demo, not real results.
  const metrics = [
    { name: "Precision@5", baseline: 52, ours: 78 },
    { name: "Citation accuracy", baseline: 61, ours: 90 },
    { name: "Correct answers", baseline: 58, ours: 81 },
  ];
  return (
    <div className="flex flex-col gap-5 rounded-xl border bg-background p-5">
      <div className="flex gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-muted-foreground/40" /> plain RAG
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-primary" /> RepoChat
        </span>
      </div>
      {metrics.map((m, i) => (
        <div key={m.name} className="flex flex-col gap-1.5">
          <span className="text-xs">{m.name}</span>
          {[
            { value: m.baseline, color: "bg-muted-foreground/40" },
            { value: m.ours, color: "bg-primary" },
          ].map((bar, j) => (
            <div key={j} className="flex items-center gap-2">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className={cn("h-full rounded-full transition-[width] duration-1000 ease-out", bar.color)}
                  style={{
                    width: started ? `${bar.value}%` : "0%",
                    transitionDelay: `${i * 250 + j * 150}ms`,
                  }}
                />
              </div>
              <span className="w-8 text-right font-mono text-[10px] text-muted-foreground">
                {bar.value}%
              </span>
            </div>
          ))}
        </div>
      ))}
      <p className="text-[10px] text-muted-foreground">Example numbers for illustration.</p>
    </div>
  );
}

type Feature = {
  icon: LucideIcon;
  title: string;
  text: string;
  Visual: () => React.ReactElement;
};

const FEATURES: Feature[] = [
  {
    icon: FolderGit2,
    title: "Connect GitHub",
    text: "Sign in with GitHub and pick any of your repositories to index.",
    Visual: ConnectVisual,
  },
  {
    icon: Layers,
    title: "Structure-aware chunks",
    text: "Code is split along real boundaries like methods and classes, with file paths and line numbers kept.",
    Visual: ChunksVisual,
  },
  {
    icon: Search,
    title: "Hybrid retrieval",
    text: "Vector search finds code by meaning, BM25 finds exact names. RepoChat combines both.",
    Visual: HybridVisual,
  },
  {
    icon: Network,
    title: "Dependency graph",
    text: "Pulls in related classes and callers, not just the closest-looking snippet.",
    Visual: GraphVisual,
  },
  {
    icon: Quote,
    title: "Cited answers",
    text: "Every answer points to file:line sources you can open and check.",
    Visual: CitedVisual,
  },
  {
    icon: Gauge,
    title: "Measured, not guessed",
    text: "Evaluated against a plain RAG baseline on precision, citations and hallucinations.",
    Visual: MeasuredVisual,
  },
];

export function FeatureShowcase() {
  const [active, setActive] = useState(0);

  // Move to the next feature every DURATION ms. Because `active` is a
  // dependency, clicking a feature also restarts the timer.
  useEffect(() => {
    const id = setTimeout(() => setActive((i) => (i + 1) % FEATURES.length), DURATION);
    return () => clearTimeout(id);
  }, [active]);

  const { Visual } = FEATURES[active];

  return (
    <div
      className="grid items-start gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      {/* left: feature list */}
      <ul className="flex flex-col gap-2">
        {FEATURES.map(({ icon: Icon, title, text }, i) => {
          const isActive = i === active;
          return (
            <li key={title}>
              <button
                type="button"
                onClick={() => setActive(i)}
                className={cn(
                  "group relative w-full overflow-hidden rounded-2xl border p-4 text-left transition-all duration-300",
                  isActive
                    ? "border-primary/40 bg-card shadow-lg shadow-primary/5"
                    : "border-transparent hover:bg-card/60"
                )}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-xl transition-colors",
                      isActive ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"
                    )}
                  >
                    <Icon className="size-5" />
                  </div>
                  <div>
                    <h3 className="font-medium">{title}</h3>
                    {/* description only expands for the active feature */}
                    <div
                      className={cn(
                        "grid transition-all duration-300",
                        isActive ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      )}
                    >
                      <p className="overflow-hidden pt-1 text-sm text-muted-foreground">{text}</p>
                    </div>
                  </div>
                </div>

              </button>
            </li>
          );
        })}
      </ul>

      {/* right: the "video" for the selected feature */}
      <div className="relative lg:sticky lg:top-24">
        <div className="absolute -inset-4 -z-10 rounded-3xl bg-primary/10 blur-3xl" />
        <div className="overflow-hidden rounded-2xl border bg-card shadow-xl">
          <div className="flex items-center gap-2 border-b px-4 py-3">
            <span className="size-2.5 rounded-full bg-red-400" />
            <span className="size-2.5 rounded-full bg-yellow-400" />
            <span className="size-2.5 rounded-full bg-green-400" />
            <span className="ml-2 font-mono text-xs text-muted-foreground">
              {FEATURES[active].title}
            </span>
          </div>
          {/* key={active} remounts the visual, so its animation plays from the start */}
          <div key={active} className="min-h-96 animate-in p-5 fade-in duration-500">
            <Visual />
          </div>
        </div>
      </div>

    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

// Fades + slides its children up the first time they scroll into view.
// `delay` (ms) lets a row of cards appear one after another.
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect(); // only animate once
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        visible
          ? "animate-in fade-in slide-in-from-bottom-6 duration-700 motion-reduce:animate-none"
          : "opacity-0 motion-reduce:opacity-100",
        className
      )}
      style={{ animationDelay: `${delay}ms`, animationFillMode: "both" }}
    >
      {children}
    </div>
  );
}

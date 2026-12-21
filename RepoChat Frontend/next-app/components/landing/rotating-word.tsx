"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

// Cycles through `words`, sliding each new one up into place.
// Changing the `key` makes React mount a fresh <span>, which replays the animation.
export function RotatingWord({
  words,
  interval = 2500,
  className,
}: {
  words: string[];
  interval?: number;
  className?: string;
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % words.length), interval);
    return () => clearInterval(id);
  }, [words.length, interval]);

  return (
    <span className="relative -mb-2 inline-block overflow-hidden pb-2 align-bottom">
      <span
        key={index}
        className={cn(
          "inline-block animate-in fade-in slide-in-from-bottom-6 duration-500",
          className
        )}
      >
        {words[index]}
      </span>
    </span>
  );
}

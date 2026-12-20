import type { SVGProps } from "react";

// RepoChat logo: a chat bubble with code brackets inside.
// Uses currentColor, so color it with a text class, e.g. className="size-6 text-primary".
export function RepoChatIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {/* chat bubble */}
      <path d="M21 12a8 8 0 0 1-11.8 7.04L4 20l1.1-4.2A8 8 0 1 1 21 12Z" />
      {/* < / > */}
      <path d="m10 9.5-2.5 2.5 2.5 2.5" />
      <path d="m14 9.5 2.5 2.5-2.5 2.5" />
    </svg>
  );
}

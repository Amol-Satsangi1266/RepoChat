import { cn } from "@/lib/utils";

// GitHub's colors for common languages (from github/linguist).
const LANGUAGE_COLORS: Record<string, string> = {
  Java: "#b07219",
  Kotlin: "#A97BFF",
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572A5",
  Go: "#00ADD8",
  Rust: "#dea584",
  "C++": "#f34b7d",
  C: "#555555",
  "C#": "#178600",
  Ruby: "#701516",
  PHP: "#4F5D95",
  Swift: "#F05138",
  Dart: "#00B4AB",
  HTML: "#e34c26",
  CSS: "#663399",
  Shell: "#89e051",
  "Jupyter Notebook": "#DA5B0B",
};

const FALLBACK_COLOR = "#8b8b8b";

// The small colored dot GitHub shows next to a repo's main language.
// Usage: <LanguageIcon language={repo.language} /> {repo.language}
export function LanguageIcon({
  language,
  className,
}: {
  language: string | null | undefined;
  className?: string;
}) {
  const color = (language && LANGUAGE_COLORS[language]) || FALLBACK_COLOR;

  return (
    <span
      aria-hidden="true"
      className={cn("inline-block size-3 shrink-0 rounded-full", className)}
      style={{ backgroundColor: color }}
    />
  );
}

// Short text for the tile. Languages not listed use their first two letters.
const SHORT_NAMES: Record<string, string> = {
  Java: "Jv",
  Kotlin: "Kt",
  TypeScript: "TS",
  JavaScript: "JS",
  Python: "Py",
  Rust: "Rs",
  "C++": "C++",
  "C#": "C#",
  Ruby: "Rb",
  PHP: "PHP",
  HTML: "<>",
  CSS: "#",
  Shell: "$_",
  "Jupyter Notebook": "Nb",
};

// Bright backgrounds that need dark text to stay readable.
const LIGHT_COLORS = ["JavaScript", "Kotlin", "Go", "Rust", "C++", "Swift", "Dart", "Shell"];

// The solid colored square at the top of a repo card, e.g. a yellow "JS".
export function LanguageTile({
  language,
  className,
}: {
  language: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-bold",
        LIGHT_COLORS.includes(language) ? "text-black" : "text-white",
        className
      )}
      style={{ backgroundColor: LANGUAGE_COLORS[language] ?? "#5f6b65" }}
    >
      {SHORT_NAMES[language] ?? language.slice(0, 2)}
    </span>
  );
}

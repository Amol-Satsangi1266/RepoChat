import Link from "next/link";
import { ArrowRight, MessageSquareText } from "lucide-react";

import { GitHubIcon } from "@/components/icons/github-icon";
import { ChatDemo } from "@/components/landing/chat-demo";
import { CodeRain } from "@/components/landing/code-rain";
import { FeatureShowcase } from "@/components/landing/feature-showcase";
import { InteractiveGrid } from "@/components/landing/interactive-grid";
import { Reveal } from "@/components/landing/reveal";
import { RotatingWord } from "@/components/landing/rotating-word";
import { BrandMark } from "@/components/layout/app-shell";
import { buttonVariants } from "@/components/ui/button";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { cn } from "@/lib/utils";

// Public landing page at "/". It's a Server Component (no "use client"),
// so it renders to plain HTML on the server: fast and SEO friendly.
// "Get started" goes to /dashboard; proxy.ts sends logged-out users to /login.

const STEPS = [
  { title: "Sign in", text: "Log in with your GitHub account." },
  { title: "Index a repo", text: "Choose a repository and let RepoChat read it." },
  { title: "Ask anything", text: "Ask about the code and get cited answers." },
];

function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b bg-background/70 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <BrandMark />
        <div className="flex items-center gap-2">
          <ModeToggle />
          <Link href="/login" className={buttonVariants({ variant: "ghost" })}>
            Sign in
          </Link>
        </div>
      </div>
    </header>
  );
}

export default function LandingPage() {
  return (
    <div className="relative isolate min-h-svh overflow-x-hidden">
      {/* moving grid background (client component, reacts to the mouse) */}
      <InteractiveGrid />

      <SiteHeader />

      <main>
        {/* Hero */}
        <div className="relative">
        {/* TEST: falling code behind the hero only. Remove this block to undo. */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <CodeRain />
          {/* soft shade behind the headline so the text stays readable */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_25%_50%,var(--background)_0%,transparent_55%)] opacity-80" />
        </div>
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 lg:grid-cols-2 lg:py-28">
          <div className="flex flex-col items-start gap-6">
            <span
              className="inline-flex animate-in items-center gap-2 rounded-full border bg-background px-3 py-1 text-xs text-muted-foreground fade-in slide-in-from-bottom-4 duration-700"
              style={{ animationFillMode: "both" }}
            >
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-primary" />
              </span>
              <MessageSquareText className="size-3.5 text-primary" />
              Graph-RAG for codebases
            </span>
            <h1
              className="animate-in text-4xl font-semibold tracking-tight text-balance fade-in slide-in-from-bottom-4 duration-700 sm:text-5xl"
              style={{ animationDelay: "120ms", animationFillMode: "both" }}
            >
              Chat with any{" "}
              <RotatingWord
                words={["GitHub repo", "Spring Boot app", "Next.js project", "legacy codebase"]}
                className="text-primary"
              />
              <br />
              with answers you can verify.
            </h1>
            <p
              className="max-w-lg animate-in text-lg text-muted-foreground fade-in slide-in-from-bottom-4 duration-700"
              style={{ animationDelay: "240ms", animationFillMode: "both" }}
            >
              RepoChat reads your code, understands how files depend on each other,
              and answers questions with exact file and line citations.
            </p>
            <div
              className="flex animate-in flex-wrap gap-3 fade-in slide-in-from-bottom-4 duration-700"
              style={{ animationDelay: "360ms", animationFillMode: "both" }}
            >
              <Link
                href="/dashboard"
                className={cn(buttonVariants({ size: "lg" }), "group px-5")}
              >
                <GitHubIcon className="size-4" />
                Get started with GitHub
              </Link>
              <a
                href="#how-it-works"
                className={cn(buttonVariants({ size: "lg", variant: "outline" }), "group px-5")}
              >
                How it works
                <ArrowRight className="transition-transform group-hover:translate-x-1" />
              </a>
            </div>
          </div>

          <div
            className="animate-in fade-in zoom-in-95 duration-1000"
            style={{ animationDelay: "300ms", animationFillMode: "both" }}
          >
            <ChatDemo />
          </div>
        </section>
        </div>

        {/* Features */}
        <section className="border-t bg-muted/30">
          <div className="mx-auto max-w-6xl px-4 py-20">
            <Reveal className="mb-12 max-w-2xl">
              <h2 className="text-3xl font-semibold tracking-tight">
                More than a chatbot over your files
              </h2>
              <p className="mt-3 text-muted-foreground">
                Plain RAG grabs the snippets that look similar. RepoChat also follows
                the structure of your code to find what actually matters.
              </p>
            </Reveal>
            <FeatureShowcase />
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-20">
          <h2 className="mb-12 text-center text-3xl font-semibold tracking-tight">
            How it works
          </h2>
          <ol className="grid gap-6 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title}>
                <Reveal delay={i * 150} className="flex flex-col items-center text-center">
                <span className="mb-4 flex size-10 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground">
                  {i + 1}
                </span>
                <h3 className="font-medium">{step.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </section>

        {/* Final call to action */}
        <section className="mx-auto max-w-6xl px-4 pb-20">
          <div className="flex flex-col items-center gap-5 rounded-3xl border bg-primary/5 px-6 py-14 text-center">
            <h2 className="text-3xl font-semibold tracking-tight">
              Understand any codebase faster
            </h2>
            <p className="max-w-md text-muted-foreground">
              Connect your GitHub account and ask your first question in minutes.
            </p>
            <Link href="/dashboard" className={cn(buttonVariants({ size: "lg" }), "px-5")}>
              <GitHubIcon className="size-4" />
              Get started
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row">
          <BrandMark />
          <p>Built with Spring Boot, Spring AI, pgvector and Next.js.</p>
        </div>
      </footer>
    </div>
  );
}

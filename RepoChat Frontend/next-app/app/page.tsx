import Link from "next/link";
import {
  ArrowRight,
  FileCode2,
  FolderGit2,
  Gauge,
  Layers,
  MessageSquareText,
  Network,
  Quote,
  Search,
} from "lucide-react";

import { GitHubIcon } from "@/components/icons/github-icon";
import { InteractiveGrid } from "@/components/landing/interactive-grid";
import { BrandMark } from "@/components/layout/app-shell";
import { buttonVariants } from "@/components/ui/button";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { cn } from "@/lib/utils";

// Public landing page at "/". It's a Server Component (no "use client"),
// so it renders to plain HTML on the server: fast and SEO friendly.
// "Get started" goes to /dashboard; proxy.ts sends logged-out users to /login.

const FEATURES = [
  {
    icon: FolderGit2,
    title: "Connect GitHub",
    text: "Sign in with GitHub and pick any of your repositories to index.",
  },
  {
    icon: Layers,
    title: "Structure-aware chunks",
    text: "Code is split along real boundaries, with file paths and line numbers kept.",
  },
  {
    icon: Search,
    title: "Hybrid retrieval",
    text: "Vector search for meaning plus BM25 keyword search for exact names.",
  },
  {
    icon: Network,
    title: "Dependency graph",
    text: "Pulls in related classes and callers, not just the closest-looking snippet.",
  },
  {
    icon: Quote,
    title: "Cited answers",
    text: "Every answer points to file:line sources you can open and check.",
  },
  {
    icon: Gauge,
    title: "Measured, not guessed",
    text: "Evaluated against a plain RAG baseline on precision, citations and hallucinations.",
  },
];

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

// A static mock of the chat UI, so visitors see what they'll get.
function ChatPreview() {
  return (
    <div className="relative mx-auto w-full max-w-xl">
      {/* soft glow behind the card */}
      <div className="absolute -inset-4 -z-10 rounded-3xl bg-primary/20 blur-3xl" />
      <div className="overflow-hidden rounded-2xl border bg-card shadow-xl">
        <div className="flex items-center gap-2 border-b px-4 py-3">
          <span className="size-2.5 rounded-full bg-red-400" />
          <span className="size-2.5 rounded-full bg-yellow-400" />
          <span className="size-2.5 rounded-full bg-green-400" />
          <span className="ml-2 font-mono text-xs text-muted-foreground">
            spring-petclinic
          </span>
        </div>

        <div className="flex flex-col gap-4 p-5 text-sm">
          <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-primary-foreground">
            Where is the owner validated before saving?
          </div>

          <div className="max-w-[90%] rounded-2xl rounded-bl-sm bg-muted px-4 py-3">
            <p>
              Validation happens in <code className="font-mono">OwnerController</code>.
              The <code className="font-mono">@Valid</code> annotation on the form
              object triggers the checks, and errors send the user back to the form
              before <code className="font-mono">owners.save()</code> runs.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {["OwnerController.java:72", "Owner.java:48"].map((src) => (
                <span
                  key={src}
                  className="inline-flex items-center gap-1 rounded-md border bg-background px-2 py-1 font-mono text-xs"
                >
                  <FileCode2 className="size-3 text-primary" />
                  {src}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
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
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 lg:grid-cols-2 lg:py-28">
          <div className="flex flex-col items-start gap-6">
            <span className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-xs text-muted-foreground">
              <MessageSquareText className="size-3.5 text-primary" />
              Graph-RAG for codebases
            </span>
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              Chat with any GitHub repository,{" "}
              <span className="text-primary">with answers you can verify.</span>
            </h1>
            <p className="max-w-lg text-lg text-muted-foreground">
              RepoChat reads your code, understands how files depend on each other,
              and answers questions with exact file and line citations.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/dashboard"
                className={cn(buttonVariants({ size: "lg" }), "px-5")}
              >
                <GitHubIcon className="size-4" />
                Get started with GitHub
              </Link>
              <a
                href="#how-it-works"
                className={cn(buttonVariants({ size: "lg", variant: "outline" }), "px-5")}
              >
                How it works
                <ArrowRight />
              </a>
            </div>
          </div>

          <ChatPreview />
        </section>

        {/* Features */}
        <section className="border-t bg-muted/30">
          <div className="mx-auto max-w-6xl px-4 py-20">
            <div className="mb-12 max-w-2xl">
              <h2 className="text-3xl font-semibold tracking-tight">
                More than a chatbot over your files
              </h2>
              <p className="mt-3 text-muted-foreground">
                Plain RAG grabs the snippets that look similar. RepoChat also follows
                the structure of your code to find what actually matters.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, text }) => (
                <div
                  key={title}
                  className="rounded-2xl border bg-card p-6 transition-colors hover:border-primary/40"
                >
                  <div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="font-medium">{title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-20">
          <h2 className="mb-12 text-center text-3xl font-semibold tracking-tight">
            How it works
          </h2>
          <ol className="grid gap-6 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className="flex flex-col items-center text-center">
                <span className="mb-4 flex size-10 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground">
                  {i + 1}
                </span>
                <h3 className="font-medium">{step.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>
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

"use client";

import { useEffect, useState } from "react";
import { Check, FileCode2, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

// A scripted, looping "video" of RepoChat answering questions.
// Nothing here talks to the backend: it's a marketing demo.

type Script = {
  repo: string;
  question: string;
  answer: string;
  sources: string[];
};

const SCRIPTS: Script[] = [
  {
    repo: "spring-petclinic",
    question: "Where is the owner validated before saving?",
    answer:
      "In OwnerController. The @Valid annotation on the form object runs the checks, and any errors send the user back to the form before owners.save() is called.",
    sources: ["OwnerController.java:72", "Owner.java:48"],
  },
  {
    repo: "repochat",
    question: "How does GitHub login work?",
    answer:
      "Spring Security's oauth2Login sends the user to GitHub. On return, GithubOAuth2UserService saves the user with an encrypted token, and a session cookie is created.",
    sources: ["SecurityConfig.java:44", "GithubOAuth2UserService.java:27"],
  },
  {
    repo: "shop-api",
    question: "What calls PaymentService.charge()?",
    answer:
      "Two places: CheckoutController.placeOrder() for new orders, and RetryJob.run(), which retries failed payments every 10 minutes.",
    sources: ["CheckoutController.java:58", "RetryJob.java:31"],
  },
];

const STEPS = [
  "Searching code (vector + BM25)",
  "Expanding dependency graph",
  "Checking citations",
];

type Phase = "typing" | "thinking" | "answering" | "done";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function ChatDemo() {
  const [scriptIndex, setScriptIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("typing");
  const [typed, setTyped] = useState(""); // question typed so far
  const [step, setStep] = useState(0); // thinking steps finished
  const [words, setWords] = useState(0); // answer words shown

  const script = SCRIPTS[scriptIndex];

  useEffect(() => {
    // Users who prefer less motion just see the finished conversation.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTyped(script.question);
      setStep(STEPS.length);
      setWords(script.answer.split(" ").length);
      setPhase("done");
      return;
    }

    let cancelled = false; // stops the loop if the component unmounts

    async function play() {
      setPhase("typing");
      setTyped("");
      setStep(0);
      setWords(0);
      await sleep(600);

      // 1. type the question letter by letter
      for (let i = 1; i <= script.question.length; i++) {
        if (cancelled) return;
        setTyped(script.question.slice(0, i));
        await sleep(35);
      }
      await sleep(400);

      // 2. show the retrieval steps
      setPhase("thinking");
      for (let s = 1; s <= STEPS.length; s++) {
        await sleep(700);
        if (cancelled) return;
        setStep(s);
      }
      await sleep(300);

      // 3. stream the answer word by word
      setPhase("answering");
      const total = script.answer.split(" ").length;
      for (let w = 1; w <= total; w++) {
        if (cancelled) return;
        setWords(w);
        await sleep(45);
      }

      // 4. show sources, hold, then move to the next script
      setPhase("done");
      await sleep(3500);
      if (!cancelled) setScriptIndex((i) => (i + 1) % SCRIPTS.length);
    }

    play();
    return () => {
      cancelled = true;
    };
  }, [script]);

  const answerText = script.answer.split(" ").slice(0, words).join(" ");

  return (
    <div className="relative mx-auto w-full max-w-xl">
      {/* soft glow behind the card */}
      <div className="absolute -inset-4 -z-10 animate-pulse rounded-3xl bg-primary/20 blur-3xl [animation-duration:4s]" />

      <div className="overflow-hidden rounded-2xl border bg-card shadow-xl">
        {/* window title bar */}
        <div className="flex items-center gap-2 border-b px-4 py-3">
          <span className="size-2.5 rounded-full bg-red-400" />
          <span className="size-2.5 rounded-full bg-yellow-400" />
          <span className="size-2.5 rounded-full bg-green-400" />
          <span
            key={script.repo}
            className="ml-2 animate-in fade-in font-mono text-xs text-muted-foreground"
          >
            {script.repo}
          </span>
        </div>

        <div className="flex min-h-80 flex-col gap-4 p-5 text-sm">
          {/* question bubble */}
          {typed && (
            <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-primary-foreground">
              {typed}
              {phase === "typing" && (
                <span className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 animate-pulse bg-primary-foreground" />
              )}
            </div>
          )}

          {/* retrieval steps */}
          {phase !== "typing" && (
            <ul className="flex animate-in flex-col gap-1.5 fade-in text-xs text-muted-foreground">
              {STEPS.map((label, i) => {
                const finished = i < step;
                const running = i === step && phase === "thinking";
                if (!finished && !running) return null;
                return (
                  <li key={label} className="flex animate-in items-center gap-2 fade-in slide-in-from-left-2">
                    {finished ? (
                      <Check className="size-3.5 text-primary" />
                    ) : (
                      <Loader2 className="size-3.5 animate-spin" />
                    )}
                    {label}
                  </li>
                );
              })}
            </ul>
          )}

          {/* answer bubble */}
          {(phase === "answering" || phase === "done") && (
            <div className="max-w-[90%] animate-in rounded-2xl rounded-bl-sm bg-muted px-4 py-3 fade-in slide-in-from-bottom-2">
              <p>
                {answerText}
                {phase === "answering" && (
                  <span className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 animate-pulse bg-foreground/60" />
                )}
              </p>

              {phase === "done" && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {script.sources.map((src, i) => (
                    <span
                      key={src}
                      className={cn(
                        "inline-flex animate-in items-center gap-1 rounded-md border bg-background px-2 py-1 font-mono text-xs zoom-in-95 fade-in"
                      )}
                      style={{ animationDelay: `${i * 150}ms`, animationFillMode: "both" }}
                    >
                      <FileCode2 className="size-3 text-primary" />
                      {src}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* progress dots: which demo is playing */}
      <div className="mt-4 flex justify-center gap-1.5">
        {SCRIPTS.map((s, i) => (
          <span
            key={s.repo}
            className={cn(
              "h-1.5 rounded-full transition-all duration-500",
              i === scriptIndex ? "w-6 bg-primary" : "w-1.5 bg-muted-foreground/30"
            )}
          />
        ))}
      </div>
    </div>
  );
}

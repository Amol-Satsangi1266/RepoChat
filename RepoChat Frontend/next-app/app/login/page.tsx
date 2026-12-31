"use client";

import React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { AlertCircle, ShieldCheck } from "lucide-react";

import { GitHubIcon } from "@/components/icons/github-icon";
import { RepoChatIcon } from "@/components/icons/repochat-icon";
import { BrandMark } from "@/components/layout/app-shell";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/hooks/use-auth";
import { getGithubLoginUrl } from "@/lib/api";
import { saveNextPath } from "@/lib/auth-cookie";
import { cn } from "@/lib/utils";

// Messages for the ?error=... values the backend can send us back with.
const ERROR_MESSAGES: Record<string, string> = {
  oauth_failed: "GitHub sign-in failed or was cancelled. Please try again.",
};

// Shown while the page waits (Suspense fallback).
function LoginLoading() {
  return (
    <div className="flex min-h-svh items-center justify-center">
      <Spinner className="size-8" />
    </div>
  );
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const errorCode = searchParams.get("error");
  const errorMessage = errorCode
    ? (ERROR_MESSAGES[errorCode] ?? "Something went wrong. Please try again.")
    : null;

  // If the session cookie is still valid, skip the login page.
  const { isAuthenticated } = useAuth();
  useEffect(() => {
    if (isAuthenticated) router.replace("/dashboard");
  }, [isAuthenticated, router]);

  return (
    <div className="relative isolate flex min-h-svh flex-col">
      {/* Still background: faint grid lines that fade out, plus a soft green glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] mask-[radial-gradient(ellipse_at_center,black,transparent_70%)] bg-size-[48px_48px] bg-center opacity-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(480px_circle_at_center,color-mix(in_oklab,var(--primary)_12%,transparent),transparent)]"
      />

      <header className="border-b bg-background">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Link href="/">
            <BrandMark />
          </Link>
          <ModeToggle />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-2xl border bg-card">
          <div className="flex flex-col items-center gap-2 px-6 pt-8 pb-6 text-center sm:px-8">
            <span className="mb-2 flex size-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <RepoChatIcon className="size-7" />
            </span>
            <h1 className="text-2xl font-semibold tracking-tight">
              Welcome to <span className="text-primary">RepoChat</span>
            </h1>
            <p className="text-sm text-muted-foreground">
              Sign in with GitHub to chat with your repositories.
            </p>
          </div>

          <div className="flex flex-col gap-4 px-6 pb-8 sm:px-8">
            {errorMessage && (
              <Alert variant="destructive">
                <AlertCircle />
                <AlertTitle>Sign-in failed</AlertTitle>
                <AlertDescription>{errorMessage}</AlertDescription>
              </Alert>
            )}

            {/* A full page navigation to the backend, which redirects to GitHub. */}
            <Link
              href={getGithubLoginUrl()}
              onClick={() => saveNextPath(searchParams.get("next"))}
              className={cn(buttonVariants({ size: "lg" }), "w-full")}
            >
              <GitHubIcon className="size-5" />
              Continue with GitHub
            </Link>
          </div>

          <p className="flex items-center justify-center gap-2 border-t px-6 py-4 text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5 shrink-0 text-primary" />
            We only read the code of repositories you choose to index.
          </p>
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  // useSearchParams() needs a Suspense boundary, or `next build` fails.
  return (
    <Suspense fallback={<LoginLoading />}>
      <LoginContent />
    </Suspense>
  );
}

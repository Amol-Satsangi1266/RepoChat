"use client";

import React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { AlertCircle } from "lucide-react";

import { GitHubIcon } from "@/components/icons/github-icon";
import { BrandMark } from "@/components/layout/app-shell";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
    <div className="relative flex min-h-svh items-center justify-center p-6">
      <div className="absolute top-4 right-4">
        <ModeToggle />
      </div>

      <div className="flex w-full max-w-sm flex-col items-center gap-6">
        <BrandMark />

        <Card className="w-full">
          <CardHeader className="text-center">
            <CardTitle className="text-xl">Welcome to RepoChat</CardTitle>
            <CardDescription>
              Sign in with GitHub to chat with your repositories.
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-4">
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
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          We only read repositories you choose to index.
        </p>
      </div>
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

"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/hooks/use-auth";
import { takeNextPath } from "@/lib/auth-cookie";

// The backend redirects here after a successful GitHub login.
// By now the browser already has the REPOCHAT_SESSION cookie; this page just
// confirms it with /api/auth/me and moves on.
export default function AuthCallbackPage() {
  const router = useRouter();
  const { isAuthenticated, isUnauthorized, error } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      // useAuth has already set the hint cookie, so proxy.ts will let us in.
      router.replace(takeNextPath());
    } else if (isUnauthorized || error) {
      router.replace("/login?error=oauth_failed");
    }
  }, [isAuthenticated, isUnauthorized, error, router]);

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-3">
      <Spinner className="size-8" />
      <p className="text-sm text-muted-foreground">Signing you in…</p>
    </div>
  );
}

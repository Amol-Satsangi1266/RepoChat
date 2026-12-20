"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/hooks/use-auth";

// Wrap any part of the app that needs a logged-in user.
// It asks the backend (/api/auth/me) and only renders `children` once a user
// is confirmed. This is the real client-side guard; proxy.ts is only a quick
// cookie-based pre-check.
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading, isUnauthorized, error } = useAuth();

  // Not logged in (or session expired): go to /login, remembering this page.
  useEffect(() => {
    if (isUnauthorized) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [isUnauthorized, pathname, router]);

  // Still checking, or about to redirect.
  if (isLoading || isUnauthorized) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <Spinner className="size-8" />
      </div>
    );
  }

  // Any other failure, e.g. the backend is not running.
  if (error || !user) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-2 p-6 text-center">
        <p className="font-medium">Can&apos;t reach the RepoChat server.</p>
        <p className="text-sm text-muted-foreground">{error?.message}</p>
      </div>
    );
  }

  return <>{children}</>;
}

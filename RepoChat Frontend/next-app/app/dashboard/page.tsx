"use client";

import { GitHubIcon } from "@/components/icons/github-icon";
import { RepositoriesCard } from "@/components/repos/repositories-card";
import { useAuth } from "@/hooks/use-auth";

export default function DashboardPage() {
  // AppShell (from layout.tsx) only renders this page once the user is loaded,
  // and this reads the same cached user, so no extra request.
  const { user } = useAuth();
  if (!user) return null;

  return (
    <>
      <section className="border-b">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-3 px-4 py-10">
          <span className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs text-muted-foreground">
            <GitHubIcon className="size-3.5 text-primary" />
            Signed in as @{user.username}
          </span>
          <h1 className="text-3xl font-semibold tracking-tight text-balance">
            Welcome back,{" "}
            <span className="text-primary">
              {user.displayName || user.username}
            </span>
          </h1>
          <p className="text-muted-foreground">
            Here&apos;s your RepoChat dashboard.
          </p>
        </div>
      </section>

      <RepositoriesCard />
    </>
  );
}

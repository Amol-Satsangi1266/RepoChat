"use client";

import { FolderGit2 } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";

// Placeholder until the backend has a repos endpoint.
function RepositoriesCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Your repositories</CardTitle>
        <CardDescription>
          Pick a repository to index, then chat with its code.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed py-12 text-center">
          <FolderGit2 className="size-8 text-muted-foreground" />
          <p className="font-medium">No repositories yet</p>
          <p className="text-sm text-muted-foreground">
            Your GitHub repositories will appear here.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  // AppShell (from layout.tsx) only renders this page once the user is loaded,
  // and this reads the same cached user, so no extra request.
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold">
          Welcome back, {user.displayName || user.username} 👋
        </h1>
        <p className="text-muted-foreground">Here&apos;s your RepoChat dashboard.</p>
      </div>

      <RepositoriesCard />
    </div>
  );
}

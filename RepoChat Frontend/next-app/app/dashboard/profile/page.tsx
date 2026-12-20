"use client";

import { ExternalLink } from "lucide-react";

import { GitHubIcon } from "@/components/icons/github-icon";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import type { User } from "@/lib/api";
import { cn } from "@/lib/utils";

// One label/value row in the profile card.
function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="truncate font-mono text-xs">{value}</span>
    </div>
  );
}

// The logged-in user's details, straight from GET /api/auth/me.
function ProfileCard({ user }: { user: User }) {
  const name = user.displayName || user.username;
  const githubUrl = `https://github.com/${user.username}`;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-4">
          <Avatar className="size-16">
            {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt={name} />}
            <AvatarFallback className="text-xl">
              {name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <CardTitle className="truncate text-xl">{name}</CardTitle>
            <CardDescription>@{user.username}</CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div className="divide-y">
          <DetailRow label="GitHub username" value={user.username} />
          <DetailRow label="GitHub ID" value={user.githubId} />
          <DetailRow label="RepoChat user ID" value={user.id} />
        </div>

        <a
          href={githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(buttonVariants({ variant: "outline" }), "w-full")}
        >
          <GitHubIcon className="size-4" />
          View GitHub profile
          <ExternalLink className="size-3.5" />
        </a>
      </CardContent>
    </Card>
  );
}

// /dashboard/profile — opened from "Profile" in the avatar menu.
// Inside the dashboard folder, so layout.tsx already adds the header + login guard.
export default function ProfilePage() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold">Profile</h1>
      <ProfileCard user={user} />
    </div>
  );
}

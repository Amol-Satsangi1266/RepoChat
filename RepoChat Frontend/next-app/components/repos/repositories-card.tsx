"use client";

import { useState } from "react";
import {
  AlertCircle,
  ExternalLink,
  FolderGit2,
  GitBranch,
  Globe,
  Lock,
  RefreshCw,
  Search,
} from "lucide-react";

import { LanguageIcon, LanguageTile } from "@/components/icons/language-icon";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useRepos, useSyncRepos } from "@/hooks/use-repos";
import { ApiError, type IndexStatus, type Repo } from "@/lib/api";
import { timeAgo } from "@/lib/time-ago";
import { cn } from "@/lib/utils";

// How each backend IndexStatus is shown to the user.
const STATUS: Record<
  IndexStatus,
  { label: string; badge: string; dot: string }
> = {
  PENDING: {
    label: "Not indexed",
    badge: "border-border bg-muted/50 text-muted-foreground",
    dot: "bg-muted-foreground/60",
  },
  INDEXING: {
    label: "Indexing",
    badge: "border-primary/30 bg-primary/10 text-primary",
    dot: "bg-primary animate-pulse motion-reduce:animate-none",
  },
  INDEXED: {
    label: "Ready",
    badge: "border-primary/30 bg-primary/10 text-primary",
    dot: "bg-primary",
  },
  FAILED: {
    label: "Failed",
    badge: "border-destructive/30 bg-destructive/10 text-destructive",
    dot: "bg-destructive",
  },
};

// ApiError carries the backend's own message. Anything else means the request
// never got an answer, e.g. the backend is not running.
function errorText(error: Error) {
  return error instanceof ApiError
    ? error.message
    : "Can't reach the RepoChat server. Is the backend running?";
}

function ErrorAlert({ title, error }: { title: string; error: Error }) {
  return (
    <Alert variant="destructive">
      <AlertCircle />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{errorText(error)}</AlertDescription>
    </Alert>
  );
}

// The small rounded labels in the middle of a card (branch, language, ...).
function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border bg-background px-2.5 py-1 text-xs text-muted-foreground [&_svg]:size-3 [&_svg]:shrink-0">
      {children}
    </span>
  );
}

// One repo card: header (language, name, status), details, footer.
// On hover only the border and the name turn green.
function RepoItem({ repo }: { repo: Repo }) {
  const status = STATUS[repo.indexStatus];

  return (
    <li className="group flex flex-col rounded-2xl border bg-card transition-colors focus-within:border-primary/50 hover:border-primary/50">
      <div className="flex items-start gap-3 border-b p-4">
        {repo.language ? (
          <LanguageTile language={repo.language} />
        ) : (
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <FolderGit2 className="size-5" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-muted-foreground">{repo.owner}</p>
          <h3
            title={repo.fullName}
            className="truncate font-medium transition-colors group-hover:text-primary"
          >
            {repo.name}
          </h3>
        </div>
        <Badge
          variant="outline"
          className={status.badge}
          title={repo.errorMessage ?? undefined}
        >
          <span className={cn("size-1.5 rounded-full", status.dot)} />
          {status.label}
        </Badge>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-4">
        <p className="line-clamp-2 text-sm text-muted-foreground">
          {repo.description || "No description provided."}
        </p>
        <div className="flex flex-wrap gap-2">
          <Pill>
            <GitBranch />
            <span className="truncate">{repo.defaultBranch}</span>
          </Pill>
          {repo.language && (
            <Pill>
              <LanguageIcon language={repo.language} className="size-2.5" />
              {repo.language}
            </Pill>
          )}
          {repo.indexStatus === "INDEXING" && repo.filesTotal > 0 && (
            <Pill>
              {repo.filesProcessed}/{repo.filesTotal} files
            </Pill>
          )}
          {repo.chunkCount > 0 && <Pill>{repo.chunkCount} chunks</Pill>}
        </div>
      </div>

      <div className="flex items-center justify-between border-t px-4 py-3 text-sm">
        <a
          href={repo.htmlUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${repo.fullName} on GitHub`}
          className="flex items-center gap-1.5 rounded-sm font-medium transition-colors outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ExternalLink className="size-3.5" />
          GitHub
        </a>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {repo.pushedAt && (
            <span title={new Date(repo.pushedAt).toLocaleString()}>
              Updated {timeAgo(repo.pushedAt)}
            </span>
          )}
          <span className="flex items-center gap-1.5">
            {repo.isPrivate ? (
              <Lock className="size-3" />
            ) : (
              <Globe className="size-3" />
            )}
            {repo.isPrivate ? "Private" : "Public"}
          </span>
        </div>
      </div>
    </li>
  );
}

type Visibility = "ALL" | "PUBLIC" | "PRIVATE";
type StatusFilter = "ALL" | IndexStatus;

const VISIBILITY_OPTIONS: { value: Visibility; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "PUBLIC", label: "Public" },
  { value: "PRIVATE", label: "Private" },
];

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "INDEXED", label: STATUS.INDEXED.label },
  { value: "INDEXING", label: STATUS.INDEXING.label },
  { value: "PENDING", label: STATUS.PENDING.label },
  { value: "FAILED", label: STATUS.FAILED.label },
];

// A labelled row of buttons where one is selected. <T> works like a Java
// generic, so the same component serves both visibility and status.
function FilterGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex flex-wrap items-center gap-2"
    >
      <span className="mr-1 text-sm text-muted-foreground">{label}</span>
      {options.map((option) => (
        <Button
          key={option.value}
          size="sm"
          variant={option.value === value ? "default" : "outline"}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}

// The "Your repositories" section on the dashboard: Sync button, search and list.
export function RepositoriesCard() {
  const [search, setSearch] = useState("");
  const [visibility, setVisibility] = useState<Visibility>("ALL");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const { data: repos, error, isPending, isFetching, refetch } = useRepos();
  const sync = useSyncRepos();

  const term = search.trim().toLowerCase();
  // A repo is shown only if it passes all three: visibility, status and search.
  const visible = (repos ?? []).filter(
    (repo) =>
      (visibility === "ALL" || repo.isPrivate === (visibility === "PRIVATE")) &&
      (status === "ALL" || repo.indexStatus === status) &&
      [repo.fullName, repo.description, repo.language].some((text) =>
        text?.toLowerCase().includes(term)
      )
  );
  const readyCount = (repos ?? []).filter(
    (repo) => repo.indexStatus === "INDEXED"
  ).length;

  function clearFilters() {
    setSearch("");
    setVisibility("ALL");
    setStatus("ALL");
  }

  const syncButton = (
    <Button
      onClick={() => sync.mutate()}
      disabled={sync.isPending || isPending}
    >
      <RefreshCw className={cn(sync.isPending && "animate-spin")} />
      {sync.isPending ? "Syncing…" : "Sync from GitHub"}
    </Button>
  );

  // Exactly one of these is shown: loading, error, empty, or the list.
  let content: React.ReactNode;
  if (isPending) {
    content = (
      <div
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        aria-label="Loading repositories"
      >
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-56 rounded-2xl" />
        ))}
      </div>
    );
  } else if (!repos) {
    content = (
      <div className="flex flex-col items-start gap-3">
        <ErrorAlert title="Couldn't load your repositories" error={error} />
        <Button
          variant="outline"
          onClick={() => refetch()}
          disabled={isFetching}
        >
          Try again
        </Button>
      </div>
    );
  } else if (repos.length === 0) {
    content = (
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed bg-card px-4 py-16 text-center">
        <div className="mb-2 flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <FolderGit2 className="size-6" />
        </div>
        <p className="font-medium">No repositories yet</p>
        <p className="mb-2 text-sm text-muted-foreground">
          Sync to bring in your repositories from GitHub.
        </p>
        {syncButton}
      </div>
    );
  } else {
    content = (
      <>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-y py-4">
          <FilterGroup
            label="Visibility"
            options={VISIBILITY_OPTIONS}
            value={visibility}
            onChange={setVisibility}
          />
          <FilterGroup
            label="Status"
            options={STATUS_OPTIONS}
            value={status}
            onChange={setStatus}
          />
        </div>
        {visible.length > 0 ? (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((repo) => (
              <RepoItem key={repo.id} repo={repo} />
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-3 py-12 text-sm text-muted-foreground">
            <p>No repositories match your search and filters.</p>
            <Button variant="outline" size="sm" onClick={clearFilters}>
              Clear filters
            </Button>
          </div>
        )}
      </>
    );
  }

  return (
    <section className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            Your repositories
          </h2>
          <p className="mt-1 text-muted-foreground">
            {repos?.length
              ? `${repos.length} connected · ${readyCount} ready`
              : "Pick a repository to index, then chat with its code."}
          </p>
        </div>
        {!!repos?.length && (
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <div className="relative min-w-0 flex-1 sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search repositories"
                aria-label="Search repositories"
                className="bg-card pl-9 dark:bg-card"
              />
            </div>
            {syncButton}
          </div>
        )}
      </div>
      {sync.error && <ErrorAlert title="Sync failed" error={sync.error} />}
      {content}
    </section>
  );
}

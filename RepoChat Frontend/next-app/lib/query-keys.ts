// Every TanStack Query cache key in one place.
// A key is the "name" of a cached piece of data. Same key = same cache entry,
// so two components asking for queryKeys.me share one request and one result.
export const queryKeys = {
  me: ["me"] as const,

  // all = the repo list, detail = one repo.
  repos: {
    all: ["repos"] as const,
    detail: (repoId: string) => ["repos", repoId] as const,
  },
};

"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ApiError, getRepos, syncRepos } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

// The repos saved in our database. Calls GET /api/repos and caches the list.
export function useRepos() {
  return useQuery({
    queryKey: queryKeys.repos.all,
    queryFn: getRepos,
    staleTime: 60 * 1000, // treat the list as fresh for 1 minute
    // Retry network/server hiccups twice, but never a 4xx (e.g. 401).
    retry: (failureCount, error) =>
      failureCount < 2 && !(error instanceof ApiError && error.status < 500),
  });
}

// The "Sync" button. Calls POST /api/repos/sync, which returns the new list,
// so we put it straight into the cache and useRepos() updates by itself.
export function useSyncRepos() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: syncRepos,
    onSuccess: (repos) => queryClient.setQueryData(queryKeys.repos.all, repos),
  });
}

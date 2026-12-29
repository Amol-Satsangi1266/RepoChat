"use client";

import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { ApiError, getMe, logout } from "@/lib/api";
import { clearAuthCookie, setAuthCookie } from "@/lib/auth-cookie";
import { queryKeys } from "@/lib/query-keys";

// Who is logged in? Calls GET /api/auth/me once and caches the result.
//   user            -> the User, when logged in
//   isLoading       -> still asking the backend
//   isUnauthorized  -> backend said 401 (not logged in / session expired)
//   error           -> any other failure, e.g. backend not running
export function useAuth() {
  const query = useQuery({
    queryKey: queryKeys.me,
    queryFn: getMe,
    retry: false, // a 401 won't fix itself by retrying
    staleTime: 5 * 60 * 1000, // treat the user as fresh for 5 minutes
  });

  const isUnauthorized =
    query.error instanceof ApiError && query.error.status === 401;
  // When a session expires, TanStack keeps the old user in `data` next to the
  // new 401 error, so having data alone doesn't mean "still logged in".
  const isAuthenticated = !!query.data && !isUnauthorized;

  // Keep the proxy's hint cookie in line with what the backend says.
  // (Clearing on 401 matters: a stale hint would bounce /login -> /dashboard.)
  useEffect(() => {
    if (isAuthenticated) setAuthCookie();
    else if (isUnauthorized) clearAuthCookie();
  }, [isAuthenticated, isUnauthorized]);

  return {
    user: query.data ?? null,
    isLoading: query.isPending,
    isAuthenticated,
    isUnauthorized,
    error: isUnauthorized ? null : query.error,
  };
}

// Log out: POST /api/auth/logout, forget all cached data, go to /login.
export function useLogout() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logout,
    onSettled: () => {
      clearAuthCookie();
      queryClient.clear();
      router.replace("/login");
    },
  });
}

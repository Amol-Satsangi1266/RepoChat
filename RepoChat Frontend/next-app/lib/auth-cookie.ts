// A small "I'm logged in" hint cookie that lives on the frontend (localhost:3000).
// It is NOT the real session — that's REPOCHAT_SESSION, owned by Spring.
// proxy.ts reads this hint to redirect quickly, before any page renders.
// Real security still happens on the backend: every /api call checks the session.
export const AUTH_COOKIE = "repochat_auth";

const ONE_WEEK_SECONDS = 60 * 60 * 24 * 7;

// Browser-only helpers (they use document.cookie).
export function setAuthCookie() {
  document.cookie = `${AUTH_COOKIE}=1; Path=/; Max-Age=${ONE_WEEK_SECONDS}; SameSite=Lax`;
}

export function clearAuthCookie() {
  document.cookie = `${AUTH_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
}

// Where to go after login. proxy.ts adds ?next=/dashboard/... when it bounces
// you to /login; we keep it in sessionStorage while you're away at GitHub.
const NEXT_KEY = "repochat_next";

export function saveNextPath(next: string | null) {
  // Only allow paths inside our app (prevents redirecting to another site).
  if (next && next.startsWith("/") && !next.startsWith("//")) {
    sessionStorage.setItem(NEXT_KEY, next);
  } else {
    sessionStorage.removeItem(NEXT_KEY);
  }
}

export function takeNextPath(): string {
  const next = sessionStorage.getItem(NEXT_KEY);
  sessionStorage.removeItem(NEXT_KEY);
  return next || "/dashboard";
}

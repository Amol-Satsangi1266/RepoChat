// Matches the backend's UserResponse record (Dto/UserResponse.java).
// UUID -> string, long -> number, nullable String -> string | null.
export type User = {
  id: string;
  githubId: number;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
};

// Matches GlobalExceptionHandler.ErrorResponse on the backend.
type ErrorResponse = {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
};

// Thrown for any non-2xx response, so callers can check e.g. `err.status === 401`.
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080";
}

// Spring Security's built-in endpoint that starts the GitHub OAuth flow.
export function getGithubLoginUrl() {
  return `${getApiBaseUrl()}/oauth2/authorization/github`;
}

// One place for every request to the backend.
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    headers,
    credentials: "include", // always send the REPOCHAT_SESSION cookie
  });

  if (!res.ok) {
    // Use the backend's error message when it sent one.
    let message = res.statusText || "Request failed";
    try {
      const body = (await res.json()) as Partial<ErrorResponse>;
      if (body.message) message = body.message;
    } catch {
      // No JSON body (e.g. a plain 401 from Spring Security).
    }
    throw new ApiError(res.status, message);
  }

  // 204 No Content (e.g. logout) has no body to parse.
  if (res.status === 204) return undefined as T;

  return (await res.json()) as T;
}

// GET /api/auth/me -> the logged-in user. Throws ApiError(401) when not logged in.
export function getMe() {
  return apiFetch<User>("/api/auth/me");
}

// POST /api/auth/logout -> 204. Spring Security's logout expects POST.
export function logout() {
  return apiFetch<void>("/api/auth/logout", { method: "POST" });
}

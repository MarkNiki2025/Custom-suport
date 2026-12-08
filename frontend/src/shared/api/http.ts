// Backend address from .env.development / .env.production (NEXT_PUBLIC_* is inlined at build time).
// Falls back to the local backend so the app starts even without an env file
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

// Error thrown for any non-2xx response; keeps the status and the response body
export class ApiError extends Error {
  readonly status: number;
  readonly data: unknown;

  constructor(status: number, data: unknown) {
    super(extractMessage(data) ?? `Request failed with status ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

function extractMessage(data: unknown): string | undefined {
  if (data && typeof data === "object" && "message" in data) {
    const { message } = data as { message: unknown };
    if (typeof message === "string") return message;
    if (Array.isArray(message)) return message.join(", ");
  }
  return undefined;
}

// A 401 from these endpoints means wrong credentials / dead session, not an expired access token
const NO_REFRESH_PATHS = ["/auth/login", "/auth/register", "/auth/refresh"];

// Only one refresh request at a time: parallel 401s (e.g. polling) wait for the same one
let refreshPromise: Promise<boolean> | null = null;

function refreshSession(): Promise<boolean> {
  refreshPromise ??= fetch(`${API_URL}/auth/refresh`, {
    method: "POST",
    credentials: "include",
  })
    .then((response) => response.ok)
    .catch(() => false)
    .finally(() => {
      refreshPromise = null;
    });
  return refreshPromise;
}

function send(path: string, init: RequestInit): Promise<Response> {
  return fetch(`${API_URL}${path}`, {
    ...init,
    credentials: "include", // send the HttpOnly auth cookies
    headers: {
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  });
}

// Thin wrapper over fetch for the NestJS backend.
// When the short-lived access token expires (401), it refreshes the session once and retries
export async function http<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response = await send(path, init);

  if (response.status === 401 && !NO_REFRESH_PATHS.includes(path) && (await refreshSession())) {
    response = await send(path, init);
  }

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new ApiError(response.status, data);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

// { status: "OPEN", category: undefined } -> "?status=OPEN"
export function toQueryString(params: Record<string, string | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}

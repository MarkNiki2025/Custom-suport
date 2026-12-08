// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, http, toQueryString } from "./http";

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

// Replace the global fetch with a mock that answers with the given responses in order
function mockFetch(...responses: Response[]) {
  const fetchMock = vi.fn();
  for (const response of responses) fetchMock.mockResolvedValueOnce(response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

// Paths of all URLs fetch was called with, e.g. ["/auth/me", "/auth/refresh", "/auth/me"]
const calledPaths = (fetchMock: { mock: { calls: unknown[][] } }) =>
  fetchMock.mock.calls.map(([url]) => new URL(String(url)).pathname);

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("http", () => {
  it("returns parsed JSON and always sends cookies", async () => {
    const fetchMock = mockFetch(json(200, { id: "1" }));

    await expect(http("/tickets/1")).resolves.toEqual({ id: "1" });
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ credentials: "include" });
  });

  it("returns undefined for 204 No Content", async () => {
    mockFetch(new Response(null, { status: 204 }));
    await expect(http("/auth/logout", { method: "POST" })).resolves.toBeUndefined();
  });

  it("throws ApiError with status and the backend message", async () => {
    mockFetch(json(400, { message: ["Title must be at least 3 characters"] }));

    const error = await http("/tickets", { method: "POST", body: "{}" }).catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(400);
    expect(error.message).toBe("Title must be at least 3 characters");
  });

  it("refreshes the session on 401 and retries the request once", async () => {
    const fetchMock = mockFetch(
      json(401, { message: "Invalid or expired session" }),
      json(200, { id: "me" }), // POST /auth/refresh
      json(200, { id: "me" }), // retried request
    );

    await expect(http("/auth/me")).resolves.toEqual({ id: "me" });
    expect(calledPaths(fetchMock)).toEqual(["/auth/me", "/auth/refresh", "/auth/me"]);
  });

  it("gives up with 401 when the refresh fails", async () => {
    const fetchMock = mockFetch(json(401, {}), json(401, {}));

    const error = await http("/tickets").catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(401);
    expect(calledPaths(fetchMock)).toEqual(["/tickets", "/auth/refresh"]);
  });

  it("does not try to refresh after a failed login (wrong password)", async () => {
    const fetchMock = mockFetch(json(401, { message: "Invalid email or password" }));

    await expect(http("/auth/login", { method: "POST", body: "{}" })).rejects.toBeInstanceOf(
      ApiError,
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("sends a single refresh request for parallel 401s (e.g. polling)", async () => {
    // Every request gets 401 until the session is refreshed, then succeeds
    let refreshed = false;
    const fetchMock = vi.fn((url: string) => {
      const path = new URL(url).pathname;
      if (path === "/auth/refresh") {
        refreshed = true;
        return Promise.resolve(json(200, {}));
      }
      return Promise.resolve(refreshed ? json(200, { path }) : json(401, {}));
    });
    vi.stubGlobal("fetch", fetchMock);

    await Promise.all([http("/tickets"), http("/auth/me"), http("/tickets/1/messages")]);

    const refreshCalls = calledPaths(fetchMock).filter((p) => p === "/auth/refresh");
    expect(refreshCalls).toHaveLength(1);
  });
});

describe("toQueryString", () => {
  it("skips empty values", () => {
    expect(toQueryString({ status: "OPEN", search: undefined, category: "" })).toBe(
      "?status=OPEN",
    );
  });

  it("returns an empty string when there is nothing to send", () => {
    expect(toQueryString({})).toBe("");
  });
});

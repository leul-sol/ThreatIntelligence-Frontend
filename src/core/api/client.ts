/**
 * HTTP client for Project 1 (ASMC auth source). Injects Bearer token; on 401 tries refresh once then retries.
 */

import { backends } from "@/config/backends";
import { authStore } from "@/core/auth/store";
import { refresh } from "@/core/auth/api";

let getToken: (() => string | null) | null = null;

export function setAuthTokenGetter(fn: () => string | null) {
  getToken = fn;
}

const project1Base = backends.project1.baseURL;

function headers(includeAuth = true): HeadersInit {
  const h: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  if (includeAuth && getToken) {
    const token = getToken();
    if (token) h["Authorization"] = `Bearer ${token}`;
  }
  return h;
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (res.status === 401) {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("auth:logout"));
    }
    throw new Error("Unauthorized");
  }
  if (!res.ok) {
    const text = await res.text();
    let detail = text;
    try {
      const j = JSON.parse(text);
      detail = j.detail ?? j.message ?? text;
    } catch {
      // use text as-is
    }
    throw new Error(detail || `Request failed: ${res.status}`);
  }
  const contentType = res.headers.get("content-type");
  if (contentType?.includes("application/json")) {
    const text = await res.text();
    return (text ? JSON.parse(text) : {}) as T;
  }
  return res.text() as Promise<T>;
}

/** Mutex: only one refresh in flight; others wait and reuse the result. */
let refreshPromise: Promise<string | null> | null = null;

/**
 * Try to refresh access token; update store and return new token or null.
 * Shared so concurrent 401s trigger a single refresh and all wait for the same result.
 */
async function tryRefresh(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;
  const rt = authStore.getRefreshToken();
  if (!rt) return null;
  refreshPromise = (async () => {
    try {
      const data = await refresh(rt);
      const user = authStore.getUser();
      authStore.setAuth(data.access_token, rt, user);
      return data.access_token;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

export async function project1Fetch<T>(
  path: string,
  options: RequestInit & { skipAuth?: boolean } = {}
): Promise<T> {
  const { skipAuth, ...rest } = options;
  const url = path.startsWith("http")
    ? path
    : `${project1Base.replace(/\/$/, "")}${
        path.startsWith("/") ? path : `/${path}`
      }`;
  const includeAuth = skipAuth !== true;

  let res = await fetch(url, {
    ...rest,
    headers: {
      ...headers(includeAuth),
      ...(rest.headers as Record<string, string>),
    },
  });

  // On 401 with auth: try refresh once, then retry
  if (res.status === 401 && includeAuth) {
    const newToken = await tryRefresh();
    if (newToken) {
      res = await fetch(url, {
        ...rest,
        headers: {
          ...headers(true),
          Authorization: `Bearer ${newToken}`,
          ...(rest.headers as Record<string, string>),
        },
      });
    }
  }

  return handleResponse<T>(res);
}

export async function project1Post<T>(path: string, body: unknown): Promise<T> {
  return project1Fetch<T>(path, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function project1Get<T>(path: string): Promise<T> {
  return project1Fetch<T>(path, { method: "GET" });
}

export async function project1Patch<T>(
  path: string,
  body: unknown
): Promise<T> {
  return project1Fetch<T>(path, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export async function project1Put<T>(path: string, body: unknown): Promise<T> {
  return project1Fetch<T>(path, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export async function project1Delete<T>(path: string): Promise<T> {
  return project1Fetch<T>(path, { method: "DELETE" });
}

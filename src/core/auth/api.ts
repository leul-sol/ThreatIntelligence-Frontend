/**
 * ASMC Auth API — Project 1.
 * Base: /api/v1/auth (login, refresh, logout, me).
 * Doc: Auth Module API reference (ASMC).
 */

import type {
  LoginRequest,
  LoginResponse,
  RefreshResponse,
  ApiUser,
} from "@/types/api/project1";

const AUTH_PREFIX = "/api/v1/auth";

/** In dev we use relative URLs so Vite proxies to the backend (avoids CORS). */
function getBaseUrl(): string {
  if (import.meta.env.DEV) return "";
  return import.meta.env.VITE_PROJECT1_API_URL ?? "http://localhost:8001";
}

/**
 * POST /api/v1/auth/login
 * Form body: username, password. Returns access_token + refresh_token.
 */
export async function login(body: LoginRequest): Promise<LoginResponse> {
  const form = new URLSearchParams();
  form.set("username", body.username);
  form.set("password", body.password);
  const res = await fetch(`${getBaseUrl()}${AUTH_PREFIX}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body: form.toString(),
  });
  if (!res.ok) {
    const text = await res.text();
    let detail = text;
    try {
      const j = JSON.parse(text);
      detail =
        typeof j.detail === "string"
          ? j.detail
          : typeof j.detail === "object"
          ? JSON.stringify(j.detail)
          : text;
    } catch {
      // use text
    }
    throw new Error(detail || "Login failed");
  }
  return res.json() as Promise<LoginResponse>;
}

/**
 * POST /api/v1/auth/refresh
 * JSON body: { refresh_token }. Returns new access_token.
 */
export async function refresh(refreshToken: string): Promise<RefreshResponse> {
  const res = await fetch(`${getBaseUrl()}${AUTH_PREFIX}/refresh`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });
  if (!res.ok) {
    const text = await res.text();
    let detail = text;
    try {
      const j = JSON.parse(text);
      detail =
        typeof j.detail === "string"
          ? j.detail
          : typeof j.detail === "object"
          ? JSON.stringify(j.detail)
          : text;
    } catch {
      // use text
    }
    throw new Error(detail || "Refresh failed");
  }
  return res.json() as Promise<RefreshResponse>;
}

/**
 * POST /api/v1/auth/logout
 * Bearer + JSON body: { refresh_token }. Revokes refresh token.
 */
export async function logout(
  accessToken: string,
  refreshToken: string
): Promise<void> {
  const res = await fetch(`${getBaseUrl()}${AUTH_PREFIX}/logout`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });
  if (!res.ok) {
    // Still clear local state; token may already be invalid
    const text = await res.text();
    console.warn("Logout API error:", text);
  }
}

/**
 * GET /api/v1/auth/me
 * Bearer required. Returns current user.
 */
export async function getMe(accessToken?: string): Promise<ApiUser> {
  const token = accessToken ?? null;
  const res = await fetch(`${getBaseUrl()}${AUTH_PREFIX}/me`, {
    headers: {
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) {
    if (res.status === 401) throw new Error("Unauthorized");
    throw new Error(await res.text());
  }
  return res.json() as Promise<ApiUser>;
}

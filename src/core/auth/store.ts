/**
 * Auth store — ASMC Auth Module.
 * Stores access_token, refresh_token, user. Project 1 is the single auth source.
 */

import { setAuthTokenGetter } from "@/core/api/client";
import type { ApiUser } from "@/types/api/project1";

const TOKEN_KEY = "threat_intel_token";
const REFRESH_TOKEN_KEY = "threat_intel_refresh_token";
const USER_KEY = "threat_intel_user";

let token: string | null = null;
let refreshToken: string | null = null;
let user: ApiUser | null = null;

function persist() {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
    if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    else localStorage.removeItem(REFRESH_TOKEN_KEY);
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_KEY);
  } catch {
    // ignore
  }
}

function load() {
  try {
    token = localStorage.getItem(TOKEN_KEY);
    refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
    const u = localStorage.getItem(USER_KEY);
    user = u ? (JSON.parse(u) as ApiUser) : null;
  } catch {
    token = null;
    refreshToken = null;
    user = null;
  }
}

load();

setAuthTokenGetter(() => token);

export const authStore = {
  getToken(): string | null {
    return token;
  },
  getRefreshToken(): string | null {
    return refreshToken;
  },
  getUser(): ApiUser | null {
    return user;
  },
  isAuthenticated(): boolean {
    return !!token;
  },
  /** Set after login or refresh. User can be null until /me is loaded. */
  setAuth(
    accessToken: string,
    newRefreshToken: string | null,
    u: ApiUser | null
  ) {
    token = accessToken;
    refreshToken = newRefreshToken;
    user = u;
    persist();
  },
  /** Clear tokens and user (call after logout API or on 401). */
  clear() {
    token = null;
    refreshToken = null;
    user = null;
    persist();
  },
};

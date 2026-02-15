/**
 * Backend API configuration.
 * Project 1 = ASMC auth source (default http://localhost:8001). Same token for Project 2 & 3.
 */

/** In dev use "" so Vite proxy is used (avoids CORS). */
const project1Base = import.meta.env.DEV
  ? ""
  : import.meta.env.VITE_PROJECT1_API_URL ?? "http://localhost:8001";

export const backends = {
  /** ASMC Auth + user management + threat detection. Auth base: /api/v1/auth */
  project1: {
    baseURL: project1Base,
    name: "Auth & Threat Detection",
  },
  /** Event threat management — uses same token from Project 1. */
  project2: {
    baseURL: import.meta.env.VITE_PROJECT2_API_URL ?? "",
    name: "Event Threat",
  },
  /** Image / post threat detection — uses same token from Project 1. */
  project3: {
    baseURL: import.meta.env.VITE_PROJECT3_API_URL ?? "",
    name: "Image Threat Detection",
  },
} as const;

export type BackendKey = keyof typeof backends;

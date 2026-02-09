# Threat Intelligence Frontend — Architecture Plan

## 1. Vision

**One frontend** that:
- Authenticates users once and manages roles centrally
- Connects to **multiple backend projects**, each with its own API base URL and config
- Exposes **feature areas** per backend (social media threat content, event threat, image threat detection, etc.)
- Stays **extensible**: new backends/features can be added without rewriting the app

---

## 2. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     THREAT INTELLIGENCE FRONTEND                             │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │   Auth &    │  │   Shared    │  │   API       │  │   Feature   │         │
│  │   Identity  │  │   UI Shell  │  │   Gateway   │  │   Modules   │         │
│  └──────┬──────┘  └─────────────┘  └──────┬──────┘  └──────┬──────┘         │
│         │                                 │                │                │
│         └─────────────────────────────────┴────────────────┘                │
│                                    │                                        │
└────────────────────────────────────┼────────────────────────────────────────┘
                                     │
         ┌───────────────────────────┼───────────────────────────┐
         │                           │                           │
         ▼                           ▼                           ▼
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│  Backend A      │       │  Backend B       │       │  Backend C      │
│  (e.g. Social   │       │  (e.g. Event     │       │  (e.g. Image    │
│   Threat Mgmt)  │       │   Threat Mgmt)   │       │   Detection)    │
└─────────────────┘       └─────────────────┘       └─────────────────┘
```

- **Auth & Identity**: One place for login, tokens, roles, permissions.
- **API Gateway layer**: Single place that knows all backend base URLs and sends the right token to each.
- **Feature modules**: One “area” per backend (or per major capability), each calling its own API.

---

## 3. Backend / Feature Mapping (Initial 3 Projects)

| Backend Project        | Frontend Feature Area        | Main Capabilities                          |
|------------------------|------------------------------|--------------------------------------------|
| **Backend 1**          | Social Media Threat Content  | Manage social media threat content         |
| **Backend 2**          | Event Threat Management      | Manage event-based threats                 |
| **Backend 3**          | Image Threat Detection       | Social media post/image threat detection   |

- Each row = one backend + one (or more) feature sections in the app.
- New backends = new rows + new feature modules; structure stays the same.

---

## 4. Auth & Role-Based Access

### 4.1 Centralized Auth (Recommended)

- **One auth backend** (or one “identity” backend) that:
  - Handles login / logout
  - Issues JWT (or session)
  - Returns **user + roles + permissions**
- Frontend stores token and user/roles once; all other backends receive the **same token** (or a token you get from the identity service for each backend, if they use different issuers).

### 4.2 Role Model

- Define **global roles** in the frontend, e.g.:
  - `admin` — full access
  - `analyst` — view + moderate
  - `viewer` — read-only
  - `operator_social` / `operator_events` / `operator_images` — per-area access (optional)
- Map backend permissions to these roles (in auth response or a small config).
- Frontend uses roles to:
  - Show/hide **menu items** (which feature areas are visible)
  - Enable/disable **actions** (create, edit, delete, approve)
  - Optionally **route guard** so users can’t open URLs of areas they’re not allowed in

### 4.3 Flow

1. User logs in → Auth API returns token + user + roles.
2. Frontend stores token (e.g. memory + optional refresh in httpOnly cookie).
3. Every request to **any** backend sends the same token (e.g. `Authorization: Bearer <token>`).
4. Each backend validates the token and enforces its own permissions; frontend only sends the token and hides UI based on roles.

---

## 5. Multi-Backend API Strategy

### 5.1 Configuration Per Backend

- **One config object per backend**, e.g. in env or a config file:

```ts
// Concept only
backends: {
  auth:        { baseURL: process.env.VITE_AUTH_API_URL,    name: 'Auth' },
  social:      { baseURL: process.env.VITE_SOCIAL_API_URL,  name: 'Social Media Threat' },
  events:      { baseURL: process.env.VITE_EVENTS_API_URL, name: 'Event Threat' },
  imageDetection: { baseURL: process.env.VITE_IMAGE_API_URL, name: 'Image Detection' },
}
```

- Use **env per environment** (dev/staging/prod) so each backend can point to different URLs.

### 5.2 API Client Layer

- **One HTTP client** (e.g. Axios/fetch wrapper) that:
  - Adds `Authorization: Bearer <token>` from auth store
  - Uses the **correct base URL** per backend
- **Per-backend API modules**:
  - `api/auth.ts`    → auth backend
  - `api/social.ts` → social threat backend
  - `api/events.ts` → event threat backend
  - `api/images.ts` → image detection backend  
- New backend = new entry in config + new `api/<name>.ts`; no change to auth or other modules.

### 5.3 Errors and Token Refresh

- Centralized **response interceptor**:
  - 401 → clear user, redirect to login (and optionally try refresh token if you have it).
  - 403 → show “no permission” (and hide the corresponding UI if needed).
- If you use refresh tokens, do it in one place (auth service) and retry failed requests after refresh.

---

## 6. Frontend Project Structure (Suggested)

```
ThreatIntelligence-Frontend/
├── .env.example                 # All backend base URLs + auth URL
├── src/
│   ├── main.tsx                 # App entry
│   ├── App.tsx                  # Root layout, router, shell
│   │
│   ├── core/                    # Shared across all features
│   │   ├── auth/                # Login, logout, token, user, roles
│   │   │   ├── store.ts
│   │   │   ├── api.ts
│   │   │   └── guards.ts
│   │   ├── api/                 # HTTP client + per-backend config
│   │   │   ├── client.ts        # Axios/fetch + interceptors
│   │   │   ├── config.ts        # Backend base URLs
│   │   │   └── endpoints.ts     # Optional: shared types
│   │   ├── layout/              # Shell: sidebar, header, user menu
│   │   └── routing/             # Route config, guards
│   │
│   ├── features/                # One folder per backend/area
│   │   ├── social-threat/       # Backend 1
│   │   │   ├── api.ts
│   │   │   ├── components/
│   │   │   ├── pages/
│   │   │   └── routes.ts
│   │   ├── event-threat/        # Backend 2
│   │   │   ├── api.ts
│   │   │   ├── components/
│   │   │   ├── pages/
│   │   │   └── routes.ts
│   │   └── image-detection/     # Backend 3
│   │       ├── api.ts
│   │       ├── components/
│   │       ├── pages/
│   │       └── routes.ts
│   │
│   ├── shared/                  # UI kit, hooks, utils
│   │   ├── components/
│   │   ├── hooks/
│   │   └── utils/
│   │
│   └── config/
│       ├── backends.ts          # Backend URLs and names
│       └── roles.ts             # Role-to-permission mapping
│
├── public/
└── package.json
```

- **core**: Auth, API client, layout, routing — reused by every feature.
- **features**: Each feature owns its pages, API calls to its backend, and route definitions; new backend = new feature folder.
- **shared**: Reusable UI and logic so you don’t duplicate components across features.

---

## 7. Routing and Navigation

- **Top-level routes** (examples):
  - `/login`
  - `/` (dashboard or redirect by role)
  - `/social-threat/*`   → Social Media Threat Content
  - `/event-threat/*`    → Event Threat Management
  - `/image-detection/*` → Image Threat Detection
- **Guards**:
  - `AuthGuard`: not logged in → redirect to `/login`.
  - `RoleGuard`: user hasn’t role for that area → redirect to “unauthorized” or home.
- **Sidebar / nav**: Build menu from a **config** that lists feature areas and required roles; only show items the user is allowed to see. Adding a new project = add one entry to that config and one route segment.

---

## 8. Adding a New Backend / Project Later

Checklist so the frontend stays consistent:

1. **Config**: Add new backend in `config/backends.ts` and in `.env` (e.g. `VITE_NEW_BACKEND_API_URL`).
2. **API**: Add `api/newBackend.ts` (or under `features/new-area/api.ts`) using the shared client with that base URL.
3. **Feature**: Add folder `features/new-area/` with pages, components, and `routes.ts`.
4. **Routing**: Register route (e.g. `/new-area/*`) and wrap with `AuthGuard` + optional `RoleGuard`.
5. **Nav**: Add one entry to the navigation config (path, label, icon, required role).
6. **Roles**: If needed, add a new role or permission and map it in `config/roles.ts`.

No change to auth flow or to other features.

---

## 9. Tech Stack Suggestions

- **Framework**: React + TypeScript (or Vue/Nuxt if you prefer).
- **Build**: Vite.
- **Routing**: React Router (or Vue Router) with the structure above.
- **State**: 
  - Auth: global store (Zustand/Redux/Pinia) or React Context.
  - Per-feature: local state + server state (TanStack Query recommended for API caching and loading states).
- **API**: Axios or fetch with one client factory that accepts base URL and injects token.
- **UI**: One design system (e.g. Material UI, Ant Design, or Tailwind + headless) so all three areas look consistent.
- **Env**: `VITE_*` for all backend URLs and feature flags so you can turn off an area per environment.

---

## 10. Summary

| Concern              | Approach                                                                 |
|----------------------|--------------------------------------------------------------------------|
| Multiple backends    | One config (base URL per backend), one API client that uses it + token  |
| Auth                 | Centralized login; one token (or one identity) for all backends         |
| Roles                | Global roles; map to menu and actions; optional per-area roles          |
| Feature areas        | One feature folder per backend/area; own routes and API module           |
| Extensibility        | New backend = new config + new feature folder + one nav and route entry |

This gives you a single frontend that “prepares” the user and auth and then uses each backend’s API in a clear, scalable way, with room for more projects later. If you want, next step can be a minimal Vite + React scaffold (auth placeholder, config, one feature stub) so you can start coding against this plan.

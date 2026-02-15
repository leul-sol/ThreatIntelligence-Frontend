# Project 1 API — User Management & Threat Detection

**Base URL (dev):** `http://localhost:5000`  
**Docs (Swagger):** `http://localhost:5000/docs`  
**OpenAPI JSON:** `http://localhost:5000/openapi.json` (if available)

---

## Role of this backend

- **Project 1** is the **auth and identity source** for the whole frontend.
- It exposes:
  - **User management** — login, logout, user CRUD, roles/permissions.
  - **Threat detection** — APIs for threat content/detection (exact shape from your `/docs`).
- **The other 2 backend projects** (Project 2, Project 3) have their **own APIs** but **do not implement their own user/auth**. They rely on the **same user and token** from this backend:
  - Frontend logs in once against Project 1.
  - Frontend sends the same token (e.g. `Authorization: Bearer <token>`) to Project 1, Project 2, and Project 3.
  - Project 2 and Project 3 validate that token (e.g. same JWT issuer or shared validation).

---

## How to fill this document

Because we cannot access `http://localhost:5000/docs` from here, please do one of the following:

1. **Option A:** Export the OpenAPI spec and add it to the repo:
   - Open `http://localhost:5000/openapi.json` in the browser (or run `curl http://localhost:5000/openapi.json`), copy the JSON, and save it as `docs/openapi-project1.json` in this repo.
2. **Option B:** Paste below the list of endpoints and request/response shapes from `/docs` (paths, methods, and main body/query params).

Then we can generate exact API client code and types from that.

---

## User management (placeholder — fill from `/docs`)

Update this section with the exact paths and payloads from your API.

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/auth/login` or `/login` | Login (e.g. username/password or email/password). Returns token + user + roles. |
| `POST` | `/api/auth/logout` or `/logout` | Logout / invalidate token (if supported). |
| `GET`  | `/api/users/me` or `/me` | Current user profile (optional). |
| `GET`  | `/api/users` | List users (admin). |
| `GET`  | `/api/users/{id}` | Get user by ID. |
| `POST` | `/api/users` | Create user (admin). |
| `PUT`  | `/api/users/{id}` | Update user. |
| `DELETE`| `/api/users/{id}` | Delete user (admin). |
| …      | … | *Add every user/role/permission endpoint from your docs.* |

### Request/response examples (replace with real shapes from `/docs`)

- **Login request:** e.g. `{ "username": string, "password": string }` or `{ "email": string, "password": string }`.
- **Login response:** e.g. `{ "access_token": string, "token_type": "bearer", "user": { "id", "username", "email", "roles": [] } }`.
- **User object:** list the fields (id, username, email, roles, created_at, etc.) from your API.

*(Paste or describe the exact request/response from Swagger here.)*

---

## Threat detection (placeholder — fill from `/docs`)

Update this section with every threat-related endpoint from your API.

| Method | Path | Description |
|--------|------|-------------|
| `GET`  | `/api/threats` or similar | List threats (with filters, pagination). |
| `GET`  | `/api/threats/{id}` | Get one threat. |
| `POST` | `/api/threats` | Create/report threat. |
| `PUT`  | `/api/threats/{id}` | Update threat. |
| `DELETE`| `/api/threats/{id}` | Delete threat. |
| …      | … | *Add every threat detection endpoint from your docs.* |

### Request/response examples (replace with real shapes from `/docs`)

- **Threat list query:** e.g. `?status=open&limit=20&offset=0`.
- **Threat object:** list the fields (id, type, severity, source, status, created_at, etc.) from your API.

*(Paste or describe the exact request/response from Swagger here.)*

---

## Auth usage in the frontend

- **Login:** Call Project 1 login endpoint → store `access_token` and user/roles in auth store.
- **All API calls (Project 1, 2, 3):** Send header `Authorization: Bearer <access_token>`.
- **Logout:** Call Project 1 logout if available; clear token and user in the frontend.
- **Token refresh:** If Project 1 supports refresh tokens, implement refresh in the frontend and retry failed requests after refresh.

---

## Environment variable (frontend)

Use one base URL for Project 1 (auth + threat detection):

```env
VITE_PROJECT1_API_URL=http://localhost:5000
```

Project 2 and Project 3 will have their own URLs (e.g. `VITE_PROJECT2_API_URL`, `VITE_PROJECT3_API_URL`); they use the **same token** from Project 1.

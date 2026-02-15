# Align Auth with Your Swagger (http://localhost:5000/docs)

The app is built to work with **Project 1** at `http://localhost:5000` as the auth source. We cannot access your `/docs` from here, so the code uses **common FastAPI patterns**. You should align paths and request/response with your actual API.

---

## What the app does today

1. **Login**

   - Tries **POST `/api/auth/login`** with JSON body: `{ "username" or "email", "password" }`.
   - If that fails, tries **POST `/token`** (OAuth2) with form body: `username=...&password=...`.
   - Expects response: `{ "access_token": string, "token_type"?: "bearer", "user"?: ApiUser }`.
   - If only `access_token` is returned, the app optionally calls **GET `/api/users/me`** to get the current user.

2. **Authenticated requests**

   - All requests to Project 1 (and later Project 2 & 3) send header: `Authorization: Bearer <access_token>`.

3. **Logout**
   - Frontend clears token and user; no API call unless your backend exposes a logout endpoint.

---

## What you should do

1. **Open** `http://localhost:5000/docs` in your browser.
2. **Find** the login/token and “current user” endpoints (paths and methods).
3. **Update** the frontend to match:

   | Place to change        | File                             | What to set                                                                             |
   | ---------------------- | -------------------------------- | --------------------------------------------------------------------------------------- |
   | Login path & body      | `src/core/auth/api.ts`           | Use the exact path (e.g. `/token` or `/api/auth/login`) and request shape from Swagger. |
   | Current user path      | `src/core/auth/api.ts` (`getMe`) | Use the path from Swagger (e.g. `/api/users/me` or `/me`).                              |
   | Request/response types | `src/types/api/project1.ts`      | Add/rename fields to match your API (e.g. `LoginResponse`, `ApiUser`).                  |

4. **Optional:** Export **OpenAPI JSON** from `http://localhost:5000/openapi.json` and save as `docs/openapi-project1.json`. We can then generate or adjust types from it.

---

## Typical FastAPI patterns

- **OAuth2 password flow:** `POST /token`, body `application/x-www-form-urlencoded`: `username`, `password`. Response: `{ "access_token", "token_type": "bearer" }`. No `user` in response; frontend may call `/users/me` or similar.
- **Custom login:** `POST /api/auth/login`, body JSON: `{ "email", "password" }` or `{ "username", "password" }`. Response: `{ "access_token", "user": { "id", "email", "roles", ... } }`.

Once your paths and shapes match Swagger, login and protected routes will work against your real backend.

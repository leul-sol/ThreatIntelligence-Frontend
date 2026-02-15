# Auth Module API — ASMC Reference

The frontend uses the **ASMC Auth Module** for login, refresh, logout, and current user.

- **Base URL:** `VITE_PROJECT1_API_URL` (default: `http://localhost:8001`)
- **Auth prefix:** `/api/v1/auth`

---

## Endpoints (implemented)

| Method | Path                   | Auth   | Description                  |
| ------ | ---------------------- | ------ | ---------------------------- |
| POST   | `/api/v1/auth/login`   | No     | Form: `username`, `password` |
| POST   | `/api/v1/auth/refresh` | No     | JSON: `{ "refresh_token" }`  |
| POST   | `/api/v1/auth/logout`  | Bearer | JSON: `{ "refresh_token" }`  |
| GET    | `/api/v1/auth/me`      | Bearer | Current user                 |

---

## Login

- **Request:** `application/x-www-form-urlencoded`: `username`, `password`
- **Response:** `{ "access_token", "refresh_token", "token_type": "bearer" }`
- After login the app calls **GET /api/v1/auth/me** to load the user and stores access_token, refresh_token, and user.

---

## Refresh

- Access token lifetime ~15 min; refresh token ~7 days.
- On **401** from any Project 1 request, the API client tries **POST /api/v1/auth/refresh** with the stored refresh_token, updates the access token in the store, then retries the request once.

---

## Logout

- On logout the app calls **POST /api/v1/auth/logout** with Bearer + `{ "refresh_token" }`, then clears the local store.

---

## User object (GET /me)

- `_id`, `username`, `email`, `full_name`, `role` (`viewer` | `analyst` | `admin` | `super_admin`), `is_active`, `is_verified`, `created_at`, `last_login_at`

---

See the full API doc you provided for request/response details and error codes.

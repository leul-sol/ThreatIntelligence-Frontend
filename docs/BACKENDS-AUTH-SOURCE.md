# Backends & Auth Source

## One auth source, multiple backends

| Backend   | Base URL (example)     | Role |
|-----------|------------------------|------|
| **Project 1** | `http://localhost:5000` | **User management + threat detection.** This is the **auth source**: login, token, user, roles. |
| **Project 2** | e.g. `http://localhost:5001` | Its own API (e.g. event threat). **Uses the same user/token from Project 1.** |
| **Project 3** | e.g. `http://localhost:5002` | Its own API (e.g. image threat). **Uses the same user/token from Project 1.** |

- Users log in **only** against Project 1.
- The frontend sends the **same token** to Project 1, 2, and 3.
- Project 2 and Project 3 do not implement login; they only validate the token (e.g. same JWT issuer or shared secret).

## Frontend responsibilities

1. **Auth:** Call Project 1 for login/logout and (if available) refresh; store token and user/roles.
2. **API client:** One HTTP client that attaches `Authorization: Bearer <token>` to every request; choose base URL per backend (Project 1, 2, or 3).
3. **Feature modules:**  
   - Project 1 → user management UI + threat detection UI.  
   - Project 2 → event threat UI (calls Project 2 only).  
   - Project 3 → image threat UI (calls Project 3 only).

## Adding your API spec for Project 1

To wire the frontend to your real endpoints:

1. Export `http://localhost:5000/openapi.json` and save as `docs/openapi-project1.json`, **or**
2. Paste the list of endpoints (paths, methods, request/response) from `http://localhost:5000/docs` into `docs/API-PROJECT-1.md`.

Then we can align the API client and types with your exact user management and threat detection APIs.

# API alignment with Swagger (OpenAPI)

The backend API is documented at **http://localhost:5000/docs** (Swagger UI).  
A subset of the OpenAPI spec (auth + user management) is stored in **docs/openapi.json** for reference.

## Aligned areas

### Authentication (`/api/v1/auth`)

| Endpoint        | Request                            | Response                                                  | Frontend                           |
| --------------- | ---------------------------------- | --------------------------------------------------------- | ---------------------------------- |
| `POST /login`   | Form: `username`, `password`       | `LoginResponse` (access_token, refresh_token, token_type) | `src/core/auth/api.ts` — `login()` |
| `POST /refresh` | JSON: `{ refresh_token }`          | `RefreshTokenResponse` (access_token, token_type)         | `refresh()`                        |
| `POST /logout`  | Bearer + JSON: `{ refresh_token }` | `MessageResponse`                                         | `logout()`                         |
| `GET /me`       | Bearer                             | `UserResponse`                                            | `getMe()`                          |

Types: `LoginRequest`, `LoginResponse`, `RefreshResponse`, `ApiUser` (matches `UserResponse`) in **src/types/api/project1.ts**.

### User management (`/api/v1/users`)

| Endpoint                  | Request                                                                | Response                                          | Frontend                                |
| ------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------- | --------------------------------------- |
| `GET /users`              | Query: `page`, `per_page` (default 1, 50)                              | `UserListResponse` (users, total, page, per_page) | `src/core/api/users.ts` — `listUsers()` |
| `GET /users/{user_id}`    | —                                                                      | `UserResponse`                                    | `getUser(userId)`                       |
| `POST /users`             | JSON: `UserCreateRequest` (username, email, password, full_name, role) | 201 `UserResponse`                                | `createUser(body)`                      |
| `PATCH /users/{user_id}`  | JSON: `UserUpdateRequest` (email?, full_name?, is_active?)             | `UserResponse`                                    | `updateUser(userId, body)`              |
| `DELETE /users/{user_id}` | —                                                                      | 200 `MessageResponse`                             | `deleteUser(userId)`                    |

Types: `UserCreateRequest`, `UserUpdateRequest`, `UserListResponse`, `UserResponse`, `UserRole`, `MessageResponse`, `ValidationError`, `HTTPValidationError` in **src/types/api/project1.ts**.

## Other API areas (spec only)

The full Swagger at `/docs` also defines:

- **Data ingestion**: Telegram/Twitter scrape
- **Channel management**: `/api/v1/channels`
- **Keyword management**: `/api/v1/keywords`
- **Scraping jobs**: `/api/v1/scraping/jobs`, `/api/v1/scraping/raw-posts`
- **Intelligence**: process batch/pending/single post, stats
- **Posts**: `/api/v1/posts`
- **Alerts**: `/api/v1/alerts`, `/api/v1/alert-posts`
- **System**: `/health`, `/`

Types and API modules for these can be added when building the corresponding UI.

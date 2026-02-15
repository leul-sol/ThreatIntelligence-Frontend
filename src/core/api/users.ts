/**
 * User management API (admin/super_admin).
 * Aligned with OpenAPI: GET/POST /api/v1/users, GET/PATCH/DELETE /api/v1/users/{user_id}.
 */

import {
  project1Get,
  project1Post,
  project1Patch,
  project1Delete,
} from "@/core/api/client";
import type {
  UserListResponse,
  UserResponse,
  UserCreateRequest,
  UserUpdateRequest,
  MessageResponse,
} from "@/types/api/project1";

const USERS_PREFIX = "/api/v1/users";

export interface ListUsersParams {
  page?: number;
  per_page?: number;
}

/** GET /api/v1/users — list users (admin). Default page=1, per_page=50. */
export async function listUsers(
  params: ListUsersParams = {}
): Promise<UserListResponse> {
  const { page = 1, per_page = 50 } = params;
  const q = new URLSearchParams();
  q.set("page", String(page));
  q.set("per_page", String(per_page));
  return project1Get<UserListResponse>(`${USERS_PREFIX}?${q.toString()}`);
}

/** GET /api/v1/users/{user_id} — get user by ID (admin). */
export async function getUser(userId: string): Promise<UserResponse> {
  return project1Get<UserResponse>(
    `${USERS_PREFIX}/${encodeURIComponent(userId)}`
  );
}

/** POST /api/v1/users — create user (admin). Returns 201 UserResponse. */
export async function createUser(
  body: UserCreateRequest
): Promise<UserResponse> {
  return project1Post<UserResponse>(USERS_PREFIX, body);
}

/** PATCH /api/v1/users/{user_id} — update user (admin). */
export async function updateUser(
  userId: string,
  body: UserUpdateRequest
): Promise<UserResponse> {
  return project1Patch<UserResponse>(
    `${USERS_PREFIX}/${encodeURIComponent(userId)}`,
    body
  );
}

/** DELETE /api/v1/users/{user_id} — delete user (super_admin). Returns 200 MessageResponse. */
export async function deleteUser(userId: string): Promise<MessageResponse> {
  return project1Delete<MessageResponse>(
    `${USERS_PREFIX}/${encodeURIComponent(userId)}`
  );
}

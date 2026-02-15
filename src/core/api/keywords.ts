/**
 * Keyword sets API (Social Media Threat).
 * GET/POST /api/v1/keywords, GET/PUT/DELETE /api/v1/keywords/{id},
 * GET /api/v1/keywords/defaults/available, POST /api/v1/keywords/defaults/enable.
 */

import {
  project1Get,
  project1Post,
  project1Put,
  project1Delete,
} from "@/core/api/client";
import type {
  KeywordSet,
  KeywordSetCreateRequest,
  KeywordSetUpdateRequest,
  KeywordUpdateRequest,
  DefaultsAvailableResponse,
  DefaultsPreviewResponse,
  UseDefaultKeywordsRequest,
  EnableDefaultsResponse,
} from "@/types/api/project1";

const KEYWORDS_PREFIX = "/api/v1/keywords";

/** Normalize backend response: some APIs return _id instead of id. */
function normalizeKeywordSet(raw: KeywordSet & { _id?: string }): KeywordSet {
  const id = raw.id ?? raw._id ?? "";
  return { ...raw, id };
}

function normalizeList(
  data: KeywordSet[] | { keyword_sets?: KeywordSet[]; items?: KeywordSet[] }
): KeywordSet[] {
  if (Array.isArray(data))
    return data.map((s) =>
      normalizeKeywordSet(s as KeywordSet & { _id?: string })
    );
  const list = data.keyword_sets ?? data.items ?? [];
  return list.map((s) =>
    normalizeKeywordSet(s as KeywordSet & { _id?: string })
  );
}

export interface ListKeywordSetsParams {
  skip?: number;
  limit?: number;
}

/** GET /api/v1/keywords — list keyword sets (paginated). */
export async function listKeywordSets(
  params: ListKeywordSetsParams = {}
): Promise<KeywordSet[]> {
  const { skip = 0, limit = 50 } = params;
  const q = new URLSearchParams();
  q.set("skip", String(skip));
  q.set("limit", String(limit));
  const data = await project1Get<
    KeywordSet[] | { keyword_sets?: KeywordSet[]; items?: KeywordSet[] }
  >(`${KEYWORDS_PREFIX}?${q.toString()}`);
  return normalizeList(data);
}

/** GET /api/v1/keywords/{keyword_set_id} — get keyword set by ID. */
export async function getKeywordSet(setId: string): Promise<KeywordSet> {
  const raw = await project1Get<KeywordSet & { _id?: string }>(
    `${KEYWORDS_PREFIX}/${encodeURIComponent(setId)}`
  );
  return normalizeKeywordSet(raw);
}

/** POST /api/v1/keywords — create keyword set. */
export async function createKeywordSet(
  body: KeywordSetCreateRequest
): Promise<KeywordSet> {
  const raw = await project1Post<KeywordSet & { _id?: string }>(
    KEYWORDS_PREFIX,
    body
  );
  return normalizeKeywordSet(raw);
}

/** PUT /api/v1/keywords/{keyword_set_id} — update keyword set. */
export async function updateKeywordSet(
  setId: string,
  body: KeywordSetUpdateRequest
): Promise<KeywordSet> {
  const raw = await project1Put<KeywordSet & { _id?: string }>(
    `${KEYWORDS_PREFIX}/${encodeURIComponent(setId)}`,
    body
  );
  return normalizeKeywordSet(raw);
}

/** DELETE /api/v1/keywords/{keyword_set_id} — delete keyword set. */
export async function deleteKeywordSet(setId: string): Promise<void> {
  await project1Delete<{ message?: string } | void>(
    `${KEYWORDS_PREFIX}/${encodeURIComponent(setId)}`
  );
}

/** POST /api/v1/keywords/{keyword_set_id}/keywords — add keywords to set. */
export async function addKeywordsToSet(
  setId: string,
  body: { keywords: import("@/types/api/project1").KeywordItem[] }
): Promise<KeywordSet> {
  const raw = await project1Post<KeywordSet & { _id?: string }>(
    `${KEYWORDS_PREFIX}/${encodeURIComponent(setId)}/keywords`,
    body
  );
  return normalizeKeywordSet(raw);
}

/** PUT /api/v1/keywords/{keyword_set_id}/keywords/{keyword_id} — update one keyword (e.g. is_active). */
export async function updateKeyword(
  setId: string,
  keywordId: string,
  body: KeywordUpdateRequest
): Promise<KeywordSet> {
  const raw = await project1Put<KeywordSet & { _id?: string }>(
    `${KEYWORDS_PREFIX}/${encodeURIComponent(
      setId
    )}/keywords/${encodeURIComponent(keywordId)}`,
    body
  );
  return normalizeKeywordSet(raw);
}

/** DELETE /api/v1/keywords/{keyword_set_id}/keywords/{keyword_id} — delete one keyword. */
export async function deleteKeyword(
  setId: string,
  keywordId: string
): Promise<void> {
  await project1Delete<unknown>(
    `${KEYWORDS_PREFIX}/${encodeURIComponent(
      setId
    )}/keywords/${encodeURIComponent(keywordId)}`
  );
}

/** GET /api/v1/keywords/defaults/available — list category IDs only. */
export async function getDefaultsAvailable(): Promise<DefaultsAvailableResponse> {
  return project1Get<DefaultsAvailableResponse>(
    `${KEYWORDS_PREFIX}/defaults/available`
  );
}

/** GET /api/v1/keywords/defaults/preview — keyword sets with full keywords (no DB write). Optional ?categories=... */
export async function getDefaultsPreview(
  categoryIds?: string[]
): Promise<DefaultsPreviewResponse> {
  const params = new URLSearchParams();
  if (categoryIds?.length) {
    categoryIds.forEach((c) => params.append("categories", c));
  }
  const q = params.toString();
  return project1Get<DefaultsPreviewResponse>(
    `${KEYWORDS_PREFIX}/defaults/preview${q ? `?${q}` : ""}`
  );
}

/**
 * POST /api/v1/keywords/defaults/enable
 * Send either categories (full sets) or selections (selected keywords), not both.
 * After 200, refetch GET /api/v1/keywords to show new sets with keyword ids.
 */
export async function enableDefaults(
  body: UseDefaultKeywordsRequest
): Promise<EnableDefaultsResponse> {
  const payload =
    body.selections?.length !== undefined && body.selections.length > 0
      ? { selections: body.selections }
      : { categories: body.categories ?? [] };
  return project1Post<EnableDefaultsResponse>(
    `${KEYWORDS_PREFIX}/defaults/enable`,
    payload
  );
}

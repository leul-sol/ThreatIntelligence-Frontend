/**
 * Types for Project 1 API — OSINT Threat Intelligence Platform.
 * Aligned with OpenAPI spec at /docs (localhost:5000/docs).
 * Auth: /api/v1/auth. Users: /api/v1/users.
 */

// —— Auth ——

export interface LoginRequest {
  username: string;
  password: string;
}

/** POST /api/v1/auth/login */
export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

/** POST /api/v1/auth/refresh — request */
export interface RefreshTokenRequest {
  refresh_token: string;
}

/** POST /api/v1/auth/refresh — response (RefreshTokenResponse in spec) */
export interface RefreshResponse {
  access_token: string;
  token_type?: string;
}

/** GET /api/v1/auth/me — same as UserResponse */
export interface ApiUser {
  _id: string;
  username: string;
  email: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  last_login_at?: string | null;
}

export type UserRole = "viewer" | "analyst" | "admin" | "super_admin";

/** 422 Validation — spec HTTPValidationError */
export interface ValidationError {
  loc: (string | number)[];
  msg: string;
  type: string;
}

export interface HTTPValidationError {
  detail?: ValidationError[];
}

// —— User Management (GET/POST /api/v1/users, GET/PATCH/DELETE /api/v1/users/{user_id}) ——

/** POST /api/v1/users — create user (admin only) */
export interface UserCreateRequest {
  username: string;
  email: string;
  password: string;
  full_name: string;
  role: UserRole;
}

/** PATCH /api/v1/users/{user_id} — update user */
export interface UserUpdateRequest {
  email?: string | null;
  full_name?: string | null;
  is_active?: boolean | null;
}

/** GET /api/v1/users — list response */
export interface UserListResponse {
  users: ApiUser[];
  total: number;
  page: number;
  per_page: number;
}

/** Single user (UserResponse in spec); alias for ApiUser. */
export type UserResponse = ApiUser;

/** Generic message (e.g. delete success) */
export interface MessageResponse {
  message: string;
}

// —— Threat detection (placeholder — extend when wiring threat APIs) ——

export interface ThreatListItem {
  id: string;
  type?: string;
  severity?: string;
  status?: string;
  source?: string;
  created_at?: string;
}

export interface ThreatListParams {
  status?: string;
  type?: string;
  limit?: number;
  offset?: number;
}

export interface ThreatDetail extends ThreatListItem {}

// —— Channels (Social Media Threat: GET/POST /api/v1/channels, GET/PUT/DELETE /api/v1/channels/{channel_id}) ——

export type ChannelPlatform = "telegram" | "twitter";
export type ScrapingFrequency = "hourly" | "daily" | "manual";

/** Single channel (list item or get by id). Backend may use _id. */
export interface Channel {
  id: string;
  platform: ChannelPlatform;
  channel_identifier: string;
  channel_name?: string | null;
  channel_url?: string | null;
  is_active: boolean;
  scraping_frequency: ScrapingFrequency;
  max_messages_per_scrape: number;
  total_posts_scraped?: number;
  last_scraped_at?: string | null;
  description?: string | null;
  tags?: string[];
  created_at: string;
}

/** POST /api/v1/channels — create channel */
export interface ChannelCreateRequest {
  platform: ChannelPlatform;
  channel_identifier: string;
  scraping_frequency?: ScrapingFrequency;
  max_messages_per_scrape?: number;
  description?: string | null;
  tags?: string[] | null;
}

/** PUT /api/v1/channels/{channel_id} — update channel */
export interface ChannelUpdateRequest {
  is_active?: boolean;
  scraping_frequency?: ScrapingFrequency;
  max_messages_per_scrape?: number;
  description?: string | null;
  tags?: string[] | null;
}

/** GET /api/v1/channels — list response (paginated or array) */
export interface ChannelListResponse {
  channels?: Channel[];
  items?: Channel[];
  total?: number;
  skip?: number;
  limit?: number;
}

// —— Keyword sets (Social Media Threat: GET/POST /api/v1/keywords, defaults) ——

export type KeywordSeverity = "low" | "medium" | "high" | "critical";

/** Single keyword in a set. In preview, id is null; after enable, id is e.g. kw_xxx. */
export interface KeywordItem {
  id?: string | null;
  keyword: string;
  severity?: KeywordSeverity;
  is_regex?: boolean;
  case_sensitive?: boolean;
  language?: string | null;
  /** If missing, treat as true. Use PUT .../keywords/{keyword_id} to toggle. */
  is_active?: boolean;
}

/** PUT /api/v1/keywords/{keyword_set_id}/keywords/{keyword_id} — partial update (e.g. is_active) */
export interface KeywordUpdateRequest {
  keyword?: string;
  severity?: KeywordSeverity;
  is_regex?: boolean;
  case_sensitive?: boolean;
  language?: string | null;
  is_active?: boolean;
}

/** Keyword set (list item or get by id). Backend may use _id. */
export interface KeywordSet {
  id: string;
  name: string;
  description?: string | null;
  category?: string | null;
  keywords: KeywordItem[];
  is_active?: boolean;
  is_default?: boolean;
  total_matches?: number;
  created_at?: string;
}

/** POST /api/v1/keywords — create keyword set */
export interface KeywordSetCreateRequest {
  name: string;
  description?: string | null;
  category?: string | null;
  keywords?: KeywordItem[];
}

/** PUT /api/v1/keywords/{keyword_set_id} — update keyword set */
export interface KeywordSetUpdateRequest {
  name?: string;
  description?: string | null;
  category?: string | null;
  is_active?: boolean;
  keywords?: KeywordItem[];
}

/** POST /api/v1/keywords/{keyword_set_id}/keywords — add keywords */
export interface AddKeywordsRequest {
  keywords: KeywordItem[];
}

/** GET /api/v1/keywords/defaults/available — category IDs only */
export interface DefaultsAvailableResponse {
  categories: string[];
}

/** One default set in preview (no set id yet; keywords[].id is null) */
export interface DefaultPreviewKeywordSet {
  category: string;
  name: string;
  description?: string | null;
  keywords: KeywordItem[];
}

/** GET /api/v1/keywords/defaults/preview — keyword_sets with full keywords for display */
export interface DefaultsPreviewResponse {
  categories: string[];
  keyword_sets: DefaultPreviewKeywordSet[];
}

/** One selection for Option B: category + selected keyword texts */
export interface EnableDefaultsSelection {
  category: string;
  keywords: string[];
}

/** POST /api/v1/keywords/defaults/enable — request (Option A: categories; Option B: selections) */
export interface UseDefaultKeywordsRequest {
  /** Option A: enable full sets for these categories */
  categories?: string[];
  /** Option B: enable only these keyword texts per category (one set per selection) */
  selections?: EnableDefaultsSelection[];
}

/** POST /api/v1/keywords/defaults/enable — response */
export interface EnableDefaultsResponse {
  message?: string;
  keyword_set_ids?: string[];
  categories?: string[];
  selections?: EnableDefaultsSelection[];
}

/** Legacy: default set info (for backwards compat) */
export interface DefaultKeywordSetInfo {
  id?: string;
  name: string;
  description?: string | null;
  category?: string;
  keyword_count?: number;
  keywords?: KeywordItem[];
}

// —— Scraping (Multi-User Scraping) ——

/** POST /api/v1/scraping/trigger — all optional; omit to scrape all active channels with all active keyword sets */
export interface TriggerScrapingRequest {
  channel_ids?: string[] | null;
  keyword_set_ids?: string[] | null;
  limit?: number;
  include_twitter?: boolean;
}

/** POST /api/v1/scraping/trigger — response */
export interface TriggerScrapingResponse {
  job_id: string;
  status: string;
  channels_scraped?: number;
  total_posts?: number;
  matched_posts?: number;
  stored_posts?: number;
  duration_seconds?: number;
  message?: string;
}

/** GET /api/v1/scraping/jobs — single job */
export interface ScrapingJobResponse {
  id: string;
  user_id: string;
  channel_ids: string[];
  keyword_set_ids: string[];
  status: string;
  total_channels: number;
  channels_completed: number;
  total_scraped: number;
  total_matched: number;
  total_stored: number;
  errors: number;
  error_message?: string | null;
  duration_seconds?: number | null;
  started_at: string;
  completed_at?: string | null;
  created_at: string;
}

/** GET /api/v1/scraping/jobs — list response */
export interface ScrapingJobListResponse {
  total: number;
  skip: number;
  limit: number;
  jobs: ScrapingJobResponse[];
}

/** GET /api/v1/scraping/raw-posts — single raw post */
export interface RawPostResponse {
  _id?: string | null;
  platform: PlatformType;
  source_id: string;
  external_id: string;
  raw_data: Record<string, unknown>;
  scraped_at?: string;
  created_at?: string;
}

/** GET /api/v1/scraping/raw-posts — list response */
export interface RawPostListResponse {
  total: number;
  skip: number;
  limit: number;
  posts: RawPostResponse[];
}

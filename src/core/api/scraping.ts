/**
 * Scraping API (Social Media Threat).
 * POST /api/v1/scraping/trigger — start scrape (no body = all channels, all keyword sets).
 * GET /api/v1/scraping/jobs, GET /api/v1/scraping/jobs/{job_id}, GET /api/v1/scraping/raw-posts.
 */

import { project1Get, project1Post } from "@/core/api/client";
import type {
  RawPostListResponse,
  ScrapingJobListResponse,
  ScrapingJobResponse,
  TriggerScrapingRequest,
  TriggerScrapingResponse,
} from "@/types/api/project1";

const SCRAPING_PREFIX = "/api/v1/scraping";

/**
 * POST /api/v1/scraping/trigger
 * Body optional: omit (or {}) to scrape all active channels with all active keyword sets.
 * Optional: channel_ids, keyword_set_ids, limit, include_twitter.
 */
export async function triggerScraping(
  body: TriggerScrapingRequest = {}
): Promise<TriggerScrapingResponse> {
  return project1Post<TriggerScrapingResponse>(
    `${SCRAPING_PREFIX}/trigger`,
    body
  );
}

export interface ListScrapingJobsParams {
  skip?: number;
  limit?: number;
}

/**
 * GET /api/v1/scraping/jobs — list my scraping jobs.
 */
export async function listScrapingJobs(
  params: ListScrapingJobsParams = {}
): Promise<ScrapingJobListResponse> {
  const { skip = 0, limit = 50 } = params;
  const q = new URLSearchParams({ skip: String(skip), limit: String(limit) });
  return project1Get<ScrapingJobListResponse>(
    `${SCRAPING_PREFIX}/jobs?${q.toString()}`
  );
}

/**
 * GET /api/v1/scraping/jobs/{job_id} — get scraping job details.
 */
export async function getScrapingJob(
  jobId: string
): Promise<ScrapingJobResponse> {
  return project1Get<ScrapingJobResponse>(`${SCRAPING_PREFIX}/jobs/${jobId}`);
}

export interface ListRawPostsParams {
  skip?: number;
  limit?: number;
  source_id?: string;
  platform?: string;
}

/**
 * GET /api/v1/scraping/raw-posts — list raw posts (unfiltered).
 */
export async function listRawPosts(
  params: ListRawPostsParams = {}
): Promise<RawPostListResponse> {
  const { skip = 0, limit = 50, source_id, platform } = params;
  const q = new URLSearchParams({ skip: String(skip), limit: String(limit) });
  if (source_id != null && source_id !== "") q.set("source_id", source_id);
  if (platform != null && platform !== "") q.set("platform", platform);
  return project1Get<RawPostListResponse>(
    `${SCRAPING_PREFIX}/raw-posts?${q.toString()}`
  );
}

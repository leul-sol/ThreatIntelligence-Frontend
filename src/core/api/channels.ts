/**
 * Channel management API (Social Media Threat).
 * GET/POST /api/v1/channels, GET/PUT/DELETE /api/v1/channels/{channel_id}.
 */

import {
  project1Get,
  project1Post,
  project1Put,
  project1Delete,
} from "@/core/api/client";
import type {
  Channel,
  ChannelCreateRequest,
  ChannelUpdateRequest,
  ChannelListResponse,
  MessageResponse,
} from "@/types/api/project1";

const CHANNELS_PREFIX = "/api/v1/channels";

/** Normalize backend response: some APIs return _id instead of id. */
function normalizeChannel(raw: Channel & { _id?: string }): Channel {
  const id = raw.id ?? raw._id ?? "";
  return { ...raw, id };
}

function normalizeList(data: ChannelListResponse | Channel[]): Channel[] {
  const list = Array.isArray(data) ? data : data.channels ?? data.items ?? [];
  return list.map((c) => normalizeChannel(c as Channel & { _id?: string }));
}

export interface ListChannelsParams {
  skip?: number;
  limit?: number;
}

/** GET /api/v1/channels — list channels (paginated). */
export async function listChannels(
  params: ListChannelsParams = {}
): Promise<Channel[]> {
  const { skip = 0, limit = 50 } = params;
  const q = new URLSearchParams();
  q.set("skip", String(skip));
  q.set("limit", String(limit));
  const data = await project1Get<ChannelListResponse | Channel[]>(
    `${CHANNELS_PREFIX}?${q.toString()}`
  );
  return normalizeList(data);
}

/** GET /api/v1/channels/{channel_id} — get channel by ID. */
export async function getChannel(channelId: string): Promise<Channel> {
  const raw = await project1Get<Channel & { _id?: string }>(
    `${CHANNELS_PREFIX}/${encodeURIComponent(channelId)}`
  );
  return normalizeChannel(raw);
}

/** POST /api/v1/channels — create channel. */
export async function createChannel(
  body: ChannelCreateRequest
): Promise<Channel> {
  const raw = await project1Post<Channel & { _id?: string }>(
    CHANNELS_PREFIX,
    body
  );
  return normalizeChannel(raw);
}

/** PUT /api/v1/channels/{channel_id} — update channel. */
export async function updateChannel(
  channelId: string,
  body: ChannelUpdateRequest
): Promise<Channel> {
  const raw = await project1Put<Channel & { _id?: string }>(
    `${CHANNELS_PREFIX}/${encodeURIComponent(channelId)}`,
    body
  );
  return normalizeChannel(raw);
}

/** DELETE /api/v1/channels/{channel_id} — delete channel. Returns 200 or 204. */
export async function deleteChannel(channelId: string): Promise<void> {
  await project1Delete<MessageResponse | void>(
    `${CHANNELS_PREFIX}/${encodeURIComponent(channelId)}`
  );
}

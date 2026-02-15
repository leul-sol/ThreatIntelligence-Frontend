# Social Media Threat — Implementation Plan

Based on the OpenAPI spec (Swagger at `http://localhost:5000/docs`), here’s what we can implement under **Social Media Threat** and a suggested order.

---

## 1. Channel Management (`/api/v1/channels`)

**What:** Monitored Telegram (and optionally Twitter) channels.

| Action           | Endpoint                        | Notes                                                                                                                         |
| ---------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| List my channels | `GET /channels?skip=0&limit=50` | Paginated; ANALYST+                                                                                                           |
| Add channel      | `POST /channels`                | Body: `ChannelCreateRequest` (platform, channel_identifier, scraping_frequency, max_messages_per_scrape, description?, tags?) |
| Get channel      | `GET /channels/{channel_id}`    |                                                                                                                               |
| Update channel   | `PUT /channels/{channel_id}`    | Body: `ChannelUpdateRequest` (is_active?, scraping_frequency?, max_messages_per_scrape?, description?, tags?)                 |
| Delete channel   | `DELETE /channels/{channel_id}` | 204                                                                                                                           |

**UI:** Channels page — list (table/cards), Add channel modal/form, View/Edit/Delete per channel.

---

## 2. Keyword Management (`/api/v1/keywords`)

**What:** Custom keyword sets for filtering and search (ANALYST+).

| Action                         | Endpoint                                               | Notes                                                                       |
| ------------------------------ | ------------------------------------------------------ | --------------------------------------------------------------------------- |
| List my keyword sets           | `GET /keywords?skip=0&limit=50`                        |                                                                             |
| Create keyword set             | `POST /keywords`                                       | Body: `KeywordSetCreateRequest` (name, description?, category?, keywords[]) |
| Get keyword set                | `GET /keywords/{keyword_set_id}`                       |                                                                             |
| Update keyword set             | `PUT /keywords/{keyword_set_id}`                       | Body: `KeywordSetUpdateRequest`                                             |
| Delete keyword set             | `DELETE /keywords/{keyword_set_id}`                    | 204                                                                         |
| Add keywords to set            | `POST /keywords/{keyword_set_id}/keywords`             | Body: `AddKeywordsRequest` (keywords[])                                     |
| Delete specific keyword        | `DELETE /keywords/{keyword_set_id}/keywords/{keyword}` |                                                                             |
| Update specific keyword        | `PUT /keywords/{keyword_set_id}/keywords/{keyword}`    | Body: `KeywordItem`                                                         |
| Get available default keywords | `GET /keywords/defaults/available`                     | Categories + keyword sets                                                   |
| Enable default keywords        | `POST /keywords/defaults/enable`                       | Body: `UseDefaultKeywordsRequest` (categories[])                            |

**UI:** Keyword sets page — list sets, Create/Edit/Delete set, manage keywords inside a set, “Enable defaults” by category.

---

## 3. Scraping Jobs (`/api/v1/scraping`)

**What:** Trigger and monitor scraping runs for my channels (ANALYST+).

| Action           | Endpoint                                                       | Notes                                                                                     |
| ---------------- | -------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Trigger scraping | `POST /scraping/trigger`                                       | Body: `TriggerScrapingRequest` (channel_ids?, keyword_set_ids?, limit?, include_twitter?) |
| List my jobs     | `GET /scraping/jobs?skip=0&limit=50`                           |                                                                                           |
| Get job details  | `GET /scraping/jobs/{job_id}`                                  | Status, counts, duration, etc.                                                            |
| List raw posts   | `GET /scraping/raw-posts?skip=0&limit=50&source_id?&platform?` | Unfiltered raw posts                                                                      |

**UI:** Scraping page — “Trigger scrape” button/form (channels + keyword sets + options), jobs list with status and details, optional raw-posts list.

---

## 4. Posts (`/api/v1/posts`)

**What:** Scraped & classified posts (after normalization/processing).

| Action     | Endpoint                                                         | Notes                                                                    |
| ---------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------ |
| List posts | `GET /posts?status=&severity=&platform=&search=&skip=0&limit=50` | Filter by status (raw, processed, etc.), severity, platform, text search |
| Get post   | `GET /posts/{post_id}`                                           | Single post detail                                                       |

**UI:** Posts / Content page — list with filters (status, severity, platform, search), view post detail (text, platform, severity, matched keywords, etc.).

---

## 5. Intelligence / Processing (`/api/v1/intelligence`)

**What:** Run ML classification on posts.

| Action              | Endpoint                               | Notes                                                                     |
| ------------------- | -------------------------------------- | ------------------------------------------------------------------------- |
| Process batch       | `POST /intelligence/process/batch`     | Body: `ProcessBatchRequest` (post_ids[])                                  |
| Process pending     | `POST /intelligence/process/pending`   | Body: `ProcessPendingRequest` (platform?, start_date?, end_date?, limit?) |
| Process single post | `POST /intelligence/process/{post_id}` |                                                                           |
| Get stats           | `GET /intelligence/stats`              | Total/processed/pending, by severity, by platform, last_processed_at      |

**UI:** From Posts page — “Process pending” / “Process selected” actions; optional small stats widget or stats page.

---

## 6. Alerts (`/api/v1/alerts`)

**What:** Alerts from rules / ML (e.g. high-severity or rule matches).

| Action       | Endpoint                                        | Notes                                                                                              |
| ------------ | ----------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| List alerts  | `GET /alerts?limit=50&skip=0&status=&severity=` | Filter by status (new, acknowledged, resolved, etc.), severity                                     |
| Get alert    | `GET /alerts/{alert_id}`                        |                                                                                                    |
| Update alert | `PATCH /alerts/{alert_id}`                      | Body: `AlertUpdateRequest` (status?, assigned_to?, resolution_notes?, tags?) — e.g. set “resolved” |

**UI:** Alerts page — list with filters, view alert detail, update status/resolution.

---

## 7. Alert Posts / Triage Queue (`/api/v1/alert-posts`)

**What:** Posts that need review (canonical triage queue).

| Action           | Endpoint                                      | Notes                           |
| ---------------- | --------------------------------------------- | ------------------------------- |
| List alert posts | `GET /alert-posts?limit=50&skip=0&status=new` | Default status “new”; paginated |

**UI:** Triage queue page (or tab under Alerts) — list posts to review, optional status update (if API supports PATCH for alert-posts).

---

## 8. Data Ingestion (one-off scrape)

**What:** Manual one-off Telegram or Twitter scrape (in addition to “Trigger scraping” for my channels).

| Action                  | Endpoint                          | Notes                                                                                   |
| ----------------------- | --------------------------------- | --------------------------------------------------------------------------------------- |
| Scrape Telegram channel | `POST /ingestion/telegram/scrape` | Body: `TelegramScrapeRequest` (channel, limit?, start_date?, end_date?)                 |
| Scrape Twitter/X search | `POST /ingestion/twitter/scrape`  | Body: `TwitterScrapeRequest` (query?, keyword_set_ids?, limit?, start_date?, end_date?) |

**UI:** Optional “Quick scrape” section or separate Ingestion page — form for Telegram channel or Twitter query.

---

## Suggested implementation order

1. **Channels** — Foundation: add/list/edit/delete monitored channels.
2. **Keyword sets** — Needed for filtering and for trigger scraping; list/create/edit/delete sets + manage keywords + defaults.
3. **Scraping** — Trigger scraping (channels + keyword sets), list jobs, view job details; optionally raw-posts.
4. **Posts** — List posts with filters, view post detail (main “Content” under Social Media Threat).
5. **Intelligence** — “Process pending” / “Process selected” from Posts; optional stats.
6. **Alerts** — List alerts, view, update status (e.g. resolved).
7. **Alert posts (triage)** — List triage queue; optional status updates.
8. **Ingestion (optional)** — One-off Telegram/Twitter scrape if you want it in the UI.

---

## Technical steps per area

- **Types:** Add request/response types (and enums) to `src/types/api/project1.ts` (or a dedicated `social.ts`) from the OpenAPI schemas.
- **API module:** e.g. `src/core/api/channels.ts`, `keywords.ts`, `scraping.ts`, `posts.ts`, `alerts.ts` using `project1Fetch` / `project1Get` / `project1Post` / etc.
- **Routes:** Add routes under `/social-threat` (e.g. `/social-threat/channels`, `/social-threat/keywords`, `/social-threat/scraping`, `/social-threat/posts`, `/social-threat/alerts`, `/social-threat/triage`).
- **Sidebar:** Add submenu links under “Social Media Threat” for Channels, Keywords, Scraping, Posts, Alerts, Triage (as needed).
- **Role:** Restrict ANALYST+ (or per-endpoint) via `RoleGuard` where the API requires it.

If you tell me which area you want first (e.g. Channels or Keywords), I can outline the exact types, API functions, and page structure for that part next.

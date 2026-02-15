/**
 * Scraping — Social Media Threat.
 * Trigger scrape (POST /api/v1/scraping/trigger), raw posts (GET /api/v1/scraping/raw-posts).
 */

import { useEffect, useRef, useState } from "react";
import { listRawPosts, triggerScraping } from "@/core/api/scraping";
import type {
  RawPostResponse,
  TriggerScrapingResponse,
} from "@/types/api/project1";

export function ScrapingPage() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastRun, setLastRun] = useState<TriggerScrapingResponse | null>(null);

  const [rawPosts, setRawPosts] = useState<RawPostResponse[]>([]);
  const [rawTotal, setRawTotal] = useState(0);
  const [rawLoading, setRawLoading] = useState(true);
  const [rawError, setRawError] = useState<string | null>(null);
  const [rawSkip, setRawSkip] = useState(0);
  const [rawLimit, setRawLimit] = useState(20);
  const [rawSearch, setRawSearch] = useState("");
  const rawSearchFirstMount = useRef(true);
  const [rawModalPost, setRawModalPost] = useState<RawPostResponse | null>(
    null
  );

  /** When searching we load a batch and filter client-side (partial match). When not searching we use API pagination. */
  const searchTrimmed = rawSearch.trim().toLowerCase();
  const isSearchMode = searchTrimmed.length > 0;
  const rawPostsFiltered = isSearchMode
    ? rawPosts.filter(
        (p) =>
          (p.source_id || "").toLowerCase().includes(searchTrimmed) ||
          (p.platform || "").toLowerCase().includes(searchTrimmed)
      )
    : rawPosts;

  function loadRawPosts(skip: number = 0, limitOverride?: number) {
    setRawLoading(true);
    setRawError(null);
    const searching = rawSearch.trim().length > 0;
    const params: {
      skip: number;
      limit: number;
      source_id?: string;
    } = {
      skip: searching ? 0 : skip,
      limit: searching ? 200 : limitOverride ?? rawLimit,
    };
    listRawPosts(params)
      .then((res) => {
        setRawPosts(res.posts);
        setRawTotal(res.total);
        setRawSkip(skip);
      })
      .catch((e) =>
        setRawError(e instanceof Error ? e.message : "Failed to load raw posts")
      )
      .finally(() => setRawLoading(false));
  }

  useEffect(() => {
    loadRawPosts(0);
  }, []);

  useEffect(() => {
    if (rawSearchFirstMount.current) {
      rawSearchFirstMount.current = false;
      return;
    }
    const t = setTimeout(() => loadRawPosts(0), 400);
    return () => clearTimeout(t);
  }, [rawSearch]);

  async function handleStartScrape() {
    setError(null);
    setSubmitting(true);
    try {
      const res = await triggerScraping({});
      setLastRun(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to start scrape");
    } finally {
      setSubmitting(false);
    }
  }

  const rawCurrentPage = rawLimit > 0 ? Math.floor(rawSkip / rawLimit) + 1 : 1;
  const rawTotalPages =
    rawLimit > 0 ? Math.max(1, Math.ceil(rawTotal / rawLimit)) : 1;
  const rawStart = rawTotal === 0 ? 0 : rawSkip + 1;
  const rawEnd = Math.min(rawSkip + rawLimit, rawTotal);

  function goToRawPage(page: number) {
    const skip = (page - 1) * rawLimit;
    if (skip < 0 || skip >= rawTotal) return;
    loadRawPosts(skip);
  }

  const formatDate = (s: string | undefined) =>
    s ? new Date(s).toLocaleString() : "—";

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="mb-0">Scraping</h1>
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleStartScrape}
          disabled={submitting}
          aria-label="Start scrape"
        >
          <i className="feather-play me-1" aria-hidden />
          {submitting ? "Starting…" : "Start scrape"}
        </button>
      </div>
      <p className="text-muted mb-4">
        Start a scrape using all your active channels and keyword sets. No need
        to pick channels or keywords — just start.
      </p>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {lastRun && (
        <div
          className="alert alert-success d-flex flex-column gap-1"
          role="status"
        >
          <strong>Scrape started</strong>
          <span>{lastRun.message ?? "Job submitted."}</span>
          <span className="small font-monospace">Job ID: {lastRun.job_id}</span>
          {lastRun.status && (
            <span className="small text-capitalize">
              Status: {lastRun.status}
            </span>
          )}
        </div>
      )}

      <div className="card stretch stretch-full">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h6 className="text-muted mb-0">Raw posts</h6>
            <input
              type="search"
              className="form-control form-control-sm raw-posts-search"
              placeholder="Search by channel or source…"
              value={rawSearch}
              onChange={(e) => setRawSearch(e.target.value)}
              aria-label="Search raw posts"
            />
          </div>
          {rawLoading && (
            <div className="text-center py-4 text-muted">
              <span className="spinner-border spinner-border-sm me-2" />
              Loading raw posts…
            </div>
          )}
          {rawError && (
            <div className="alert alert-warning mb-0" role="alert">
              {rawError}
            </div>
          )}
          {!rawLoading && !rawError && rawPostsFiltered.length === 0 && (
            <div className="text-center py-4 text-muted">
              {isSearchMode
                ? "No matching posts in this batch. Try a different search or clear to see all."
                : "No raw posts. Run a scrape first."}
            </div>
          )}
          {!rawLoading && !rawError && rawPostsFiltered.length > 0 && (
            <>
              <div className="table-responsive mb-3">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th scope="col">Platform</th>
                      <th scope="col" className="raw-posts-col-source-id">
                        Source ID
                      </th>
                      <th scope="col">Scraped at</th>
                      <th scope="col">Raw data</th>
                      <th scope="col" className="text-end">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rawPostsFiltered.map((p, idx) => (
                      <tr
                        key={
                          p._id ??
                          `${p.platform}-${p.source_id}-${p.external_id}-${idx}`
                        }
                      >
                        <td>
                          <span className="badge bg-secondary text-uppercase">
                            {p.platform}
                          </span>
                        </td>
                        <td className="font-monospace small raw-posts-col-source-id">
                          {p.source_id}
                        </td>
                        <td className="small text-muted">
                          {formatDate(p.scraped_at ?? p.created_at)}
                        </td>
                        <td className="raw-data-cell">
                          <span className="scraping-raw-text">
                            {typeof (p.raw_data as Record<string, unknown>)
                              ?.text === "string"
                              ? (p.raw_data as Record<string, unknown>).text
                              : (p.raw_data as Record<string, unknown>)
                                  ?.message != null
                              ? String(
                                  (p.raw_data as Record<string, unknown>)
                                    .message
                                )
                              : "—"}
                          </span>
                        </td>
                        <td className="text-end">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => setRawModalPost(p)}
                          >
                            View full
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
                <div className="d-flex align-items-center gap-2">
                  {isSearchMode ? (
                    <span className="small text-muted">
                      {rawPostsFiltered.length} match
                      {rawPostsFiltered.length !== 1 ? "es" : ""} (in first 200
                      posts)
                    </span>
                  ) : (
                    <>
                      <span className="small text-muted">
                        Showing {rawStart}–{rawEnd} of {rawTotal}
                      </span>
                      <span className="small text-muted">·</span>
                      <label className="small text-muted d-flex align-items-center gap-1 mb-0">
                        Per page
                        <select
                          className="form-select form-select-sm raw-posts-per-page"
                          value={rawLimit}
                          onChange={(e) => {
                            const n = Number(e.target.value);
                            setRawLimit(n);
                            setRawSkip(0);
                            loadRawPosts(0, n);
                          }}
                        >
                          <option value={10}>10</option>
                          <option value={20}>20</option>
                          <option value={50}>50</option>
                        </select>
                      </label>
                    </>
                  )}
                </div>
                {!isSearchMode && (
                  <nav aria-label="Raw posts pagination">
                    <ul className="pagination pagination-sm mb-0">
                      <li
                        className={`page-item ${
                          rawCurrentPage <= 1 ? "disabled" : ""
                        }`}
                      >
                        <button
                          type="button"
                          className="page-link"
                          onClick={() => goToRawPage(rawCurrentPage - 1)}
                          disabled={rawCurrentPage <= 1}
                        >
                          Previous
                        </button>
                      </li>
                      {Array.from({ length: rawTotalPages }, (_, i) => i + 1)
                        .filter((p) => {
                          if (rawTotalPages <= 7) return true;
                          if (p === 1 || p === rawTotalPages) return true;
                          if (Math.abs(p - rawCurrentPage) <= 1) return true;
                          return false;
                        })
                        .reduce<number[]>((acc, p, i, arr) => {
                          if (i > 0 && p - (arr[i - 1] ?? 0) > 1) acc.push(-1);
                          acc.push(p);
                          return acc;
                        }, [])
                        .map((p, pageIdx) =>
                          p === -1 ? (
                            <li
                              key={`ellipsis-${pageIdx}`}
                              className="page-item disabled"
                            >
                              <span className="page-link">…</span>
                            </li>
                          ) : (
                            <li
                              key={p}
                              className={`page-item ${
                                p === rawCurrentPage ? "active" : ""
                              }`}
                            >
                              <button
                                type="button"
                                className="page-link"
                                onClick={() => goToRawPage(p)}
                              >
                                {p}
                              </button>
                            </li>
                          )
                        )}
                      <li
                        className={`page-item ${
                          rawCurrentPage >= rawTotalPages ? "disabled" : ""
                        }`}
                      >
                        <button
                          type="button"
                          className="page-link"
                          onClick={() => goToRawPage(rawCurrentPage + 1)}
                          disabled={rawCurrentPage >= rawTotalPages}
                        >
                          Next
                        </button>
                      </li>
                    </ul>
                  </nav>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Raw data modal */}
      {rawModalPost && (
        <div
          className="modal fade show d-block scraping-raw-modal"
          tabIndex={-1}
          role="dialog"
          onClick={() => setRawModalPost(null)}
        >
          <div
            className="modal-dialog modal-lg modal-dialog-scrollable"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  Raw data — {rawModalPost.platform} /{" "}
                  {rawModalPost.external_id}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setRawModalPost(null)}
                  aria-label="Close"
                />
              </div>
              <div className="modal-body">
                <pre className="small mb-0 font-monospace text-break scraping-raw-data-pre">
                  {JSON.stringify(rawModalPost.raw_data, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

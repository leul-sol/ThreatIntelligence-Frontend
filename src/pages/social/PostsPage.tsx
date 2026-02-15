/**
 * Posts (Content) — Social Media Threat. Demo data only (no API).
 * API: GET /api/v1/posts?status=&severity=&platform=&search=&skip=&limit=
 */

import { useState } from "react";
import { DEMO_POSTS } from "@/data/socialDemo";

export function PostsPage() {
  const [search, setSearch] = useState("");
  const [platform, setPlatform] = useState("");
  const [severity, setSeverity] = useState("");
  const posts = DEMO_POSTS;

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <h1 className="mb-0">Content (Posts)</h1>
        <div className="d-flex gap-2 flex-wrap align-items-center">
          <input
            type="text"
            className="form-control form-control-sm"
            style={{ width: 200 }}
            placeholder="Search text..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search posts"
          />
          <select
            className="form-select form-select-sm"
            style={{ width: 120 }}
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            aria-label="Filter by platform"
          >
            <option value="">All platforms</option>
            <option value="telegram">Telegram</option>
            <option value="twitter">Twitter</option>
          </select>
          <select
            className="form-select form-select-sm"
            style={{ width: 120 }}
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
            aria-label="Filter by severity"
          >
            <option value="">All severity</option>
            <option value="normal">Normal</option>
            <option value="sensitive">Sensitive</option>
            <option value="critical">Critical</option>
          </select>
          <button
            type="button"
            className="btn btn-soft-primary btn-sm"
            aria-label="Process pending"
          >
            <i className="feather-cpu me-1"></i>
            Process pending
          </button>
        </div>
      </div>
      <p className="text-muted mb-4">
        Scraped and classified posts. Demo data — connect API for real posts.
      </p>
      <div className="card stretch stretch-full">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>Platform</th>
                  <th>Author</th>
                  <th>Text</th>
                  <th>Status</th>
                  <th>Severity</th>
                  <th>Posted</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((p) => (
                  <tr key={p._id}>
                    <td>
                      <span className="badge bg-soft-primary text-primary text-capitalize">
                        {p.platform}
                      </span>
                    </td>
                    <td>{p.author}</td>
                    <td className="text-break" style={{ maxWidth: 280 }}>
                      {p.text.length > 80 ? `${p.text.slice(0, 80)}…` : p.text}
                    </td>
                    <td>
                      <span className="badge bg-soft-secondary text-secondary text-capitalize">
                        {p.status}
                      </span>
                    </td>
                    <td>
                      {p.severity ? (
                        <span
                          className={`badge ${
                            p.severity === "critical"
                              ? "bg-soft-danger text-danger"
                              : p.severity === "sensitive"
                              ? "bg-soft-warning text-warning"
                              : "bg-soft-success text-success"
                          } text-capitalize`}
                        >
                          {p.severity}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="text-muted small">
                      {new Date(p.posted_at).toLocaleString()}
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="btn btn-soft-primary btn-sm"
                        aria-label="View post"
                      >
                        <i className="feather-eye"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

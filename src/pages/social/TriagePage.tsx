/**
 * Triage queue (Alert posts) — Social Media Threat. Demo data only (no API).
 * API: GET /api/v1/alert-posts?limit=&skip=&status=
 */

import { DEMO_ALERT_POSTS } from "@/data/socialDemo";

export function TriagePage() {
  const posts = DEMO_ALERT_POSTS;

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <h1 className="mb-0">Triage queue</h1>
        <select
          className="form-select form-select-sm"
          style={{ width: 140 }}
          aria-label="Filter by status"
        >
          <option value="new">New</option>
          <option value="acknowledged">Acknowledged</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>
      <p className="text-muted mb-4">
        Posts needing review. Demo data — connect API for real triage queue.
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
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Recommendation</th>
                  <th>Posted</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((p) => (
                  <tr key={p.id}>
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
                      <span
                        className={`badge ${
                          p.severity === "critical"
                            ? "bg-soft-danger text-danger"
                            : "bg-soft-warning text-warning"
                        } text-capitalize`}
                      >
                        {p.severity}
                      </span>
                    </td>
                    <td>
                      <span className="badge bg-soft-secondary text-secondary text-capitalize">
                        {p.status}
                      </span>
                    </td>
                    <td className="small">
                      {p.flagging_recommendation ?? "—"}
                    </td>
                    <td className="text-muted small">
                      {p.posted_at
                        ? new Date(p.posted_at).toLocaleString()
                        : "—"}
                    </td>
                    <td className="text-end">
                      <div className="btn-group btn-group-sm">
                        <button
                          type="button"
                          className="btn btn-soft-primary"
                          aria-label="View"
                        >
                          <i className="feather-eye"></i>
                        </button>
                        <button
                          type="button"
                          className="btn btn-soft-secondary"
                          aria-label="Acknowledge"
                        >
                          <i className="feather-check"></i>
                        </button>
                      </div>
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

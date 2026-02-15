/**
 * Alerts — Social Media Threat. Demo data only (no API).
 * API: GET /api/v1/alerts, GET/PATCH /api/v1/alerts/{id}
 */

import { DEMO_ALERTS } from "@/data/socialDemo";

export function AlertsPage() {
  const alerts = DEMO_ALERTS;

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <h1 className="mb-0">Alerts</h1>
        <div className="d-flex gap-2">
          <select
            className="form-select form-select-sm"
            style={{ width: 140 }}
            aria-label="Filter by status"
          >
            <option value="">All status</option>
            <option value="new">New</option>
            <option value="acknowledged">Acknowledged</option>
            <option value="resolved">Resolved</option>
          </select>
          <select
            className="form-select form-select-sm"
            style={{ width: 120 }}
            aria-label="Filter by severity"
          >
            <option value="">All severity</option>
            <option value="critical">Critical</option>
            <option value="sensitive">Sensitive</option>
          </select>
        </div>
      </div>
      <p className="text-muted mb-4">
        Alerts from rules and ML. Demo data — connect API for real alerts.
      </p>
      <div className="card stretch stretch-full">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Severity</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Posts</th>
                  <th>Created</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {alerts.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <span className="fw-medium">{a.title}</span>
                      {a.description && (
                        <p className="mb-0 small text-muted">{a.description}</p>
                      )}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          a.severity === "critical"
                            ? "bg-soft-danger text-danger"
                            : "bg-soft-warning text-warning"
                        } text-capitalize`}
                      >
                        {a.severity}
                      </span>
                    </td>
                    <td>{a.priority_score}</td>
                    <td>
                      <span className="badge bg-soft-secondary text-secondary text-capitalize">
                        {a.status}
                      </span>
                    </td>
                    <td>{a.post_ids.length}</td>
                    <td className="text-muted small">
                      {new Date(a.created_at).toLocaleString()}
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
                          aria-label="Update status"
                        >
                          <i className="feather-edit-2"></i>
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

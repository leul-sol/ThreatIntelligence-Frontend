/**
 * Social Media Threat — Overview with stats. Demo data only (no API).
 */

import { Link } from "react-router-dom";
import { DEMO_STATS } from "@/data/socialDemo";

export function SocialOverviewPage() {
  const s = DEMO_STATS;

  return (
    <div className="container-fluid py-4">
      <h1 className="mb-4">Social Media Threat</h1>
      <p className="text-muted mb-4">
        Monitor channels, keyword sets, scraping jobs, posts, and alerts. Demo
        data — connect API for live data.
      </p>

      <div className="row g-3 mb-4">
        <div className="col-xxl-3 col-md-6">
          <div className="card stretch stretch-full">
            <div className="card-body">
              <div className="d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center gap-3">
                  <div className="avatar-text avatar-xl rounded">
                    <i className="feather-file-text"></i>
                  </div>
                  <div>
                    <span className="d-block text-muted small">
                      Total posts
                    </span>
                    <span className="fs-24 fw-bolder d-block">
                      {s.total_posts.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-xxl-3 col-md-6">
          <div className="card stretch stretch-full">
            <div className="card-body">
              <div className="d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center gap-3">
                  <div className="avatar-text avatar-xl rounded bg-soft-success">
                    <i className="feather-check text-success"></i>
                  </div>
                  <div>
                    <span className="d-block text-muted small">Processed</span>
                    <span className="fs-24 fw-bolder d-block">
                      {s.processed_posts.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-xxl-3 col-md-6">
          <div className="card stretch stretch-full">
            <div className="card-body">
              <div className="d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center gap-3">
                  <div className="avatar-text avatar-xl rounded bg-soft-warning">
                    <i className="feather-clock text-warning"></i>
                  </div>
                  <div>
                    <span className="d-block text-muted small">Pending</span>
                    <span className="fs-24 fw-bolder d-block">
                      {s.pending_posts.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-xxl-3 col-md-6">
          <div className="card stretch stretch-full">
            <div className="card-body">
              <div className="d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center gap-3">
                  <div className="avatar-text avatar-xl rounded bg-soft-danger">
                    <i className="feather-alert-triangle text-danger"></i>
                  </div>
                  <div>
                    <span className="d-block text-muted small">Critical</span>
                    <span className="fs-24 fw-bolder d-block">
                      {s.critical_count.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card stretch stretch-full">
        <div className="card-body">
          <h5 className="mb-3">Quick links</h5>
          <div className="d-flex flex-wrap gap-2">
            <Link to="/social-threat/channels" className="btn btn-soft-primary">
              <i className="feather-radio me-1"></i>
              Channels
            </Link>
            <Link to="/social-threat/keywords" className="btn btn-soft-primary">
              <i className="feather-hash me-1"></i>
              Keyword sets
            </Link>
            <Link to="/social-threat/scraping" className="btn btn-soft-primary">
              <i className="feather-play me-1"></i>
              Scraping
            </Link>
            <Link to="/social-threat/posts" className="btn btn-soft-primary">
              <i className="feather-file-text me-1"></i>
              Content (Posts)
            </Link>
            <Link to="/social-threat/alerts" className="btn btn-soft-primary">
              <i className="feather-alert-circle me-1"></i>
              Alerts
            </Link>
            <Link to="/social-threat/triage" className="btn btn-soft-primary">
              <i className="feather-inbox me-1"></i>
              Triage queue
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Channels — Social Media Threat. Full CRUD with API.
 * API: GET/POST /api/v1/channels, GET/PUT/DELETE /api/v1/channels/{id}
 */

import { useCallback, useEffect, useState } from "react";
import {
  listChannels,
  createChannel,
  updateChannel,
  deleteChannel,
} from "@/core/api/channels";
import type {
  Channel,
  ChannelPlatform,
  ScrapingFrequency,
  ChannelCreateRequest,
  ChannelUpdateRequest,
} from "@/types/api/project1";

const PLATFORMS: ChannelPlatform[] = ["telegram", "twitter"];
const FREQUENCIES: ScrapingFrequency[] = ["hourly", "daily", "manual"];

export function ChannelsPage() {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modal, setModal] = useState<
    "create" | "view" | "edit" | "delete" | null
  >(null);
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);

  const loadChannels = useCallback(() => {
    setLoading(true);
    setError(null);
    listChannels({ skip: 0, limit: 100 })
      .then(setChannels)
      .catch(() => setError("Could not load channels."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadChannels();
  }, [loadChannels]);

  function openCreate() {
    setModal("create");
  }
  function openView(ch: Channel) {
    setSelectedChannel(ch);
    setModal("view");
  }
  function openEdit(ch: Channel) {
    setSelectedChannel(ch);
    setModal("edit");
  }
  function openDelete(ch: Channel) {
    setSelectedChannel(ch);
    setModal("delete");
  }
  function closeModal() {
    setModal(null);
    setSelectedChannel(null);
  }

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="mb-0">Channels</h1>
        <button
          type="button"
          className="btn btn-primary"
          onClick={openCreate}
          aria-label="Add channel"
        >
          <i className="feather-plus me-1"></i>
          Add channel
        </button>
      </div>
      <p className="text-muted mb-4">
        Monitored Telegram and Twitter channels. Add channels to scrape and
        manage scraping frequency.
      </p>

      {error && (
        <div className="alert alert-warning" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-muted">Loading channels…</p>
      ) : channels.length === 0 && !error ? (
        <p className="text-muted">No channels yet. Add one to get started.</p>
      ) : (
        <div className="card stretch stretch-full">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead>
                  <tr>
                    <th>Platform</th>
                    <th>Channel</th>
                    <th>Frequency</th>
                    <th>Posts scraped</th>
                    <th>Last scraped</th>
                    <th>Active</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {channels.map((ch) => (
                    <tr key={ch.id}>
                      <td>
                        <span className="badge bg-soft-primary text-primary text-capitalize">
                          {ch.platform}
                        </span>
                      </td>
                      <td>
                        <span className="fw-medium">
                          {ch.channel_name ?? ch.channel_identifier}
                        </span>
                        {ch.channel_url && (
                          <a
                            href={ch.channel_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ms-1 small text-muted"
                            aria-label={`Open ${ch.channel_identifier} in new tab`}
                          >
                            <i
                              className="feather-external-link"
                              aria-hidden
                            ></i>
                          </a>
                        )}
                      </td>
                      <td className="text-capitalize">
                        {ch.scraping_frequency}
                      </td>
                      <td>{ch.total_posts_scraped ?? 0}</td>
                      <td className="text-muted small">
                        {ch.last_scraped_at
                          ? new Date(ch.last_scraped_at).toLocaleString()
                          : "—"}
                      </td>
                      <td>
                        {ch.is_active ? (
                          <span className="badge bg-soft-success text-success">
                            Yes
                          </span>
                        ) : (
                          <span className="badge bg-soft-secondary text-secondary">
                            No
                          </span>
                        )}
                      </td>
                      <td className="text-end">
                        <div className="btn-group btn-group-sm">
                          <button
                            type="button"
                            className="btn btn-soft-primary"
                            onClick={() => openView(ch)}
                            aria-label="View"
                          >
                            <i className="feather-eye"></i>
                          </button>
                          <button
                            type="button"
                            className="btn btn-soft-secondary"
                            onClick={() => openEdit(ch)}
                            aria-label="Edit"
                          >
                            <i className="feather-edit-2"></i>
                          </button>
                          <button
                            type="button"
                            className="btn btn-soft-danger"
                            onClick={() => openDelete(ch)}
                            aria-label="Delete"
                          >
                            <i className="feather-trash-2"></i>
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
      )}

      {modal === "create" && (
        <CreateChannelModal
          onClose={closeModal}
          onSuccess={() => {
            closeModal();
            loadChannels();
          }}
        />
      )}

      {modal === "view" && selectedChannel && (
        <ViewChannelModal channel={selectedChannel} onClose={closeModal} />
      )}

      {modal === "edit" && selectedChannel && (
        <EditChannelModal
          key={selectedChannel.id}
          channel={selectedChannel}
          onClose={closeModal}
          onSuccess={() => {
            closeModal();
            loadChannels();
          }}
        />
      )}

      {modal === "delete" && selectedChannel && (
        <DeleteChannelModal
          channel={selectedChannel}
          onClose={closeModal}
          onSuccess={() => {
            closeModal();
            loadChannels();
          }}
        />
      )}
    </div>
  );
}

// —— Create channel modal ——
function CreateChannelModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [platform, setPlatform] = useState<ChannelPlatform>("telegram");
  const [channel_identifier, setChannelIdentifier] = useState("");
  const [scraping_frequency, setScrapingFrequency] =
    useState<ScrapingFrequency>("hourly");
  const [max_messages_per_scrape, setMaxMessagesPerScrape] = useState(100);
  const [description, setDescription] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const body: ChannelCreateRequest = {
      platform,
      channel_identifier: channel_identifier.trim(),
      scraping_frequency,
      max_messages_per_scrape,
      description: description.trim() || undefined,
      tags: tags.length ? tags : undefined,
    };
    try {
      await createChannel(body);
      onSuccess();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to create channel"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="modal show d-block"
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="modal-backdrop show"
        onClick={onClose}
        aria-hidden="true"
      ></div>
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content">
          <div className="modal-header py-2">
            <h5 className="modal-title">Add channel</h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
              aria-label="Close"
            ></button>
          </div>
          <form onSubmit={handleSubmit}>
            <div
              className="modal-body py-3"
              style={{ maxHeight: "80vh", overflowY: "auto" }}
            >
              {formError && (
                <div className="alert alert-danger py-2 mb-3" role="alert">
                  {formError}
                </div>
              )}
              <div className="row g-2 mb-2">
                <div className="col-md-6">
                  <label className="form-label" htmlFor="create-platform">
                    Platform
                  </label>
                  <select
                    id="create-platform"
                    className="form-select"
                    value={platform}
                    onChange={(e) =>
                      setPlatform(e.target.value as ChannelPlatform)
                    }
                    aria-label="Platform"
                  >
                    {PLATFORMS.map((p) => (
                      <option key={p} value={p}>
                        {p.charAt(0).toUpperCase() + p.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="create-frequency">
                    Scraping frequency
                  </label>
                  <select
                    id="create-frequency"
                    className="form-select"
                    value={scraping_frequency}
                    onChange={(e) =>
                      setScrapingFrequency(e.target.value as ScrapingFrequency)
                    }
                    aria-label="Scraping frequency"
                  >
                    {FREQUENCIES.map((f) => (
                      <option key={f} value={f}>
                        {f.charAt(0).toUpperCase() + f.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mb-2">
                <label
                  className="form-label"
                  htmlFor="create-channel-identifier"
                >
                  Channel identifier
                </label>
                <input
                  id="create-channel-identifier"
                  type="text"
                  className="form-control"
                  value={channel_identifier}
                  onChange={(e) => setChannelIdentifier(e.target.value)}
                  placeholder="e.g. SecurityNews or @username"
                  required
                  autoComplete="off"
                  aria-label="Channel identifier"
                />
                <small className="text-muted">
                  Telegram: username (no @). Twitter: handle or search name.
                </small>
              </div>
              <div className="row g-2 mb-2">
                <div className="col-md-6">
                  <label className="form-label" htmlFor="create-max-messages">
                    Max messages per scrape
                  </label>
                  <input
                    id="create-max-messages"
                    type="number"
                    className="form-control"
                    value={max_messages_per_scrape}
                    onChange={(e) =>
                      setMaxMessagesPerScrape(
                        Math.max(1, parseInt(e.target.value, 10) || 1)
                      )
                    }
                    min={1}
                    max={1000}
                    aria-label="Max messages per scrape"
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="create-tags">
                    Tags (optional)
                  </label>
                  <input
                    id="create-tags"
                    type="text"
                    className="form-control"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="e.g. security, osint"
                    autoComplete="off"
                    aria-label="Tags"
                  />
                </div>
              </div>
              <div className="mb-0">
                <label className="form-label" htmlFor="create-description">
                  Description (optional)
                </label>
                <input
                  id="create-description"
                  type="text"
                  className="form-control"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short description"
                  autoComplete="off"
                  aria-label="Description"
                />
              </div>
            </div>
            <div className="modal-footer py-2">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? "Creating…" : "Add channel"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// —— View channel modal ——
function ViewChannelModal({
  channel,
  onClose,
}: {
  channel: Channel;
  onClose: () => void;
}) {
  return (
    <div
      className="modal show d-block"
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="modal-backdrop show"
        onClick={onClose}
        aria-hidden="true"
      ></div>
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Channel details</h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
              aria-label="Close"
            ></button>
          </div>
          <div className="modal-body">
            <dl className="row mb-0">
              <dt className="col-sm-3 text-muted">Platform</dt>
              <dd className="col-sm-9 text-capitalize">{channel.platform}</dd>
              <dt className="col-sm-3 text-muted">Identifier</dt>
              <dd className="col-sm-9">{channel.channel_identifier}</dd>
              <dt className="col-sm-3 text-muted">Name</dt>
              <dd className="col-sm-9">{channel.channel_name ?? "—"}</dd>
              <dt className="col-sm-3 text-muted">URL</dt>
              <dd className="col-sm-9">
                {channel.channel_url ? (
                  <a
                    href={channel.channel_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {channel.channel_url}
                  </a>
                ) : (
                  "—"
                )}
              </dd>
              <dt className="col-sm-3 text-muted">Scraping frequency</dt>
              <dd className="col-sm-9 text-capitalize">
                {channel.scraping_frequency}
              </dd>
              <dt className="col-sm-3 text-muted">Max messages per scrape</dt>
              <dd className="col-sm-9">{channel.max_messages_per_scrape}</dd>
              <dt className="col-sm-3 text-muted">Posts scraped</dt>
              <dd className="col-sm-9">{channel.total_posts_scraped ?? 0}</dd>
              <dt className="col-sm-3 text-muted">Last scraped</dt>
              <dd className="col-sm-9">
                {channel.last_scraped_at
                  ? new Date(channel.last_scraped_at).toLocaleString()
                  : "—"}
              </dd>
              <dt className="col-sm-3 text-muted">Active</dt>
              <dd className="col-sm-9">{channel.is_active ? "Yes" : "No"}</dd>
              <dt className="col-sm-3 text-muted">Description</dt>
              <dd className="col-sm-9">{channel.description ?? "—"}</dd>
              <dt className="col-sm-3 text-muted">Tags</dt>
              <dd className="col-sm-9">
                {channel.tags?.length ? channel.tags.join(", ") : "—"}
              </dd>
              <dt className="col-sm-3 text-muted">Created</dt>
              <dd className="col-sm-9">
                {new Date(channel.created_at).toLocaleString()}
              </dd>
            </dl>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-primary" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// —— Edit channel modal ——
function EditChannelModal({
  channel,
  onClose,
  onSuccess,
}: {
  channel: Channel;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [is_active, setIsActive] = useState(channel.is_active);
  const [scraping_frequency, setScrapingFrequency] =
    useState<ScrapingFrequency>(channel.scraping_frequency);
  const [max_messages_per_scrape, setMaxMessagesPerScrape] = useState(
    channel.max_messages_per_scrape
  );
  const [description, setDescription] = useState(channel.description ?? "");
  const [tagsInput, setTagsInput] = useState((channel.tags ?? []).join(", "));
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const body: ChannelUpdateRequest = {
      is_active,
      scraping_frequency,
      max_messages_per_scrape,
      description: description.trim() || null,
      tags: tags.length ? tags : null,
    };
    try {
      await updateChannel(channel.id, body);
      onSuccess();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to update channel"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="modal show d-block"
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="modal-backdrop show"
        onClick={onClose}
        aria-hidden="true"
      ></div>
      <div
        className="modal-dialog modal-dialog-centered modal-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              Edit channel —{" "}
              {channel.channel_name ?? channel.channel_identifier}
            </h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
              aria-label="Close"
            ></button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              {formError && (
                <div className="alert alert-danger py-2 mb-3" role="alert">
                  {formError}
                </div>
              )}
              <div className="mb-3">
                <div className="form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="edit-channel-active"
                    checked={is_active}
                    onChange={(e) => setIsActive(e.target.checked)}
                    aria-label="Active (include in scraping)"
                  />
                  <label
                    className="form-check-label"
                    htmlFor="edit-channel-active"
                  >
                    Active (include in scraping)
                  </label>
                </div>
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="edit-frequency">
                  Scraping frequency
                </label>
                <select
                  id="edit-frequency"
                  className="form-select"
                  value={scraping_frequency}
                  onChange={(e) =>
                    setScrapingFrequency(e.target.value as ScrapingFrequency)
                  }
                  aria-label="Scraping frequency"
                >
                  {FREQUENCIES.map((f) => (
                    <option key={f} value={f}>
                      {f.charAt(0).toUpperCase() + f.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="edit-max-messages">
                  Max messages per scrape
                </label>
                <input
                  id="edit-max-messages"
                  type="number"
                  className="form-control"
                  value={max_messages_per_scrape}
                  onChange={(e) =>
                    setMaxMessagesPerScrape(
                      Math.max(1, parseInt(e.target.value, 10) || 1)
                    )
                  }
                  min={1}
                  max={1000}
                  aria-label="Max messages per scrape"
                />
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="edit-description">
                  Description (optional)
                </label>
                <input
                  id="edit-description"
                  type="text"
                  className="form-control"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  autoComplete="off"
                  aria-label="Description"
                />
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="edit-tags">
                  Tags (optional, comma-separated)
                </label>
                <input
                  id="edit-tags"
                  type="text"
                  className="form-control"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  autoComplete="off"
                  aria-label="Tags"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? "Saving…" : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// —— Delete channel modal ——
function DeleteChannelModal({
  channel,
  onClose,
  onSuccess,
}: {
  channel: Channel;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirm() {
    setError(null);
    setSubmitting(true);
    try {
      await deleteChannel(channel.id);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete channel");
      setSubmitting(false);
    }
  }

  return (
    <div
      className="modal show d-block"
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="modal-backdrop show"
        onClick={onClose}
        aria-hidden="true"
      ></div>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Delete channel</h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
              aria-label="Close"
            ></button>
          </div>
          <div className="modal-body">
            {error && (
              <div className="alert alert-danger py-2 mb-3" role="alert">
                {error}
              </div>
            )}
            <p className="mb-0">
              Permanently remove{" "}
              <strong>
                {channel.channel_name ?? channel.channel_identifier}
              </strong>{" "}
              ({channel.platform}) from monitored channels? Scraping history for
              this channel will remain, but it will no longer be scraped.
            </p>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={handleConfirm}
              disabled={submitting}
            >
              {submitting ? "Deleting…" : "Delete channel"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

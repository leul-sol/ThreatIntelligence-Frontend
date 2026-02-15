/**
 * Keyword sets — Social Media Threat. Full CRUD with API.
 * First-time: when no sets exist, show modal to select default categories to enable.
 * API: GET/POST /api/v1/keywords, GET/PUT/DELETE /api/v1/keywords/{id}, defaults/available, defaults/enable.
 */

import { useCallback, useEffect, useState } from "react";
import {
  listKeywordSets,
  getKeywordSet,
  createKeywordSet,
  updateKeywordSet,
  deleteKeywordSet,
  updateKeyword,
  getDefaultsAvailable,
  getDefaultsPreview,
  enableDefaults,
} from "@/core/api/keywords";
import type {
  KeywordSet,
  KeywordItem,
  KeywordSetCreateRequest,
  KeywordSetUpdateRequest,
  DefaultsAvailableResponse,
  DefaultsPreviewResponse,
} from "@/types/api/project1";

/** Category ID → display name (from API reference) */
const DEFAULT_CATEGORY_DISPLAY_NAMES: Record<string, string> = {
  racist: "Racist Content",
  named_entities: "Named Entities",
  religion: "Religious Content",
  violence: "Violence",
  ethnic_tension: "Ethnic Tension",
};

const SEVERITIES = ["low", "medium", "high", "critical"] as const;

/** Parse "keyword" or "keyword:severity" lines into KeywordItem[]. */
function parseKeywordsText(text: string): KeywordItem[] {
  return text
    .split(/\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const idx = line.indexOf(":");
      if (idx > 0) {
        const keyword = line.slice(0, idx).trim();
        const sev = line
          .slice(idx + 1)
          .trim()
          .toLowerCase();
        const severity = SEVERITIES.includes(sev as (typeof SEVERITIES)[number])
          ? (sev as (typeof SEVERITIES)[number])
          : undefined;
        return severity ? { keyword, severity } : { keyword };
      }
      return { keyword: line };
    });
}

export function KeywordsPage() {
  const [sets, setSets] = useState<KeywordSet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modal, setModal] = useState<
    "defaults" | "create" | "view" | "edit" | "delete" | null
  >(null);
  const [selectedSet, setSelectedSet] = useState<KeywordSet | null>(null);
  const [defaultsAvailable, setDefaultsAvailable] =
    useState<DefaultsAvailableResponse | null>(null);
  const [defaultsPreview, setDefaultsPreview] =
    useState<DefaultsPreviewResponse | null>(null);
  const [defaultsLoading, setDefaultsLoading] = useState(false);

  const loadSets = useCallback(() => {
    setLoading(true);
    setError(null);
    listKeywordSets({ skip: 0, limit: 100 })
      .then(setSets)
      .catch(() => setError("Could not load keyword sets."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadSets();
  }, [loadSets]);

  // First-time: when list loads empty (no sets), show defaults modal and fetch available
  const [hasCheckedFirstTime, setHasCheckedFirstTime] = useState(false);
  useEffect(() => {
    if (loading || hasCheckedFirstTime || error) return;
    if (sets.length === 0) {
      setHasCheckedFirstTime(true);
      setModal("defaults");
      setDefaultsLoading(true);
      Promise.all([getDefaultsAvailable(), getDefaultsPreview()])
        .then(([av, prev]) => {
          setDefaultsAvailable(av);
          setDefaultsPreview(prev);
        })
        .catch(() => {
          setDefaultsAvailable({ categories: [] });
          setDefaultsPreview(null);
        })
        .finally(() => setDefaultsLoading(false));
    }
  }, [loading, sets.length, error, hasCheckedFirstTime]);

  function openDefaults() {
    setModal("defaults");
    setDefaultsLoading(true);
    Promise.all([getDefaultsAvailable(), getDefaultsPreview()])
      .then(([av, prev]) => {
        setDefaultsAvailable(av);
        setDefaultsPreview(prev);
      })
      .catch(() => {
        setDefaultsAvailable({ categories: [] });
        setDefaultsPreview(null);
      })
      .finally(() => setDefaultsLoading(false));
  }
  function openCreate() {
    setModal("create");
  }
  function openView(s: KeywordSet) {
    setSelectedSet(s);
    setModal("view");
  }
  function openEdit(s: KeywordSet) {
    setSelectedSet(s);
    setModal("edit");
  }
  function openDelete(s: KeywordSet) {
    setSelectedSet(s);
    setModal("delete");
  }
  function closeModal() {
    setModal(null);
    setSelectedSet(null);
    setDefaultsAvailable(null);
  }

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="mb-0">Keyword sets</h1>
        <div className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-soft-primary"
            onClick={openDefaults}
            aria-label="Enable defaults"
          >
            <i className="feather-download me-1"></i>
            Enable defaults
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={openCreate}
            aria-label="Create keyword set"
          >
            <i className="feather-plus me-1"></i>
            Create set
          </button>
        </div>
      </div>
      <p className="text-muted mb-4">
        Custom keyword sets for filtering and search. Enable default sets by
        category or create your own.
      </p>

      {error && (
        <div className="alert alert-warning" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-muted">Loading keyword sets…</p>
      ) : sets.length === 0 && !error ? (
        <p className="text-muted">
          No keyword sets yet. Enable default categories above or create a set.
        </p>
      ) : (
        <div className="card stretch stretch-full">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Keywords</th>
                    <th>Matches</th>
                    <th>Active</th>
                    <th>Default</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sets.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <span className="fw-medium">{s.name}</span>
                        {s.description && (
                          <p className="mb-0 small text-muted">
                            {s.description}
                          </p>
                        )}
                      </td>
                      <td>
                        <span className="badge bg-soft-secondary text-secondary text-capitalize">
                          {s.category ?? "—"}
                        </span>
                      </td>
                      <td>{s.keywords?.length ?? 0}</td>
                      <td>{s.total_matches ?? 0}</td>
                      <td>
                        {s.is_active !== false ? (
                          <span className="badge bg-soft-success text-success">
                            Yes
                          </span>
                        ) : (
                          <span className="badge bg-soft-secondary text-secondary">
                            No
                          </span>
                        )}
                      </td>
                      <td>
                        {s.is_default ? (
                          <span className="badge bg-soft-primary text-primary">
                            Yes
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="text-end">
                        <div className="btn-group btn-group-sm">
                          <button
                            type="button"
                            className="btn btn-soft-primary"
                            onClick={() => openView(s)}
                            aria-label="View"
                          >
                            <i className="feather-eye"></i>
                          </button>
                          <button
                            type="button"
                            className="btn btn-soft-secondary"
                            onClick={() => openEdit(s)}
                            aria-label="Edit"
                          >
                            <i className="feather-edit-2"></i>
                          </button>
                          <button
                            type="button"
                            className="btn btn-soft-danger"
                            onClick={() => openDelete(s)}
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

      {modal === "defaults" && (
        <SelectDefaultsModal
          available={defaultsAvailable}
          preview={defaultsPreview}
          loading={defaultsLoading}
          onClose={closeModal}
          onSuccess={() => {
            closeModal();
            loadSets();
          }}
        />
      )}

      {modal === "create" && (
        <CreateKeywordSetModal
          onClose={closeModal}
          onSuccess={() => {
            closeModal();
            loadSets();
          }}
        />
      )}

      {modal === "view" && selectedSet && (
        <ViewKeywordSetModal set={selectedSet} onClose={closeModal} />
      )}

      {modal === "edit" && selectedSet && (
        <EditKeywordSetModal
          key={selectedSet.id}
          set={selectedSet}
          onClose={closeModal}
          onSuccess={() => {
            closeModal();
            loadSets();
          }}
        />
      )}

      {modal === "delete" && selectedSet && (
        <DeleteKeywordSetModal
          set={selectedSet}
          onClose={closeModal}
          onSuccess={() => {
            closeModal();
            loadSets();
          }}
        />
      )}
    </div>
  );
}

// —— Select default categories + specific keywords (Reddit-style + keyword picker) ——
function SelectDefaultsModal({
  available,
  preview,
  loading,
  onClose,
  onSuccess,
}: {
  available: DefaultsAvailableResponse | null;
  preview: DefaultsPreviewResponse | null;
  loading: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  /** category id → selected keyword texts (from preview) */
  const [selectedKeywordsByCategory, setSelectedKeywordsByCategory] = useState<
    Record<string, string[]>
  >({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const categories = available?.categories ?? [];
  const keywordSets = preview?.keyword_sets ?? [];

  const setsByCategory: Record<
    string,
    { name: string; keywords: { keyword: string; severity?: string }[] }[]
  > = {};
  const keywordCountByCategory: Record<string, number> = {};
  for (const set of keywordSets) {
    const cat = (set.category ?? "").toLowerCase().trim();
    if (!cat) continue;
    if (!setsByCategory[cat]) setsByCategory[cat] = [];
    setsByCategory[cat].push({
      name: set.name,
      keywords: set.keywords ?? [],
    });
    keywordCountByCategory[cat] =
      (keywordCountByCategory[cat] ?? 0) + (set.keywords?.length ?? 0);
  }

  function displayName(catId: string): string {
    return DEFAULT_CATEGORY_DISPLAY_NAMES[catId] ?? catId.replace(/_/g, " ");
  }

  function toggleCategory(cat: string) {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }

  function toggleKeyword(cat: string, keywordText: string) {
    setSelectedKeywordsByCategory((prev) => {
      const list = prev[cat] ?? [];
      const next = list.includes(keywordText)
        ? list.filter((k) => k !== keywordText)
        : [...list, keywordText];
      if (next.length === 0) {
        const { [cat]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [cat]: next };
    });
  }

  function selectAllKeywords(cat: string) {
    const sets = setsByCategory[cat.toLowerCase().trim()] ?? [];
    const all = sets.flatMap((s) => s.keywords.map((kw) => kw.keyword));
    const unique = [...new Set(all)];
    setSelectedKeywordsByCategory((prev) => ({ ...prev, [cat]: unique }));
  }

  function clearKeywords(cat: string) {
    setSelectedKeywordsByCategory((prev) => {
      const { [cat]: _, ...rest } = prev;
      return rest;
    });
  }

  function isKeywordSelected(cat: string, keywordText: string): boolean {
    return (selectedKeywordsByCategory[cat] ?? []).includes(keywordText);
  }

  const totalSelectedKeywords = Object.values(
    selectedKeywordsByCategory
  ).reduce((n, arr) => n + arr.length, 0);

  async function handleContinue() {
    if (selectedCategories.length === 0) {
      setFormError("Pick at least one topic to continue.");
      return;
    }
    setFormError(null);
    setSubmitting(true);
    try {
      const selections = selectedCategories
        .filter((cat) => (selectedKeywordsByCategory[cat]?.length ?? 0) > 0)
        .map((cat) => ({
          category: cat,
          keywords: selectedKeywordsByCategory[cat] ?? [],
        }));
      // Send either categories (full sets) or selections (selected keywords), never both
      if (selections.length > 0) {
        await enableDefaults({ selections });
      } else {
        await enableDefaults({ categories: selectedCategories });
      }
      onSuccess();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to enable default sets"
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
        className="modal-dialog modal-dialog-centered"
        style={{
          width: "min(90vw, 800px)",
          maxWidth: "min(90vw, 800px)",
          height: "min(80vh, 680px)",
          maxHeight: "min(80vh, 680px)",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          className="modal-content rounded-3 shadow flex-grow-1 overflow-hidden d-flex flex-column"
          style={{ minHeight: 0 }}
        >
          <div className="modal-header border-0 pb-0 flex-shrink-0">
            <h4 className="modal-title fw-bold">
              What do you want to monitor?
            </h4>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
              aria-label="Close"
            ></button>
          </div>
          <div
            className="modal-body pt-2 pb-4 flex-grow-1 overflow-auto"
            style={{ minHeight: 0, flex: "1 1 0" }}
          >
            <p className="text-muted mb-3">
              Select topics, then choose which keywords to include in each set.
            </p>
            {formError && (
              <div className="alert alert-danger py-2 mb-3" role="alert">
                {formError}
              </div>
            )}
            {loading ? (
              <div className="text-center py-5 text-muted">Loading…</div>
            ) : categories.length === 0 ? (
              <p className="text-muted mb-0">
                No default categories available. Create your own keyword set
                instead.
              </p>
            ) : (
              <>
                <h6 className="fw-semibold mb-2">1. Pick topics</h6>
                <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 g-3 mb-4">
                  {categories.map((cat) => {
                    const selected = selectedCategories.includes(cat);
                    const count =
                      keywordCountByCategory[cat.toLowerCase().trim()];
                    return (
                      <div key={cat} className="col">
                        <button
                          type="button"
                          className={`position-relative w-100 text-start rounded-3 border p-3 h-100 d-flex flex-column align-items-start ${
                            selected
                              ? "border-primary border-2 bg-primary bg-opacity-10 text-primary"
                              : "border border-secondary border-opacity-25 bg-light bg-opacity-50 text-body"
                          }`}
                          onClick={() => toggleCategory(cat)}
                          aria-pressed={selected ? "true" : "false"}
                          aria-label={`${
                            selected ? "Deselect" : "Select"
                          } ${displayName(cat)}`}
                        >
                          {selected && (
                            <span className="position-absolute top-0 end-0 m-2 text-primary">
                              <i className="feather-check-circle" aria-hidden />
                            </span>
                          )}
                          <span className="fw-semibold">
                            {displayName(cat)}
                          </span>
                          {count != null && count > 0 && (
                            <span className="small text-muted mt-1">
                              {count} keyword{count !== 1 ? "s" : ""}
                            </span>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>

                {selectedCategories.length > 0 && (
                  <>
                    <h6 className="fw-semibold mb-2">
                      2. Choose keywords for each topic
                    </h6>
                    <p className="small text-muted mb-3">
                      Select the keywords you want in each set. One keyword set
                      per topic will be created with only your chosen keywords.
                    </p>
                    <div className="d-flex flex-column gap-4">
                      {selectedCategories.map((cat) => {
                        const sets =
                          setsByCategory[cat.toLowerCase().trim()] ?? [];
                        const selectedForCat =
                          selectedKeywordsByCategory[cat] ?? [];
                        return (
                          <div
                            key={cat}
                            className="border rounded-3 p-3 bg-light bg-opacity-50"
                          >
                            <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2">
                              <span className="fw-semibold">
                                {displayName(cat)}
                              </span>
                              <div className="d-flex gap-1">
                                <button
                                  type="button"
                                  className="btn btn-sm btn-soft-primary"
                                  onClick={() => selectAllKeywords(cat)}
                                  aria-label={`Select all keywords in ${displayName(
                                    cat
                                  )}`}
                                >
                                  Select all
                                </button>
                                {selectedForCat.length > 0 && (
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-soft-secondary"
                                    onClick={() => clearKeywords(cat)}
                                    aria-label={`Clear selection for ${displayName(
                                      cat
                                    )}`}
                                  >
                                    Clear
                                  </button>
                                )}
                              </div>
                            </div>
                            <div className="d-flex flex-wrap gap-2">
                              {sets.flatMap((set) =>
                                (set.keywords ?? []).map((kw) => {
                                  const checked = isKeywordSelected(
                                    cat,
                                    kw.keyword
                                  );
                                  const id = `kw-${cat}-${kw.keyword}`;
                                  return (
                                    <span key={kw.keyword} className="d-inline">
                                      <input
                                        type="checkbox"
                                        className="btn-check"
                                        id={id}
                                        checked={checked}
                                        onChange={() =>
                                          toggleKeyword(cat, kw.keyword)
                                        }
                                        aria-label={`${kw.keyword}${
                                          kw.severity ? ` (${kw.severity})` : ""
                                        }`}
                                      />
                                      <label
                                        htmlFor={id}
                                        className={`btn btn-sm rounded-pill d-inline-flex align-items-center gap-1 ${
                                          checked
                                            ? "btn-primary"
                                            : "btn-outline-secondary"
                                        }`}
                                      >
                                        {kw.keyword}
                                        {kw.severity && (
                                          <span className="small opacity-75">
                                            ({kw.severity})
                                          </span>
                                        )}
                                      </label>
                                    </span>
                                  );
                                })
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </>
            )}
          </div>
          <div className="modal-footer border-0 pt-0 flex-shrink-0 d-flex justify-content-between flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-link text-muted text-decoration-none"
              onClick={onClose}
            >
              Skip for now
            </button>
            <div className="d-flex gap-2 align-items-center">
              {totalSelectedKeywords > 0 && (
                <span className="small text-muted">
                  {totalSelectedKeywords} keyword
                  {totalSelectedKeywords !== 1 ? "s" : ""} selected
                </span>
              )}
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
              >
                Cancel
              </button>
              {categories.length > 0 && (
                <button
                  type="button"
                  className="btn btn-primary rounded-pill px-4"
                  onClick={handleContinue}
                  disabled={submitting || selectedCategories.length === 0}
                >
                  {submitting ? "Enabling…" : "Continue"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// —— Create keyword set modal ——
function CreateKeywordSetModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [keywordsText, setKeywordsText] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    const keywords = parseKeywordsText(keywordsText);
    const body: KeywordSetCreateRequest = {
      name: name.trim(),
      description: description.trim() || undefined,
      category: category.trim() || undefined,
      keywords: keywords.length ? keywords : undefined,
    };
    try {
      await createKeywordSet(body);
      onSuccess();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to create keyword set"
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
          <div className="modal-header">
            <h5 className="modal-title">Create keyword set</h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
              aria-label="Close"
            ></button>
          </div>
          <form onSubmit={handleSubmit}>
            <div
              className="modal-body"
              style={{ maxHeight: "80vh", overflowY: "auto" }}
            >
              {formError && (
                <div className="alert alert-danger py-2 mb-3" role="alert">
                  {formError}
                </div>
              )}
              <div className="mb-3">
                <label className="form-label" htmlFor="create-ks-name">
                  Name
                </label>
                <input
                  id="create-ks-name"
                  type="text"
                  className="form-control"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="e.g. Violence & Conflict"
                  aria-label="Name"
                />
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="create-ks-desc">
                  Description (optional)
                </label>
                <input
                  id="create-ks-desc"
                  type="text"
                  className="form-control"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short description"
                  aria-label="Description"
                />
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="create-ks-cat">
                  Category (optional)
                </label>
                <input
                  id="create-ks-cat"
                  type="text"
                  className="form-control"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g. violence, cybersecurity"
                  aria-label="Category"
                />
              </div>
              <div className="mb-0">
                <label className="form-label" htmlFor="create-ks-keywords">
                  Keywords (optional)
                </label>
                <textarea
                  id="create-ks-keywords"
                  className="form-control"
                  rows={5}
                  value={keywordsText}
                  onChange={(e) => setKeywordsText(e.target.value)}
                  placeholder="One per line. Optional severity: keyword:severity (e.g. bomb:critical)"
                  aria-label="Keywords"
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
                {submitting ? "Creating…" : "Create set"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// —— View keyword set modal (with per-keyword activate/deactivate) ——
function ViewKeywordSetModal({
  set,
  onClose,
}: {
  set: KeywordSet;
  onClose: () => void;
}) {
  const [fullSet, setFullSet] = useState<KeywordSet | null>(set);
  const [loading, setLoading] = useState(!set.keywords?.length);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  useEffect(() => {
    if (set.keywords?.length) {
      setFullSet(set);
      setLoading(false);
      return;
    }
    getKeywordSet(set.id)
      .then(setFullSet)
      .catch(() => setFullSet(set))
      .finally(() => setLoading(false));
  }, [set.id, set.keywords?.length]);

  async function toggleKeywordActive(k: KeywordItem, nextActive: boolean) {
    const id = k.id ?? null;
    if (!id || !fullSet) return;
    setTogglingId(id);
    try {
      const updated = await updateKeyword(fullSet.id, id, {
        is_active: nextActive,
      });
      setFullSet(updated);
    } catch {
      // keep current state on error
    } finally {
      setTogglingId(null);
    }
  }

  const keywordActive = (k: KeywordItem) => k.is_active !== false;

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
            <h5 className="modal-title">{set.name}</h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
              aria-label="Close"
            ></button>
          </div>
          <div
            className="modal-body"
            style={{ maxHeight: "80vh", overflowY: "auto" }}
          >
            {loading ? (
              <p className="text-muted">Loading…</p>
            ) : fullSet ? (
              <>
                <dl className="row mb-3">
                  <dt className="col-sm-3 text-muted">Description</dt>
                  <dd className="col-sm-9">{fullSet.description ?? "—"}</dd>
                  <dt className="col-sm-3 text-muted">Category</dt>
                  <dd className="col-sm-9 text-capitalize">
                    {fullSet.category ?? "—"}
                  </dd>
                  <dt className="col-sm-3 text-muted">Active</dt>
                  <dd className="col-sm-9">
                    {fullSet.is_active !== false ? "Yes" : "No"}
                  </dd>
                  <dt className="col-sm-3 text-muted">Default</dt>
                  <dd className="col-sm-9">
                    {fullSet.is_default ? "Yes" : "No"}
                  </dd>
                  <dt className="col-sm-3 text-muted">Total matches</dt>
                  <dd className="col-sm-9">{fullSet.total_matches ?? 0}</dd>
                </dl>
                <h6 className="mb-2">
                  Keywords ({fullSet.keywords?.length ?? 0})
                </h6>
                <ul className="list-unstyled mb-0 small">
                  {(fullSet.keywords ?? []).map((k, i) => {
                    const active = keywordActive(k);
                    const hasId = !!k.id;
                    const busy = togglingId === (k.id ?? "");
                    return (
                      <li
                        key={k.id ?? i}
                        className="d-flex align-items-center gap-2 py-1"
                      >
                        <span className="flex-grow-1">
                          {k.keyword}
                          {k.severity && (
                            <span className="badge bg-soft-primary text-primary ms-1">
                              {k.severity}
                            </span>
                          )}
                        </span>
                        {hasId ? (
                          <button
                            type="button"
                            className={`btn btn-sm ${
                              active ? "btn-soft-success" : "btn-soft-secondary"
                            }`}
                            onClick={() => toggleKeywordActive(k, !active)}
                            disabled={busy}
                            aria-label={
                              active
                                ? "Deactivate this keyword"
                                : "Activate this keyword"
                            }
                          >
                            {busy ? "…" : active ? "Active" : "Inactive"}
                          </button>
                        ) : (
                          <span className="badge bg-soft-secondary text-secondary">
                            {active ? "Active" : "Inactive"}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : null}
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

// —— Edit keyword set modal ——
function EditKeywordSetModal({
  set,
  onClose,
  onSuccess,
}: {
  set: KeywordSet;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [name, setName] = useState(set.name);
  const [description, setDescription] = useState(set.description ?? "");
  const [category, setCategory] = useState(set.category ?? "");
  const [is_active, setIsActive] = useState(set.is_active !== false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    const body: KeywordSetUpdateRequest = {
      name: name.trim(),
      description: description.trim() || null,
      category: category.trim() || null,
      is_active,
    };
    try {
      await updateKeywordSet(set.id, body);
      onSuccess();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to update keyword set"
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
          <div className="modal-header">
            <h5 className="modal-title">Edit keyword set — {set.name}</h5>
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
                <label className="form-label" htmlFor="edit-ks-name">
                  Name
                </label>
                <input
                  id="edit-ks-name"
                  type="text"
                  className="form-control"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  aria-label="Name"
                />
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="edit-ks-desc">
                  Description (optional)
                </label>
                <input
                  id="edit-ks-desc"
                  type="text"
                  className="form-control"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  aria-label="Description"
                />
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="edit-ks-cat">
                  Category (optional)
                </label>
                <input
                  id="edit-ks-cat"
                  type="text"
                  className="form-control"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  aria-label="Category"
                />
              </div>
              <div className="mb-0">
                <div className="form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="edit-ks-active"
                    checked={is_active}
                    onChange={(e) => setIsActive(e.target.checked)}
                    aria-label="Active"
                  />
                  <label className="form-check-label" htmlFor="edit-ks-active">
                    Active
                  </label>
                </div>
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

// —— Delete keyword set modal ——
function DeleteKeywordSetModal({
  set,
  onClose,
  onSuccess,
}: {
  set: KeywordSet;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirm() {
    setError(null);
    setSubmitting(true);
    try {
      await deleteKeywordSet(set.id);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete set");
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
            <h5 className="modal-title">Delete keyword set</h5>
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
              Permanently delete <strong>{set.name}</strong>? This cannot be
              undone.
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
              {submitting ? "Deleting…" : "Delete"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

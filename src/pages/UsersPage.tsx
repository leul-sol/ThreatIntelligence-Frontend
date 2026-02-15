/**
 * User management (admin/super_admin). List, add, view, edit, delete users.
 * Route protected by RoleGuard; delete only for super_admin.
 */

import { useCallback, useEffect, useState } from "react";
import {
  listUsers,
  createUser,
  updateUser,
  deleteUser,
} from "@/core/api/users";
import { authStore } from "@/core/auth/store";
import { roleLabel, canDeleteUser } from "@/config/roles";
import type {
  ApiUser,
  UserRole,
  UserCreateRequest,
  UserUpdateRequest,
} from "@/types/api/project1";

const ROLES: UserRole[] = ["viewer", "analyst", "admin", "super_admin"];

export function UsersPage() {
  const currentUser = authStore.getUser();
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modal, setModal] = useState<
    "create" | "view" | "edit" | "delete" | null
  >(null);
  const [selectedUser, setSelectedUser] = useState<ApiUser | null>(null);

  const loadUsers = useCallback(() => {
    setLoading(true);
    setError(null);
    listUsers({ page: 1, per_page: 50 })
      .then((data) => setUsers(data.users))
      .catch(() => setError("Could not load users."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  function openCreate() {
    setModal("create");
  }
  function openView(u: ApiUser) {
    setSelectedUser(u);
    setModal("view");
  }
  function openEdit(u: ApiUser) {
    setSelectedUser(u);
    setModal("edit");
  }
  function openDelete(u: ApiUser) {
    setSelectedUser(u);
    setModal("delete");
  }
  function closeModal() {
    setModal(null);
    setSelectedUser(null);
  }

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="mb-0">User management</h1>
        <button
          type="button"
          className="btn btn-primary"
          onClick={openCreate}
          aria-label="Add user"
        >
          <i className="feather-plus me-1"></i>
          Add user
        </button>
      </div>

      {error && (
        <div className="alert alert-warning" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-muted">Loading users…</p>
      ) : users.length === 0 && !error ? (
        <p className="text-muted">No users found.</p>
      ) : (
        <div className="card">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Full name</th>
                  <th>Role</th>
                  <th>Active</th>
                  <th>Verified</th>
                  <th>Last login</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>{u.username}</td>
                    <td>{u.email}</td>
                    <td>{u.full_name}</td>
                    <td>
                      <span className="badge bg-soft-primary text-primary">
                        {roleLabel(u.role)}
                      </span>
                    </td>
                    <td>{u.is_active ? "Yes" : "No"}</td>
                    <td>{u.is_verified ? "Yes" : "No"}</td>
                    <td className="text-muted small">
                      {u.last_login_at
                        ? new Date(u.last_login_at).toLocaleString()
                        : "—"}
                    </td>
                    <td className="text-end">
                      <div className="btn-group btn-group-sm">
                        <button
                          type="button"
                          className="btn btn-soft-primary"
                          onClick={() => openView(u)}
                          aria-label="View user"
                        >
                          <i className="feather-eye"></i>
                        </button>
                        <button
                          type="button"
                          className="btn btn-soft-secondary"
                          onClick={() => openEdit(u)}
                          aria-label="Edit user"
                        >
                          <i className="feather-edit-2"></i>
                        </button>
                        {canDeleteUser(currentUser) && (
                          <button
                            type="button"
                            className="btn btn-soft-danger"
                            onClick={() => openDelete(u)}
                            aria-label="Delete user"
                          >
                            <i className="feather-trash-2"></i>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create user modal */}
      {modal === "create" && (
        <CreateUserModal
          onClose={closeModal}
          onSuccess={() => {
            closeModal();
            loadUsers();
          }}
        />
      )}

      {/* View user modal */}
      {modal === "view" && selectedUser && (
        <ViewUserModal user={selectedUser} onClose={closeModal} />
      )}

      {/* Edit user modal */}
      {modal === "edit" && selectedUser && (
        <EditUserModal
          key={selectedUser._id}
          user={selectedUser}
          onClose={closeModal}
          onSuccess={() => {
            closeModal();
            loadUsers();
          }}
        />
      )}

      {/* Delete confirmation modal */}
      {modal === "delete" && selectedUser && (
        <DeleteUserModal
          user={selectedUser}
          onClose={closeModal}
          onSuccess={() => {
            closeModal();
            loadUsers();
          }}
        />
      )}
    </div>
  );
}

// —— Create user modal ——
function CreateUserModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [full_name, setFullName] = useState("");
  const [role, setRole] = useState<UserRole>("viewer");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    const body: UserCreateRequest = {
      username: username.trim(),
      email: email.trim(),
      password,
      full_name: full_name.trim(),
      role,
    };
    try {
      await createUser(body);
      onSuccess();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Create failed");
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
            <h5 className="modal-title">Add user</h5>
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
                <label className="form-label">Username</label>
                <input
                  type="text"
                  className="form-control"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  minLength={3}
                  maxLength={50}
                  autoComplete="off"
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="off"
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  maxLength={100}
                  autoComplete="new-password"
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Full name</label>
                <input
                  type="text"
                  className="form-control"
                  value={full_name}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  minLength={1}
                  maxLength={100}
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Role</label>
                <select
                  className="form-select"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {roleLabel(r)}
                    </option>
                  ))}
                </select>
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
                {submitting ? "Creating…" : "Create user"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// —— View user modal ——
function ViewUserModal({
  user,
  onClose,
}: {
  user: ApiUser;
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
            <h5 className="modal-title">User details</h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
              aria-label="Close"
            ></button>
          </div>
          <div className="modal-body">
            <dl className="row mb-0">
              <dt className="col-sm-3 text-muted">Username</dt>
              <dd className="col-sm-9">{user.username}</dd>
              <dt className="col-sm-3 text-muted">Email</dt>
              <dd className="col-sm-9">{user.email}</dd>
              <dt className="col-sm-3 text-muted">Full name</dt>
              <dd className="col-sm-9">{user.full_name}</dd>
              <dt className="col-sm-3 text-muted">Role</dt>
              <dd className="col-sm-9">
                <span className="badge bg-soft-primary text-primary">
                  {roleLabel(user.role)}
                </span>
              </dd>
              <dt className="col-sm-3 text-muted">Active</dt>
              <dd className="col-sm-9">{user.is_active ? "Yes" : "No"}</dd>
              <dt className="col-sm-3 text-muted">Verified</dt>
              <dd className="col-sm-9">{user.is_verified ? "Yes" : "No"}</dd>
              <dt className="col-sm-3 text-muted">Created</dt>
              <dd className="col-sm-9">
                {new Date(user.created_at).toLocaleString()}
              </dd>
              <dt className="col-sm-3 text-muted">Last login</dt>
              <dd className="col-sm-9">
                {user.last_login_at
                  ? new Date(user.last_login_at).toLocaleString()
                  : "-"}
              </dd>
            </dl>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-primary" onClick={onClose}>
              CLOSE
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// —— Edit user modal ——
function EditUserModal({
  user,
  onClose,
  onSuccess,
}: {
  user: ApiUser;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [email, setEmail] = useState(user.email);
  const [full_name, setFullName] = useState(user.full_name);
  const [is_active, setIsActive] = useState(user.is_active);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    const body: UserUpdateRequest = {
      email: email.trim(),
      full_name: full_name.trim(),
      is_active,
    };
    try {
      await updateUser(user._id, body);
      onSuccess();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Update failed");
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
            <h5 className="modal-title">Edit user — {user.username}</h5>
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
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Full name</label>
                <input
                  type="text"
                  className="form-control"
                  value={full_name}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  minLength={1}
                  maxLength={100}
                />
              </div>
              <div className="mb-3">
                <div className="form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="edit-is-active"
                    checked={is_active}
                    onChange={(e) => setIsActive(e.target.checked)}
                  />
                  <label className="form-check-label" htmlFor="edit-is-active">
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

// —— Delete user modal ——
function DeleteUserModal({
  user,
  onClose,
  onSuccess,
}: {
  user: ApiUser;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [submitting, setSubmitting] = useState(false);

  async function handleConfirm() {
    setSubmitting(true);
    try {
      await deleteUser(user._id);
      onSuccess();
    } catch {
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
            <h5 className="modal-title">Delete user</h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
              aria-label="Close"
            ></button>
          </div>
          <div className="modal-body">
            <p className="mb-0">
              Permanently delete <strong>{user.username}</strong> ({user.email}
              )? This cannot be undone.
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

/**
 * Login page — Duralux auth-login-minimal layout.
 * ASMC Auth: POST /api/v1/auth/login (form: username, password).
 */

import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { login, getMe } from "@/core/auth/api";
import { authStore } from "@/core/auth/store";
import type { LoginRequest } from "@/types/api/project1";

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get("redirect") ?? "/";
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const body: LoginRequest = { username: username.trim(), password };
    try {
      const res = await login(body);
      let user = null;
      try {
        user = await getMe(res.access_token);
      } catch {
        // Token valid; user can be loaded later
      }
      authStore.setAuth(res.access_token, res.refresh_token, user);
      navigate(redirect, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-minimal-wrapper">
      <div className="auth-minimal-inner">
        <div className="minimal-card-wrapper">
          <div className="card mb-4 mt-5 mx-4 mx-sm-0">
            <div className="card-body p-sm-5">
              <div className="text-center mb-4">
                <img
                  src="/logo.png"
                  alt="Threat Intelligence"
                  className="auth-logo"
                />
              </div>
              <h2 className="fs-20 fw-bolder mb-4">Login</h2>
              <p className="fs-12 fw-medium text-muted">
                Sign in to Threat Intelligence. Use the same account for all
                modules.
              </p>
              <form onSubmit={handleSubmit} className="w-100 mt-4 pt-2">
                {error && (
                  <div className="alert alert-danger py-2 mb-3" role="alert">
                    {error}
                  </div>
                )}
                <div className="mb-4">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    autoComplete="username"
                  />
                </div>
                <div className="mb-4">
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                  />
                </div>
                <div className="mt-5">
                  <button
                    type="submit"
                    className="btn btn-lg btn-primary w-100"
                    disabled={loading}
                  >
                    {loading ? "Signing in…" : "Login"}
                  </button>
                </div>
              </form>
              <div className="mt-5 text-muted">
                <span>Don&apos;t have an account?</span>
                <a href="/auth/register" className="fw-bold ms-1">
                  Create an Account
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

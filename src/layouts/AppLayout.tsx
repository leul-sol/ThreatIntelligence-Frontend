/**
 * Main app layout — Duralux sidebar + header; content area for <Outlet />.
 * Sidebar collapse: html.minimenu. Submenu open: li.nxl-trigger.
 */

import { useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { logout } from "@/core/auth/api";
import { authStore } from "@/core/auth/store";
import { canAccessUserManagement, roleLabel } from "@/config/roles";

type SubmenuKey = "social" | "event" | "image" | null;

function submenuFromPath(pathname: string): SubmenuKey {
  if (pathname.startsWith("/social-threat")) return "social";
  if (pathname.startsWith("/event-threat")) return "event";
  if (pathname.startsWith("/image-detection")) return "image";
  return null;
}

export function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = authStore.getUser();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [manualSubmenu, setManualSubmenu] = useState<SubmenuKey>(null);

  // When we're on a section route, keep that submenu open (derived so it doesn't close on navigation)
  const openSubmenuFromPath = submenuFromPath(location.pathname);
  const openSubmenu =
    openSubmenuFromPath !== null ? openSubmenuFromPath : manualSubmenu;

  // Sync html.minimenu for sidebar collapse (Duralux CSS)
  useEffect(() => {
    if (sidebarCollapsed) document.documentElement.classList.add("minimenu");
    else document.documentElement.classList.remove("minimenu");
  }, [sidebarCollapsed]);

  const toggleSidebar = () => setSidebarCollapsed((v) => !v);
  const toggleSubmenu = (key: SubmenuKey) => {
    setManualSubmenu((current) => (current === key ? null : key));
  };

  async function handleLogout() {
    const access = authStore.getToken();
    const refresh = authStore.getRefreshToken();
    if (access && refresh) {
      try {
        await logout(access, refresh);
      } catch {
        // Still clear local state
      }
    }
    authStore.clear();
    navigate("/login", { replace: true });
  }

  return (
    <>
      <nav className="nxl-navigation">
        <div className="navbar-wrapper">
          <div className="m-header">
            <Link
              to="/"
              className="b-brand text-decoration-none text-dark fw-bold d-flex align-items-center"
            >
              <img
                src="/logo.png"
                alt=""
                className="b-brand-logo me-2"
                width={32}
                height={32}
              />
              <span className="logo logo-lg">Threat Intelligence</span>
              <span className="logo logo-sm">TI</span>
            </Link>
          </div>
          <div className="navbar-content">
            <ul className="nxl-navbar">
              <li className="nxl-item nxl-caption">
                <label>Navigation</label>
              </li>
              <li className="nxl-item">
                <Link to="/" className="nxl-link">
                  <span className="nxl-micon">
                    <i className="feather-airplay"></i>
                  </span>
                  <span className="nxl-mtext">Dashboard</span>
                </Link>
              </li>
              <li
                className={`nxl-item nxl-hasmenu ${
                  openSubmenu === "social" ? "nxl-trigger" : ""
                }`}
              >
                <button
                  type="button"
                  className="nxl-link w-100 border-0 bg-transparent text-start"
                  onClick={() => toggleSubmenu("social")}
                >
                  <span className="nxl-micon">
                    <i className="feather-share-2"></i>
                  </span>
                  <span className="nxl-mtext">Social Media Threat</span>
                  <span className="nxl-arrow">
                    <i className="feather-chevron-right"></i>
                  </span>
                </button>
                <ul className="nxl-submenu">
                  <li className="nxl-item">
                    <Link
                      to="/social-threat"
                      className="nxl-link"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Overview
                    </Link>
                  </li>
                  <li className="nxl-item">
                    <Link
                      to="/social-threat/channels"
                      className="nxl-link"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Channels
                    </Link>
                  </li>
                  <li className="nxl-item">
                    <Link
                      to="/social-threat/keywords"
                      className="nxl-link"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Keyword sets
                    </Link>
                  </li>
                  <li className="nxl-item">
                    <Link
                      to="/social-threat/scraping"
                      className="nxl-link"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Scraping
                    </Link>
                  </li>
                  <li className="nxl-item">
                    <Link
                      to="/social-threat/posts"
                      className="nxl-link"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Content (Posts)
                    </Link>
                  </li>
                  <li className="nxl-item">
                    <Link
                      to="/social-threat/alerts"
                      className="nxl-link"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Alerts
                    </Link>
                  </li>
                  <li className="nxl-item">
                    <Link
                      to="/social-threat/triage"
                      className="nxl-link"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Triage queue
                    </Link>
                  </li>
                </ul>
              </li>
              <li
                className={`nxl-item nxl-hasmenu ${
                  openSubmenu === "event" ? "nxl-trigger" : ""
                }`}
              >
                <button
                  type="button"
                  className="nxl-link w-100 border-0 bg-transparent text-start"
                  onClick={() => toggleSubmenu("event")}
                >
                  <span className="nxl-micon">
                    <i className="feather-calendar"></i>
                  </span>
                  <span className="nxl-mtext">Event Threat</span>
                  <span className="nxl-arrow">
                    <i className="feather-chevron-right"></i>
                  </span>
                </button>
                <ul className="nxl-submenu">
                  <li className="nxl-item">
                    <Link
                      to="/event-threat"
                      className="nxl-link"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Management
                    </Link>
                  </li>
                </ul>
              </li>
              <li
                className={`nxl-item nxl-hasmenu ${
                  openSubmenu === "image" ? "nxl-trigger" : ""
                }`}
              >
                <button
                  type="button"
                  className="nxl-link w-100 border-0 bg-transparent text-start"
                  onClick={() => toggleSubmenu("image")}
                >
                  <span className="nxl-micon">
                    <i className="feather-image"></i>
                  </span>
                  <span className="nxl-mtext">Image Threat</span>
                  <span className="nxl-arrow">
                    <i className="feather-chevron-right"></i>
                  </span>
                </button>
                <ul className="nxl-submenu">
                  <li className="nxl-item">
                    <Link
                      to="/image-detection"
                      className="nxl-link"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Detection
                    </Link>
                  </li>
                </ul>
              </li>
              <li className="nxl-item nxl-caption">
                <label>Account</label>
              </li>
              <li className="nxl-item">
                <Link to="/settings" className="nxl-link">
                  <span className="nxl-micon">
                    <i className="feather-settings"></i>
                  </span>
                  <span className="nxl-mtext">Settings</span>
                </Link>
              </li>
              {canAccessUserManagement(user) && (
                <li className="nxl-item">
                  <Link to="/users" className="nxl-link">
                    <span className="nxl-micon">
                      <i className="feather-users"></i>
                    </span>
                    <span className="nxl-mtext">User management</span>
                  </Link>
                </li>
              )}
            </ul>
          </div>
        </div>
      </nav>

      <header className="nxl-header">
        <div className="header-wrapper">
          <div className="header-left d-flex align-items-center gap-4">
            <button
              type="button"
              className="nxl-head-mobile-toggler border-0 bg-transparent p-0"
              id="mobile-collapse"
              onClick={toggleSidebar}
              aria-label="Toggle sidebar"
            >
              <div className="hamburger hamburger--arrowturn">
                <div className="hamburger-box">
                  <div className="hamburger-inner"></div>
                </div>
              </div>
            </button>
            <div className="nxl-navigation-toggle">
              <button
                type="button"
                className="border-0 bg-transparent p-0"
                id="menu-mini-button"
                onClick={toggleSidebar}
                aria-label="Collapse sidebar"
                style={{ display: sidebarCollapsed ? "none" : "inline-block" }}
              >
                <i className="feather-align-left"></i>
              </button>
              <button
                type="button"
                className="border-0 bg-transparent p-0"
                id="menu-expend-button"
                onClick={toggleSidebar}
                aria-label="Expand sidebar"
                style={{ display: sidebarCollapsed ? "inline-block" : "none" }}
              >
                <i className="feather-arrow-right"></i>
              </button>
            </div>
            {/* Search — left side */}
            <div className="dropdown nxl-h-item nxl-header-search">
              <a
                href="javascript:void(0);"
                className="nxl-head-link me-0"
                data-bs-toggle="dropdown"
                data-bs-auto-close="outside"
                aria-label="Search"
              >
                <i className="feather-search"></i>
              </a>
              <div className="dropdown-menu dropdown-menu-start nxl-h-dropdown nxl-search-dropdown">
                <div className="input-group search-form">
                  <span className="input-group-text">
                    <i className="feather-search fs-6 text-muted"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control search-input-field"
                    placeholder="Search...."
                    aria-label="Search"
                  />
                  <span className="input-group-text">
                    <button
                      type="button"
                      className="btn-close"
                      aria-label="Close"
                    ></button>
                  </span>
                </div>
                <div className="dropdown-divider mt-0"></div>
                <div className="search-items-wrapper">
                  <div className="searching-for px-4 py-2">
                    <p className="fs-11 fw-medium text-muted">
                      I&apos;m searching for...
                    </p>
                    <div className="d-flex flex-wrap gap-1">
                      <a
                        href="javascript:void(0);"
                        className="flex-fill border rounded py-1 px-2 text-center fs-11 fw-semibold"
                      >
                        Social Threat
                      </a>
                      <a
                        href="javascript:void(0);"
                        className="flex-fill border rounded py-1 px-2 text-center fs-11 fw-semibold"
                      >
                        Event Threat
                      </a>
                      <a
                        href="javascript:void(0);"
                        className="flex-fill border rounded py-1 px-2 text-center fs-11 fw-semibold"
                      >
                        Image Threat
                      </a>
                      <a
                        href="javascript:void(0);"
                        className="flex-fill border rounded py-1 px-2 text-center fs-11 fw-semibold"
                      >
                        Dashboard
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="header-right ms-auto">
            <div className="d-flex align-items-center">
              {/* Account dropdown — from template nxl-user-dropdown */}
              <div className="dropdown nxl-h-item">
                <a
                  href="javascript:void(0);"
                  data-bs-toggle="dropdown"
                  role="button"
                  data-bs-auto-close="outside"
                  aria-label="Account menu"
                >
                  <span className="avatar-text avatar-md bg-primary text-white d-inline-flex align-items-center justify-content-center user-avtar me-0">
                    {user?.username?.[0] ?? user?.email?.[0] ?? "U"}
                  </span>
                </a>
                <div className="dropdown-menu dropdown-menu-end nxl-h-dropdown nxl-user-dropdown">
                  <div className="dropdown-header">
                    <div className="d-flex align-items-center">
                      <span className="avatar-text avatar-md bg-primary text-white d-inline-flex align-items-center justify-content-center user-avtar">
                        {user?.username?.[0] ?? user?.email?.[0] ?? "U"}
                      </span>
                      <div className="ms-3">
                        <h6 className="text-dark mb-0">
                          {user?.full_name ??
                            user?.username ??
                            user?.email ??
                            "User"}
                          {user?.role && (
                            <span className="badge bg-soft-primary text-primary ms-1">
                              {roleLabel(user.role)}
                            </span>
                          )}
                        </h6>
                        <span className="fs-12 fw-medium text-muted">
                          {user?.email ?? ""}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="dropdown-divider"></div>
                  <Link to="/settings" className="dropdown-item">
                    <i className="feather-user me-2"></i>
                    <span>Profile Details</span>
                  </Link>
                  <Link to="/settings" className="dropdown-item">
                    <i className="feather-settings me-2"></i>
                    <span>Account Settings</span>
                  </Link>
                  <div className="dropdown-divider"></div>
                  <button
                    type="button"
                    className="dropdown-item w-100 text-start"
                    onClick={handleLogout}
                  >
                    <i className="feather-log-out me-2"></i>
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="nxl-container">
        <div className="nxl-content">
          <div className="main-content">
            <Outlet />
          </div>
        </div>
      </main>
    </>
  );
}

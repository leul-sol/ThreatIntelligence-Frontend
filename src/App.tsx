import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "@/core/routing/ProtectedRoute";
import { RoleGuard } from "@/core/routing/RoleGuard";
import { authStore } from "@/core/auth/store";
import { ROLES_USER_MANAGEMENT } from "@/config/roles";
import { AppLayout } from "@/layouts/AppLayout";
import { LoginPage } from "@/pages/LoginPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { UsersPage } from "@/pages/UsersPage";
import { SocialOverviewPage } from "@/pages/social/SocialOverviewPage";
import { ChannelsPage } from "@/pages/social/ChannelsPage";
import { KeywordsPage } from "@/pages/social/KeywordsPage";
import { ScrapingPage } from "@/pages/social/ScrapingPage";
import { PostsPage } from "@/pages/social/PostsPage";
import { AlertsPage } from "@/pages/social/AlertsPage";
import { TriagePage } from "@/pages/social/TriagePage";

function App() {
  useEffect(() => {
    const onLogout = () => authStore.clear();
    window.addEventListener("auth:logout", onLogout);
    return () => window.removeEventListener("auth:logout", onLogout);
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="social-threat" element={<SocialOverviewPage />} />
          <Route path="social-threat/channels" element={<ChannelsPage />} />
          <Route path="social-threat/keywords" element={<KeywordsPage />} />
          <Route path="social-threat/scraping" element={<ScrapingPage />} />
          <Route path="social-threat/posts" element={<PostsPage />} />
          <Route path="social-threat/alerts" element={<AlertsPage />} />
          <Route path="social-threat/triage" element={<TriagePage />} />
          <Route
            path="event-threat"
            element={
              <div className="container-fluid py-4">
                <h1>Event Threat</h1>
                <p className="text-muted">Coming soon.</p>
              </div>
            }
          />
          <Route
            path="image-detection"
            element={
              <div className="container-fluid py-4">
                <h1>Image Threat Detection</h1>
                <p className="text-muted">Coming soon.</p>
              </div>
            }
          />
          <Route
            path="settings"
            element={
              <div className="container-fluid py-4">
                <h1>Settings</h1>
                <p className="text-muted">Coming soon.</p>
              </div>
            }
          />
          <Route
            path="users"
            element={
              <RoleGuard allowedRoles={ROLES_USER_MANAGEMENT}>
                <UsersPage />
              </RoleGuard>
            }
          />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

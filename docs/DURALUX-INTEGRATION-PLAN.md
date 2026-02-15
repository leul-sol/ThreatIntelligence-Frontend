# Duralux Integration Plan

**You do:** Extract the Duralux zip and place the extracted folder inside this project.  
**Then we do:** Everything below, in order.

---

## Phase 0 — What you do

1. **Extract** the Duralux zip (e.g. `Duralux-*.zip`).
2. **Place** the extracted folder in this project as:

   ```
   ThreatIntelligence-Frontend/
     template/
       duralux/     ← put the extracted contents here (HTML, css/, js/, images/, etc.)
   ```

   So the template’s `index.html` (or main file) is at:  
   `ThreatIntelligence-Frontend/template/duralux/index.html`  
   (or `template/duralux/SomeFolder/index.html` — we’ll adapt once we see the real structure.)

3. **Tell me** when it’s there (e.g. “done” or “placed”). Then we run the rest of the plan.

---

## Phase 1 — See what we have

1. **List** `template/duralux/` and note:
   - Where `index.html` (or main dashboard HTML) lives.
   - Folder names: `css/`, `js/`, `assets/`, `images/`, `img/`, etc.
   - Main CSS/JS file names (e.g. `bootstrap.min.css`, theme CSS, main JS).
2. **Open** one HTML page and note the layout structure:
   - Wrapper/sidebar/main content class names.
   - How the sidebar and topbar are marked up.

**Deliverable:** Short “template structure” note (paths + main files + layout classes).

---

## Phase 2 — React app scaffold (if missing)

1. **Check** if the project already has `package.json` and a Vite/React setup.
2. **If not:** Create a React + TypeScript app with Vite in this repo (or merge in from a temp folder).
3. **Keep** existing `src/config/`, `src/types/`, `docs/`, `.env.example`, `ARCHITECTURE-PLAN.md` and wire them into the new app.

**Deliverable:** Project runs with `npm run dev` and existing config/types are used.

---

## Phase 3 — Bring template assets into the app

1. **Copy** from `template/duralux/` into the app:
   - All **CSS** (Bootstrap + template) → `public/css/` (or `src/assets/css/` if we prefer).
   - All **JS** (Bootstrap + template scripts) → `public/js/`.
   - **Images/icons** → `public/images/` (or `src/assets/images/`).
2. **Fix paths** in copied files if needed (e.g. references to `../images/` → `/images/`).
3. **Add** to `index.html` (or main entry):
   - `<link>` tags for the main CSS files.
   - `<script>` tags for the main JS files (before `</body>`).

**Deliverable:** Running the app shows the same styles and behavior as the template (e.g. sidebar toggle, dropdowns).

---

## Phase 4 — Layout as React components

1. **Create** layout components that mirror the template’s HTML structure and class names:
   - `AppLayout` — wrapper + sidebar + main content area.
   - `Sidebar` — nav menu (we’ll drive items from config: Dashboard, Social threat, Event threat, Image threat, User management).
   - `Header` — top bar (logo, user menu; later hook to auth).
2. **Use** React Router: put an `<Outlet />` in the main content area so pages render inside the layout.
3. **Verify** the same Duralux classes are used so the template CSS still applies.

**Deliverable:** One shell layout (sidebar + header + content) with a placeholder dashboard page; routing works.

---

## Phase 5 — Wire layout to our architecture

1. **Sidebar menu** — define a config (or constant) for menu items:
   - Dashboard, Social Media Threat, Event Threat, Image Threat Detection, User management (optional).
   - Later we’ll hide/show by role.
2. **Header** — placeholder for user/avatar and logout; hook to auth when the auth API is ready.
3. **Optional:** Add a simple “Dashboard” page that renders inside the layout.

**Deliverable:** Sidebar and header match our feature set; ready to plug in auth and the three backends.

---

## Summary

| Phase | What we do                                                                |
| ----- | ------------------------------------------------------------------------- |
| 0     | You extract the zip and place it under `template/duralux/`.               |
| 1     | We inspect template structure (paths, CSS/JS, layout classes).            |
| 2     | We ensure a React/Vite app exists and keep your config/types.             |
| 3     | We copy template CSS/JS/images into the app and include them in the HTML. |
| 4     | We build AppLayout, Sidebar, Header as React components and add routing.  |
| 5     | We wire sidebar and header to our plan (menu config, auth placeholder).   |

After Phase 5 you’ll have one app that looks like Duralux and is ready for auth and the three backend projects.  
**Next step:** Extract the zip, place it under `template/duralux/`, then say when it’s done so we can start Phase 1.

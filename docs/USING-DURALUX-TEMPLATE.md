# Using Duralux Bootstrap 5 Admin Template

**Duralux** is a free Bootstrap 5 admin dashboard template. You can use it as the UI base for the Threat Intelligence Frontend so all three backend areas (auth, social/event/image threat) share one consistent layout.

---

## 1. Where to put the template

1. **Unzip** the downloaded file (e.g. `Duralux-*.zip`).
2. **Option A – Reference copy:** Put the extracted folder somewhere in or next to the project, e.g.  
   `ThreatIntelligence-Frontend/template/duralux/`  
   Keep this as the “source” so you can copy assets and copy HTML structure into React.
3. **Option B – Only assets:** Copy only the folders you need (e.g. `css/`, `js/`, `assets/`, `images/`) into your app (see below). You can delete the rest after integration.

---

## 2. How you can use it

| Approach                     | When to use                                                                              | Effort                                                    |
| ---------------------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| **Use with React/Vite**      | You want one SPA with auth, routing, and all three backends (recommended for your plan). | Medium: copy assets + rebuild layout as React components. |
| **Use as static HTML first** | Quick prototype or internal demo; no auth/routing yet.                                   | Low: open `index.html` in browser or serve the folder.    |

For your “big project” with auth and three backends, **using it with React/Vite** is the right long-term approach: you keep Duralux’s look (sidebar, header, tables, forms) but drive everything with React, auth, and API calls.

---

## 3. Using Duralux with a React/Vite app

### Step 1 – Create the app (if not done)

From the project root:

```bash
npm create vite@latest . -- --template react-ts
npm install
```

(If the folder isn’t empty, create the app in a temp folder then move the generated files into your project.)

### Step 2 – Copy template assets

From the unzipped Duralux folder, copy into your project:

- **CSS:** e.g. `template/duralux/css/` or `assets/css/` → into `public/css/` or `src/assets/css/`  
  (Include Bootstrap + any Duralux-specific CSS.)
- **JS:** e.g. `template/duralux/js/` → into `public/js/` or `src/assets/js/`  
  (Sidebar toggle, dropdowns, etc. – you’ll include these in `index.html` or load from a layout.)
- **Images/icons:** e.g. `template/duralux/images/` or `assets/img/` → into `public/images/` or `src/assets/images/`.

So your project might look like:

```
ThreatIntelligence-Frontend/
  public/
    css/       ← Duralux CSS (Bootstrap + template)
    js/        ← Duralux JS
    images/    ← template images
  src/
    ...
```

### Step 3 – Include CSS and JS in the app

- **CSS:** In `index.html` add before `</head>`:

```html
<link rel="stylesheet" href="/css/bootstrap.min.css" />
<link rel="stylesheet" href="/css/duralux-theme.css" />
<!-- add any other Duralux CSS files -->
```

Or in your root React file (e.g. `main.tsx` or `App.tsx`):

```ts
import "/public/css/bootstrap.min.css";
import "/public/css/duralux-theme.css";
```

(Use the real Duralux file names from the template.)

- **JS:** In `index.html` before `</body>`:

```html
<script src="/js/bootstrap.bundle.min.js"></script>
<script src="/js/sidebar-or-main.js"></script>
```

Use the exact filenames from the Duralux zip. This keeps the sidebar collapse and other Bootstrap behaviors working.

### Step 4 – Recreate the layout as React components

Open one of the template’s HTML pages (e.g. `index.html` or `dashboard.html`). You’ll see a structure like:

- A **sidebar** (nav with menu items)
- A **top bar** (logo, search, user menu)
- A **main content** area (where the page content goes)

Create React components that output the **same HTML and class names** so Duralux’s CSS still applies:

- `src/layouts/AppLayout.tsx` – wraps sidebar + topbar + main.
- `src/layouts/Sidebar.tsx` – sidebar markup from the template (menu items can come from a config for “Social threat”, “Event threat”, “Image threat”, etc.).
- `src/layouts/Header.tsx` – top bar with user menu (hook to your auth later).

Example idea:

```tsx
// AppLayout.tsx (simplified)
export function AppLayout() {
  return (
    <div className="wrapper">
      {" "}
      {/* use Duralux wrapper class */}
      <Sidebar />
      <div className="main-content">
        <Header />
        <main className="content">
          <Outlet /> {/* React Router: your pages render here */}
        </main>
      </div>
    </div>
  );
}
```

Copy the exact class names and structure from the template’s HTML into these components. Then your “Social threat”, “Event threat”, “Image threat” pages become React routes that render inside `<Outlet />`.

### Step 5 – Menu items from your plan

In the sidebar component, drive menu items from a config so it matches your architecture:

- Dashboard (home)
- Social Media Threat (→ Project 1 or 2 backend)
- Event Threat (→ Project 2 backend)
- Image Threat Detection (→ Project 3 backend)
- User management (→ Project 1 auth API, for admins)

You can later hide/show items by role (role-based access).

---

## 4. If you use only static HTML first

1. Unzip Duralux.
2. Open the folder in Cursor.
3. Open `index.html` (or the main dashboard file) in a browser:  
   Right-click → “Open with Live Server” (if you have that extension) or drag the file into the browser.

You won’t have auth or API calls; it’s only for layout reference or a quick demo. When you’re ready, follow section 3 to move to React.

---

## 5. Summary

| Step | Action                                                                                                             |
| ---- | ------------------------------------------------------------------------------------------------------------------ |
| 1    | Unzip Duralux; keep a copy in e.g. `template/duralux/`.                                                            |
| 2    | Create React/Vite app if you don’t have one.                                                                       |
| 3    | Copy template `css/`, `js/`, `images/` into `public/` (or `src/assets/`).                                          |
| 4    | Include those CSS/JS in `index.html` or main entry.                                                                |
| 5    | Build `AppLayout`, `Sidebar`, `Header` React components that mirror the template’s HTML structure and class names. |
| 6    | Use React Router and an `<Outlet />` for page content; wire sidebar to your three areas and auth.                  |

Using Duralux this way gives you one admin look for the whole app; auth and the three backends stay as in your architecture plan, with the UI coming from the template.

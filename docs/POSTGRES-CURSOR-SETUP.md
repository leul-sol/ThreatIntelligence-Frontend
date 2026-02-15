# Connect PostgreSQL and View DB in Cursor

Cursor is based on VS Code. **Microsoft’s official PostgreSQL extension often doesn’t install in Cursor.** Use **SQLTools** instead to connect, browse, and query PostgreSQL from Cursor.

---

## 1. Install extensions in Cursor

1. Open **Cursor**.
2. Open Extensions: `Ctrl+Shift+X` (Windows) or `Cmd+Shift+X` (Mac).
3. Install these two:

| Extension | What to search | Purpose |
|-----------|----------------|---------|
| **SQLTools** | `SQLTools` (by mtxr) | Core extension for DB connections and query runner. |
| **SQLTools PostgreSQL** | `SQLTools PostgreSQL` or `sqltools-driver-pg` | PostgreSQL driver so SQLTools can talk to Postgres. |

- You can also search: `@tag:sqltools-driver` and pick **SQLTools PostgreSQL** (that often pulls in SQLTools if needed).
- Install both; the PostgreSQL driver needs the core SQLTools extension.

---

## 2. Connect to your PostgreSQL database

1. Click the **SQLTools icon** in the left sidebar (database/plug icon).
2. In the **SQLTools** panel, find **CONNECTIONS**.
3. Click **“Add New Connection”** (plus icon) or **“New Connection”**.
4. Choose **PostgreSQL**.
5. Fill in your connection details:

   - **Connection name:** e.g. `My Postgres` (any label you want).
   - **Server / Host:** `localhost` (or your DB host).
   - **Port:** `5432` (default for Postgres).
   - **Database:** your database name.
   - **Username:** your Postgres user.
   - **Password:** your Postgres password.
   - **SSL:** off for local, or enable if your host requires it.

6. Click **Test Connection** (if shown), then **Save** or **Connect**.

---

## 3. View and use the database in Cursor

- **Browse schema:** In the SQLTools sidebar, expand your connection → **Schemas** → **public** (or your schema) → **Tables**. You can expand tables to see columns.
- **Run queries:**  
  - Open a new file and set language to **SQL** (bottom-right or “Select Language Mode”).  
  - Or use **SQLTools: New SQL File**.  
  - Write a query, select it, then run it with the “Run” button or shortcut (often `Ctrl+E Ctrl+E` or via Command Palette: “SQLTools: Execute Query”).
- **Results:** Results open in a panel (table view); you can sort, filter, and sometimes export.

---

## 4. If SQLTools doesn’t show or connect

- Restart Cursor after installing the extensions.
- Confirm PostgreSQL is running (e.g. `psql -U postgres -h localhost` or your GUI).
- Check firewall: port **5432** must be reachable from your machine.
- For remote DB: use the real host/IP, correct port, and SSL if required.

---

## 5. Optional: connection string

If you prefer a URL instead of separate fields, some SQLTools setups allow:

- `postgresql://USER:PASSWORD@HOST:PORT/DATABASE`

Use it where the driver asks for connection string (if available in the connection form).

---

## Summary

| Step | Action |
|------|--------|
| Extensions | Install **SQLTools** + **SQLTools PostgreSQL** in Cursor. |
| Connect | SQLTools sidebar → Add New Connection → PostgreSQL → host, port, DB, user, password. |
| View DB | Expand connection → Schemas → tables/columns in sidebar. |
| Query | New SQL file → write query → Run (e.g. SQLTools: Execute Query). |

You do **not** need Microsoft’s PostgreSQL extension for this; SQLTools gives you connection, schema view, and query execution inside Cursor.

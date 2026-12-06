# AGENTS.md

This file provides guidance to the AI agent when working with code in this repository.

## What this is

OpenExpense — a self-hosted personal expense tracker PWA. Express 4 + server-rendered EJS + better-sqlite3. Plain CommonJS JavaScript: no TypeScript, no build step, no bundler, no client framework.

## Commands

- `npm start` — serves on :3000. `npm run dev` is the *same command*: there is **no hot reload**, so restart the server after every edit.
- `npm run lint` / `npm run lint:fix` — ESLint 10 flat config in `eslint.config.js`. This is the only tooling; there is **no test runner, formatter, or build step** and no CI. Don't add one without asking. Verify changes by running the app (`/verify`).
- `bin/` holds five standalone CLI tools (`ocr-receipt`, `make-report-pdf`, `create-user`, `generate-icons`, `mileage-distance`) that share `src/lib/`. They are the closest thing this project has to a test harness — e.g. `node bin/mileage-distance.js "Home" "Office"` is a live check that the Maps key works.

## Runtime

- Target **Node 24 LTS**. `better-sqlite3`, `bcrypt`, and `sharp` are native modules that break on ABI mismatch after a Node upgrade; if one fails to load, `npm rebuild <module>` rather than changing app code. Don't use syntax newer than Node 24.
- `pdftoppm` (poppler-utils — not an npm dep) must be on PATH for PDF receipt previews. The server only prints a warning at startup when it's missing.

## Database

- Schema lives in `src/lib/db.js`: `CREATE TABLE IF NOT EXISTS` for fresh databases plus idempotent `ensureColumn()` ALTERs (around db.js:110) for existing ones. **Adding a column means adding an `ensureColumn()` call there** — there is no migration CLI and no down-migration.
- Always point `DB_PATH` and `RECEIPTS_DIR` at a throwaway location when running the app or any `bin/` tool. They default to `data/app.db` and `data/receipts`, and the bin tools mutate them in place — `bin/create-user.js` re-run with an existing name **resets that user's password**.

  ```bash
  DB_PATH=/tmp/oe.db RECEIPTS_DIR=/tmp/oe-receipts npm start
  ```

- Deleting the database file and restarting re-creates the schema and re-seeds admin, categories, and settings.

## Config

- All env access goes through `src/lib/config.js` — nothing else should read `process.env`. Every entry point (including `bin/`) imports config first, which is what loads `.env`.
- The app runs fully with no `.env`. `GEMINI_API_KEY` enables OCR; `GOOGLE_MAPS_API_KEY` enables mileage autocomplete, routing, and static-map receipts.
- **`NODE_ENV=production` makes the session cookie `secure: true`** (`src/server.js`), so over plain HTTP login silently fails: the POST returns 302 but no `Set-Cookie` is sent, and every page bounces back to `/login`. Pass `NODE_ENV=development` when testing locally over http, or test behind real HTTPS. dotenv does not override an already-set `NODE_ENV`, so the shell value wins.
- The seeded admin password is **generated, not `admin123`**, when `.env` doesn't pin it. The server prints the real credentials at startup as `Login: <user> / <pass>` — read the log, don't guess.

## Static assets

Asset URLs are cache-busted with `?v=<package.json version>` (`app.locals.assetVersion`), and `public/sw.js` has a hand-maintained `CACHE = "openexpense-v3"` constant. Editing files under `public/` without bumping the version or `CACHE` can serve stale files to existing clients.

## Google Maps

`src/lib/maps.js` proxies Google APIs server-side so the browser never sees the key. Routes API trap: the `routes.polyline.geoJsonLinestring` field mask returns HTTP 200 with an *empty* polyline — request `routes.polyline.encodedPolyline` and decode it.

## Workflow

- Large, multi-file features: write a dated design spec to `docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md` before implementing (`/spec`). Small fixes go straight to code.
- Commit messages are informal lowercase free-form sentences — no Conventional Commits enforcement.

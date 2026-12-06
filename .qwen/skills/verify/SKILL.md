---
name: verify
description: Smoke-test OpenExpense by linting, then booting it against a throwaway database and exercising the affected pages as a logged-in admin. Use before declaring any change done.
---

Verify a change by running the real app. There is no test suite — this is the check.

## 1. Lint first (fast)

```bash
npm run lint
```

4 pre-existing `no-unused-vars` errors are known and tolerated (dead `fmtTotal` in src/lib/pdf.js, unused `config` import in src/routes/receipts.js, unused `err` binding in src/routes/expenses.js, side-effect `db` binding in bin/mileage-distance.js). Anything **new** is yours to fix.

## 2. Start the app on a scratch database

Never let this touch `data/app.db`. Use a throwaway DB, a non-default port, and **`NODE_ENV=development`**:

```bash
rm -rf /tmp/oe-verify && mkdir -p /tmp/oe-verify/receipts
NODE_ENV=development DB_PATH=/tmp/oe-verify/app.db RECEIPTS_DIR=/tmp/oe-verify/receipts \
  PORT=3111 node src/server.js > /tmp/oe-verify/server.log 2>&1 &
```

- **`NODE_ENV=development` is required**, not cosmetic. If `.env` sets `NODE_ENV=production`, the session cookie becomes `secure: true`, login returns 302 with no `Set-Cookie`, and every page silently bounces to `/login`. You will otherwise conclude the app is broken.
- Free the port first (`ss -ltnp | grep 3111`); a leftover server from an earlier run makes the new one fail to bind and produces confusing results.
- Read `server.log` before going further. Startup warnings (missing `pdftoppm`, OCR/mileage disabled) come first, and the **real** credentials are printed there:

```bash
grep 'Login:' /tmp/oe-verify/server.log   # Login: <user> / <generated-pass>
```

Do not assume `admin`/`admin123`.

## 3. Log in and exercise pages

```bash
U=<user>; P=<pass>
curl -s -c /tmp/oe-verify/c.txt -o /dev/null -w 'login: %{http_code} -> %{redirect_url}\n' \
  -d "username=$U&password=$P" http://127.0.0.1:3111/login
```

A good login is `302 -> /`. A `401` means bad credentials. Then hit each route the change touches — mounted prefixes are `/` (auth, dashboard, receipts), `/expenses`, `/reports`, `/api`, `/admin`:

```bash
curl -s -b /tmp/oe-verify/c.txt -o /tmp/oe-verify/out.html -w '%{http_code}\n' \
  http://127.0.0.1:3111/expenses
```

Grep the returned HTML for the values you expected rather than trusting a 200 — a template that renders the wrong total still returns 200.

Also check the negative paths: without the cookie, `/expenses` must 302 to `/login` and must not render data.

## 4. For UI changes

HTTP 200 is not proof a page looks right. If a browser is available, drive it and actually look at the page; cover the golden path plus an edge case (empty list, long value, zero-dollar expense). If you cannot view the page, say so explicitly instead of implying you did.

There is no hot reload — restart the server after every edit.

## 5. Live-integration probes (only if the change touches them)

```bash
node bin/mileage-distance.js "Home" "Office"   # Maps key + Routes API
node bin/ocr-receipt.js ./receipt.pdf          # Gemini OCR
node bin/make-report-pdf.js 1 --out /tmp/oe-verify/report.pdf
```

These load `.env` via `src/lib/config.js`, but still pass `DB_PATH` so they don't touch the real database.

## 6. Report and clean up

State which routes you exercised, what you asserted, and what you could not check. Then kill the server by PID (not a broad `pkill`) and remove `/tmp/oe-verify`.

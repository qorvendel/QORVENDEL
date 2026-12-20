# QORVENDEL — Production Deployment & Operations Runbook

## 1. Architecture Summary
- **Frontend**: React 19 + TypeScript + Vite SPA compiled to `dist/`.
- **Backend**: Hardened Node.js + Express 5 server compiled from `server/` to `dist-server/`.
  - Serves `dist/` with differentiated `Cache-Control` headers (`immutable` 1-year caching for hashed `/assets/*`, 1-day caching for `/images/*`, `no-cache` for `index.html`).
  - Exposes `GET /api/health` and `POST /api/contact`.
  - Applies Helmet security headers (CSP, HSTS in production, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`), strict CORS allowlist, per-IP rate limiting, `16kb` JSON payload cap, Zod validation, CRLF header-injection blocking, HTML email escaping, honeypot + minimum elapsed-time spam checks, and redacted structured JSON logging.
- **Database**: **Intentionally omitted.** No database is required for a corporate showcase website forwarding enquiries directly via SMTP. Avoiding persistence eliminates unnecessary storage of personal information (PII) and reduces attack surface.

---

## 2. Environment Variables
Copy `.env.example` to `.env` (never commit `.env` to Git):

| Variable | Required | Description |
| --- | --- | --- |
| `NODE_ENV` | Yes | Set to `production` in deployed environments. |
| `HOST` | No | Bind address (`0.0.0.0` in containers, default `127.0.0.1`). |
| `PORT` | No | Listening port (default `8787`; set by hosting platform). |
| `TRUST_PROXY` | Yes (behind proxy) | Number of trusted proxy hops (typically `1` behind Nginx, Cloudflare, Render, Railway, or Fly.io). |
| `ALLOWED_ORIGINS` | Only if cross-origin | Comma-separated explicit HTTPS origins (no `*`). Leave blank if serving frontend and `/api` from the same origin. |
| `CONTACT_RECIPIENT_EMAIL` | No | Destination inbox (default `qorvandel@gmail.com`). |
| `SMTP_HOST` | Yes (for email) | SMTP relay hostname (e.g., `smtp.gmail.com` or dedicated provider like Postmark/SES/Brevo). |
| `SMTP_PORT` | Yes (for email) | Usually `587` (STARTTLS) or `465` (implicit TLS). |
| `SMTP_SECURE` | No | `true` for port `465`, `false` for `587` (STARTTLS enforced). |
| `SMTP_USER` | Yes (for email) | SMTP authentication username. |
| `SMTP_PASS` | Yes (for email) | SMTP password or Gmail 16-character App Password. **Store only in host secret manager.** |
| `SMTP_FROM` | Recommended | Sender identity (e.g., `QORVENDEL Website <qorvandel@gmail.com>`). |
| `VITE_API_BASE_URL` | No | Optional frontend build-time API origin if backend is hosted on a separate domain. Leave blank for same-origin deployment. |

### Configuring Gmail SMTP for `qorvandel@gmail.com`
1. Confirm `qorvandel@gmail.com` is created and accessible.
2. Enable **Google 2-Step Verification** on the account.
3. Generate a **16-character App Password** under Google Account → Security → App Passwords.
4. Set `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_SECURE=false`, `SMTP_USER=qorvandel@gmail.com`, and `SMTP_PASS=<app-password>` exclusively in the production host's secret manager (never in source code or `.env` committed to Git).
5. **Recommended at scale**: Migrate from Gmail SMTP to a custom corporate domain (e.g., `@qorvendel.com`) with a dedicated transactional email relay (Amazon SES, Postmark, SendGrid, or Brevo) plus verified **SPF**, **DKIM**, and **DMARC** DNS records.

---

## 3. Build, Test & Start Commands
```bash
# Install dependencies (clean lockfile install for CI/CD)
npm ci

# Type-check frontend and backend
npm run typecheck

# Compile frontend (dist/) + backend (dist-server/)
npm run build

# Run automated backend security & contact API tests
npm test

# Start production server
npm start
```

### Local Development (Two Terminals)
```bash
# Terminal 1 — backend API on http://127.0.0.1:8787
npm run build:server
node dist-server/index.js

# Terminal 2 — Vite frontend dev server (proxies /api -> 127.0.0.1:8787)
npm run dev
```

---

## 4. Hosting Compatibility & HTTPS Requirements
- **Recommended (Single Full-Stack Service)**: Node.js 20+ host such as **Render**, **Railway**, **Fly.io**, or a hardened **Linux VPS behind Nginx/Caddy**:
  - Build command: `npm ci && npm run build`
  - Start command: `npm start`
  - Health check path: `/api/health`
  - Enable automatic **TLS/HTTPS** (HTTP → HTTPS 301 redirect) and set `TRUST_PROXY=1`.
- **Static-only Hosting (`vercel.json` included)**:
  - Serves `dist/` with matching security headers and caching, **but static hosting alone cannot execute `POST /api/contact`**. Deploy the Express server separately and set `VITE_API_BASE_URL` + `ALLOWED_ORIGINS` accordingly, or port `server/app.ts`'s contact handler to a serverless function.

---

## 5. Pre-Launch Security & Delivery Checklist
- [ ] Real SMTP credentials configured in hosting secret manager (`GET /api/health` returns `"emailDelivery": "configured"`).
- [ ] Live test enquiry submitted through the production form and confirmed delivered to `qorvandel@gmail.com`.
- [ ] HTTPS certificate active with automatic HTTP→HTTPS redirect and HSTS verified (`curl -I https://<domain>`).
- [ ] Custom domain DNS records (`A`/`CNAME`, plus `SPF`, `DKIM`, `DMARC` once on custom domain mail) verified.
- [ ] Legal documentation (**Privacy Policy** and **Terms of Use**) published prior to public commercial launch.
- [ ] Rate limiter store upgraded to shared Redis store if running multiple horizontal server replicas.
- [ ] Automated uptime monitor pointed at `/api/health` and error alerts configured on structured stderr logs.

---

## 6. Database Policy (If Added Later)
If QORVENDEL later introduces persistent storage (e.g., PostgreSQL for customer portals or enquiry tracking):
- Collect only minimum necessary fields and publish a retention/deletion policy.
- Enforce TLS connections, least-privilege DB roles, parameterized queries, and encrypted-at-rest storage.
- Configure automated daily backups with point-in-time recovery (PITR), offsite replication, and quarterly restore drills.

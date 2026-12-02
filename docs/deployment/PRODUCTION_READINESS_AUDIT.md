# AgriShield — Production Deployment Readiness Audit (Milestone 09)

**Audit Scope:** Pre-deployment inspection of `C:\Users\kisha\OneDrive\Desktop\AgriShield` for deployment to **Vercel** (Frontend), **Render** (Backend API), **Neon** (PostgreSQL), and **Cloudinary** (Persistent File Storage).  
**Status:** Milestone 10 code preparation completed & locally verified; awaiting hosting/account provisioning and deployment.

---

## 1. Current Architecture

- **Frontend (`client/`):** React 18 + TypeScript + Vite 5 + Tailwind CSS + React Router v6 (`BrowserRouter` in `client/src/App.tsx`). All 5 API service modules (`advisoryApi.ts`, `authApi.ts`, `imageAnalysisApi.ts`, `soilTestApi.ts`, `authStorage.ts`) resolve endpoints through `API_BASE_URL` in `client/src/services/apiConfig.ts`. Static build output goes to `client/dist/`.
- **Backend (`server/`):** Node.js + Express + TypeScript (`server/src/server.ts`, `server/src/app.ts`) with Zod request validation, JWT authentication (`jsonwebtoken` + `bcryptjs`), Multer file upload middleware (`server/src/middleware/upload.ts`), and Vision AI integration (`server/src/services/imageAnalysis/visionProvider.ts`). Compiles to `server/dist/`.
- **Database (`server/prisma/`):** PostgreSQL accessed via Prisma ORM `5.22.0` (`server/prisma/schema.prisma`) with 7 models (`Farmer`, `Farm`, `SoilTest`, `Crop`, `PestObservation`, `Advisory`, `ImageAnalysis`) and 3 existing migrations in `server/prisma/migrations/`.
- **File Handling:**
  - **Soil test reports (`SoilTest`):** Saved locally on disk via `multer.diskStorage` inside `env.uploadDir` (`./uploads/soil-reports`). Only `reportFilePath` (basename), `reportFileName`, and `reportMimeType` are stored in PostgreSQL; no HTTP download route exists yet.
  - **AI Smart Image Analyzer images (`ImageAnalysis`):** Uploaded temporarily via `multer.diskStorage` inside `env.tempImageDir` (`./uploads/image-analysis-tmp`), read into a `Buffer`, immediately unlinked in `finally` (`analyzeAndSaveAgriculturalImage`), and only structured JSON (`analysisResult`) is persisted in PostgreSQL.

### Baseline Verification Results (Observed Before Any Deployment Changes)

- `npm run typecheck` (`client/tsconfig.json` + `server/tsconfig.json`): **Passed** (`exit 0`)
- `npm run build --prefix client` (`tsc && vite build`): **Passed** (`exit 0`, built `client/dist/`)
- `npm run build --prefix server` (`tsc`): **Passed** (`exit 0`, built `server/dist/`)
- `npm test --prefix server` (`recommendation.test.mjs`, `authAndOwnership.test.mjs`, `qaRegression.test.mjs`, `imageAnalysis.test.mjs`): **23 passed, 0 failed, 0 skipped**
- `git ls-files '*.env' 'server/.env*' 'client/.env*'`: **0 tracked `.env` files** (`.gitignore` ignores `.env`, `uploads/`, `dist/`).

---

## 2. Existing Working Functionality

- **Guest + Authenticated Workflows:** Soil testing, IPM/organic advisories, and AI image analysis all support both guest sessions (`farmerId = null`) and authenticated farmers (`optionalAuth` / `requireAuth` + `Bearer` JWT).
- **Ownership Isolation:** `getSoilTestById`, `getAdvisoryById`, and `getImageAnalysisById` strictly enforce `401` (unauthenticated) and `403` (wrong farmer) on farmer-owned records.
- **API URL Abstraction:** No frontend service hardcodes `localhost`; all services import `API_BASE_URL` from `client/src/services/apiConfig.ts` (`VITE_API_BASE_URL` override when set).
- **Render Port/Host Compatibility:** `server/src/config/env.ts` already defaults `HOST` to `0.0.0.0` and reads `process.env.PORT` dynamically (`server.ts` binds `app.listen(env.port, env.host)`).
- **CORS Origin Architecture:** `server/src/app.ts` supports comma-separated `CLIENT_ORIGIN` values and disables `LAN_ORIGIN_REGEX` automatically when `NODE_ENV=production` (unless `ALLOW_LAN_CORS=true` is explicitly set).
- **Temp Image Cleanup:** `imageAnalysis.service.ts` and `errorHandler.ts` delete temporary AI analyzer uploads cleanly on both success and failure paths.
- **Error Sanitization:** `server/src/middleware/errorHandler.ts` does not return stack traces to HTTP clients and maps Multer, Zod, and Prisma connection errors cleanly.

---

## 3. Deployment Blockers (Status After Milestone 10)

1. **[Resolved in Code] Vercel SPA Routing Missing (`client/vercel.json`):** Added `client/vercel.json` rewrite `/(.*) -> /index.html`.
2. **[Resolved in Code] Frontend `VITE_API_BASE_URL` Production Guard:** Updated `client/src/services/apiConfig.ts` and `client/src/layouts/MainLayout.tsx` so production builds require `VITE_API_BASE_URL` instead of silently falling back to `:5000` / `localhost`.
3. **[Resolved in Code] Ephemeral Soil Test Report Storage:** Added `server/src/services/storage/reportStorage.service.ts` (Cloudinary persistent storage in production, local disk fallback in development) and moved Multer uploads (`upload.ts`) to `multer.memoryStorage()` for both soil reports and AI image analysis.
4. **[Resolved in Code] Render Build Script (`prisma generate`):** Updated `server/package.json` `"build"` to `node scripts/safePrismaGenerate.cjs && tsc` and added `"prisma:deploy": "prisma migrate deploy"`.
5. **[Resolved in Code] Neon Connection Pooling & Direct Migration URL:** Added `directUrl = env("DIRECT_URL")` in `server/prisma/schema.prisma` (Prisma `5.22.0` preserved).
6. **[Resolved in Code] Public API Security Hardening:** Added `app.set('trust proxy', 1)`, `helmet`, `express-rate-limit` on `/api/auth/login`, `/api/auth/register`, and `/api/image-analysis/analyze`, and strict `NODE_ENV=production` validation rejecting missing, placeholder, or `< 32`-char `JWT_SECRET` values.

### Remaining Manual Blockers (External Provisioning Only)
- Provision Neon PostgreSQL database, configure `DATABASE_URL` & `DIRECT_URL`, and execute `npm run prisma:deploy --prefix server`.
- Provision Cloudinary account/credentials (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`) and verify PDF/raw asset delivery settings.
- Create Render Web Service and Vercel project with production environment variables (`VITE_API_BASE_URL`, `CLIENT_ORIGIN`, `ALLOW_LAN_CORS=false`, `JWT_SECRET`, `AI_API_KEY`, etc.).

---

## 4. Required Code Changes

### Frontend (`client/`)
- **Create `client/vercel.json`:** Add SPA fallback rewrite rule:
  ```json
  {
    "rewrites": [
      { "source": "/(.*)", "destination": "/index.html" }
    ]
  }
  ```
- **Harden `client/src/services/apiConfig.ts` (recommended):** Keep the LAN fallback in `import.meta.env.DEV`, and in production (`import.meta.env.PROD`) require `VITE_API_BASE_URL` (log/surface a clear configuration error if omitted rather than targeting `:5000` on Vercel's domain).
- **Update `client/.env.example`:** Document production `VITE_API_BASE_URL=https://<your-render-service>.onrender.com`.

### Backend (`server/`)
- **Update `server/package.json`:**
  - Include Prisma generation in build: `"build": "prisma generate && tsc"` (or run `npx prisma generate && npm run build` in Render).
  - Add production migration script: `"prisma:deploy": "prisma migrate deploy"` (preserving `prisma:migrate` for local dev).
- **Update `server/prisma/schema.prisma` (non-destructive, Prisma 5.22.0 preserved):**
  - Add `directUrl = env("DIRECT_URL")` in `datasource db` so pooled runtime `DATABASE_URL` and direct migration `DIRECT_URL` work seamlessly with Neon without modifying existing migrations.
- **Update `server/src/middleware/upload.ts` & `server/src/services/soilTest.service.ts` (Cloudinary integration):**
  - Switch `multerAnalyzerImageUpload` to `multer.memoryStorage()` (avoids disk writes entirely on Render while preserving 5 MB and extension/MIME checks).
  - For `handleOptionalReportUpload` / `createSoilTestRecord`: when Cloudinary env vars are present, upload the buffered PDF/image to Cloudinary (`resource_type: 'auto'` or `'raw'` for PDF + authenticated/private folder `agrishield/soil-reports`) and persist the returned Cloudinary `secure_url` or `public_id` in `reportFilePath`; when Cloudinary env vars are absent locally, keep existing local disk fallback so local development continues working unchanged.
- **Update `server/src/app.ts` & `server/src/controllers/health.controller.ts`:**
  - Set `app.set('trust proxy', 1)` for Render reverse proxy headers.
  - Add `helmet` middleware and `express-rate-limit` on `/api/auth/login`, `/api/auth/register`, and `/api/image-analysis/analyze`.
  - Keep `ALLOW_LAN_CORS=false` in production and optionally verify live DB connectivity cleanly in `/api/health` (`SELECT 1` or status indicator without throwing unhandled errors).
  - Reject known placeholder `JWT_SECRET` values (for example `replace-with...`) when `NODE_ENV=production`.
- **Update `server/.env.example`:** Document `DIRECT_URL`, `NODE_ENV`, and Cloudinary variable names (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`).

---

## 5. Required Environment Variables (Names Only)

### Vercel (`client/` Frontend)
- `VITE_API_BASE_URL` — Public HTTPS origin of the deployed Render backend (no trailing slash).

### Render (`server/` Backend)
- `NODE_ENV` (`production`)
- `HOST` (`0.0.0.0`)
- `PORT` (managed/injected by Render automatically)
- `CLIENT_ORIGIN` (comma-separated allowed origins, e.g. Vercel production URL and custom domain if any)
- `ALLOW_LAN_CORS` (`false` in production)
- `DATABASE_URL` (Neon PostgreSQL pooled connection string with `sslmode=require`)
- `DIRECT_URL` (Neon PostgreSQL direct non-pooled connection string with `sslmode=require` for Prisma migrations)
- `JWT_SECRET` (high-entropy random secret, minimum 32+ characters)
- `JWT_EXPIRES_IN` (e.g. `7d`)
- `AI_PROVIDER` (`gemini`)
- `AI_API_KEY` (server-side Gemini Vision key)
- `AI_MODEL` (`gemini-3.5-flash-lite`)
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `UPLOAD_DIR` / `TEMP_IMAGE_DIR` (optional local-dev overrides; unused/ephemeral when using Cloudinary + memory buffer)

---

## 6. File-Storage Migration Plan (Cloudinary + Local Dev Fallback)

| Workflow | Current Storage | Production Behavior (Render + Cloudinary) | Local Development Compatibility |
|---|---|---|---|
| **Soil Test Reports** (`PDF`, `JPG`, `JPEG`, `PNG`, max `5 MB`) | `multer.diskStorage` -> `server/uploads/soil-reports`; `SoilTest.reportFilePath` saves basename | Upload via Cloudinary SDK (`cloudinary`) to private/authenticated folder (`agrishield/soil-reports`, `resource_type: 'auto'`); store Cloudinary `public_id` (or `secure_url`) in `SoilTest.reportFilePath` (`reportFileName` & `reportMimeType` unchanged). Cleanup/no disk residue. | If `CLOUDINARY_*` vars are unset in `server/.env`, automatically retain local `env.uploadDir` disk storage behavior. |
| **AI Image Analyzer** (`JPG`, `JPEG`, `PNG`, `WEBP`, max `5 MB`) | `multer.diskStorage` -> `server/uploads/image-analysis-tmp`, read buffer, unlink in `finally` | Switch to `multer.memoryStorage()` (`req.file.buffer` directly to Vision AI). No cloud storage needed because raw photos are intentionally never retained. | Identical behavior in local dev and production; eliminates temp directory disk churn. |
| **Image Analysis Results** | PostgreSQL `ImageAnalysis.analysisResult` (`Json`) | Remains persisted in Neon PostgreSQL; zero file-storage dependency. | Identical. |

> **PDF Note on Cloudinary:** Ensure Cloudinary security settings allow PDF delivery ("Allow delivery of PDF and ZIP files" in Cloudinary Security settings, or upload PDFs with `resource_type: 'raw'`) if download links are added later, and generate time-limited signed URLs only after existing ownership authorization checks (`farmerId`).

---

## 7. Database Migration Plan (Neon PostgreSQL)

1. **Preserve Prisma Version & Existing Migrations:** Keep `@prisma/client` and `prisma` pinned at `^5.22.0` and keep all 3 existing folders under `server/prisma/migrations/` unchanged (`20261201161913_init`, `20261201225000_add_farmer_auth`, `20261202174000_add_image_analysis`).
2. **Provision Neon Database:** Create a Neon PostgreSQL project/database and obtain:
   - **Pooled connection string** (`-pooler` host with `?sslmode=require&pgbouncer=true` or Neon's pooled URI) -> `DATABASE_URL`
   - **Direct connection string** (non-pooler host with `?sslmode=require`) -> `DIRECT_URL`
3. **Configure `directUrl` in `schema.prisma`:** Add `directUrl = env("DIRECT_URL")` inside `datasource db` so Prisma `5.22.0` uses PgBouncer pooling at runtime and direct connections for schema migrations.
4. **Deploy Existing Migrations Safely:** Run (against Neon, never `migrate dev` or `migrate reset`):
   ```bash
   npx prisma migrate deploy --schema=server/prisma/schema.prisma
   npx prisma migrate status --schema=server/prisma/schema.prisma
   ```
5. **Verify Baseline Data:** Confirm all 7 tables exist and that `POST /api/advisories/generate` / crop lookups work cleanly (note: `Crop` and `PestObservation` catalog rows can be created dynamically or seeded via idempotent upsert if needed, as verified by existing catalog logic).

---

## 8. Security Risks & Mitigations

| Area | Current State | Risk in Public Production | Required Mitigation |
|---|---|---|---|
| **Missing Rate Limiting** | No rate limiting middleware on any route | Brute-force login/registration attempts and unbounded external Gemini Vision API costs via `POST /api/image-analysis/analyze` | Add `express-rate-limit` (stricter limit on `/api/auth/login`, `/api/auth/register`, and `/api/image-analysis/analyze`, behind `app.set('trust proxy', 1)`) |
| **Missing Security Headers** | Default Express headers (`X-Powered-By: Express` exposed) | Missing `X-Content-Type-Options`, HSTS, frame protection | Add `helmet()` in `server/src/app.ts` |
| **Weak/Placeholder `JWT_SECRET`** | Enforces `length >= 16` only | Placeholder string like `replace-with-a-strong-random-secret-key` (41 chars!) passes length check | Reject placeholder patterns in `NODE_ENV=production` and generate a fresh cryptographic secret in Render |
| **CORS & Preview URLs** | Exact match on `CLIENT_ORIGIN` + `ALLOW_LAN_CORS` | `ALLOW_LAN_CORS=true` in production would permit RFC-1918 regex origins; missing Vercel custom/preview URL breaks browser requests | Force `ALLOW_LAN_CORS=false` in production and set `CLIENT_ORIGIN` strictly to deployed Vercel origin(s) |
| **File Content vs Extension/MIME** | Checks `path.extname` + `file.mimetype` + `5 MB` cap | Spoofed client MIME/extension can pass header checks without magic-byte inspection | Optionally verify file magic bytes (`%PDF-`, JPEG `FF D8 FF`, PNG `89 50 4E 47`, WEBP `RIFF....WEBP`) before accepting upload |
| **Error & Log Hygiene** | `errorHandler.ts` hides stack traces from HTTP responses; startup logs only booleans | `console.error('Unhandled server error:', err)` may log DB/SDK exception strings to Render logs | Keep HTTP error responses generic (already safe) and ensure SDK helpers never log env/URL/header secrets |
| **Secrets in Git** | `.env` files are ignored and 0 tracked `.env` files | Local `.env` files exist on disk | Keep `.env` untracked; store secrets only in Render/Vercel dashboards |

---

## 9. Deployment Configuration Reference

### Vercel (Frontend)
- **Root Directory:** `client`
- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variables:** `VITE_API_BASE_URL`
- **SPA Routing:** `client/vercel.json` rewrite `/(.*) -> /index.html`

### Render (Backend Web Service)
- **Root Directory:** `server`
- **Runtime:** `Node` (Node 20/22 LTS)
- **Build Command:** `npm install --include=dev && npm run build` (ensures `devDependencies` such as `typescript`, `prisma`, and `@types/*` are installed when `NODE_ENV=production` is configured, then runs `safePrismaGenerate.cjs && tsc`)
- **Start Command:** `npm start` (`node dist/server.js`) — or `npx prisma migrate deploy && npm start` for automated migration on deploy
- **Health Check Path:** `/api/health`
- **Environment Variables:** `NODE_ENV`, `HOST`, `CLIENT_ORIGIN`, `ALLOW_LAN_CORS`, `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

### Neon PostgreSQL
- **Compatibility:** PostgreSQL 15/16+ fully compatible with Prisma `5.22.0`
- **Connection Strings:** Pooled (`DATABASE_URL` with `sslmode=require&pgbouncer=true`) + Direct (`DIRECT_URL` with `sslmode=require`)
- **Migration Command:** `npx prisma migrate deploy`

---

## 10. Recommended Deployment Sequence

1. **Milestone 10 (Code Preparation Branch):** Implement `client/vercel.json`, `apiConfig.ts` prod guard, `schema.prisma` `directUrl`, `package.json` `prisma generate && tsc`, `multer.memoryStorage()` for AI images, Cloudinary adapter for soil test reports (with local disk fallback), `helmet`, `trust proxy`, `express-rate-limit`, and run full local tests + builds.
2. **Provision Neon PostgreSQL:** Create database, copy `DATABASE_URL` (pooled) and `DIRECT_URL` (direct), and run `npx prisma migrate deploy` + `npx prisma migrate status`.
3. **Provision Cloudinary:** Create dedicated folder/credentials (`CLOUDINARY_*`) and confirm PDF/raw upload delivery settings.
4. **Deploy Backend to Render:** Configure root `server`, build/start commands, health check `/api/health`, and all server environment variables (with temporary placeholder or planned Vercel origin in `CLIENT_ORIGIN`), verify `/api/health` returns HTTP `200`.
5. **Deploy Frontend to Vercel:** Configure root `client`, set `VITE_API_BASE_URL` to the live Render `https://...onrender.com` URL, and deploy.
6. **Finalize CORS:** Update Render `CLIENT_ORIGIN` to the exact production Vercel URL (`https://...vercel.app` and custom domain if used) and redeploy/restart Render.
7. **Run Post-Deployment Verification Checklist.**

---

## 11. Pre-Deployment & Post-Deployment Testing Checklist

### Pre-Deployment (Local Verification — Completed)
- [x] `npm run typecheck` passes with `0` errors
- [x] `npm run build --prefix client` passes cleanly
- [x] `npm run build --prefix server` passes cleanly (with `safePrismaGenerate.cjs && tsc`)
- [x] `npm test --prefix server` passes all 28 tests without skipped assertions (includes `productionReadiness.test.mjs`)
- [x] Local disk fallback for soil test uploads still works without Cloudinary credentials set
- [x] `git ls-files` confirms no `.env` credential files are tracked

### Post-Deployment (Live Production Smoke Test)
- [ ] `GET https://<render-api>/api/health` returns `200` with `databaseConfigured: true`
- [ ] Visiting `https://<vercel-app>/`, `/advisory`, `/image-analyzer`, `/soil-test`, and `/dashboard` directly (hard refresh) loads React app with `200` (no Vercel `404`)
- [ ] CORS preflight and browser API calls succeed from the Vercel origin (`0` CORS console errors)
- [ ] Register a new farmer account, log in, refresh `/dashboard` (JWT persists), and log out
- [ ] Guest and authenticated **Soil Test** submission with PDF/image upload succeeds, persists in Neon PostgreSQL, and uploads report asset to Cloudinary
- [ ] **Get Farming Advisory** generates and retrieves an advisory without errors
- [ ] **AI Smart Image Analyzer** analyzes an agricultural image via Gemini Vision, persists JSON in Neon, and leaves zero orphan files on Render
- [ ] Cross-farmer private record access returns `401` (guest) / `403` (wrong farmer)
- [ ] Rate-limit responses return `429` safely without crashing the server

# AgriShield — Production Deployment Configuration Guide

This document defines the exact service configurations, commands, and variable names required to deploy AgriShield to **Vercel** (Frontend), **Render** (Backend), **Neon** (PostgreSQL), and **Cloudinary** (Persistent Soil Report Storage).

---

## 1. Vercel (Frontend)

- **Framework Preset:** `Vite`
- **Root Directory:** `client`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Install Command:** `npm install` (default)
- **SPA Routing:** Configured in `client/vercel.json` (`/(.*) -> /index.html`) so refreshing routes such as `/advisory`, `/dashboard`, `/soil-test`, `/image-analyzer`, or `/pesticides/:moduleSlug` works without HTTP 404 errors.
- **Required Environment Variable:**
  - `VITE_API_BASE_URL` — Public HTTPS URL of your deployed Render backend (for example `https://agrishield-api.onrender.com`, without trailing slash).
  - If `VITE_API_BASE_URL` is omitted in a production build, the frontend blocks requests and displays a clear configuration error instead of falling back to `localhost` or port `5000`.

---

## 2. Render (Backend Web Service)

- **Service Type:** Web Service (`Node`)
- **Root Directory:** `server`
- **Build Command:** `npm install --include=dev && npm run build` (`--include=dev` is required when `NODE_ENV=production` is set so TypeScript, Prisma CLI, and `@types/*` devDependencies are installed before `safePrismaGenerate.cjs && tsc`)
- **Start Command:** `npm start` (`node dist/server.js`)
  - Or run migrations automatically on deploy: `npm run prisma:deploy && npm start`
- **Health Check Path:** `/api/health`
- **Security & Proxy Settings (already configured in `server/src/app.ts`):**
  - `app.set('trust proxy', 1)` for Render reverse proxy headers.
  - `helmet()` security headers enabled.
  - Rate limiting enabled on `/api/auth/login`, `/api/auth/register`, and `/api/image-analysis/analyze`.
  - `ALLOW_LAN_CORS` defaults to `false` when `NODE_ENV=production`.
  - Strict JWT validation rejects missing, placeholder, or `< 32`-character secrets when `NODE_ENV=production`.

---

## 3. Neon (PostgreSQL Database)

- **PostgreSQL Compatibility:** Compatible with Prisma `5.22.0` (`server/prisma/schema.prisma`).
- **Connection Strings:**
  - `DATABASE_URL` — Neon **pooled** connection string (`-pooler` endpoint with `?sslmode=require&pgbouncer=true`).
  - `DIRECT_URL` — Neon **direct** (non-pooled) connection string (`?sslmode=require`) required by `prisma migrate deploy`.
- **Database Migration Procedure:**
  1. Confirm `DATABASE_URL` and `DIRECT_URL` point to your Neon project.
  2. Never run `prisma migrate dev` or `prisma migrate reset` against production.
  3. Apply all existing migrations safely:
     ```bash
     npm run prisma:deploy --prefix server
     ```
  4. Verify migration status:
     ```bash
     npx --prefix server prisma migrate status --schema=server/prisma/schema.prisma
     ```

---

## 4. Cloudinary (Persistent File Storage)

- **Soil Test Reports (`PDF`, `JPG`, `JPEG`, `PNG`, max `5 MB`):**
  - In production (`NODE_ENV=production` / when `CLOUDINARY_*` credentials are set), uploaded files are streamed directly from memory to Cloudinary (`folder: agrishield/soil-reports`, `type: authenticated`) and the resulting `secure_url` is stored in `SoilTest.reportFilePath`.
  - If a Cloudinary upload fails, the API returns HTTP `502` and does not persist a false record.
  - If `CLOUDINARY_*` credentials are omitted in `NODE_ENV=production`, report file uploads fail explicitly with HTTP `503`.
  - Make sure Cloudinary's security settings allow PDF delivery if PDF assets will be retrieved later (`raw` resource type).
- **AI Smart Image Analyzer (`JPG`, `JPEG`, `PNG`, `WEBP`, max `5 MB`):**
  - Processed strictly in memory via `multer.memoryStorage()` and sent to the configured Vision AI provider without storing files on disk or in cloud storage.

---

## 5. Required Environment Variable Names

### Client (`client/.env.example`)
- `VITE_API_BASE_URL`

### Server (`server/.env.example`)
- `NODE_ENV` (`production` on Render; `development` locally)
- `HOST` (`0.0.0.0`)
- `PORT` (automatically provided by Render; `5000` locally)
- `CLIENT_ORIGIN` (comma-separated Vercel origin(s), e.g. `https://agrishield.vercel.app`)
- `ALLOW_LAN_CORS` (`false` in production; `true` for local/mobile LAN testing)
- `DATABASE_URL`
- `DIRECT_URL`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `AI_PROVIDER` (`gemini`)
- `AI_API_KEY`
- `AI_MODEL` (`gemini-3.5-flash-lite`)
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `UPLOAD_DIR` (local dev fallback only)
- `TEMP_IMAGE_DIR` (local dev fallback only)

---

## 6. Build and Start Commands Summary

| Target | Install / Build | Start / Deploy |
|---|---|---|
| Root checks | — | `npm run typecheck` |
| Frontend (`client`) | `npm run build --prefix client` (`tsc && vite build`) | `npm run preview --prefix client` (or Vercel static hosting `dist/`) |
| Backend (`server`) | `npm run build --prefix server` (`prisma generate && tsc`) | `npm start --prefix server` (`node dist/server.js`) |
| Backend tests | — | `npm test --prefix server` |
| Production migrations | — | `npm run prisma:deploy --prefix server` |

---

## 7. Local Development Commands

```bash
# 1. Start PostgreSQL locally and ensure server/.env has local DATABASE_URL and DIRECT_URL
npm run prisma:generate --prefix server
npm run prisma:migrate --prefix server

# 2. Start backend dev server (port 5000)
npm run dev --prefix server

# 3. Start frontend dev server (port 5173, proxies automatically to :5000 on local hostname)
npm run dev --prefix client
```

*(Leaving `CLOUDINARY_*` blank locally keeps soil test reports saving to `./uploads/soil-reports`, preserving all existing local dev behavior.)*

---

## 8. Recommended Production Deployment Order

1. **Neon PostgreSQL:** Create the Neon database, gather `DATABASE_URL` (pooled) and `DIRECT_URL` (direct), and run `prisma migrate deploy` + `prisma migrate status`.
2. **Cloudinary:** Obtain `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.
3. **Render Backend:** Create the Node web service with root `server`, configure all server environment variables (temporarily setting `CLIENT_ORIGIN` to your planned Vercel domain), deploy, and confirm `GET /api/health` returns HTTP `200`.
4. **Vercel Frontend:** Create the Vite project with root `client`, set `VITE_API_BASE_URL` to the live Render URL, and deploy.
5. **Finalize CORS:** Update Render `CLIENT_ORIGIN` to the exact live Vercel origin(s), ensure `ALLOW_LAN_CORS=false`, and redeploy/restart Render.
6. **Smoke Test:** Verify auth, soil test PDF/image upload, advisory generation, and AI image analysis end to end against live URLs.

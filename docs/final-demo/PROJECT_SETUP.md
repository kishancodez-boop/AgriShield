# AgriShield — Project Setup & Run Guide

## 1. Prerequisites
- **Node.js:** `v20+` or `v24+` (verified in project on `Node.js v24.13.1`)
- **npm:** Included with Node.js
- **PostgreSQL:** Version `17` (running locally on TCP port `5432`)

---

## 2. Environment Configuration

### Backend (`server/.env`)
Copy [server/.env.example](file:///C:/Users/kisha/OneDrive/Desktop/AgriShield/server/.env.example) to `server/.env` and set your real credentials:

```env
HOST=0.0.0.0
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
ALLOW_LAN_CORS=true
DATABASE_URL="postgresql://POSTGRES_USER:YOUR_POSTGRES_PASSWORD@localhost:5432/agrishield?schema=public"
UPLOAD_DIR=./uploads/soil-reports
JWT_SECRET=<generate-a-long-random-hex-secret>
JWT_EXPIRES_IN=7d
```

> **Production Note:** Set `NODE_ENV=production` and `ALLOW_LAN_CORS=false`, and restrict `CLIENT_ORIGIN` strictly to your deployed frontend domain(s).

### Frontend (`client/.env` — Optional)
See [client/.env.example](file:///C:/Users/kisha/OneDrive/Desktop/AgriShield/client/.env.example).
- Leave `VITE_API_BASE_URL` unset for local desktop & Wi-Fi LAN development: the frontend automatically resolves backend requests to `<browser-protocol>//<current-browser-hostname>:5000`.
- For production builds pointing to a separate API origin, create `client/.env` with `VITE_API_BASE_URL=https://your-api-domain.example`.

---

## 3. Install Dependencies & Apply Database Migrations

```powershell
# 1. Install frontend and backend dependencies
npm install --prefix client
npm install --prefix server

# 2. Apply Prisma migrations and generate Prisma Client (run inside server/)
Push-Location server
npx prisma migrate deploy
npx prisma generate
npx prisma migrate status
Pop-Location
```

*(Schema `prisma/schema.prisma` targets PostgreSQL with `Prisma 5.22.0` across two applied migrations: `20261201161913_init` and `20261201225000_add_farmer_auth`.)*

---

## 4. Startup Commands

### Development Mode (Laptop + Mobile LAN Access)
Run in two separate terminals from `C:\Users\kisha\OneDrive\Desktop\AgriShield`:

```powershell
# Terminal 1 — Backend API (listens on http://0.0.0.0:5000)
npm run dev --prefix server

# Terminal 2 — Frontend Vite Dev Server (listens on all interfaces, port 5173)
npm run dev --prefix client
```

### Verification Commands (Builds & Automated Tests)
```powershell
npm run build --prefix server
npx --prefix client tsc -p client/tsconfig.json --noEmit
npm run build --prefix client
npm test --prefix server
```

---

## 5. Mobile Testing Instructions (Same Wi-Fi / Hotspot)
1. Ensure both `server` (`0.0.0.0:5000`) and `client` (`0.0.0.0:5173`) are running.
2. Find your laptop's Wi-Fi IPv4 address using `ipconfig` (or read the `Network:` line printed by Vite).
3. On your mobile browser, open `http://<YOUR_LAPTOP_IPV4>:5173`.
4. The frontend automatically calls `http://<YOUR_LAPTOP_IPV4>:5000/api/...` without hardcoding any IP address.
5. If port `5173` loads on your phone but API calls fail/time out, allow **Node.js** / TCP port **5000** for Private networks in **Windows Defender Firewall**.

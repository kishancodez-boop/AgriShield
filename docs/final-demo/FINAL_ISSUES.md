# AgriShield — Final QA Issues, Fixes & Known Limitations

## 1. Bugs Found & Fixed During Milestone 07 QA
1. **Real Database Password Exposed in `server/.env.example` (Fixed):**
   - `server/.env.example` previously included an actual PostgreSQL password instead of a placeholder. Replaced with `YOUR_POSTGRES_PASSWORD`.
2. **Crop-Specific pH Tolerance Marked as `VERIFIED_SOURCE` (Fixed):**
   - In `server/src/data/recommendationRules/soilRules.ts`, `evaluatePhRule()` returned `evidenceStatus: 'VERIFIED_SOURCE'` even when triggering `outsideCropRange` against AgriShield's general `cropsData.ts` pH bands (`Rice 5.5–7.0`, `Wheat 6.0–7.5`, `Tomato 6.0–7.0`, `Potato 5.2–6.4`). Adjusted so deviations from general crop pH bands emit `GENERAL_GUIDANCE` alongside explicit KVK/Soil Testing Lab confirmation cautions.
3. **Navbar Potential Crowding on `1024px–1279px` Viewports in Kannada/Hindi (Fixed):**
   - With 7 authenticated nav items (`Home`, `Get Advisory`, `Soil Test`, `Organic Farming`, `Pesticide Guidance`, `Dashboard`, `Logout`), desktop links could squeeze on ~`1024px` tablet/landscape views in longer translations. Changed desktop nav breakpoint in `Navbar.tsx` from `lg:` (`1024px`) to `xl:` (`1280px`) and added `overflow-x-hidden` on `MainLayout.tsx`.
4. **Deep-Link `?soilTestId=` / `?advisoryId=` Feedback Visibility (Fixed):**
   - Added automatic smooth scroll to `#retrieve-soil-section` on `SoilTestPage` and `#advisory-results-section` on `AdvisoryPage`, plus a top error/loading banner on `AdvisoryPage` when `?advisoryId=` fails (e.g., `401`/`403`/`404`).

*(Note: Mobile LAN API connectivity (`localhost:5000` fallback, `CLIENT_ORIGIN` CORS, and `0.0.0.0` binding) was fixed cleanly right before Milestone 07 via `client/src/services/apiConfig.ts`, `client/vite.config.ts`, `server/src/server.ts`, and `server/src/app.ts`.)*

---

## 2. Known Limitations & Intentionally Unimplemented Scope
- **No Verified CIB&RC Chemical Label Dosage Dataset:** AgriShield intentionally withholds chemical names, doses, dilution rates, PHI, and REI and directs farmers to local KVK / Agriculture Departments whenever verified label data is absent.
- **No OCR Scanning of Uploaded Soil Reports:** PDF/JPG/PNG files are validated (`<= 5 MB`), stored safely outside public routes, and linked in PostgreSQL, while numeric soil values and units must be entered manually.
- **English-Only Form, Auth, Dashboard & Rule Engine Content:** `i18next` translations (`en`, `kn`, `hi`) cover the Navbar, brand labels, and Footer; forms, educational content, and backend advisory text are currently in English.
- **JWT Storage & Stateless Logout:** Auth tokens use `localStorage` + `Authorization: Bearer <token>` headers rather than `HttpOnly` cookies, and logout clears client storage without a server-side token revocation blocklist.
- **Standalone Git Repository Not Initialized Inside `AgriShield/`:** `git status` detected a parent `.git` folder at the `Desktop/` level rather than an isolated repository inside `AgriShield/`. Keep `.env` and `uploads/` excluded before creating a dedicated repo.

---

## 3. Remaining Risks & Pre-Demo Checklist
1. **Unverified Live Physical Chrome / Phone Click-Through:** Interactive Chrome DevTools execution could not connect (`DevToolsActivePort` inactive), and physical Wi-Fi phone end-to-end testing was not performed from the CLI session. **Action before demo:** Run a full manual click-through on laptop + phone across all viewports (`1440px`, `1366px`, `768px`, `390px`, `360px`).
2. **Windows Firewall Port 5000 Rule:** If testing from a phone on campus/demo Wi-Fi, verify Windows Defender Firewall permits inbound TCP connections on ports `5173` and `5000` (or use a mobile hotspot that allows client-to-client LAN traffic).
3. **External Image Dependency on Homepage Hero:** Homepage hero image links to Unsplash (`HeroSection.tsx`); ensure internet connectivity during the live demo or accept the built-in gradient/fallback behavior if offline.

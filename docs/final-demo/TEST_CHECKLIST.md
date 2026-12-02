# AgriShield — Final QA Test Checklist

## Automated Backend API & Database Regression (`npm test --prefix server`)
Executed against live Express + PostgreSQL (`agrishield`) across `tests/recommendation.test.mjs`, `tests/authAndOwnership.test.mjs`, and `tests/qaRegression.test.mjs` (`17/17` passed, `0` failed).

| # | Test Case | Expected Result | Actual Result | Status |
|---|-----------|-----------------|---------------|--------|
| 1 | Register new farmer (`POST /api/auth/register`) | `201`, bcrypt `$2b$` hash stored, `passwordHash` omitted, JWT returned | `201`, verified DB hash and clean response | **PASS** |
| 2 | Reject duplicate email registration | `409 Conflict` | `409 Conflict` (case-insensitive check) | **PASS** |
| 3 | Reject weak password & mismatched `confirmPassword` | `400 Bad Request` | `400 Bad Request` | **PASS** |
| 4 | Log in with valid & invalid credentials (`POST /api/auth/login`) | `200` on valid, `401` on wrong password | `200` / `401` verified | **PASS** |
| 5 | Dashboard live DB counts (`GET /api/dashboard`) | Empty `0/0/null` initially, `1/1` after creating records | Exact live PostgreSQL counts returned | **PASS** |
| 6 | Cross-farmer isolation (Farmer B accessing Farmer A IDs) | `403 Forbidden` on soil test, advisory, and `soilTestId` attachment | All 3 blocked with `403`, Farmer B dashboard stays `0/0` | **PASS** |
| 7 | Logged-out / invalid / expired JWT access to protected routes | `401 Unauthorized` on `/api/auth/me`, `/api/dashboard`, private IDs | All rejected with `401` | **PASS** |
| 8 | Guest soil test & advisory workflow preserved | `201` with `farmerId: null`; guest listing excludes private records | Verified `farmerId: null` and clean guest list isolation | **PASS** |
| 9 | Soil report upload formats (PDF, JPG, PNG) + optional micronutrients | `201`, file metadata & `Zn/Fe/S/B` persisted | `201` for PDF, JPEG, PNG; cleaned up after test | **PASS** |
| 10 | Invalid file type (`.txt`) & oversized PDF (`> 5 MB`) upload rejection | `400`, zero leftover disk files in `server/uploads/soil-reports` | `400` returned and disk verified clean | **PASS** |
| 11 | Missing soil values, invalid units, missing micronutrient unit | `400 Validation failed` | `400` returned cleanly | **PASS** |
| 12 | Unit conversion & non-conversion rules (`mS/cm`, `g/kg`, `ppm`, `mg/100g`, `%`) | Exact metric conversion for EC/OC; N/P/K non-`kg/ha` flagged `NEEDS_LOCAL_VERIFICATION` | Verified both unit-safe conversion and `NEEDS_LOCAL_VERIFICATION` | **PASS** |
| 13 | Missing crop or invalid `soilTestId` (`POST /api/advisories/generate`) | `400` on missing crop, `404` on unknown `soilTestId` | `400` and `404` verified | **PASS** |
| 14 | Rice + Yellow Stem Borer & Rice + Brown Planthopper (high N warning) | `201`, `MATCHED`, BPH includes Nitrogen caution when `N > 560 kg/ha` | `201` `MATCHED` + Nitrogen caution present | **PASS** |
| 15 | Tomato + Fruit Borer & acidic pH `5.0` evidence labeling | `201`, `MATCHED`, crop pH deviation marked `GENERAL_GUIDANCE` | `201` + `GENERAL_GUIDANCE` verified | **PASS** |
| 16 | Tomato + Yellow Stem Borer mismatch & Unknown/Custom pest | `201`, `CROP_PEST_MISMATCH` (`expectedCropForPest: Rice (Paddy)`), `UNKNOWN_PEST` / `CUSTOM_CROP_OR_PEST` expert verification card | Both verified accurately | **PASS** |
| 17 | Missing pesticide label evidence & missing optional soil test | `verifiedLabelAvailable: false`, mandatory KVK fallback text preserved, `hasSoilTest: false` handled gracefully | Both verified cleanly | **PASS** |

---

## Build & Route Checks Executed
| Check | Command | Actual Result | Status |
|------|---------|---------------|--------|
| Backend TypeScript build | `npm run build --prefix server` | `tsc` exited `0` (0 errors) | **PASS** |
| Frontend TypeScript check | `npx --prefix client tsc -p client/tsconfig.json --noEmit` | Exited `0` (0 errors) | **PASS** |
| Frontend Vite production build | `npm run build --prefix client` | Built `dist/` in `5.15s` (0 errors) | **PASS** |
| API Health & Frontend routes probe | `GET /api/health`, `/`, `/advisory`, `/soil-test`, `/organic`, `/pesticides`, `/pesticides/before-using-pesticides`, `/login`, `/register`, `/dashboard` | `/api/health` returned `200` (`databaseConfigured: true`); all 9 frontend routes returned `200` | **PASS** |
| LAN CORS preflight & `0.0.0.0` check | `OPTIONS` preflight with `Origin: http://192.168.1.50:5173` vs `https://untrusted.example.com`; `netstat -ano` | LAN origin + `Authorization` header allowed; external origin blocked; `0.0.0.0:5000` & `0.0.0.0:5173` listening | **PASS** |

---

## Pending Manual Tests (Require Physical Browser / Mobile Device)
Live interactive Chrome DevTools verification could not attach in this environment (`DevToolsActivePort` inactive), and physical Wi-Fi phone hardware was not available from the CLI sandbox. Run these manually before the final demo:

- [ ] **Mobile Phone Wi-Fi End-to-End Check:** On a physical phone connected to the same network, open `http://<LAPTOP_IPV4>:5173` and complete Register -> Login -> Soil Test (with file upload) -> Generate Advisory -> Dashboard.
- [ ] **Responsive Visual Inspection Across 5 Viewports:** Check Chrome DevTools (`1440x900`, `1366x768`, `768x1024`, `390x844`, `360x800`) in English, Kannada, and Hindi for visual spacing and zero clipped labels.
- [ ] **Interactive Accordion Keyboard & Animation Check:** Expand/collapse Modules 01–06 via mouse click and `Tab`/`Enter`/`Space`, confirming single-open accordion transitions cleanly and `Rice + BPH` / `Tomato + Fruit Borer` / `Tomato + Yellow Stem Borer` display expected badges on screen.

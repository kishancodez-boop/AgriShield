# AgriShield — College Project Demonstration Script (5–7 Minutes)

## 1. Introduction & Problem Statement (~45 seconds)
- **Greeting & Scope:** Present AgriShield: *"Pesticide usage advisory and organic farming awareness system — design and develop an application that provides recommendation on appropriate pesticide usage, promotes organic farming practices, and suggests suitable organic alternatives based on soil test reports and crop information."*
- **Real-World Problem:** Many farmers either apply chemical pesticides blindly without checking Integrated Pest Management (IPM) alternatives, spray without verifying approved CIB&RC labels or soil health context, or misinterpret laboratory nutrient units (`kg/ha` vs `ppm` or `%`).
- **AgriShield Solution:** A unit-aware, evidence-labeled agricultural advisory web application built with React + TypeScript + Tailwind CSS, Node.js + Express + Zod, and PostgreSQL + Prisma 5.22.0, usable by both **guests** (no barrier to entry) and **authenticated farmers** (private personal dashboard).

---

## 2. Quick Tour of Public Awareness & Navigation (~45 seconds)
- Open `http://localhost:5173/` and show the clean responsive navigation bar (`Home`, `Get Advisory`, `Soil Test`, `Organic Farming`, `Pesticide Guidance`, plus `Login` / `Register`).
- Switch language selector briefly (`English` / `ಕನ್ನಡ` / `हिन्दी`) to demonstrate i18next multilingual navigation support.
- Briefly open:
  - **Organic Farming (`/organic`)** — Highlight soil fertility practices (composting, vermicomposting, green manure, crop rotation, biofertilizers) and natural pest management.
  - **Pesticide Guidance (`/pesticides`)** — Show the 6 clickable safety modules (`Before Using Pesticides`, `PPE`, `Safe Application Practices`, `After Application`, `Safe Storage and Disposal`, `Environmental Protection`), opening Module 01 briefly.

---

## 3. Farmer Registration, Login & Personal Dashboard (~60 seconds)
- Navigate to `/register` and register a demo farmer account (or log in via `/login`).
- Explain security design:
  - Zod schema enforces valid email, 8+ character password with letter & number, and password confirmation.
  - Password is hashed with `bcryptjs` (12 salt rounds); JWT authentication protects `/api/dashboard` and `/api/auth/me` using environment-configured `JWT_SECRET`.
- Show `/dashboard` (`DashboardPage`): Welcome header, live PostgreSQL counts (`Total Soil Tests`, `Total Advisories`, `Recent Activity`), and private ownership enforcement (another user receives HTTP `403`, logged-out requests receive HTTP `401`).

---

## 4. Soil Test Input Workflow & Unit Safety (~60 seconds)
- Open `/soil-test`:
  - Show **Option 1 (Upload Soil Report)**: attach a PDF/JPG/PNG report (`<= 5 MB`, MIME + extension verified by Multer, non-destructive OCR honesty note).
  - Show **Option 2 (Enter Values Manually)**: highlight **explicit nutrient unit selectors** (`dS/m` vs `mS/cm` vs `µS/cm`, `%` vs `g/kg`, `kg/ha` vs `ppm (mg/kg)` vs `mg/100g` vs `%`).
  - Enter a realistic soil sample (e.g., `pH 6.2`, `EC 0.45 dS/m`, `OC 0.42 %` [Low], `N 240 kg/ha`, `P 18 kg/ha`, `K 170 kg/ha`), click **Review Soil Details**, then **Submit Soil Test** to save into PostgreSQL.
  - Click **Use in Get Advisory** to pass `?soilTestId=<id>` seamlessly into `/advisory`.

---

## 5. Crop, Pest & Soil Advisory Generation + Six Accordion Modules (~90 seconds)
- On `/advisory`, confirm the saved soil test card is attached.
- **Test Valid Combination:**
  - Select **Rice (Paddy)** -> **Vegetative Growth Stage** -> **Yellow Stem Borer** -> Symptoms: `"Central shoots drying up as dead hearts with small frass near lower stem."` -> Click **Generate Advisory**.
  - Point out that **all 6 modules start collapsed yet immediately surface their key backend findings and status indicators**:
    1. **Module 01 — Soil Health Assessment:** Displays low Organic Carbon (`0.42% < 0.50%`) and measured values directly in the collapsed header; expand to inspect full Soil Health Card parameter grid and `EvidenceStatusBadge`.
    2. **Module 02 — Crop & Pest Context Assessment:** Shows green **`MATCH`** status immediately while collapsed; expand to inspect diagnostic checklist and field verification notice.
    3. **Module 03 — Organic Farming Recommendations:** Clearly separates **Soil Fertility Inputs** (composting, green manure, crop rotation) from **Non-Chemical Pest Controls** and explicitly states compost is *not* a pesticide.
    4. **Module 04 — Pest Management Recommendations:** Highlights IPM scouting traps, seedling tip clipping, and predator conservation.
    5. **Module 05 — Pesticide Usage Guidance:** Prominently surfaces the red **`No Verified Label — Needs local verification`** warning and mandatory CIB&RC/KVK fallback message without fabricating doses, PHI, or REI.
    6. **Module 06 — Safety & Environmental Precautions:** Shows PPE, weather/pollinator checks, and storage precautions upfront, plus links to official Indian sources (ICAR, GoI SHC, CIB&RC, NHB Bharat GAP, IPMS).
- **Test Mismatch Safety Guard (20 seconds):**
  - Switch crop to **Tomato** while keeping **Yellow Stem Borer**, click **Generate Advisory**, and show **`MISMATCH`** immediately appearing in Module 02 before clicking, withholding mismatched pest prescriptions.

---

## 6. Revisit Saved Records & Guest Preservation (~20 seconds)
- Return to `/dashboard` to show the newly incremented live counts (`Total Soil Tests: 1`, `Total Advisories: 1`) and click **Open Advisory** to reload the saved advisory cleanly.
- Mention that **Log Out** returns to guest mode, where `/soil-test` and `/advisory` still work without registration while private farmer records remain protected (`401`/`403`).

---

## 7. Conclusion (~15 seconds)
- Summarize AgriShield's engineering principles: explainable rules over black-box guesses, strict unit fidelity, honest evidence status labeling (`VERIFIED_SOURCE`, `GENERAL_GUIDANCE`, `NEEDS_LOCAL_VERIFICATION`), IPM-first pesticide safety, and isolated farmer ownership in PostgreSQL.

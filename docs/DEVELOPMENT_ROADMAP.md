# 🗺️ AgriShield — Development Roadmap

This roadmap defines the 8-milestone development plan for AgriShield. Each milestone focuses on a specific engineering layer, building progressively from concept to deployment.

---

## 📅 Roadmap Overview

```mermaid
flowchart TD
    M0["Milestone 00: Project Setup & Planning (Completed)"]
    M1["Milestone 01: UI/UX Design using Figma"]
    M2["Milestone 02: Frontend Development using React"]
    M3["Milestone 03: Backend Development using Node.js & Express"]
    M4["Milestone 04: Database Development using PostgreSQL"]
    M5["Milestone 05: Core Agricultural Modules"]
    M6["Milestone 06: Smart Features (Pest Image ID & Multilingual)"]
    M7["Milestone 07: Testing & Deployment"]

    M0 --> M1 --> M2 --> M3 --> M4 --> M5 --> M6 --> M7
```

---

## 📋 Milestone Breakdown

### ✅ Milestone 00 – Project Setup and Planning *(Completed)*
- [x] Check environment, available tools, and MCP integrations.
- [x] Set up standard directory structure (`client/`, `server/`, `database/`, `docs/`).
- [x] Create project `.gitignore` and `README.md`.
- [x] Document project overview, architecture, and official roadmap.

---

### ⏳ Milestone 01 – UI/UX Design using Figma
- [ ] Connect Figma MCP / design workspace.
- [ ] Create farmer-friendly, accessible wireframes (clean layout, large buttons, clear visuals).
- [ ] Design core screens:
  - Landing & Awareness Homepage
  - Crop & Pest Advisory Directory
  - Organic Farming Knowledge Hub
  - Diagnostic & Smart Identification View
- [ ] Establish design system (color palette, typography, responsive mobile/desktop components).

---

### ⏳ Milestone 02 – Frontend Development using React
- [ ] Initialize React + Vite + TypeScript application in `client/`.
- [ ] Configure Tailwind CSS for styling.
- [ ] Build reusable UI components (Header/Navbar, Footer, Search Bar, Card Containers).
- [ ] Implement client-side routing (React Router) for navigation between pages.
- [ ] Build mock UI views matching Figma design specifications.

---

### ⏳ Milestone 03 – Backend Development using Node.js and Express
- [ ] Initialize Node.js & Express application in `server/`.
- [ ] Configure server middleware (CORS, JSON parser, request logging, error handler).
- [ ] Set up clean RESTful route architecture (`/api/crops`, `/api/pests`, `/api/organic`).
- [ ] Ensure backend serves verified agricultural guidelines and advisory data without invented dosage calculations.

---

### ⏳ Milestone 04 – Database Development using PostgreSQL
- [ ] Initialize Prisma ORM in `database/`.
- [ ] Define relational data models:
  - `Crop` (crop details, scientific name, season)
  - `Pest` (pest name, symptoms, images)
  - `PesticideAdvisory` (official safety instructions, waiting periods, PPE gear requirements)
  - `OrganicPractice` (bio-pesticides, natural remedies, preparation steps)
- [ ] Connect PostgreSQL database and execute initial Prisma migrations.
- [ ] Create seed scripts with verified agricultural data.

---

### ⏳ Milestone 05 – Core Agricultural Modules
- [ ] Connect React frontend with Express backend APIs.
- [ ] Implement Crop & Pest Safety Advisory module with verified safety information.
- [ ] Implement Organic Farming Awareness Hub (step-by-step guides for bio-fertilizers and bio-pesticides).
- [ ] Implement Pre-Harvest Interval (PHI) and farmer safety guideline displays.

---

### ⏳ Milestone 06 – Smart Features (Pest Image Identification and Language Support)
- [ ] **Pest Image Identification:** Integrate image upload and AI visual recognition pipeline to suggest matching pest profiles.
- [ ] **Multilingual Support:** Add localization (i18n) for local languages to make the platform accessible to farmers in their native tongue.

---

### ⏳ Milestone 07 – Testing and Deployment
- [ ] End-to-end integration testing and user flow validation.
- [ ] Mobile responsiveness and cross-browser testing.
- [ ] Build production assets for frontend and backend.
- [ ] Deploy client and server to hosting platforms with environment configurations.

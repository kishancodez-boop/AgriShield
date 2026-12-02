# 🏛️ AgriShield — Project Architecture

## 1. System Overview

AgriShield follows a modern, modular **3-Tier Client-Server Architecture**:
1. **Presentation Layer (Frontend):** Interactive Single Page Application (SPA).
2. **Application Layer (Backend):** RESTful API handling business logic and agricultural advisory services.
3. **Data Layer (Database):** Relational database storing verified crop, pest, authorized safety guidelines, and organic practices data.

---

## 2. Architecture Diagram

```mermaid
flowchart TD
    subgraph Client ["Client Tier (Frontend)"]
        UI["React + Vite + Tailwind CSS"]
        State["Client State & Forms"]
        UI --> State
    end

    subgraph Server ["Application Tier (Backend)"]
        Router["Express Router & Controllers"]
        Services["Business Logic & Advisory Services"]
        ORM["Prisma ORM"]
        Router --> Services
        Services --> ORM
    end

    subgraph Data ["Data Tier (Database)"]
        DB[("PostgreSQL Database")]
        ORM --> DB
    end

    State -- "HTTP / REST API (JSON)" --> Router
```

---

## 3. Technology Stack Breakdown

### Frontend (`client/`)
- **React (v18+):** Component-based UI library for clean, reactive user interfaces.
- **TypeScript:** Adds static typing to JavaScript, catching bugs early during development.
- **Vite:** High-performance frontend build tool providing instant Hot Module Replacement (HMR).
- **Tailwind CSS:** Utility-first CSS framework for rapid and responsive UI styling.

### Backend (`server/`)
- **Node.js:** Cross-platform JavaScript runtime environment for scalable network applications.
- **Express.js:** Lightweight and flexible web framework for building REST APIs.
- **TypeScript:** Shared typing standards between server request/response payloads.

### Database & ORM (`database/`)
- **PostgreSQL:** Reliable, ACID-compliant open-source relational database.
- **Prisma ORM:** Next-generation TypeScript ORM providing type-safe database queries, auto-generated migrations, and intuitive schema modeling.

---

## 4. Key Architectural Design Principles

1. **Separation of Concerns:** Frontend (`client/`), Backend (`server/`), and Data Models (`database/`) are cleanly decoupled.
2. **Type Safety Across Tiers:** Using TypeScript across both client and server minimizes runtime type mismatches.
3. **Simple & Maintainable:** Avoid premature complexity, keep controllers and service functions modular, and document every endpoint clearly.

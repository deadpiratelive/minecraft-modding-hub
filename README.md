# 🎮 Minecraft Modding Hub — Architecture & Workflow Portal

A polished, educational, and production-ready interactive portal detailing JVM architecture, obfuscation mappings, bytecode transformation, mod loaders comparison, and developer guides.

**🌐 Live Demo:** [https://minecraft-modding-hub.vercel.app](https://minecraft-modding-hub.vercel.app)

---

## 🛠️ Stack & Architecture Overview

The project is structured according to the **Vibe Stack Production Guidelines (14-Layer Architecture)**:
- **Frontend & App Layer:** Next.js 16 (App Router) + React 19 + TypeScript.
- **Styling & Motion:** Tailwind CSS v4 (inline theme tokens) + Framer Motion (smooth, responsive micro-animations).
- **Icons:** Lucide React.
- **Request Validation:** Zod (ensures schema validation and type safety for API requests).
- **Stateless Authentication (L7):** Custom credentials auth powered by Node's standard `crypto` library.
  - Password hashing via `scryptSync` with salt generation and timing-safe checks.
  - Session state stored in secure, tamper-proof `aes-256-gcm` encrypted cookies.
  - Zero external auth provider requirements.
- **Portable Database (L9):** A dual-adapter layout (`app/lib/db.ts`) that runs a local SQLite database (`modding.db`) in development, and dynamically switches to a cloud **Neon PostgreSQL** database in production when `DATABASE_URL` is set.
- **SEO & DevOps (L14):** Production security headers (CSP, X-Frame-Options, X-Content-Type-Options) configured in `next.config.ts`, automated sitemap generation (`sitemap.xml`), and crawling configurations (`robots.txt`).

---

## 🔑 Core Features

### 1. Custom Auth & Progress Sync
Allows users to explore the site anonymously (progress tracked via a local client-generated UUID). Once a user registers or logs in:
*   Their progress, quiz scores, and achievements are automatically synced and merged from `localStorage` to their cloud profile.
*   Stateless sessions are maintained through encrypted HTTP-only cookies.

### 2. Interactive Mappings Sandbox
Remap Minecraft bytecode dynamically! Swap between **Obfuscated**, **MojMap (Official)**, and **Yarn** mappings in real-time. Hover or click on individual tokens to reveal detailed explanations of what that method, class, or access widener does under the hood.

### 3. Preference-Based Loader Wizard
An interactive 4-step questionnaire (analyzing version constraints, API completeness, performance requirements, and open-source governance) that dynamically calculates and recommends **Fabric**, **NeoForge**, **Forge**, or **Paper/Spigot** for a developer's project scope.

### 4. Step-by-Step Code Guides
Contains copyable, syntax-highlighted code guides showing how to register custom blocks and items in both Fabric (using `FabricBlockSettings`) and NeoForge (using `DeferredRegister`).

### 5. Interactive Quiz & Achievements
Test your knowledge with a 5-question technical quiz and earn persistent achievements saved directly to the database:
- 🏆 **First Steps**: Started the modding training.
- 🏆 **Code Archaeologist**: Explored obfuscation mappings.
- 🏆 **Engine Mechanic**: Compared Fabric/NeoForge loaders.
- 🏆 **Ready to Compile**: Reviewed mod registration workflows.
- 🏆 **Certified Modder**: Passed the quiz with 50%+ score.
- 🏆 **Obfuscation Slayer**: Completed a perfect 100% quiz run.

---

## 📁 Directory Layout

```
minecraft-modding-hub/
├── app/
│   ├── api/
│   │   ├── auth/                # Custom auth endpoints (register, login, logout, me)
│   │   ├── health/              # Server & DB health checks
│   │   └── progress/            # Progress saving & quiz scoring
│   ├── architecture/            # Mappings & bytecode guides
│   ├── loaders/                 # Mod loader comparisons
│   ├── workflow/                # Block registration tutorial
│   ├── quiz/                    # Checkpoint quiz & achievements UI
│   ├── components/
│   │   ├── AuthModal.tsx        # Glassmorphic Login/Register modal
│   │   ├── Header.tsx           # Global navbar, achievements tracker, and user profiles
│   │   ├── CodeBlock.tsx        # Styled code copy component
│   │   ├── BytecodeSandbox.tsx  # remap compiler sandbox
│   │   └── LoaderSelector.tsx   # questionnaire wizard
│   ├── lib/
│   │   ├── auth.ts              # scrypt password hashing & aes-256-gcm session cookies
│   │   └── db.ts                # Dual-adapter (SQLite / PostgreSQL) DB connector
│   ├── globals.css              # Custom styling & dark-theme tokens
│   ├── layout.tsx               # Root layout shell with Vercel Analytics
│   ├── sitemap.ts               # Dynamic XML sitemap generator
│   ├── robots.ts                # Dynamic robots.txt generator
│   └── page.tsx                 # Portal landing page
├── modding.db                   # Local SQLite DB (gitignored)
├── package.json
└── next.config.ts               # Next.js security headers
```

---

## 🚀 Local Development

### Prerequisites
*   **Node.js v22.5.0+** (v24+ recommended) is required to support native `node:sqlite` database bindings without native C++ compilation.

### Running Locally
1.  Clone the repository and enter the directory:
    ```bash
    cd minecraft-modding-hub
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Run the development server:
    ```bash
    npm run dev
    ```
4.  Open [http://localhost:3000](http://localhost:3000) in your browser. A local SQLite database (`modding.db`) will be automatically created on your first request.

---

## ☁️ Production Deployment (Vercel + Neon)

The project is pre-configured to switch to production-grade Neon PostgreSQL when hosted in a serverless cloud environment.

### 1. Database Provisioning
Create a free PostgreSQL database (e.g. on [Neon](https://neon.tech) or [Supabase](https://supabase.com)).

### 2. Environment Variables
Add the following variables to your hosting provider's dashboard (e.g., Vercel Project Settings):

| Variable | Description | Example |
| :--- | :--- | :--- |
| `DATABASE_URL` | Your PostgreSQL connection string. | `postgres://user:pass@host/db?sslmode=require` |
| `SESSION_SECRET` | A secure random string used to encrypt session cookies. | `openssl rand -base64 32` |

Once `DATABASE_URL` is set, the application will automatically initialize the database schema in PostgreSQL and use it instead of SQLite.


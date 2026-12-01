# ECE-RNC & Ec-ho Pulse

Official web platform for the **ECE Relations & Newsletter Cell (ECE-RNC)** of the Department of Electronics & Communication Engineering, **NIT Rourkela**, and its departmental newsletter **Ec-ho Pulse**.

Built with a sharp-square **retro editorial aesthetic**, a live multi-palette theme switcher, interactive 3D circuit/oscilloscope visuals, and a complete **Supabase PostgreSQL + Storage + ImageKit + JWT** backend.

---

## Core Features

### 1. Public Departmental Portal
- **Home Broadsheet (`src/app/page.tsx`)**: About ECE-RNC, HoD & Leadership Desk notes, recent Department News wire, interactive 3D Ec-ho Pulse spread preview, standalone Campus Life stories, Faculty & Research Labs overview, Events, Achievements, Community Directory, and 35mm Gallery showcase.
- **Ec-ho Pulse Newsletter Archive (`/newsletter` & `/newsletter/[issue]`)**: Full PDF issue viewer and direct download for every published edition.
- **Department News (`/news` & `/news/[slug]`)**: Filterable dispatches with dedicated full-article views.
- **Campus Life (`/campus` & `/campus/[slug]`)**: Interactive ECE block schematic & corkboard with standalone Campus Life & Department stories (`Read Full Story`), independent from newsletter issues.
- **Faculty & Labs (`/research`)**: Departmental laboratory profiles, equipment stacks, faculty portfolios, and lab-research briefs.
- **Community Directory (`/people`)**: Faculty, Alumni, ECE-RNC Editorial Members, and Student profiles with uploaded portraits and works.
- **Events (`/events`), Achievements (`/achievements`), & Darkroom Gallery (`/gallery`)**: Live 35mm contact sheet & Polaroid desk modes with slide projector keyboard navigation.
- **Live Retro Theme Switcher**: Header theme swatches (`Teal & Mustard`, `Cobalt & Amber`, `Olive & Berry`, `Classic Crimson`) persisted in `localStorage`.

### 2. Zero-Login Public Submission & Verification Queue (`/contribute`)
- Visitors, students, alumni, and faculty can directly submit **Achievement Nominations**, **Campus Life Stories**, **Department News** (with news type & category), or **Field Reports** without creating an account.
- Every public submission is saved in `public.unverified_submissions` with `status = 'Unverified'` and is never shown publicly until reviewed and published by an Admin or Editorial Team member.

### 3. Editorial Team Access, Google OAuth & Security
- **Database-Locked Admin Role**: The `admin` role in `public.editorial_users` can only be created or modified directly in the database (for example via `scripts/create-admin.mjs` or SQL). Public and API routes cannot create or elevate `admin` accounts.
- **Self-Service Login Access Requests (`/admin/login`)**:
  - Editorial team members can either submit a **Request Login Access** form or click **Continue with Google (Supabase Auth)**.
  - First-time requests create a `student_body` row with `approval_status = 'pending'` and `is_active = false`.
  - Signing in before approval informs the user that their login request is pending admin approval.
  - Once an Admin approves the request in `/admin`, the team member can sign in using email/password or Google Sign-In.
- **Password Hashing & Tokens**:
  - Passwords are hashed with **bcrypt** (`bcryptjs`, cost 12; compatible with PostgreSQL `pgcrypto` `$2a$`/`$2b$` hashes).
  - Sessions issue HTTP-only HS256 **JWT Access + Refresh tokens** (`jose`) stored in `ece_access_token` and `ece_refresh_token` cookies with single-use hashed refresh token rotation in `public.refresh_tokens`.

### 4. Editorial Studio, Sheet Uploads & Dual Image Storage (`/admin`)
- **Unverified Queue**: Approve (`Verify & Publish`) or reject public submissions directly into `achievements`, `campus_stories`, or `department_news`.
- **Single-Item CMS & PDF Uploads**: Admin and approved Editorial Team members upload Issue PDFs, Events, News, Achievements, HoD/Leadership Notes, People, Faculty Labs, Gallery Photos, and Campus Stories.
- **Bulk Sheet Upload (`.xlsx`, `.xls`, `.csv`)**: Every CMS section includes downloadable CSV/XLSX templates, browser-side row preview (`SheetUploadPanel`), and validated batch import via `/api/cms/[resource]/import`.
- **Dual Media Storage**:
  - Newsletter Issue PDFs are stored in Supabase Storage bucket `ece-rnc-issues`.
  - Images support **Supabase Storage Bucket (`ece-rnc-media`)**, **ImageKit CDN**, or **Dual Sync (Bucket + ImageKit)** selectable right inside the Editorial Studio.

---

## Tech Stack

- **Framework**: Next.js 16.4 (App Router, Cache Components, Partial Prefetching, React 19, React Compiler)
- **Styling**: Tailwind CSS v4 + `@fontsource` (`DM Serif Display`, `DM Sans`, `IBM Plex Mono`)
- **3D & Graphics**: Three.js (`@types/three`), custom retro SVGs
- **Validation & Parsing**: Zod, `xlsx` (SheetJS)
- **Auth & Security**: `jose` (JWT Access & Refresh), `bcryptjs`, Supabase Auth (Google PKCE OAuth)
- **Database & Media**: Supabase (PostgreSQL + RLS + Storage Buckets) + ImageKit Upload API

---

## Environment Variables

Copy `.env.example` to `.env` or `.env.local` and configure:

```env
# Supabase PostgreSQL + Storage + Google Auth
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

# JWT Access & Refresh Secrets (use strong 32+ character secrets in production)
JWT_ACCESS_SECRET=replace-with-strong-access-token-secret
JWT_REFRESH_SECRET=replace-with-strong-refresh-token-secret

# ImageKit CDN (used alongside Supabase Storage Buckets)
IMAGEKIT_PUBLIC_KEY=your-imagekit-public-key
IMAGEKIT_PRIVATE_KEY=your-imagekit-private-key
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/your-imagekit-id
```

---

## Database & Auth Setup

1. **Run SQL Migrations in Supabase SQL Editor** (in order):
   - `supabase/migrations/001_initial.sql` — creates all tables, RLS policies, schema grants, and `ece-rnc-media` / `ece-rnc-issues` buckets.
   - `supabase/migrations/002_fix_grants_and_tables.sql` — ensures `service_role`/`anon` privileges, `leadership_messages`, `stories`, and `password_salt` default.
   - `supabase/migrations/004_access_requests_and_media.sql` — adds `auth_provider` and `approval_status` columns for login access requests and Google SSO.

2. **Create Your Initial Database Admin**:

   ```bash
   node scripts/create-admin.mjs "Chief Admin" "admin@ece-rnc.edu" "YourStrongPassword"
   ```

   *(Alternatively, insert directly into `public.editorial_users` in Supabase SQL Editor using `crypt('YourStrongPassword', gen_salt('bf', 12))` with `role = 'admin'`.)*

3. **Enable Google Login (Supabase Auth)**:
   - Open **Supabase Dashboard -> Authentication -> Providers -> Google**, enable Google, and paste your Google Cloud OAuth Client ID and Client Secret.
   - Under **Authentication -> URL Configuration**:
     - Set **Site URL** to `https://project-sus-tan.vercel.app` (or `http://localhost:3000` for local-only dev)
     - Under **Redirect URLs**, add:
       - `http://localhost:3000/auth/callback`
       - `https://project-sus-tan.vercel.app/auth/callback`

---

## Key API Routes

| Route | Methods | Purpose |
| --- | --- | --- |
| `/api/health` | `GET` | Verifies Supabase table connectivity, row counts, and ImageKit status |
| `/api/auth/login` | `POST` | Email + bcrypt password login; returns `403` when access request is pending/declined |
| `/api/auth/request-access` | `POST` | Submits self-service editorial login request (`approval_status = 'pending'`) |
| `/api/auth/google/session` | `POST` | Verifies Supabase Google OAuth token, checks/creates pending request, issues JWT cookies |
| `/api/auth/refresh` | `POST` | Rotates single-use JWT refresh token & refreshes access token |
| `/api/auth/logout` | `POST` | Revokes refresh token & clears auth cookies |
| `/api/submissions` | `GET`, `POST` | Public submission of unverified drafts/nominations; authenticated queue listing |
| `/api/submissions/[id]` | `PATCH` | Admin/Editorial Team approval or rejection of unverified submissions |
| `/api/cms/[resource]` | `GET`, `POST`, `DELETE` | CRUD for `issues`, `events`, `news`, `achievements`, `people`, `labs`, `gallery`, `campus`, `leadership` |
| `/api/cms/[resource]/import` | `POST` | Bulk `.xlsx`/`.xls`/`.csv` import for every CMS section |
| `/api/uploads` | `POST` | Uploads PDFs (`ece-rnc-issues`) and images (`ece-rnc-media` bucket and/or ImageKit CDN) |
| `/api/admin/users` & `[id]` | `GET`, `POST`, `PATCH` | Admin-only review queue for approving/rejecting/suspending `student_body` accounts |

---

## Local Development & Verification

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and verify backend status at `http://localhost:3000/api/health`.

Before production deployment:

```bash
npx tsc --noEmit
npm run lint
npm run build
```

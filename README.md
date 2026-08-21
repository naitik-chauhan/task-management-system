# Task Management System — Assessment Submission

A full-stack task management app built for the Full Stack Developer (Fresher) technical assessment.

**Stack:** Next.js 14 (App Router) · Tailwind CSS · NestJS · SQLite (TypeORM) · TypeScript

## Live Demo

- Frontend: https://task-management-system-five-tau.vercel.app
- Backend API: https://task-management-system-backend-gldw.onrender.com/api

## Project Structure

```
task-management-system/
├── backend/     # NestJS API (auth, tasks, projects, users)
└── frontend/    # Next.js app (login, tasks, projects, settings)
```

## Features Implemented

- **Guest login** — one click, no signup, issues a JWT and creates a temporary user
- **Tasks** — full CRUD, grouped by status (To Do / Doing / Completed / On Hold), Board (kanban) and List (table) views, labels, priority, due dates, assignees
- **Projects** — full CRUD, listed with priority/lead/due date
- **Theme system** — Light/Dark mode **and** a separate accent Color Mode (Amber, Blue, Pink, Rose, Emerald, Black), both persisted in `localStorage` and restored on refresh
- **Profile/Settings** — edit name, title, username; leave workspace (logs out)
- **Responsive** — sidebar collapses into a mobile drawer below the `md` breakpoint; board view scrolls horizontally on small screens
- **Validation** — all API inputs validated with `class-validator` DTOs; global `ValidationPipe` with whitelist mode
- **Auth guard** — all task/project/user routes require a valid JWT (issued at guest login)

## Local Setup

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
npm run build
npm run start:dev
```
Runs on `http://localhost:4000/api`. Uses SQLite — a `database.sqlite` file is created automatically, no separate DB server needed.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```
Runs on `http://localhost:3000`. Set `NEXT_PUBLIC_API_URL` in `.env.local` to point at your backend.

## Deployment

**Backend → Render**
1. Push this repo to GitHub.
2. New Web Service on Render, root directory `backend`.
3. Build command: `npm install && npm run build`. Start command: `npm run start:prod`.
4. Add env vars from `backend/.env.example` (set `CORS_ORIGIN` to your Vercel URL once deployed).
5. Note: Render's free tier has an ephemeral filesystem, so the SQLite file resets on redeploy/restart — acceptable for this assessment's scope. For persistence, attach a Render Disk mounted at the working directory.

**Frontend → Vercel**
1. Import the repo, set root directory to `frontend`.
2. Add env var `NEXT_PUBLIC_API_URL` = your Render backend URL + `/api`.
3. Deploy.

## Documented Deviations from Figma

The Figma file had exporting/copying disabled, so exact color/spacing tokens for a few nested elements (e.g. some dropdown internals, calendar picker) weren't extractable via Dev Mode — those were approximated visually from screenshots rather than copied exactly. Two other deliberate simplifications:

- **"Login with Google"** button is present in the UI but disabled (with a tooltip) — real Google OAuth needs a registered client ID/secret, which is out of scope for this assessment. Guest login is fully functional and is the primary flow.
- **List view "Fields" column-visibility toggle** shown in Figma (show/hide Priority, Members, Due Date, etc. as checkboxes) was simplified to a fixed set of columns + a search box, to keep scope focused on core task CRUD.
- No separate mobile/tablet frame was found in the provided Figma file, so responsive behavior below `md` (sidebar → drawer, horizontal-scroll board) was designed independently following standard responsive practices rather than a spec.

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/guest` | Guest login, returns JWT + user |
| GET | `/api/auth/me` | Current user |
| PATCH | `/api/users/me` | Update profile / theme / color mode |
| GET/POST | `/api/tasks` | List / create tasks |
| PATCH/DELETE | `/api/tasks/:id` | Update / delete a task |
| GET/POST | `/api/projects` | List / create projects |
| PATCH/DELETE | `/api/projects/:id` | Update / delete a project |

## Part 2 — Product Understanding

See `AbleSpace-Part2-Product-Understanding.pdf` for the AbleSpace "Take Data" workflow write-up and UX suggestions.

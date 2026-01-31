# Enginuity — Frontend

Next.js frontend for the Enginuity self-learn English app.

## Prerequisites

- **Node.js** 18+ (LTS recommended)
- **npm** 9+

## Setup

1. **Clone and go to the frontend**

   From the project root:

   ```bash
   cd front-end
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

   If you see peer dependency conflicts, the project uses `legacy-peer-deps` (see `.npmrc`). A fresh `package-lock.json` will be created if missing.

3. **Environment variables**

   Copy the example env file and adjust if needed:

   ```bash
   cp .env.example .env.local
   ```

   Edit `.env.local` and set:

   | Variable             | Description          | Default                  |
   | -------------------- | -------------------- | ------------------------ |
   | `NEXT_PUBLIC_BE_URL` | Backend API base URL | `http://localhost:8080/` |

   The app uses this URL for all API requests (auth, users, exercises, etc.). Use `NEXT_PUBLIC_BE_URL` so it is available in the browser.

## Run

**Development (with Turbopack):**

```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

**Production build and run:**

```bash
npm run build
npm start
```

**Lint:**

```bash
npm run lint
```

## Scripts

| Script  | Command                | Description                  |
| ------- | ---------------------- | ---------------------------- |
| `dev`   | `next dev --turbopack` | Start dev server (Turbopack) |
| `build` | `next build`           | Build for production         |
| `start` | `next start`           | Start production server      |
| `lint`  | `next lint`            | Run ESLint                   |

## Tech stack

- **Next.js 15** (App Router)
- **React 19**
- **TypeScript**
- **Tailwind CSS**
- **shadcn/ui** (Radix-based components)
- **Redux Toolkit** + **RTK Query** (API state)
- **redux-persist** (auth persistence)

## Project structure (high level)

- `app/` — App Router pages and layouts
- `components/` — UI and page components (including shadcn `ui/`)
- `store/` — Redux store, slices, and API definitions
- `lib/`, `hooks/`, `utils/` — Shared utilities and hooks
- `types/`, `form-schemas/` — Types and validation (e.g. Zod)

## Backend

Ensure the backend is running (e.g. on `http://localhost:8080`) so login, exercises, and other API features work. See the main project or `back-end/` README for how to run the API.

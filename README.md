# ComeOnLads

The things a grown man needs to do, and the things he needs to have. Anyone can read the list and tick off what they've sorted. Only the owner can post.

- `frontend/`: Nuxt 4, http://localhost:3000
- `backend/`: NestJS 12 with Postgres, http://localhost:3001/api

## Getting started

Requires Node.js 24.

```sh
npm install
cp backend/.env.example backend/.env   # then set ADMIN_PASSWORD
npm run dev
```

`npm run dev` starts both apps. The frontend forwards every `/api/*` request to the backend, so pages can call `/api/...` directly. Posts are kept in a Postgres that runs inside the backend, in `backend/.data/pg`, so there is no database to install.

## Posting

Sign in at `/login` with `ADMIN_PASSWORD`, then use **New post** and **Manage** at the top of the page. Sessions last 30 days, and changing the password signs out every device.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Run both apps with reload |
| `npm run build` | Build both apps |
| `npm test` | Backend unit tests |
| `npm run test:e2e` | Backend end-to-end tests |
| `npm run lint` | Lint the backend |
| `npm run typecheck` | Type-check the frontend |

## Configuration

| Variable | App | Default |
| --- | --- | --- |
| `ADMIN_PASSWORD` | backend | none, and sign-in is off until it's set |
| `DATABASE_URL` | backend | none: uses the built-in database locally, required in production |
| `PORT` | each app | frontend `3000`, backend `3001` (`npm run dev` always uses `3001` for the backend) |
| `NUXT_API_URL` | frontend | `http://localhost:3001` |

## Deploying

The site runs on Vercel as one project. `vercel.json` defines both apps: the frontend is public, and the backend is private and only reachable through it. Vercel sets `NUXT_API_URL` itself.

The project needs two environment variables:

1. `DATABASE_URL`, added automatically by connecting a Neon database under **Storage**
2. `ADMIN_PASSWORD`, added under **Settings → Environment Variables**

The backend creates its table the first time it starts.

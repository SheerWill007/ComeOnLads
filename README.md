# ComeOnLads

The things a grown man needs to do, and the things he needs to have. Anyone can read the list and tick off what they've sorted. Only the owner can post.

- `frontend/`: Nuxt 4, http://localhost:3000
- `backend/`: NestJS 12 with SQLite, http://localhost:3001/api

## Getting started

Requires Node.js 24.

```sh
npm install
cp backend/.env.example backend/.env   # then set ADMIN_PASSWORD
npm run dev
```

`npm run dev` starts both apps. The frontend forwards every `/api/*` request to the backend, so pages can call `/api/...` directly.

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
| `DATABASE_PATH` | backend | `backend/.data/lads.db` |
| `PORT` | each app | frontend `3000`, backend `3001` (`npm run dev` always uses `3001` for the backend) |
| `NUXT_API_URL` | frontend | `http://localhost:3001` |

Every post lives in the one database file, so back it up, and host the backend somewhere with a disk that survives restarts. In production, set `NODE_ENV=production` and serve the site over HTTPS, because the sign-in cookie is only sent over a secure connection.

# ComeOnLads

Nuxt frontend and NestJS backend in one repository.

- `frontend/`: Nuxt 4, http://localhost:3000
- `backend/`: NestJS 12, http://localhost:3001/api

## Getting started

Requires Node.js 24.

```sh
npm install
npm run dev
```

`npm run dev` starts both apps. The frontend forwards every `/api/*` request to the backend, so pages can call `/api/...` directly.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Run both apps with reload |
| `npm run build` | Build both apps |
| `npm test` | Backend unit tests |
| `npm run test:e2e` | Backend end-to-end tests |
| `npm run lint` | Lint the backend |

## Configuration

| Variable | App | Default |
| --- | --- | --- |
| `PORT` | each app | frontend `3000`, backend `3001` (`npm run dev` always uses `3001` for the backend) |
| `NUXT_API_URL` | frontend | `http://localhost:3001` |

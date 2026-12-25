# ComeOnLads

The things a grown man needs to do, and the things he needs to have.

![The home page: a tall ship in a gilt frame on a dark green wall, above the words "Come on, lads."](docs/home.jpg)

ComeOnLads is a website with one author and two lists: **To do** and **To have**. Anyone can read them and tick off what they've sorted, with no account needed. Only the owner can post.

**Site:** https://comeonlads.vercel.app

## What it does

**For visitors**

- See the newest posts on the home page, and each full list at `/do` and `/have`. Every post has its own page.
- Stamp a wax seal on anything that's sorted. Seals are saved in the visitor's own browser and never sent anywhere.
- Watch the ship at the top set more sail as more gets sorted.

**For the owner**

- Sign in at `/login` with one password. There are no usernames or sign-ups.
- Write, edit and delete posts, with or without a photo.
- Hang a photo at the top of the site in place of the ship.

## Built with

| Part | Tools |
| --- | --- |
| Frontend | [Nuxt 4](https://nuxt.com), Vue 3, Tailwind CSS 4, [shadcn-vue](https://www.shadcn-vue.com) |
| 3D and motion | [Three.js](https://threejs.org), [GSAP](https://gsap.com), [Lenis](https://github.com/darkroomengineering/lenis) |
| Backend | [NestJS 12](https://nestjs.com), Postgres, Zod |
| Tests | Vitest |
| Hosting | Vercel, with the database on Neon |

## Getting started

You need [Node.js 24](https://nodejs.org). There is no database to install: on your own machine, Postgres runs inside the backend and keeps its data in `backend/.data/pg`.

```sh
git clone https://github.com/SheerWill007/ComeOnLads.git
cd ComeOnLads
npm install
cp backend/.env.example backend/.env
```

Open `backend/.env` and set `ADMIN_PASSWORD` to the password you want to sign in with. Then start both apps:

```sh
npm run dev
```

The site is at http://localhost:3000 and the API is at http://localhost:3001/api. The list starts empty, so sign in at http://localhost:3000/login and add the first post.

## Posting

After you sign in, **New post** appears in the menu. The person icon opens your posts, where you can edit or delete them and change the picture at the top of the site.

- **Photos:** upright ones fit the frames best. They're shrunk in the browser before upload, which also removes the location a phone saves in them.
- **No photo:** the post gets a plate lettered with its title, on paper for things to do and patterned steel for things to have.
- **Links:** a post keeps its address when you change its title, so shared links still work.
- **Signing out:** you stay signed in for 30 days. Changing `ADMIN_PASSWORD` signs out every device.

## Commands

Run these from the project's main folder.

| Command | What it does |
| --- | --- |
| `npm run dev` | Run both apps and reload on changes |
| `npm run build` | Build both apps |
| `npm test` | Run the backend unit tests |
| `npm run test:e2e` | Run the backend end-to-end tests |
| `npm run lint` | Lint the backend |
| `npm run typecheck` | Type-check the frontend |

## Settings

| Variable | App | Default |
| --- | --- | --- |
| `ADMIN_PASSWORD` | backend | None. Sign-in is off until it's set. |
| `DATABASE_URL` | backend | None. Uses the built-in database locally, and is required in production. |
| `PORT` | both | `3000` for the frontend and `3001` for the backend. `npm run dev` always uses `3001` for the backend. |
| `NUXT_API_URL` | frontend | `http://localhost:3001` |

## How it fits together

```text
frontend/
  app/pages/         the pages
  app/components/    frames, seals, plates and forms (shadcn-vue parts in ui/)
  app/three/         the ship, the sea and the brushstrokes
  app/plugins/       GSAP and smooth scrolling
  server/api/        passes every /api request on to the backend
backend/
  src/posts/         the two lists
  src/images/        photos
  src/site/          the picture at the top of the site
  src/auth/          sign-in
  test/              end-to-end tests
```

The browser only ever talks to the frontend, which forwards `/api/*` to the backend. Posts and photos are both kept in Postgres, and the backend creates its tables the first time it starts.

### API

| Route | Who | What it does |
| --- | --- | --- |
| `GET /api/posts` | anyone | List every post, newest first |
| `GET /api/posts/:slug` | anyone | Read one post |
| `POST /api/posts` | owner | Add a post |
| `PUT /api/posts/:slug` | owner | Change a post |
| `DELETE /api/posts/:slug` | owner | Delete a post |
| `GET /api/images/:id` | anyone | Get a photo |
| `POST /api/images` | owner | Upload a JPEG, PNG or WebP, up to 4 MB |
| `GET /api/site` | anyone | Get the picture at the top of the site |
| `PUT /api/site` | owner | Change that picture |
| `POST /api/auth/login` | anyone | Sign in, limited to 10 tries a minute |
| `POST /api/auth/logout` | anyone | Sign out |
| `GET /api/auth/me` | anyone | Check whether you're signed in |
| `GET /api/health` | anyone | Check that the backend is running |

## Design

The site is a captain's study: a living oil painting of a tall ship, with every post hung around it in a frame.

- The ship and the sea are built in code and repainted with brushstrokes as they move. If a screen can't keep up, the painting is drawn at a smaller size.
- Photos look like engravings until you hover over them and the colour returns. On a touch screen, it returns as you scroll.
- Visitors who ask for reduced motion get a still painting and ordinary scrolling.
- The lettering is IM Fell Double Pica for headings and EB Garamond for reading.

## Deploying

The site runs on Vercel as one project. `vercel.json` defines both apps: the frontend is public, and the backend is private and only reachable through it. Vercel sets `NUXT_API_URL` itself.

The project needs two environment variables:

1. `DATABASE_URL`, added automatically when you connect a Neon database under **Storage**
2. `ADMIN_PASSWORD`, added under **Settings → Environment Variables**

Redeploy after adding them.

## Credits

- `TiltCard` and `MagnifyingGlass` are adapted from [Aceternity UI](https://ui.aceternity.com) by way of [Inspira UI](https://github.com/unovue/inspira-ui) (MIT).
- `FluidTabs` and `SaveToggle` are adapted from [Watermelon UI](https://github.com/WatermelonCorp/watermelon-platform) (MIT).

# ComeOnLads

A better way to live.

![The front page: a film of a country house at dawn, with the words "Come on, lads. Make something of yourself." along the bottom](docs/home.jpg)

ComeOnLads is a publication that helps men look after themselves. It teaches practical skills, explains what's worth knowing, and recommends the things worth owning. It teaches first and recommends second.

**Site:** https://comeonlads.vercel.app

## What's on it

**For readers**

- **Journal, Buying Guides** and **Skills & Knowledge:** articles, sorted by subject and tag.
- **Essentials:** recommended products, each with the reason it's there and a link to a shop that sells it. Nothing is sold on the site.
- **Collections:** sets of products for one purpose, such as a first toolkit.
- Search across all of it.
- A wax seal to stamp on what they've learned or own. Seals stay in the reader's browser and are never sent anywhere.

**For the owner**, at `/login`

- An article editor with headings, photos, checklists, tables, quotes, related articles and product recommendations.
- One record for each product. Change its photo, description or shop link once, and it changes everywhere.
- Drafts, previews and scheduled dates. Nothing is public until it's published.
- Control of the front page, sections, categories, tags, and how each page looks in search results and shared links.

## Built with

| Part | Tools |
| --- | --- |
| Frontend | [Nuxt 4](https://nuxt.com), Vue 3, Tailwind CSS 4, [shadcn-vue](https://www.shadcn-vue.com) |
| Editor | [Tiptap](https://tiptap.dev) |
| 3D and motion | [Three.js](https://threejs.org), [GSAP](https://gsap.com), [Lenis](https://github.com/darkroomengineering/lenis) |
| Backend | [NestJS 12](https://nestjs.com), Postgres, Zod |
| Tests | Vitest |
| Hosting | Vercel, with the database on Neon |

## Getting started

You need [Node.js](https://nodejs.org) 24 or 26. Vercel runs the site on 26. There is no database to install: on your own machine, Postgres runs inside the backend and keeps its data in `backend/.data/pg`.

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

The site is at http://localhost:3000 and the API is at http://localhost:3001/api. It starts with sections and categories but no articles, so sign in at http://localhost:3000/login and write one.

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
| `npm run db:migrate` | Update the database in `DATABASE_URL`, or the built-in one |

## Settings

| Variable | App | Default |
| --- | --- | --- |
| `ADMIN_PASSWORD` | backend | None. Sign-in is off until it's set. |
| `DATABASE_URL` | backend | None. Uses the built-in database locally, and is required in production. |
| `PORT` | both | `3000` for the frontend and `3001` for the backend. `npm run dev` always uses `3001` for the backend. |
| `NUXT_API_URL` | frontend | `http://localhost:3001` |
| `NUXT_PUBLIC_SITE_URL` | frontend | The site's Vercel address. Set it when the site has its own domain, with `https://` and no slash at the end. |

## How it fits together

```text
frontend/
  app/pages/         the public pages, and the dashboard in admin/
  app/components/    cards, frames and forms (shadcn-vue parts in ui/)
  app/editor/        the article editor and its blocks
  app/ink/           turns photos into pen drawings
  app/three/         the ship, the sea and the brushstrokes
  server/            passes /api on to the backend, and makes the sitemap
backend/
  src/articles/      articles, and the rules for what they can contain
  src/products/      products and their alternatives
  src/collections/   sets of products
  src/labels/        sections, categories and tags
  src/home/          the front page and site settings
  src/database/      the connection, and every change to the database
  test/              end-to-end tests
```

The browser only ever talks to the frontend, which forwards `/api/*` to the backend. Addresses under `/api/admin` need the owner to be signed in. All the others return published content only, through one rule in `src/common/publishing.ts`.

### The database

```mermaid
erDiagram
  content_types ||--o{ articles : "is the section of"
  categories |o--o{ articles : "is the subject of"
  articles }o--o{ tags : "has"
  articles }o--o{ products : "recommends"
  product_categories |o--o{ products : "groups"
  products }o--o{ products : "has cheaper or dearer alternatives"
  collections }o--o{ products : "contains, in order"
```

An article's content is a tree of blocks, saved as JSON. A product block holds only the product's number, so the page always shows the product as it is now. When an article is saved, the products and photos it uses are also recorded in tables of their own, which is why a product in use can't be deleted.

### Adding to it

- **A section, category or tag** needs no code. Add it in the dashboard, and it gets its own page.
- **A kind of block** goes in three places: the rules in `backend/src/articles/content.ts`, the editor in `frontend/app/editor/extensions.ts`, and the page in `frontend/app/components/ArticleBody.ts`.
- **A change to the database** is a new file in `backend/src/database/migrations`, listed in its `index.ts`. Never edit one that has already been used.

### When the database gets updated

| Where | What happens |
| --- | --- |
| Your own machine, built-in database | Updated when the backend starts |
| The live site on Vercel | Updated when a new production deployment starts |
| Preview deployments, or any computer with `DATABASE_URL` set | Never updated. The backend stops and says what's missing, until you run `npm run db:migrate`. |

Each update either finishes or leaves the database as it was.

## Design

The front page opens on a film that fills the screen. Between pages, a tall ship sails past in a living oil painting. Everything to be read is on ivory paper, with pen drawings in place of photos.

- **The film** is two silent ones by James Purdey & Sons, used with permission. They're in `frontend/public/films`, and start after the page has loaded. Phones get smaller files, and visitors who ask their device for less motion or less data get a still picture. `BackgroundFilm.vue` says which seconds of each to play, which leaves out their title cards. The owner can use their own picture instead.
- **The ship** is built in code and repainted with brushstrokes as she moves. She's in view for a little over a second each time, however fast the page is, and the more a reader has sealed, the more sail she carries. The back button and the dashboard skip her. `ShipLoader.vue` sets the timing.
- Visitors who ask for reduced motion get a still picture and go straight to each page. Those saving data get still pictures of both.
- **The pictures** are pen drawings, made from the owner's photos. Adding a photo in the dashboard draws it in a few seconds, in the owner's own browser. The photo is kept too: a product's page can show it, the magnifying glass looks through to it, and shared links use it. `frontend/app/ink/draw.ts` sets how dark and how detailed the drawings are.
- The big words are in Manufacturing Consent, an Old English blackletter. Everything smaller is in Playfair, a serif, because blackletter is hard to read small. Both are set at the top of `frontend/app/assets/main.css`.
- Colours are set once in `frontend/app/assets/main.css`: `.wall` is the green, and `.paper` is the ivory.

## Affiliate links

Mark a product's link as an affiliate link and the site does the rest: the words "Affiliate link" beside it, a disclosure before the first one on any page, and a `sponsored` tag for search engines. The disclosure's wording is in the dashboard, under **Front page**.

## Deploying

The site runs on Vercel as one project. `vercel.json` defines both apps: the frontend is public, and the backend is private and only reachable through it. Vercel sets `NUXT_API_URL` itself.

The project needs two environment variables:

1. `DATABASE_URL`, added automatically when you connect a Neon database under **Storage**
2. `ADMIN_PASSWORD`, added under **Settings → Environment Variables**

Redeploy after adding them.

The install and build commands in `vercel.json` start by clearing `npm_config_cache_dir`, an outdated option that Vercel sets and npm warns about. They can go once Vercel stops setting it.

## Credits

- `MagnifyingGlass` is adapted from [Aceternity UI](https://ui.aceternity.com) by way of [Inspira UI](https://github.com/unovue/inspira-ui) (MIT).
- `FluidTabs` and `SaveToggle` are adapted from [Watermelon UI](https://github.com/WatermelonCorp/watermelon-platform) (MIT).

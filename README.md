# The Daily Wire — News Portal

A custom-built news site: public homepage + article/category/search pages, and a
single-admin CMS to publish text/image/video articles and manage on-page ads.

Stack: **Next.js (App Router) + Postgres (via Prisma) + Cloudinary + Tailwind**.
Deliberately no Redis and no Docker requirement — see the discussion that led here:
a single admin and moderate traffic don't need that extra infrastructure.

---

## Architecture: where's the frontend vs. the backend?

This is a single Next.js app — there's no separate backend server or repo.
Frontend and backend code both live under `app/`, split by folder:

| | Location | What it is |
|---|---|---|
| **Frontend** | `app/(site)/`, `app/admin/` (pages), `components/` | Pages and UI rendered in the browser |
| **Backend** | `app/api/`, `lib/`, `prisma/`, `middleware.ts` | Server-only code — API routes, DB access, auth, session checks |

The backend, specifically:
- **`app/api/*/route.ts`** — the actual API endpoints (auth, articles, categories,
  ads, settings, translate). These run only on the server; the browser only ever
  sees the JSON they return.
- **`lib/db.ts`** — Prisma client (talks to Postgres).
- **`lib/auth.ts`** — session/auth logic: `bcryptjs` for password hashing,
  `jose` for signed JWT session cookies.
- **`prisma/schema.prisma`** — the database schema (`Admin`, `Article`,
  `Category`, `Ad`, `SiteSettings`).
- **`middleware.ts`** — guards `/admin/*` pages and write API calls.

No separate `server/` folder or standalone backend process exists — Next.js
API routes *are* the backend, deployed alongside the frontend as one app.

---

## 1. Install

```bash
npm install
```

## 2. Configure environment variables

Copy `.env.example` to `.env` and fill in:

| Variable | Where to get it |
|---|---|
| `DATABASE_URL` | Create a free Postgres database on Supabase, Neon, or Railway — copy the connection string. |
| `SESSION_SECRET` | Generate with `openssl rand -base64 48`. |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | Pick your own — used once by the seed script to create your admin login. |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | From your Cloudinary dashboard. |
| `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | Create an **unsigned** upload preset in Cloudinary → Settings → Upload. |

## 3. Set up the database

```bash
npm run db:push    # creates the tables from prisma/schema.prisma
npm run db:seed     # creates your admin login + starter categories
```

## 4. Run it

```bash
npm run dev
```

- Public site: http://localhost:3000
- Admin login: http://localhost:3000/admin/login (use the `ADMIN_USERNAME`/`ADMIN_PASSWORD` you set)

## 5. Deploy

Push this to a GitHub repo, then import it into **Vercel** or **Railway**.
Add the same environment variables in the host's dashboard. That's it —
no Dockerfile, no separate server to manage, no Redis to provision.

---

## Project structure

```
news-portal/
├── app/
│   ├── layout.tsx              # root layout — fonts + global styles only
│   ├── globals.css             # design tokens, article typography
│   │
│   ├── (site)/                 # PUBLIC SITE (route group — doesn't affect URLs)
│   │   ├── layout.tsx          # header + breaking ticker + footer wrapper
│   │   ├── page.tsx            # homepage: hero, latest, category sections, sidebar
│   │   ├── category/[slug]/page.tsx
│   │   ├── article/[slug]/page.tsx   # renders text/image/video + in-article ad
│   │   └── search/page.tsx
│   │
│   ├── admin/
│   │   ├── login/page.tsx      # not wrapped in the admin shell
│   │   └── (dashboard)/        # everything below requires a session
│   │       ├── layout.tsx      # sidebar shell
│   │       ├── page.tsx        # stats dashboard
│   │       ├── articles/
│   │       │   ├── page.tsx        # list (incl. drafts)
│   │       │   ├── new/page.tsx
│   │       │   └── [id]/page.tsx   # edit
│   │       ├── ads/
│   │       │   ├── page.tsx        # list + create
│   │       │   └── [id]/page.tsx   # edit
│   │       └── categories/page.tsx
│   │
│   └── api/
│       ├── auth/login/route.ts       # public
│       ├── auth/logout/route.ts
│       ├── articles/route.ts         # GET (list/search/filter), POST (create)
│       ├── articles/[id]/route.ts    # GET, PATCH, DELETE
│       ├── categories/route.ts       # GET, POST
│       ├── ads/route.ts              # GET (active by placement), POST
│       └── ads/[id]/
│           ├── route.ts              # PATCH, DELETE (admin only)
│           └── click/route.ts        # POST — public on purpose (click tracking)
│
├── components/                 # public-site components
│   ├── Header.tsx, Footer.tsx, BreakingTicker.tsx
│   ├── ArticleCard.tsx         # hero / default / compact variants
│   ├── CategorySection.tsx, TrendingSidebar.tsx
│   ├── AdSlot.tsx              # server component, picks an active ad for a placement
│   ├── AdBanner.tsx            # client component, tracks the click
│   ├── SearchBar.tsx
│   └── admin/                  # admin-only components
│       ├── ArticleForm.tsx     # the main CMS form (rich text, image, video, tags)
│       ├── RichTextEditor.tsx  # TipTap wrapper
│       ├── ImageUploader.tsx   # uploads straight to Cloudinary
│       ├── AdForm.tsx, CategoryManager.tsx
│       └── AdminSidebar.tsx, LogoutButton.tsx, StatCard.tsx
│
├── lib/
│   ├── db.ts          # Prisma client singleton
│   ├── auth.ts         # session cookie sign/verify
│   ├── cloudinary.ts   # browser → Cloudinary upload helper
│   └── utils.ts         # slugify, formatDate, YouTube/Vimeo embed parsing
│
├── prisma/
│   ├── schema.prisma   # Article, Category, Ad, Admin models
│   └── seed.ts         # creates the one admin account + starter categories
│
└── middleware.ts        # protects /admin/* and write API calls
```

## How the key decisions map to what we discussed

- **Single admin, no roles** — one `Admin` row, a signed session cookie, no
  refresh-token rotation or role permissions to build or maintain.
- **No Redis** — pages read straight from Postgres via Prisma. Add caching
  later only if real traffic shows it's needed.
- **Video = embed, not upload** — `videoUrl` just stores a YouTube/Vimeo link;
  `lib/utils.ts` converts it to an embeddable URL at render time. No storage,
  transcoding, or CDN to manage.
- **Independent homepage headline** — `Article.homepageHeadline` lets you
  change how a story reads on the homepage without touching the real title,
  same as the feature in the site that inspired this build.
- **Ads** — a plain `Ad` model with an image, a link, and a placement enum.
  Managing an ad is the same shape of work as managing an article.

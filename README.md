# آنا گالری — Anna Gallery

Online shop for **Anna Gallery** (Kerman): women's clothing, bags and accessories.
Persian / RTL storefront in a **turquoise + bone-white** design, with a full admin panel.

| Layer    | Stack |
|----------|-------|
| Frontend | Next.js 16 (App Router, Cache Components / PPR, Turbopack), React 19, TypeScript, Tailwind CSS 4, Zustand, Vazirmatn font |
| Backend  | FastAPI, SQLModel (SQLAlchemy 2), Pydantic 2, JWT, SQLite for dev / PostgreSQL for production, `uv` |

## Features

**Storefront** (`/`)
- Home: hero, category arches, Anna Gallery introduction, new in, bags & accessories banner, stylist picks, sale, about teaser
- Shop: category chips, filters (size, color, price range, in stock, on sale), 5 sort orders, pagination, search
- Product: gallery with hover zoom, color/size picker with **live stock**, size guide, shipping & returns, related products, JSON-LD
- Cart drawer + cart page re-validated against live stock/prices, free-shipping progress (free above 3,000,000 Toman)
- Phone **OTP login**, checkout with all 31 provinces (Kerman default), payment step, order tracking timeline, account page
- Persian digits, Toman formatting and Jalali dates everywhere

**Admin panel** (`/admin`, for phones listed in `ADMIN_PHONES`)
- Dashboard: revenue, orders, to-ship, products, customers, 14-day sales chart, low-stock alerts, recent orders
- Products: search, editor with image upload/reorder, quick size × color variant generator, stock, sale price, featured/draft
- Categories CRUD, orders with status workflow (paid → processing → shipped → delivered / cancel restores stock), customers
- Every catalog change calls `/revalidate`, so the cached storefront updates immediately

## Run locally

Requirements: Node 22+, Python 3.12+, [uv](https://docs.astral.sh/uv/).

```bash
# 1) API  → http://localhost:8000  (Swagger docs at /docs)
cd backend
uv sync
uv run python -m app.seed          # demo catalog (add --reset to wipe)
uv run uvicorn app.main:app --reload

# 2) Storefront → http://localhost:3000
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Admin login: open `/login` and use **09120000000**. In dev mode (`DEBUG=true`) the OTP code is printed in the API log
and shown on the login page, so no SMS provider is needed.

Tests: `cd backend && uv run pytest` · Type check: `cd frontend && npx tsc --noEmit` · Lint: `npx eslint src`

## Deploy with Docker

```bash
cp .env.example .env    # set JWT_SECRET, POSTGRES_PASSWORD, ADMIN_PHONES, SITE_URL, API_URL; DEBUG=false
docker compose up -d --build
docker compose exec backend python -m app.seed   # optional demo data
```

Recommended nginx layout on one domain: `/` → frontend:3000, `/api/` and `/media/` → backend:8000,
with `SITE_URL` and `API_URL` both set to `https://your-domain`.

## Before going live

- **SMS**: implement `send_sms()` in `backend/app/routers/auth.py` (Kavenegar, SMS.ir, ...) and set `DEBUG=false`.
- **Payment**: `POST /api/orders/{code}/pay` is a mock gateway. Replace it with Zarinpal/IDPay request + verify callback.
- **Photos**: the demo catalog uses Unsplash photos; replace them with real product photos from the admin panel.
- **Content**: e-Namad badge placeholder in the footer, shop phone/address/Instagram, size chart values.

## Project layout

```
backend/   FastAPI app (app/routers: auth, catalog, orders, admin), seed, tests
frontend/  Next.js app
  src/app/(shop)   storefront routes      src/app/admin   admin panel
  src/components   ui, layout, shop, admin
  src/lib          API client, cached catalog reads, formatting
  src/store        cart & auth (persisted)
```

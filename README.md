# Biotratos

Conversion landing page, compounding pharmacy e-commerce, and prescription quote flow built for **Biotratos Farmacia de Manipulacao** (Caieiras, SP).

This project uses **Next.js 16** (App Router), **MongoDB 7** with **Docker Compose**, **Tailwind CSS v4**, and the **`@opalacorp/ametista`** design system.

## Project Structure

```text
biotratos/
├── README.md
├── spec/                  # Lead curation dossier, 4P spec, conversion plan, CRM payload
└── web/                   # Next.js application
    ├── app/               # App Router pages and API route handlers
    │   ├── api/           # analytics, cep, health, orders, products, quotes
    │   ├── checkout/      # Dedicated checkout page
    │   ├── loja/          # Full catalog and filterable shop
    │   ├── privacidade/   # LGPD privacy policy page
    │   └── receita/       # Prescription quote request page
    ├── components/        # UI components built exclusively with @opalacorp/ametista
    ├── e2e/               # Playwright smoke, accessibility, and performance specs
    ├── lib/               # MongoDB client, catalog service, seed data, analytics, types
    ├── public/            # Optimized WebP 3D product renders and brand assets
    ├── scripts/           # Database seed script
    ├── stories/           # Storybook stories
    └── tests/             # Unit, integration, component, and axe-core a11y suites
```

## Main Routes

| Route | Description |
| --- | --- |
| `/` | Conversion landing page with hero, pillars, featured products, reviews, FAQ, parallax, and scroll-reveal animations |
| `/loja` | Full e-commerce catalog with search bar, category/modality/price filters (sidebar on desktop, drawer on mobile), list/grid toggle, comparator, and quick view |
| `/checkout` | Dedicated checkout page with pickup vs. local delivery selector, automatic ViaCEP lookup, order summary, MongoDB persistence, and WhatsApp handoff |
| `/receita` | Prescription quote request page with Brazilian phone masking, optional delivery CEP lookup, instant protocol generation, and WhatsApp handoff |
| `/privacidade` | LGPD privacy policy page |

## API Endpoints

| Endpoint | Methods | Purpose |
| --- | --- | --- |
| `/api/health` | `GET` | Checks MongoDB connectivity |
| `/api/products` | `GET`, `POST` | Lists catalog products (with optional `category` and `q` filters) and allows authenticated product upserts (`ADMIN_API_TOKEN`) |
| `/api/orders` | `GET`, `POST` | Creates orders in MongoDB (`orders`), computes totals server-side, and returns a pre-filled WhatsApp URL |
| `/api/quotes` | `POST` | Creates prescription quote requests in MongoDB (`prescription_quotes`), generates a `REC-...` protocol, and returns a pre-filled WhatsApp URL |
| `/api/cep/[cep]` | `GET` | Proxies ViaCEP to autocomplete Brazilian addresses with basic caching and error handling |
| `/api/analytics` | `GET`, `POST` | Records anonymous, PII-sanitized funnel events in MongoDB (`analytics_events`) and returns aggregated metrics |

## Prerequisites

- **Node.js** 20+
- **Docker** and **Docker Compose**

## Getting Started

1. Enter the web directory and install dependencies:

```bash
cd web
npm install
```

2. Create your local environment file from the example:

```bash
cp .env.example .env.local
```

3. Start MongoDB using Docker Compose:

```bash
npm run db:up
```

MongoDB runs on `127.0.0.1:27025` (mapped to container port `27017`) with a persistent Docker volume.

4. Seed the 12 catalog products across all 9 pharmacy categories:

```bash
npm run seed
```

5. Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

## Environment Variables

See `web/.env.example` for all supported variables:

| Variable | Description | Default |
| --- | --- | --- |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27025/biotratos` |
| `MONGODB_DB` | Database name | `biotratos` |
| `NEXT_PUBLIC_SITE_URL` | Base URL for metadata and Open Graph links | `http://localhost:3000` |
| `ADMIN_API_TOKEN` | Token required for `POST /api/products` and protected admin operations | unset |

Never commit `.env.local` or real tokens.

## Scripts

Run all commands from inside `web/`:

| Command | Description |
| --- | --- |
| `npm run dev` | Starts Next.js dev server on port `3000` |
| `npm run build` | Builds the production bundle |
| `npm run start` | Runs the production server on port `3000` |
| `npm run typecheck` | Runs TypeScript checks (`tsc --noEmit`) |
| `npm test` | Runs all Vitest suites (unit, integration, component, and a11y) |
| `npm run test:unit` | Runs unit tests only |
| `npm run test:integration` | Runs API integration tests only |
| `npm run test:component` | Runs component tests only |
| `npm run test:a11y` | Runs `axe-core` accessibility tests in jsdom |
| `npm run test:e2e` | Runs Playwright smoke tests (desktop and mobile) |
| `npm run test:perf` | Runs Playwright accessibility and performance budget tests |
| `npm run storybook` | Starts Storybook on port `6006` |
| `npm run build-storybook` | Builds static Storybook into `storybook-static/` |
| `npm run db:up` / `db:down` / `db:status` | Manages the MongoDB container |
| `npm run seed` | Upserts the initial product catalog into MongoDB |

## Analytics and Privacy (LGPD)

- Tracking emits anonymous events using a `sessionStorage` session ID (no tracking cookies).
- Sensitive fields (`phone`, `whatsapp`, `email`, `name`, `address`, `cpf`, `prescription`, `notes`) are stripped before events reach `window.dataLayer` or `/api/analytics`.
- Prescription images are never stored on the server; customers attach them directly in the official WhatsApp chat.

## Design System

All UI components and layout primitives come from `@opalacorp/ametista`. Theme tokens are defined in `web/app/globals.css` and `web/components/providers.tsx` and respect `prefers-reduced-motion` for parallax and scroll-reveal animations.

# Graph Report - biotratos  (2026-12-31)

## Corpus Check
- 90 files · ~44,307 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 2, .example 1, .lock 1)

## Summary
- 483 nodes · 1020 edges · 24 communities (23 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 5 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `91743b9b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- biotratos-shop.tsx
- types.ts
- session.ts
- biotratos-landing.tsx
- pages-a11y.test.tsx
- next
- analytics.ts
- devDependencies
- scripts
- compilerOptions
- package.json
- skeletons.tsx
- 4P de Engenharia de Software — Biotratos Farmácia de Manipulação
- Biotratos
- Dossiê de Lead — Biotratos Farmácia de Manipulação
- Plano de Conversão — Biotratos Farmácia de Manipulação
- @storybook/nextjs-vite
- ref_node_path
- dependencies
- @playwright/test
- playwright.config.ts
- Paleta de Cores — Biotratos (Proporção Áurea)
- seed.mjs
- postcss.config.mjs

## God Nodes (most connected - your core abstractions)
1. `next` - 36 edges
2. `@opalacorp/ametista` - 20 edges
3. `scripts` - 19 edges
4. `vitest` - 18 edges
5. `SiteHeader()` - 17 edges
6. `trackEvent()` - 17 edges
7. `compilerOptions` - 16 edges
8. `BiotratosProduct` - 15 edges
9. `react` - 15 edges
10. `SiteFooter()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `POST()` --calls--> `isMongoUnavailableError()`  [EXTRACTED]
  projects/biotratos/web/app/api/analytics/route.ts → projects/biotratos/web/lib/mongodb.ts
- `POST()` --calls--> `checkRateLimit()`  [EXTRACTED]
  projects/biotratos/web/app/api/analytics/route.ts → projects/biotratos/web/lib/rate-limit.ts
- `POST()` --calls--> `rateLimitResponse()`  [EXTRACTED]
  projects/biotratos/web/app/api/analytics/route.ts → projects/biotratos/web/lib/rate-limit.ts
- `GET()` --calls--> `getSessionFromRequest()`  [EXTRACTED]
  projects/biotratos/web/app/api/auth/me/route.ts → projects/biotratos/web/lib/session.ts
- `POST()` --calls--> `getProductsCollection()`  [EXTRACTED]
  projects/biotratos/web/app/api/orders/route.ts → projects/biotratos/web/lib/mongodb.ts

## Import Cycles
- None detected.

## Communities (24 total, 1 thin omitted)

### Community 0 - "biotratos-shop.tsx"
Cohesion: 0.07
Nodes (46): react, @testing-library/user-event, CheckoutPage(), metadata, LoginPage(), metadata, LojaPage(), LojaPageProps (+38 more)

### Community 1 - "types.ts"
Cohesion: 0.08
Nodes (42): ref_node_crypto, GET(), formatCurrencyForWhatsApp(), generateOrderNumber(), GET(), POST(), ALLOWED_CATEGORIES, isFiniteNonNegative() (+34 more)

### Community 2 - "session.ts"
Cohesion: 0.11
Nodes (34): RFC-7519, POST(), POST(), GET(), POST(), AuthContextValue, getUsersCollection(), isMongoUnavailableError() (+26 more)

### Community 3 - "biotratos-landing.tsx"
Cohesion: 0.08
Nodes (33): lucide-react, @opalacorp/ametista, @testing-library/react, BiotratosLandingProps, CATEGORY_CARDS, FAQ_ITEMS, HOW_IT_WORKS, REVIEW_THEMES (+25 more)

### Community 4 - "pages-a11y.test.tsx"
Cohesion: 0.08
Nodes (26): vitest, GET(), HomePage(), metadata, revalidate, BiotratosLanding(), INITIAL_PRODUCTS, EmptyCatalogError (+18 more)

### Community 5 - "next"
Cohesion: 0.09
Nodes (21): next, GET(), ViaCepResponse, web_app_globals, baseUrl, metadata, pharmacyJsonLd, RootLayout() (+13 more)

### Community 6 - "analytics.ts"
Cohesion: 0.18
Nodes (20): GET(), POST(), sanitizeSessionId(), ANALYTICS_EVENT_SET, ANALYTICS_EVENTS, FORBIDDEN_PII_KEYS, generateAnonymousSessionId(), getOrCreateSessionId() (+12 more)

### Community 7 - "devDependencies"
Cohesion: 0.10
Nodes (20): devDependencies, axe-core, @axe-core/playwright, jsdom, @playwright/test, storybook, @storybook/addon-a11y, @storybook/addon-docs (+12 more)

### Community 8 - "scripts"
Cohesion: 0.11
Nodes (19): scripts, build, build-storybook, db:down, db:status, db:up, dev, lint (+11 more)

### Community 9 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 10 - "package.json"
Cohesion: 0.11
Nodes (16): axe-core, jsdom, react-dom, storybook, @storybook/addon-a11y, @storybook/addon-docs, tailwindcss, @tailwindcss/postcss (+8 more)

### Community 11 - "skeletons.tsx"
Cohesion: 0.25
Nodes (11): CheckoutLoading(), Loading(), LojaLoading(), ReceitaLoading(), CheckoutSkeleton(), LandingSkeleton(), PrescriptionSkeleton(), ProductCardSkeleton() (+3 more)

### Community 12 - "4P de Engenharia de Software — Biotratos Farmácia de Manipulação"
Cohesion: 0.14
Nodes (13): 4P de Engenharia de Software — Biotratos Farmácia de Manipulação, Escopo fora do MVP (Fase 2+), Fases de entrega, Histórias de usuário priorizadas, Objetivos de negócio e indicadores, P1 — Produto (O que construir), P2 — Processo (Como construir), P3 — Pessoas (Quem opera e quem usa) (+5 more)

### Community 13 - "Biotratos"
Cohesion: 0.18
Nodes (10): Analytics and Privacy (LGPD), API Endpoints, Biotratos, Design System, Environment Variables, Getting Started, Main Routes, Prerequisites (+2 more)

### Community 14 - "Dossiê de Lead — Biotratos Farmácia de Manipulação"
Cohesion: 0.18
Nodes (10): 1. Identidade e cadastro, 2. Localização e praça, 3. Reputação e presença digital, 4. Oferta e modelo de receita, 5. Mapa de processos atuais, 6. Concorrência local (Caieiras – SP), 7. Público e personas prováveis, 8. Inventário "o que temos" (+2 more)

### Community 15 - "Plano de Conversão — Biotratos Farmácia de Manipulação"
Cohesion: 0.20
Nodes (9): 1. Qualificação e Matriz 0–6, 2. Oferta e Preço, 3. Abordagem e Cadência (WhatsApp), 4. Objeções prováveis e respostas, 5. Agenda da call de diagnóstico (30 min), 6. Próximos 3 passos, Cadência D0 / D1 / D3 / D7, Plano de Conversão — Biotratos Farmácia de Manipulação (+1 more)

### Community 16 - "@storybook/nextjs-vite"
Cohesion: 0.22
Nodes (7): @storybook/nextjs-vite, Default, meta, Story, Default, meta, Story

### Community 17 - "ref_node_path"
Cohesion: 0.29
Nodes (5): ref_node_path, ref_node_url, @vitejs/plugin-react, config, __dirname

### Community 18 - "dependencies"
Cohesion: 0.29
Nodes (7): dependencies, lucide-react, mongodb, next, @opalacorp/ametista, react, react-dom

### Community 19 - "@playwright/test"
Cohesion: 0.40
Nodes (3): @axe-core/playwright, @playwright/test, PUBLIC_ROUTES

### Community 20 - "playwright.config.ts"
Cohesion: 0.50
Nodes (4): ref_node_fs, ref_node_os, executablePath, resolveChromiumExecutable()

### Community 21 - "Paleta de Cores — Biotratos (Proporção Áurea)"
Cohesion: 0.40
Nodes (4): 1. Distribuição pela proporção áurea, 2. Cores-âncora extraídas da logo, 3. Tokens aplicados no site, Paleta de Cores — Biotratos (Proporção Áurea)

### Community 22 - "seed.mjs"
Cohesion: 0.67
Nodes (3): mongodb, loadProductsFromTs(), main()

## Knowledge Gaps
- **209 isolated node(s):** `__dirname`, `config`, `preview`, `ViaCepResponse`, `ALLOWED_CATEGORIES` (+204 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 234 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `biotratos-shop.tsx`, `types.ts`, `session.ts`, `biotratos-landing.tsx`, `pages-a11y.test.tsx`, `analytics.ts`, `package.json`?**
  _High betweenness centrality (0.236) - this node is a cross-community bridge._
- **Why does `@opalacorp/ametista` connect `biotratos-landing.tsx` to `biotratos-shop.tsx`, `types.ts`, `pages-a11y.test.tsx`, `next`, `package.json`, `skeletons.tsx`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Why does `devDependencies` connect `devDependencies` to `package.json`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **What connects `__dirname`, `config`, `preview` to the rest of the system?**
  _209 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `biotratos-shop.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06807511737089202 - nodes in this community are weakly interconnected._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07542087542087542 - nodes in this community are weakly interconnected._
- **Should `session.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10853658536585366 - nodes in this community are weakly interconnected._
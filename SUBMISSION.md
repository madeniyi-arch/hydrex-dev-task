# RWA Task Submission Notes

## Implementation Approach

I implemented the ETH price feature as a small backend service surface and connected it to the existing landing-page market card.

- Added `GET /api/eth-price` using the existing Express route/controller pattern.
- Initialized ETH/USD from Kraken when available, with a fallback seed price if the upstream request is slow or unavailable.
- Added per-request simulated ETH movement, a 6-second cache, last-updated metadata, direction tracking, and simulated 24-hour change.
- Updated the landing-page Market Trends card to poll the backend every 10 seconds and render each displayed building price as ETH plus USD.
- Reworked the legacy `MenuBar` CSS from float-based layout to responsive flex layout with consistent spacing and mobile behavior.

## Key Architectural Decisions

- The ETH quote state is held in memory because the task asks for simulated market data, not persisted historical pricing.
- The backend exposes a focused route at `/api/eth-price` instead of mixing price logic into product/property controllers.
- The frontend uses the existing CRA proxy setup and relative `/api/eth-price` calls so it works with the current dev server setup.
- Both backend and frontend include timeouts around the ETH price request path so a slow upstream provider does not block the UI.
- The Market Trends card was enhanced in place to preserve the existing page structure and visual language.

## Trade-offs

- In-memory price history resets when the backend restarts. That is acceptable for this simulation, but not for production analytics.
- The initial 24-hour change is simulated until enough in-memory history exists.
- Kraken is used as the free upstream source, with a fallback value to keep the app usable during network or provider issues.
- I kept the scope focused on the requested card and menubar rather than refactoring the broader dashboard or property pricing model.
- The repo has existing ESLint warnings for unused imports in unrelated page files; I left them unchanged to avoid unrelated churn.

## Improvements With Additional Time

- Persist ETH price snapshots in a database or cache store for real 24-hour change calculations.
- Add unit tests for the ETH price controller cache, timeout, simulation, and direction logic.
- Extract the ETH quote polling into a reusable React hook for use across property cards, detail pages, and dashboards.
- Add loading/skeleton states and richer trend visualization for the Market Trends card.
- Clean up existing unused-import lint warnings and add CI checks for build/lint/test.
- Add visual regression checks for the menubar across desktop, tablet, and mobile widths.

## Verification

Commands run:

```bash
node --check server/controllers/ethPriceController.js
node --check server/routes/ethPriceRoute.js
node --check server/app.js
npm run build
```

`npm run build` completed successfully. It reported pre-existing unused-import warnings in unrelated pages.

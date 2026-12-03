# Phase 1 foundation

Status: implementation candidate, synthetic-only. Owner approved proceeding with plan; no live source, auth, face processing, paid service or release approval inferred.

## Run locally
Node 22+ and pnpm 10.34.9:
- pnpm install --no-frozen-lockfile (bootstrap only; commit lockfile before production).
- pnpm dev
- pnpm lint && pnpm typecheck && pnpm test && pnpm build
- pnpm --filter @events-gallery/web exec playwright install chromium
- pnpm test:e2e

Static artifact: apps/web/out. No deploy workflow or provider account is configured.

## Implemented
Static Next/React/Tailwind UI; responsive nav, timeline, albums, searchable synthetic provider, native keyboard-accessible dialog, downloadable SVG fixtures, device-local favourites. Media core package exposes scoped provider contract, pagination, deterministic filters. Demo scope checks are synthetic guards, NOT production access controls. No network access to media providers. No service-worker media cache, model weights, OAuth, real images or secrets. Web manifest and SVG icon are present; standalone install/offline behavior still requires browser verification.

## Gates
CI covers lint, typecheck, units, static export, Chromium desktop/mobile Playwright and axe checks. Dependency lockfile and actual CI evidence pending first run; do not assert production readiness. Virtualized grids, worker processing, video range playback, persistent IndexedDB and real account authorization are later milestones. Only 24 illustrations are provided; load tests not yet executed. CSS tokens and native accessible controls preferred initially to reduce dependencies.

Primary policy check 2026-12-03: https://developers.google.com/photos/support/api-policy and https://developers.google.com/workspace/drive/api/guides/api-specific-auth. Drive scope experiment and approved-use decision remain mandatory before live integration. Full deep-research report remains pending. No agent or MCP activation.

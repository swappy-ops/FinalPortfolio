---
name: piny-feega-vite-coexistence
description: Fix blank white preview and script failed to load when @pinegrow/piny is in vite.config.ts of a project opened in Feega
source: Session on 2026-12-24 (FinalPortfolio-main, HTTP 500 STALE_TRANSFORM from piny:local-source-editor under Feega feega-source-map, vite.config.ts rewritten externally to re-add piny())
---

# Piny and Feega on the same Vite server

## Problem
- Feega preview is blank white and Feega offers a "Fix" prompt for `script failed to load: /src/main.tsx`.
- `curl http://127.0.0.1:<feega-port>/src/Shell.tsx` returns HTTP 500 with plugin `piny:local-source-editor` and message `Source changed during the Vite transform. Waiting for the current module.` (`STALE_TRANSFORM`).

## Root cause
- Feega's `feega-source-map` plugin injects `data-feega-src` attributes in `load()`.
- Piny's `piny:local-source-editor` `transform()` compares incoming code byte-for-byte against raw disk content. Seeing `data-feega-src`, it throws `STALE_TRANSFORM`, which it only swallows for URLs with a query string (`?t=`). Plain imports like `./Shell` return 500, so React never mounts.
- Removing `piny()` from `vite.config.ts` only works temporarily: Piny or another running agent session can re-add it.

## Fix
Wrap `piny()` in `vite.config.ts` so its `apply` returns `false` when `feega-source-map` is in `config.plugins`, and delegates to piny's original `apply` otherwise. This keeps Piny working in plain `vite` / Piny runs while leaving Feega's pipeline clean.

## Verify
- Request `/src/Shell.tsx` through Feega's dev server URL and confirm HTTP 200 with `data-feega-src` present and no `__pinyTrack`.
- Load the affected route in a real browser (desktop and phone) and check zero console errors, zero HTTP >= 400 module responses, and non-empty `#root`.
- Run `npm run build` and `npm test`.

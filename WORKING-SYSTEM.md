# Working system: FinalPortfolio

## Operating loop

Brief -> scope contract -> design authority -> build -> verify -> deploy -> handoff.

## Design authority

`Ember and Ink` is the single design authority. Machine readable tokens live in `visual-language.json`. Visual rules live in `REDESIGN-NOTES.md`, `src/site/site.css`, and `src/styles.css`.

## Scope contract

Before editing, write one line for each:

- **Change:** the one surface being changed.
- **Untouched:** the surfaces that must not change.
- **Evidence:** the screenshot, test, or live URL that will prove it.

## Motion

- Respect `prefers-reduced-motion`.
- Keep film grain and the ember wash.
- Do not apply generic motion rules to the ambient world.

## Verification

Run:

```bash
npm run build
npm test
```

Then check desktop, mobile, overflow, console errors, keyboard focus, and reduced motion.

## Deploy checklist

1. Commit with a clear subject.
2. Push.
3. Wait for the host run.
4. Fetch the live URL.
5. Screenshot the deployed build.
6. Report the commit hash and live URL.

Commit by default. Push when told.

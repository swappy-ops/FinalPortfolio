# AGENTS.md

## Design authority

`Ember and Ink` is the single design authority. Machine readable tokens live in `visual-language.json`. Visual rules live in `REDESIGN-NOTES.md`, `src/site/site.css`, and `src/styles.css`.

## Rules

- Read the design authority before UI or motion work.
- Do not redesign without an explicit request.
- Keep the existing structure, palette, type, and motion grammar unless asked otherwise.
- Respect `prefers-reduced-motion`.
- No em dashes. No emojis. Exact identifiers. No unverified claims.
- Commit by default. Push only when told.

## Verification

Run `npm run build` and `npm test`. Then check desktop, mobile, overflow, console errors, keyboard focus, and reduced motion.

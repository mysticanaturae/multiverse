# BLINKITA MULTIVERSE™ — Modular Migration v1

## Structure

- `index.html` — page structure and content only
- `css/styles.css` — existing application visual system
- `css/intro.css` — Galactic Butterfly intro journey layer
- `js/app.js` — Firebase + core UI/application logic
- `js/creator-space.js` — Creator Space overlay
- `js/creator-access.js` — create/return/access logic
- `js/intro.js` — intro journey controller
- `data/tzolkin.js` — Tzolk'in names, descriptions and 260-position calendar logic

## Important architecture decision

The source application is vanilla HTML/CSS/JavaScript with Firebase, not React. Therefore this migration intentionally uses `.js`, not `.jsx`. Introducing JSX now would require a React/build pipeline (for example Vite) and would create unnecessary risk while the current live logic is still being stabilized.

## Intro journey

The intro appears before the existing application for a new visitor. It is stored in `localStorage`, so returning users do not have to repeat it. For testing, open the page with `?intro=1`.

The journey is:

TIME → SELF → CREATOR → 260 → MEETING → GALACTIC BUTTERFLY → LIVING WORLD → MULTIVERSE → ENTRY

## Forensic findings preserved/fixed during migration

1. The original file was 3,904 lines and combined HTML, three CSS blocks, Firebase, calendar data, UI logic, Creator Space and access logic in one document.
2. The final `creatorAccessJS` block was not closed with `</script>`; the matrix markup had therefore ended up inside the JavaScript block. The migration restores the matrix as real HTML.
3. Tzolk'in data and calendar logic are now isolated in `data/tzolkin.js` so future changes to the visual/application layer do not touch the calendar definitions.
4. The existing 260-portal butterfly architecture is retained.
5. The existing right-wing 10-position offset is retained exactly as found in the source.
6. The Firebase web configuration remains in the client because the current application depends on Firebase. Firebase database/security rules still need a separate security audit before production hardening.

## Next recommended modules

- `js/membership.js` — Basic / Advanced / Premium / VIP entitlement logic
- `js/multiverse.js` — creator/world relationships and collective state
- `js/memory.js` — Living Memory
- `js/oracle.js` — Living Oracle
- `js/intelligence.js` — Living Intelligence
- `css/dashboard.css` — dashboard-only styling
- `css/butterfly.css` — butterfly-only styling

Keep each new feature isolated rather than adding more code to `app.js`.

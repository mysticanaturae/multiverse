# BLINKITA MULTIVERSE™ — Modular Migration v1

## Application structure

- `index.html` — page structure and content
- `css/` — application, intro, Creator Space, and shared-profile styling
- `js/app.js` — 260-portal butterfly, public Creator directory, registration UI
- `js/creator-access.js` — authenticated return, duplicate checks, and legacy-claim flow
- `js/creator-space.js` — Creator Space interface and server-verified session restore
- `js/shared-profile.js` — read-only connection to the MY STAR ORIGIN birth profile
- `js/younique-auth.js` / `js/younique-config.js` — shared BLINKITA Supabase authentication
- `data/tzolkin.js` — Tzolk'in names, descriptions, and 260-position calendar logic
- `api/creator/` — server-side Creator registration, public directory, legacy claim, and claim preview
- `api/health/firebase.js` — server-side Firebase connectivity diagnostic

## Architecture decisions

The source application is vanilla HTML/CSS/JavaScript, not React. This migration intentionally keeps the existing stack and avoids introducing a build pipeline while the live application is being stabilized.

Creator identity is authenticated through the shared BLINKITA Supabase session. Server-side Vercel API handlers validate that session and access Firebase Realtime Database using the service-account secret stored in Vercel environment variables.

Private Creator identity and birth data are stored under `privateUsers/<supabase-user-id>`. Approved directory fields are stored under `publicUsers/<creator-id>`. The legacy `users` path remains available for the staged migration and must not be deleted during this work.

The browser must not contain the Firebase service-account key or directly read private Creator records. Do not apply the proposed Firebase rules until the Preview test plan passes and all other applications using this Firebase project have been checked.

## Shared MY STAR ORIGIN profile

When a visitor connects a BLINKITA account, `js/shared-profile.js` requests the read-only birth profile from the MY STAR ORIGIN API. If a valid profile exists, the name and birth date are populated and locked in the Multiverse form. The visitor can still use manual entry when no shared birth profile is available.

## Membership boundary

The current Multiverse code reuses the shared BLINKITA Supabase login and preserves a selected `BASIC`, `ADVANCED`, `PREMIUM`, or `VIP` plan in the login/registration redirect. This is only a navigation handoff. It does not read or validate an active membership, payment status, renewal date, or feature entitlement. No paid-feature access may be granted from the `plan` query string, Creator identity, or browser storage. Before introducing paid features, connect a server-verified entitlement check to the authoritative BLINKITA membership source and define the fallback behavior for expired, pending, or cancelled memberships.

## Intro journey

The intro appears before the existing application for a new visitor. It is stored in `localStorage`, so returning users do not have to repeat it. For testing, open the page with `?intro=1`.

The journey is:

TIME → SELF → CREATOR → 260 → MEETING → GALACTIC BUTTERFLY → LIVING WORLD → MULTIVERSE → ENTRY

## Preserved application behavior

1. The original file was 3,904 lines and combined HTML, CSS, Firebase, calendar data, UI logic, and Creator Space in one document.
2. The final original `creatorAccessJS` block was not closed with `</script>`; the matrix markup had therefore ended up inside the JavaScript block. The migration restores the matrix as real HTML.
3. Tzolk'in data and calendar logic are isolated in `data/tzolkin.js`.
4. The existing 260-portal butterfly architecture is retained.
5. The existing right-wing 10-position offset is retained exactly as found in the source.

## Next recommended modules

- `js/membership.js` — Basic / Advanced / Premium / VIP entitlement logic
- `js/multiverse.js` — creator/world relationships and collective state
- `js/memory.js` — Living Memory
- `js/oracle.js` — Living Oracle
- `js/intelligence.js` — Living Intelligence
- `css/dashboard.css` — dashboard-only styling
- `css/butterfly.css` — butterfly-only styling

Keep each new feature isolated rather than adding more code to `app.js`.

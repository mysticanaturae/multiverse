# Multiverse Firebase rules — target after migration

Do not paste these rules into Firebase yet. Apply them only after the Multiverse Preview deployment has passed the registration, directory, legacy-claim, and Creator Space return tests, and after confirming that no other application sharing this Firebase project depends on direct client access to these paths.

The current Multiverse browser code no longer initializes the Firebase client SDK. Reads and writes for Creator records are routed through authenticated Vercel API handlers using the server-side service account.

## Proposed path-specific rules

```json
{
  "rules": {
    "users": {
      ".read": false,
      ".write": false
    },
    "publicUsers": {
      ".read": true,
      ".write": false
    },
    "privateUsers": {
      ".read": false,
      ".write": false
    }
  }
}
```

## Why

- `/users` contains legacy Creator records with email addresses and birth dates. Direct client reads and writes must be closed.
- `/publicUsers` contains only approved directory fields. Public read can remain available if another client needs it; Multiverse itself reads it through the server API.
- `/privateUsers` contains account-linked Creator data. It must be server-only; no browser client needs direct access.
- Firebase service-account access from the Vercel API bypasses Realtime Database Security Rules. Keep the service-account JSON in Vercel Preview/Production environment variables only; never put it in browser code or Git.

## Required checks before applying

1. Confirm Preview deployment is using the intended service-account secret and Firebase project.
2. Confirm public directory displays legacy and newly registered Creator profiles.
3. Confirm one legacy record can be claimed by the matching verified BLINKITA account.
4. Confirm a second claim is idempotent and does not create duplicate public records.
5. Confirm a new Creator registration writes the public and private records.
6. Confirm Creator Space refuses a missing or mismatched BLINKITA session.
7. Check whether any separate app uses `/users`, `/publicUsers`, or `/privateUsers` directly.

Do not delete legacy `/users` records as part of applying rules. Keep a recoverable backup and plan a separate, verified cleanup after the claim/migration process is complete.

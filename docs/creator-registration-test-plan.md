# Multiverse Creator security and registration test plan

Run this checklist against a Vercel Preview deployment for the branch
`feature/multiverse-shared-profile`. Do not apply production Firebase rules until
all checks pass and every other app using this Firebase project has been reviewed.

## Tzolk'in calculation regression vectors

The browser and server calculations must use Traditional Maya Tzolk'in,
GMT 584283, with the anchor `2026-10-10 = Kin 1`.

| Birth date | Expected Kin |
| --- | ---: |
| 2012-12-21 | 160 |
| 2026-10-10 | 1 |
| 2026-10-11 | 2 |
| 2027-06-26 | 260 |
| 2027-06-27 | 1 |

Invalid dates such as `2027-02-30` must be rejected by the server.

## Shared MY STAR ORIGIN profile

- [ ] MY STAR ORIGIN profile API accepts requests from `https://multiverse.blinkita.com` and rejects unauthorised origins.
- [ ] Request without a BLINKITA access token returns HTTP 401 and no profile data.
- [ ] Authenticated request returns only the signed-in user's latest saved natal profile.
- [ ] A valid shared birth date is populated and locked in the Multiverse form.
- [ ] If no saved MY STAR ORIGIN profile exists, manual entry remains available.
- [ ] If profile loading fails, manual entry remains available and the error is visible.
- [ ] Signing out clearly explains that the shared BLINKITA session and Creator Space access are also ended.
- [ ] Manual name and birth-date values entered before linking are restored after sign-out.
- [ ] Birth data remains stored in MY STAR ORIGIN after signing out of Multiverse.

## BLINKITA membership handoff

- [ ] Login and registration preserve the selected `BASIC` plan query.
- [ ] Login and registration preserve the selected `ADVANCED` plan query.
- [ ] Login and registration preserve the selected `PREMIUM` plan query.
- [ ] Login and registration preserve the selected `VIP` plan query.
- [ ] Unknown plan values are not forwarded.
- [ ] Creator identity/session validation is not treated as proof of paid membership.
- [ ] A `?plan=PREMIUM` or other plan query alone grants no paid feature.
- [ ] A signed-in user with no active membership cannot access any future paid-only endpoint or data by editing query parameters or localStorage.
- [ ] Pending, expired, cancelled, or unknown membership states fail closed until the authoritative membership service confirms access.
- [ ] Any future paid-feature gate verifies the current membership server-side; it must not trust a browser query parameter or localStorage.

## Registration and identity

- [ ] Logged-out visitor cannot create a Creator.
- [ ] Unconfirmed BLINKITA email cannot create or claim a Creator.
- [ ] Form email must match the authenticated BLINKITA account.
- [ ] Missing privacy consent is rejected server-side.
- [ ] New Creator is written to `privateUsers/<supabase-user-id>` and `publicUsers/<creator-id>`.
- [ ] Private record contains email, birth date, BLINKITA UID, consent timestamp.
- [ ] Public record contains only name, Kin, Tzolk'in metadata, and creation date.
- [ ] Repeating registration does not create a second Creator.
- [ ] Two simultaneous registration requests cannot overwrite each other's Creator identity.

## Legacy claim and Creator Space

- [ ] One matching legacy record can be claimed by its verified BLINKITA email.
- [ ] Multiple unclaimed legacy matches are not auto-selected.
- [ ] A previously claimed private profile remains accessible even if duplicate legacy records exist.
- [ ] Repeating claim synchronizes the public profile without creating another private profile.
- [ ] A different BLINKITA UID cannot read or claim another user's private profile.
- [ ] Editing localStorage Creator ID or Kin does not grant access.
- [ ] Direct visit to `/creator-space` without a valid session redirects to the public page.
- [ ] Direct visit to `/creator-space` with a valid session completes the server-side claim before opening the space, including migration of a matching legacy record.
- [ ] A valid session opens only the Creator ID linked to that authenticated user.

## Public directory and privacy

- [ ] Public directory includes legacy and new public Creator profiles.
- [ ] API response never includes email, birth date, Supabase UID, or consent timestamp.
- [ ] Browser no longer loads Firebase SDK or reads `/users` directly.
- [ ] Creator names and all 260 portal numbers remain visible.
- [ ] Existing legacy records remain unchanged.

## Firebase rules cutover

Only after the checks above pass, review every application connected to the same
Firebase Realtime Database. Then apply the target rules in
`firebase-rules-multiverse-target.md` and repeat the public directory,
registration, claim, and Creator Space tests.

Do not delete `/users` as part of the rules cutover. Back up and clean up legacy
records only as a separate, verified operation.

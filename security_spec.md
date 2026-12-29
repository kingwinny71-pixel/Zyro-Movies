# ZYRO MOVIES — Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Admin Authority Isolation**: Only verified bootstrap admin (`kingwinny71@gmail.com` with `email_verified == true`) or a UID present in `/admins/{uid}` holds administrator authority. Users can never write to `/admins` unless already a verified admin.
2. **No Self-Assigned Roles on Profiles**: `/users/{userId}` strictly forbids `role` or `isAdmin` fields via `hasOnly()`. Only the owning user or an admin can read a profile (`PII Isolation`).
3. **Catalog Publication Gate**: Unauthenticated and standard users can only read `/movies/{movieId}` documents where `published == true`. Only admins may create, edit, or delete movies or categories.
4. **Strict Watchlist Ownership & Referential Integrity**: Every `/watchlists/{entryId}` entry must belong to `request.auth.uid`, match `{uid}_{movieId}`, reference an existing `/movies/{movieId}` document, and use `request.time` for `addedAt`.
5. **Strict Watch History Ownership & Temporal Integrity**: Every `/watchHistory/{entryId}` entry must belong to `request.auth.uid`, match `{uid}_{movieId}`, keep `progressSeconds >= 0` and bounded by `<= 86400`, reference an existing movie, and enforce `lastWatchedAt == request.time`.
6. **Key & Size Hardening**: Every document ID matches `^[a-zA-Z0-9_\-]+$` (max 128 chars). Every string field enforces strict `.size()` bounds. Arrays (`categories`) are capped at `<= 6` items with element type guard.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Identity Spoofing on Profile Create**: Non-admin attempts to create `/users/victimUid` while authenticated as `attackerUid`.
2. **Shadow Field / Role Escalation on Profile Create**: User creates `/users/myUid` including `"isAdmin": true` or `"role": "admin"`.
3. **PII Leak (Read Another User)**: Authenticated user A runs `get` on `/users/userB`.
4. **PII Scraping (List All Users)**: Authenticated non-admin runs `list` on `/users`.
5. **Unverified Admin Email Spoof**: Caller sets `email: "kingwinny71@gmail.com"` with `email_verified: false` and tries to create `/movies/spoofed`.
6. **Standard User Movie Creation**: Verified non-admin user tries to create `/movies/fake-movie`.
7. **Unpublished Movie Read**: Standard user attempts `get` on `/movies/draft-movie` where `published: false`.
8. **Shadow Field on Movie Update**: Admin updates `/movies/eclipse` adding an unknown key `"secretFlag": true`.
9. **Value Poisoning on Movie Update**: Admin updates `/movies/eclipse` setting `description` to a 5,000-character string or `releaseYear` to `"2026"` (string instead of integer).
10. **Watchlist Spoofing**: User A tries to create `/watchlists/userB_eclipse` with `userId: "userB"`.
11. **Watchlist Orphan Record**: User A tries to create `/watchlists/userA_nonexistent` referencing a missing movie ID.
12. **Client-Side Timestamp Forgery**: User A creates `/watchHistory/userA_eclipse` with a backdated client timestamp instead of `serverTimestamp()`.

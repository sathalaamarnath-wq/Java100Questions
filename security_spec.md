# JVMPrep Firestore Security Specification

## 1. Data Invariants
1. **Strict Owner Isolation**: A `UserProfile` at `/users/{userId}` can only be read, created, updated, or deleted by the verified authenticated user whose `request.auth.uid == userId`. Listing `/users` is globally denied to prevent user enumeration.
2. **Master Gate Relational Sync**: A `ProgressItem` at `/users/{userId}/progress/{itemId}` cannot be read, listed, created, updated, or deleted unless the parent `/users/{userId}` document exists and belongs to `request.auth.uid`.
3. **Immutable Identity & Timestamps**: `uid`, `userId`, `itemId`, `kind`, `conceptId`, and `createdAt` are immutable after creation. All `createdAt` (on create) and `updatedAt` (on create and update) fields MUST strictly equal `request.time`.
4. **Volumetric & Schema Strictness**: No undeclared/shadow keys are permitted (`hasOnly`). Every string field enforces strict `.size()` caps matching `firebase-blueprint.json` (`displayName <= 100`, `notes <= 4000`, `userCode <= 8000`, IDs `<= 128` matching `^[a-zA-Z0-9_-]+$`).
5. **Verified Account Enforcement**: All write operations require `request.auth.token.email_verified == true`.
6. **Secure List Queries**: Listing `/users/{userId}/progress` explicitly checks `resource.data.userId == request.auth.uid` on the server side so the client cannot bypass scoping.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Identity Spoofing on User Create**: Creating `/users/victim_uid` while signed in as `attacker_uid`.
2. **Cross-User Profile Read**: Reading `/users/victim_uid` as `attacker_uid`.
3. **User Enumeration**: Listing `/users` collection as an authenticated user.
4. **Shadow Field Injection on Profile Create**: Adding `isAdmin: true` to `/users/{uid}`.
5. **Unverified Email Write**: Creating `/users/{uid}` when `email_verified` is `false`.
6. **Client Timestamp Forgery**: Setting `createdAt` to a backdated client timestamp instead of `request.time`.
7. **Orphaned Progress Write**: Creating `/users/{uid}/progress/core-001` when `/users/{uid}` does not exist.
8. **Progress Identity Spoofing**: Creating `/users/{uid}/progress/core-001` with `userId: "victim_uid"`.
9. **ID Poisoning**: Attempting to write `/users/{uid}/progress/` with a 200-char invalid ID containing spaces/symbols.
10. **Value Poisoning / Denial of Wallet**: Updating `notes` with a 5000-character string (exceeding 4000 limit) or wrong type (number).
11. **Immutable Field Mutation**: Updating `itemId`, `kind`, `conceptId`, or `createdAt` on an existing progress document.
12. **Shadow Key Update**: Updating a progress item while smuggling an extra key `scoreOverride: 999`.

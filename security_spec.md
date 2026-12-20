# ShotScript Studio — Firestore Security Specification

## 1. Access Control Model (Strict Single-Owner Isolation)
- All persistent data lives under `/users/{userId}/...`.
- Unauthenticated visitors operate strictly in local browser memory (`localStorage` + built-in *Locker* dataset) and have **zero** read/write access to Firestore.
- Authenticated users MUST have `request.auth != null` and `request.auth.token.email_verified == true`.
- A user may only read, create, update, or delete documents where path `{userId} == request.auth.uid` AND document `ownerId == request.auth.uid`.
- Default catch-all denies all unmatched paths (`match /{document=**} { allow read, write: if false; }`).

## 2. Collection Rules & Action Contracts
1. `/users/{userId}`
   - `get`: owner only. (`list` denied to prevent user enumeration).
   - `create`: owner only, valid schema, `ownerId == userId`, `createdAt == request.time`, `updatedAt == request.time`.
   - `update`: owner only, only `displayName` and `updatedAt` may change (`affectedKeys().hasOnly(['displayName', 'updatedAt'])`), `updatedAt == request.time`, `ownerId` and `createdAt` immutable.
   - `delete`: owner only.
2. `/users/{userId}/folders/{folderId}`
   - `read` (`get`, `list`): owner only; client queries bounded with `limit(50)`.
   - `create`: owner only, `isValidId(folderId)`, `id == folderId`, `ownerId == userId`, `name` 1..80 chars, `accent` in allowlist, `createdAt == request.time`, `updatedAt == request.time`.
   - `update`: owner only, only `name`, `accent`, `updatedAt` may change, `updatedAt == request.time`, `id`/`ownerId`/`createdAt` immutable.
   - `delete`: owner only.
3. `/users/{userId}/packages/{packageId}`
   - `read` (`get`, `list`): owner only; client queries bounded with `limit(50)`.
   - `create`: owner only, `isValidId(packageId)`, `id == packageId`, `ownerId == userId`, `videoTitle` 1..200 chars, `sourceUrl` <= 1000 chars, `folderId` <= 128 chars, `shotCount` 0..500, `approvedCount` 0..500, `highRiskCount` 0..500, `payloadJson` 2..450000 chars, `createdAt == request.time`, `updatedAt == request.time`.
   - `update`: owner only, only `folderId`, `videoTitle`, `sourceUrl`, `shotCount`, `approvedCount`, `highRiskCount`, `payloadJson`, `updatedAt` may change, `updatedAt == request.time`, `id`/`ownerId`/`createdAt` immutable.
   - `delete`: owner only.
4. `/users/{userId}/packages/{packageId}/revisions/{revisionId}`
   - `read` (`get`, `list`): owner only; client queries bounded with `limit(30)`.
   - `create`: owner only, `isValidId(revisionId)`, `id == revisionId`, `ownerId == userId`, `packageId == path packageId`, `label` 1..120 chars, `shotCount` 0..500, `payloadJson` 2..450000 chars, `createdAt == request.time`.
   - `update`: **DENIED** (revisions are immutable snapshots).
   - `delete`: owner only.
5. `/users/{userId}/favorites/{favoriteId}`
   - `read` (`get`, `list`): owner only; client queries bounded with `limit(100)`.
   - `create`: owner only, `isValidId(favoriteId)`, `id == favoriteId`, `ownerId == userId`, `category` in `['prompt', 'camera', 'lighting', 'style']`, `title` 1..140 chars, `content` 1..4000 chars, `sourceVideoTitle` <= 200 chars, `shotNumber` 0..500, `createdAt == request.time`.
   - `update`: **DENIED** (favorites are created or deleted cleanly).
   - `delete`: owner only.

## 3. Red Team Attack Matrix
- Unauthenticated read/write to any path → DENIED.
- Authenticated user A reading/writing user B's folders, packages, revisions, or favorites → DENIED (`uid != userId`).
- Spoofing `ownerId` inside payload to user B while writing under user A → DENIED (`data.ownerId == userId`).
- Injecting arbitrary undocumented keys or oversized blobs (>450KB) → DENIED (`keys().hasOnly(...)` & `.size() <= 450000`).
- Backdating `createdAt` or `updatedAt` timestamps → DENIED (`== request.time`).
- Mutating immutable revision snapshots → DENIED (`allow update: if false`).
- Listing `/users` collection to harvest emails → DENIED (`allow list: if false` on `/users/{userId}`).

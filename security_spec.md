# Security Specification — La Tiama: sector I

## 1. Data Invariants
1. **Identity Integrity:** `/users/{userId}` and `/users/{userId}/private/info` can only be created/updated by the verified owner (`request.auth.uid == userId` and `email_verified == true`). `/comments/{commentId}` can only be created when `isVerifiedUser()` and `incoming().authorUid == request.auth.uid`.
2. **PII Isolation:** `email` and `emailVerified` are strictly isolated in `/users/{userId}/private/info`, never stored in `/users/{userId}`, `/comments/{commentId}`, or `/stats/community`.
3. **Immutable Ownership, Content & Creation Time:** `uid`, `authorUid`, `authorName`, `authorRole`, `avatarId`, `parentId`, `message`, and `createdAt` cannot change after creation; `createdAt`/`updatedAt` must equal `request.time`.
4. **Strict Field Boundaries & Reply Integrity:** Strings are bounded (`displayName`/`authorName` 1..60, `role`/`authorRole` 1..60, `avatarId` `^(std|vip)-[0-9]{2}$`, `parentId` 0..128, `message` 1..500); replies with non-empty `parentId` must reference an existing parent document in `/comments/{parentId}`.
5. **Isolated Per-User Reactions:** On `/comments/{commentId}` updates, users may ONLY modify their own `request.auth.uid` key inside the `reactions` map (`'love' | 'dislike' | 'sad'`, or removal), bounded to `size() <= 300`, never altering any other user's reaction or the message content.
6. **Atomic Community Counter (`/stats/community`):** Only `get` on `statId == 'community'` is readable (`list` denied). `registeredCount` can only increase by `+1` atomically when `!exists(/users/uid) && existsAfter(/users/uid)` (or initialize to `1` on creation) and decrease by `-1` atomically when `exists(/users/uid) && !existsAfter(/users/uid)`.
7. **Bounded Queries & Moderation:** `/users` list queries remain denied; `/comments` list queries require `isVerifiedUser()` and `request.query.limit <= 50`; comment deletion is restricted to comment author or verified admin (`ysamarycsv@gmail.com`).

## 2. "Dirty Dozen" Adversarial Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated write or reaction update to `/users/uid1`, `/comments/c1`, or `/stats/community`.
2. Unverified account (`email_verified == false`) creating a comment or updating `/stats/community`.
3. Spoofed `authorUid` (`authorUid: "victimUid"`) in `/comments/c1`.
4. Shadow field injection (`isAdmin: true`) during create or update on `/users`, `/comments`, or `/stats`.
5. Reply pointing to a non-existent `parentId: "ghostParent123"`.
6. Modifying another user's reaction (`reactions["otherUid"] = "love"`).
7. Setting an invalid reaction type (`reactions[uid] = "spam"`).
8. Inflating `/stats/community.registeredCount` by `+100` or without an atomic `/users/{uid}` create/delete.
9. Creating a comment with pre-populated `reactions` from other users (`reactions.size() > 0`).
10. Client-forged `createdAt` or `updatedAt` timestamp not equal to `request.time`.
11. Unbounded `list` query on `/comments` without `limit <= 50`, or `list` on `/stats`.
12. Non-owner attempting to delete `/comments/c1` without verified admin status.

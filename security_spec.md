# Security Specification — La Tiama: sector I

## 1. Data Invariants
1. **Identity Integrity, 30-Day Username Cooldown & Presence:** `/users/{userId}` and `/users/{userId}/private/info` can only be created by the verified owner (`request.auth.uid == userId` and `email_verified == true`), and updated by the owner or verified admins (`ysamarycsv@gmail.com` and `seccion41401psicologiasocial@gmail.com`). Changing `displayName` requires setting `nameUpdatedAt == request.time` and at least `30 days` (`duration.value(30, 'd')`) since the previous `nameUpdatedAt`. Presence fields (`isOnline: bool`, `lastSeenAt: request.time`) are strictly type- and timestamp-validated. `/comments/{commentId}` can only be created or reacted to when `isEmailRegisteredUser()` (`email_verified == true && (sign_in_provider == 'password' || isAdmin())`) and `incoming().authorUid == request.auth.uid` — Google-only quick-login accounts can read the Forum but cannot post, reply, or react.
2. **PII Isolation:** `email` and `emailVerified` are strictly isolated in `/users/{userId}/private/info`, never stored in `/users/{userId}`, `/comments/{commentId}`, or `/stats/community`.
3. **Immutable Ownership, Content & Creation Time:** `uid`, `authorUid`, `authorName`, `authorRole`, `avatarId`, `parentId`, `message`, and `createdAt` cannot change after creation; `createdAt`/`updatedAt` must equal `request.time`.
4. **Strict Field Boundaries & Reply Integrity:** Strings are bounded (`displayName`/`authorName` 1..60, `role`/`authorRole` 1..60, `avatarId` `^(std|vip)-[0-9]{2}$`, `parentId` 0..128, `message` 1..500); replies with non-empty `parentId` must reference an existing parent document in `/comments/{parentId}`.
5. **Isolated Per-User Reactions:** On `/comments/{commentId}` updates, eligible registered users (`isEmailRegisteredUser()`) may ONLY modify their own `request.auth.uid` key inside the `reactions` map (`'love' | 'dislike' | 'sad'`, or removal), bounded to `size() <= 300`, never altering any other user's reaction or the message content.
6. **Atomic Community Counter (`/stats/community`):** Only `get` on `statId == 'community'` is readable by signed-in users (`list` denied), and the UI surfaces registered count and online status strictly to verified admins (`ysamarycsv@gmail.com` and `seccion41401psicologiasocial@gmail.com`). Regular users may only increase `registeredCount` by `+1` atomically when `!exists(/users/uid) && existsAfter(/users/uid)` (or initialize to `1` on creation) and decrease by `-1` atomically when `exists(/users/uid) && !existsAfter(/users/uid)`. Verified admins may reconcile `registeredCount` when cleaning test profiles.
7. **Bounded Queries & Moderation:** `/users` list queries are strictly restricted to `isAdmin()` with `request.query.limit <= 50`; `/comments` list queries require `isVerifiedUser()` and `request.query.limit <= 50`; comment and test-member deletion is restricted to owner or verified admins.

## 2. "Dirty Dozen" Adversarial Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated write or reaction update to `/users/uid1`, `/comments/c1`, or `/stats/community`.
2. Unverified account (`email_verified == false`) or non-admin Google-only account (`sign_in_provider == 'google.com'`) creating/replying/reacting on `/comments/c1`.
3. Spoofed `authorUid` (`authorUid: "victimUid"`) in `/comments/c1`.
4. Shadow field injection (`isAdmin: true`) during create or update on `/users`, `/comments`, or `/stats`.
5. Reply pointing to a non-existent `parentId: "ghostParent123"`.
6. Modifying another user's reaction (`reactions["otherUid"] = "love"`).
7. Setting an invalid reaction type (`reactions[uid] = "spam"`).
8. Inflating `/stats/community.registeredCount` by `+100` or without an atomic `/users/{uid}` create/delete.
9. Creating a comment with pre-populated `reactions` from other users (`reactions.size() > 0`).
10. Client-forged `createdAt`, `updatedAt`, or `nameUpdatedAt` timestamp not equal to `request.time`.
11. Changing `displayName` on `/users/uid1` before 30 days have elapsed since `nameUpdatedAt` (or omitting `nameUpdatedAt == request.time`).
12. Non-owner attempting to delete `/comments/c1` without verified admin status.

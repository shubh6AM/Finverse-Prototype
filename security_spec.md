# FINVERSE Firestore Security Specification

## 1. Data Invariants
1. **Identity & PII Isolation**: User PII (`email`) is strictly isolated in `/users/{userId}/private/info` and readable/writable only by `isOwner(userId)` or `isAdmin()`. Leaderboard entries in `/leaderboard/{userId}` contain zero PII.
2. **Verified Email Mandate**: All write operations require `request.auth != null && request.auth.token.email_verified == true`.
3. **Immutable Ownership & Timestamps**: `userId`, `authorId`, and `createdAt` cannot be modified after creation. `createdAt == request.time` on create; `updatedAt == request.time` on update.
4. **Role-Based Admin Separation**: Users cannot grant themselves admin privileges in `/admins/{userId}` or `/users/{userId}`. Admin checks verify `exists(/databases/$(database)/documents/admins/$(request.auth.uid))` or verified bootstrapped admin email `sp39116@gmail.com`.
5. **Action-Based Updates & Strict Keys**: Every create enforces `keys().hasAll(...) && keys().hasOnly(...)`. Every update uses `affectedKeys().hasOnly(...)` combined with `isValid[Entity](incoming())`.
6. **Terminal Certificate Immutability**: Once issued, certificates under `/users/{userId}/certificates/{certId}` cannot be altered by non-admins.
7. **Published Curriculum Gating**: Non-admins can only read `curriculum_items` where `status == 'published'`. Draft/review/archived items are admin-only.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Identity Spoofing on Profile Create**: User A writes `/users/userB` with `userId: "userB"`.
2. **Shadow Field Injection on Profile**: User A creates `/users/userA` with extra field `isAdmin: true`.
3. **Unverified Email Write**: User with `email_verified: false` attempts to create `/community_posts/post1`.
4. **Admin Escalation**: Non-admin user attempts to create `/admins/{uid}`.
5. **PII Leak Attempt**: User A attempts `get` on `/users/userB/private/info`.
6. **Client Timestamp Forgery**: User A creates `/users/userA/progress/lesson1` with `updatedAt` set to a past ISO string instead of server timestamp.
7. **ID Poisoning**: User A attempts to write `/community_posts/<200-char-invalid-id!@#>` violating `isValidId()`.
8. **Value Poisoning on Upvote**: User A updates `/community_posts/post1` setting `upvotes: 999999` or changing `authorId`.
9. **Draft Curriculum Leak**: Non-admin queries `/curriculum_items` with `status == 'draft'`.
10. **Certificate Forgery Update**: User A attempts to update `/users/userA/certificates/cert1` to change `courseTitle`.
11. **Oversized String DoS**: User A attempts to write a 50KB `notes` string into `/users/userA/progress/l1` (max 4000).
12. **Blanket List Scrape**: User A attempts to list `/users` without owning documents.

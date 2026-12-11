# Harborwell Firestore Security Specification

## 1. Data Invariants
1. **Strict Owner Isolation**: Every document in `/users/{userId}` and all subcollections (`assessments`, `actionItems`, `checkIns`, `reflections`, `goals`, `reminders`) can only be read, listed, created, updated, or deleted by the authenticated, email-verified user whose `request.auth.uid` matches `{userId}` and `resource.data.ownerId` / `incoming().ownerId`.
2. **Master Gate**: No subcollection record (`assessments`, `actionItems`, `checkIns`, `reflections`, `goals`, `reminders`) may be created unless the parent `/users/{userId}` profile document exists (`exists(/databases/$(database)/documents/users/$(userId))`).
3. **Immutable Ownership & Timestamps**: `uid`, `ownerId`, and `createdAt` cannot be modified after creation. Server-enforced timestamps (`request.time`) are mandatory on `createdAt` and `updatedAt`.
4. **Strict Payload Boundaries**: All strings have bounded `.size()` limits, arrays (`activeAreas`, `removedAreas`, `selectedGoals`) are capped at `<= 10` items with element type guards, numeric ratings are clamped (`1..5`, `timesCompleted >= 0 && <= 100000`), and shadow/unknown keys are blocked via `hasOnly`.
5. **No Blanket Reads or Client-Delegated Queries**: `allow list` explicitly checks `resource.data.ownerId == request.auth.uid`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return `PERMISSION_DENIED`)
1. **Cross-User Profile Read**: User B attempts `get` on `/users/userA`.
2. **Cross-User Subcollection List**: User B attempts `list` on `/users/userA/checkIns`.
3. **Unverified Email Write**: User A with `email_verified: false` attempts `create` on `/users/userA`.
4. **Identity Spoofing on Profile Create**: User A attempts `create` on `/users/userA` with `uid: "userB"`.
5. **Identity Spoofing on Subcollection Create**: User A attempts `create` on `/users/userA/assessments/a1` with `ownerId: "userB"`.
6. **Shadow Field Injection**: User A attempts `create` on `/users/userA` with extra field `isAdmin: true`.
7. **Orphan Subcollection Write**: User A attempts `create` on `/users/userA/goals/g1` before `/users/userA` exists.
8. **Client-Spoofed Timestamp**: User A attempts `create` on `/users/userA/checkIns/c1` with a past client timestamp instead of `request.time`.
9. **Immutable `createdAt` Tampering**: User A attempts `update` on `/users/userA/actionItems/item1` modifying `createdAt`.
10. **ID Poisoning**: User A attempts `create` on `/users/userA/goals/${'a'.repeat(200)}` or invalid characters `../admin`.
11. **Oversized Array / Resource Exhaustion**: User A attempts `create` on `/users/userA/assessments/a1` with 25 `activeAreas` or a 50KB `personalNote`.
12. **Out-of-Range Mood Rating / Value Poisoning**: User A attempts `create` on `/users/userA/checkIns/c1` with `moodRating: 999` or string `"great"`.

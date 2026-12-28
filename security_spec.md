# Security Specification — Li's exam prep

## 1. Data Invariants
1. **Strict Single-Owner Isolation**: Every user document lives under `/users/{userId}/...`. Only the authenticated owner (`request.auth.uid == userId`) can read or list documents in their namespace. Write operations additionally require `request.auth.token.email_verified == true`.
2. **No Cross-User PII Leaks**: Profile documents (`/users/{userId}/profile/info`) containing `email` and `displayName` are strictly private to the owner.
3. **Referential Integrity on Create**: Materials, flashcard decks, mock exams, and exam attempts must reference an existing parent course document belonging to the same user (`exists(/databases/$(database)/documents/users/$(userId)/courses/$(incoming().courseId))`). Flashcard decks must reference an existing material document; exam attempts must reference an existing mock exam document.
4. **Immutable Ownership & Timestamps**: `ownerId` and `createdAt` can never be mutated after creation. `createdAt` and `updatedAt` must strictly equal `request.time`.
5. **Terminal State Locking**: Completed `examAttempts` (`status == 'completed'`) are immutable (`allow update: if false`). Owners may delete historical attempts if desired.
6. **Bounded Payloads & Strict Allowlists**: Every string enforces `size()` matching `firebase-blueprint.json` `maxLength`; every list enforces `size() <= MAX` plus first-element type checks; every `create` enforces `hasAll` + `hasOnly`; every `update` is wrapped in `isValid[Entity](incoming())` and uses named action branches with `affectedKeys().hasOnly(...)`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Cross-user Read**: User A attempts `GET /users/userB/courses/GES107` -> `PERMISSION_DENIED`.
2. **Cross-user List**: User A attempts `LIST /users/userB/materials` -> `PERMISSION_DENIED`.
3. **Unverified Email Write**: User with `email_verified: false` attempts `CREATE /users/{uid}/courses/GES107` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection**: Owner sends `{ ...validCourse, isAdmin: true }` on `create` -> `PERMISSION_DENIED`.
5. **Identity Spoofing**: Owner sends `{ ...validCourse, ownerId: "victimUid" }` on `create` -> `PERMISSION_DENIED`.
6. **ID Poisoning**: Owner attempts `CREATE /users/{uid}/courses/bad$id..with/spaces` -> `PERMISSION_DENIED`.
7. **Orphaned Material Create**: Owner creates material with `courseId: "nonexistent"` -> `PERMISSION_DENIED`.
8. **Timestamp Forgery**: Owner creates course with client `createdAt: "2020-01-01T00:00:00Z"` instead of `serverTimestamp()` -> `PERMISSION_DENIED`.
9. **Oversized String Exhaustion**: Owner creates material with `summaryMarkdown` > 30,000 characters -> `PERMISSION_DENIED`.
10. **Unbounded Array Attack**: Owner creates `mockExams` with 200 questions (limit 80) -> `PERMISSION_DENIED`.
11. **Value Poisoning on Update**: Owner updates `confidence` on a course to `"hacked_status"` -> `PERMISSION_DENIED`.
12. **Terminal Attempt Tampering**: Owner attempts `UPDATE /users/{uid}/examAttempts/{attemptId}` to raise `scorePercent` from `60` to `100` -> `PERMISSION_DENIED`.

## 3. Master Source of Truth
- `/users/{userId}` namespace owns all personal academic data.
- `/users/{userId}/courses/{courseId}` is the parent source of truth for materials, flashcardDecks, mockExams, and examAttempts.
- There is no multi-user sharing or admin role in this personal study companion.

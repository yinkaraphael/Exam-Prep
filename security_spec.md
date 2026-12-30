# Security Specification — Li's exam prep

## 1. Data Invariants
1. **Strict Two-Email Shared Workspace Gate**: Shared academic records live under `/workspaces/shared-exam-prep/...`. Access requires `request.auth != null`, `request.auth.token.email_verified == true`, and `request.auth.token.email.lower()` strictly in `['oyeladeraphael@gmail.com', 'sherifatallimod@gmail.com']`.
2. **No Cross-User PII Leaks**: Profile documents (`/users/{userId}/profile/info`) containing `email` and `displayName` remain strictly private to the owner (`request.auth.uid == userId`).
3. **Referential Integrity on Create**: Materials, flashcard decks, mock exams, and exam attempts must reference an existing parent course inside the same workspace (`exists(/databases/$(database)/documents/workspaces/$(workspaceId)/courses/$(incoming().courseId))`). Flashcard decks must reference an existing material; exam attempts must reference an existing mock exam.
4. **Immutable Identity & Timestamps**: `ownerId`, `workspaceId`, and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` must strictly equal `request.time`.
5. **Terminal State Locking**: Completed `examAttempts` (`status == 'completed'`) are immutable (`allow update: if false`). Authorized members may delete historical attempts.
6. **Bounded Payloads & Strict Allowlists**: Every string enforces `size()` matching `firebase-blueprint.json` `maxLength`; every list enforces `size() <= MAX` plus first-element type checks; every `create` enforces `hasAll` + `hasOnly`; every `update` is wrapped in `isValid[Entity](incoming(), workspaceId)` and uses named action branches with `affectedKeys().hasOnly(...)`.
7. **Rule-Enforced List Queries**: Every `allow list` on shared workspace collections checks `isAllowedUser() && workspaceId == 'shared-exam-prep' && existing().workspaceId == workspaceId` without relying on client-side filtering.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthorized Google Account**: Verified user `stranger@gmail.com` attempts `GET /workspaces/shared-exam-prep/courses/GES107` -> `PERMISSION_DENIED`.
2. **Email Spoofing Attack**: User with `email: "sherifatallimod@gmail.com"` and `email_verified: false` attempts `LIST /workspaces/shared-exam-prep/courses` -> `PERMISSION_DENIED`.
3. **Wrong Workspace Path**: Authorized user attempts `CREATE /workspaces/other-room/courses/GES107` -> `PERMISSION_DENIED`.
4. **Cross-User Profile Read**: Authorized user A attempts `GET /users/userB/profile/info` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection**: Authorized user sends `{ ...validCourse, isAdmin: true }` on `create` -> `PERMISSION_DENIED`.
6. **Identity Spoofing**: Authorized user sends `{ ...validCourse, ownerId: "otherUid" }` on `create` -> `PERMISSION_DENIED`.
7. **ID Poisoning**: Authorized user attempts `CREATE /workspaces/shared-exam-prep/courses/bad$id..spaces` -> `PERMISSION_DENIED`.
8. **Orphaned Material Create**: Authorized user creates material with `courseId: "nonexistent"` -> `PERMISSION_DENIED`.
9. **Timestamp Forgery**: Authorized user creates course with client `createdAt: "2020-01-01T00:00:00Z"` instead of `serverTimestamp()` -> `PERMISSION_DENIED`.
10. **Oversized String Exhaustion**: Authorized user creates material with `summaryMarkdown` > 30,000 characters -> `PERMISSION_DENIED`.
11. **Value Poisoning on Update**: Authorized user updates `confidence` on a course to `"hacked_status"` -> `PERMISSION_DENIED`.
12. **Terminal Attempt Tampering**: Authorized user attempts `UPDATE /workspaces/shared-exam-prep/examAttempts/{attemptId}` to change `scorePercent` -> `PERMISSION_DENIED`.

## 3. Master Source of Truth
- `/workspaces/shared-exam-prep` is the single shared workspace for both authorized emails (`oyeladeraphael@gmail.com`, `sherifatallimod@gmail.com`).
- `/workspaces/shared-exam-prep/courses/{courseId}` is the parent source of truth for materials, flashcardDecks, mockExams, and examAttempts.
- `/users/{userId}/profile/info` stores per-user profile metadata and preferences privately.
- Legacy `/users/{userId}/{courses,materials,flashcardDecks,mockExams,examAttempts}` paths are read-only for the original verified owner to support one-time migration.

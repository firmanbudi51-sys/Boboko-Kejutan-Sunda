# Security Specification: Boboko Kejutan Conversation Database

## 1. Data Invariants
1. Every conversation document lives strictly under `/users/{userId}/conversations/{conversationId}` and belongs to a single verified Firebase Auth user (`ownerId == request.auth.uid`).
2. `characterId` must be one of the 6 valid village characters: `mang_ujang`, `ceu_entin`, `aki_dadang`, `neng_lilis`, `jang_asep`, `nini_iroh`.
3. `question` (1–160 chars), `correct` (1–120 chars), `wrong1` (1–120 chars), `wrong2` (1–120 chars), and `meaning` (1–200 chars) are required bounded strings; `isCore` is a strict boolean.
4. `ownerId` and `createdAt` are immutable after creation; `createdAt` and `updatedAt` must equal server `request.time`.
5. No shadow/ghost fields are allowed on create or update.
6. Document IDs must match `^[a-zA-Z0-9_\-]+$` with length <= 128.
7. Cross-user reads, list queries, writes, and deletes are strictly denied.

## 2. Dirty Dozen Malicious Payloads (All Must Return `PERMISSION_DENIED`)
1. **Unauthenticated Create**: No `request.auth` creating `/users/userA/conversations/c1`.
2. **Cross-User Read (`get`)**: `userB` attempting to read `/users/userA/conversations/c1`.
3. **Cross-User List (`list`)**: `userB` querying `/users/userA/conversations`.
4. **Identity Spoofing on Create**: `userA` setting `ownerId: "userB"`.
5. **Identity Spoofing on Update**: `userA` changing `ownerId` from `"userA"` to `"userB"`.
6. **Unverified Email Write**: `userA` with `email_verified: false` creating or updating a conversation.
7. **Shadow Field Injection on Create**: Adding `isAdmin: true` or `extra: "junk"` to the document body.
8. **Shadow Field Injection on Update**: Adding `bonusCoins: 9999` during an update.
9. **Invalid Character ID**: Setting `characterId: "unknown_npc"`.
10. **Oversized String / Resource Poisoning**: Sending a 500-character `question` string.
11. **ID Poisoning**: Creating a document with an ID longer than 128 characters or containing invalid symbols like `bad id!@#`.
12. **Timestamp Forgery & Immutable Field Tampering**: Setting `createdAt` to a client timestamp or modifying `createdAt` during an update.

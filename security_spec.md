# Firestore Security Specification — WB Wallet Recovery Pro

## 1. Data Invariants

1. **Zero Seed Phrase Storage**: Recovery phrases and private keys never enter Firestore; only Android closed-testing registrations (`/testers/{userId}`) and the admin's Google Play opt-in URL (`/appConfig/androidTesting`) are stored.
2. **Strict Owner & Admin PII Isolation**: `/testers/{userId}` contains user email PII. Only the document owner (`request.auth.uid == userId`) or a verified admin (`21samudra@gmail.com` with `email_verified == true` or `/admins/{uid}`) may read a tester document. Only a verified admin may `list` `/testers`.
3. **Identity & Email Integrity**: On tester creation, `uid == request.auth.uid == userId`, `email == request.auth.token.email`, `email_verified == true`, and `status == 'pending'`.
4. **Immutable Fields & Terminal State Locking**: `uid`, `email`, and `createdAt` are immutable after creation. Non-admin users cannot modify `status`, cannot modify their doc once `status == 'invited'`, and may only update `device`, `displayName`, and `updatedAt`.
5. **Temporal Integrity**: `createdAt` and `updatedAt` must equal `request.time`.
6. **URL Allowlist**: `/appConfig/androidTesting.playStoreUrl` must be empty or begin with `https://play.google.com/` and is writable exclusively by verified admins.

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Unauthenticated Read of Tester PII**: Anonymous `get` on `/testers/user_a` -> `PERMISSION_DENIED`.
2. **Cross-User PII Read**: Authenticated `user_b` calling `get` on `/testers/user_a` -> `PERMISSION_DENIED`.
3. **Non-Admin List Scraping**: Authenticated `user_b` calling `list` on `/testers` -> `PERMISSION_DENIED`.
4. **Email Spoofing Attack**: Caller with `email: '21samudra@gmail.com'` and `email_verified: false` attempting `list` on `/testers` -> `PERMISSION_DENIED`.
5. **Identity Spoofing on Create**: `user_a` creating `/testers/user_a` with `uid: 'user_b'` or mismatched `email` -> `PERMISSION_DENIED`.
6. **Privilege Escalation / Status Shortcutting**: `user_a` creating `/testers/user_a` with `status: 'invited'` -> `PERMISSION_DENIED`.
7. **Shadow Field Injection (Create)**: `user_a` creating `/testers/user_a` with extra field `isAdmin: true` -> `PERMISSION_DENIED`.
8. **Value Poisoning / Size Overflow**: `user_a` updating `device` with a 500-character string (exceeds `maxLength: 120`) -> `PERMISSION_DENIED`.
9. **Immutable Field Tampering**: `user_a` updating `email` or `createdAt` on `/testers/user_a` -> `PERMISSION_DENIED`.
10. **Terminal State Bypass**: `user_a` updating `device` after admin marked `status: 'invited'` -> `PERMISSION_DENIED`.
11. **Phishing Link Injection**: Non-admin or admin writing `playStoreUrl: 'https://evil.example/apk'` to `/appConfig/androidTesting` -> `PERMISSION_DENIED`.
12. **Admin Self-Escalation**: `user_a` creating `/admins/user_a` with `{ role: 'admin' }` -> `PERMISSION_DENIED`.

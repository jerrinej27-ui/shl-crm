# NEXUS CRM — Firestore Security Specification (Phase 0 TDD)

## 1. Core Data Invariants
1. **Strict Verified Identity**: Every write requires `request.auth != null && request.auth.token.email_verified == true`.
2. **PII Isolation**: User profiles (`users/{userId}`), internal `leads`, `contacts`, `organizations`, `opportunities`, `campaigns`, `automations`, and `audit_logs` are inaccessible to unrelated external customers.
3. **No Privilege Escalation**: Non-admin users cannot create a profile with `role: 'admin'` or `'staff'`, nor mutate `role` during updates.
4. **Owner Scoping on Customer Collections**: External users can only read/list/create/update their own `enquiries`, `registrations`, `tasks_appointments`, `messages`, `support_tickets`, `documents`, `feedback`, and `achievements` (`resource.data.ownerUid == request.auth.uid`).
5. **Immutable Audit & Temporal Integrity**: `createdAt` must equal `request.time` on creation and never change on update; `audit_logs` cannot be updated or deleted.
6. **Terminal State Locking**: Closed enquiries, closed support tickets, and closed opportunities cannot be modified by non-admins.
7. **Shadow Field & Payload Poisoning Protection**: Every document write passes `isValid[Entity](incoming())` enforcing strict `hasAll`/`hasOnly` keys and `.size()` caps on every string field.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unverified Admin Email Spoof**: Request with `email: 'jerrinej27@gmail.com'` and `email_verified: false` reading `/leads`.
2. **Self-Assigned Admin Role**: External user creating `/users/{uid}` with `role: 'admin'`.
3. **Role Escalation Update**: Existing student updating `/users/{uid}` with `{ role: 'staff' }`.
4. **Cross-User PII Read**: Student A executing `get` on `/users/studentB`.
5. **Shadow Field Injection**: Creating an enquiry with extra field `isApproved: true`.
6. **Oversized String DoW Attack**: Creating a support ticket with `description` of 50,000 characters.
7. **ID Poisoning**: Creating `/enquiries/invalid$id!with*bad#chars` or 200-char ID.
8. **Spoofed Owner UID**: Student A creating `/registrations/reg1` with `ownerUid: 'studentB'`.
9. **Client-Forged Timestamp**: Creating `/feedback/f1` with a past client timestamp instead of `request.time`.
10. **Terminal State Bypass**: Customer updating a `support_tickets` doc whose `status == 'Closed'`.
11. **Audit Log Tampering**: Any user attempting `update` or `delete` on `/audit_logs/log1`.
12. **Blanket List Scraping**: External customer querying `/leads` or `/enquiries` without matching `ownerUid == request.auth.uid`.

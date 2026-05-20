# Security Specification for Buku Izin Sekolah

## Data Invariants
1. A permission request must always belong to a legitimate student.
2. Only users with the `admin` role (verified via `/admins/{uid}`) can approve or reject requests.
3. Students can only create requests for themselves.
4. Students can only view their own requests.
5. Admins can view and manage all requests.
6. Once a request is `approved`, only admins can change its status to `completed`.
7. `requestTime` must be the server time at creation.
8. `studentId` and `studentName` in a `Permission` must match the authenticated student.

## The Dirty Dozen Payloads (Targeting PERMISSION_DENIED)

1. **Identity Spoofing**: Student A tries to create a permission request with Student B's UID.
2. **Privilege Escalation**: Student tries to write to the `/admins/` collection.
3. **Admin Fraud**: Student tries to approve their own request by setting `status` to `approved` and `approverId` to their own UID.
4. **State Shortcutting**: Student tries to create a request already in `completed` status.
5. **PII Leak**: Student A tries to read Student B's profile in `/users/{uid}`.
6. **Time Tampering**: Student tries to set `requestTime` to a future or past date instead of server time.
7. **Resource Poisoning**: Student tries to inject a 1MB string into the `reason` field.
8. **Orphaned Write**: Student tries to create a permission without a valid `studentClass`.
9. **Status Hijack**: Student tries to change a `rejected` status back to `pending`.
10. **Ghost Field Injection**: Student tries to add an `isVerified: true` field to their user profile.
11. **Bulk Scraping**: Authenticated Student tries to `list` all permissions (expecting to see only their own).
12. **Admin Metadata Wipe**: Student tries to delete an admin entry from `/admins/{uid}`.

## Test Runner (Draft Plan)
The `firestore.rules.test.ts` will verify these payloads using the Firebase Rules Unit Testing library if available, but for now I will focus on implementing the rules that block these.

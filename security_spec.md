# Security Specification — New Year 2570 Data Reporting Platform

## 1. Data Invariants
1. **Authentication & Verification**: All database reads and writes require Firebase Authentication (`request.auth != null`). Standard writes require `request.auth.token.email_verified == true`.
2. **PII Isolation**: `/users/{userId}` contains officer email (PII) and is strictly accessible only by `isOwner(userId)` or `isAdmin()`. No blanket `isSignedIn()` reads exist.
3. **Immutable Ownership & Timestamps**: `reporterUid`, `reportCode`/`checkpointCode`, `uid`, and `createdAt` are immutable after creation. `createdAt` on create and `updatedAt` on create/update must equal `request.time`.
4. **No Self-Assigned Roles**: `/users/{userId}` forbids any `role` or `isAdmin` field; `/admins/{userId}` is read-only for owner/admin and strictly denies all client writes.
5. **Terminal State Locking**: Once an `IncidentReport` or `CheckpointReport` transitions to `status == 'closed'`, non-admin officers cannot mutate it further.
6. **Secure List Queries**: `allow list` on `incidentReports` and `checkpointReports` explicitly validates `resource.data.reporterUid == request.auth.uid || (isVerifiedUser() && resource.data.visibility == 'agency') || isAdmin()`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Be Rejected)
1. **Identity Spoofing on Incident Create**: `reporterUid` set to another officer's UID (`"other-officer-uid"`) instead of `request.auth.uid`.
2. **Shadow Field Injection (Ghost Field)**: Creating an `IncidentReport` with an extra `isApproved: true` or `role: "admin"` key.
3. **Privilege Escalation on Profile Create**: Creating `/users/{uid}` with `isAdmin: true` or `role: "admin"`.
4. **Admin Collection Write Attempt**: Attempting to write `/admins/{uid}` directly from the client SDK.
5. **Email Spoofing Attack**: Token with `email: "ifree4guy@gmail.com"` and `email_verified: false` attempting admin write.
6. **PII Cross-User Read**: Authenticated Officer A attempting `get` on `/users/{officerB}`.
7. **Unscoped List Scrape**: Attempting `list` on `/incidentReports` without filtering `visibility == 'agency'` or `reporterUid == uid` (private reports of Officer B exposed).
8. **Terminal State Mutation**: Officer attempting to update an `IncidentReport` whose `existing().status == 'closed'`.
9. **Timestamp Forgery**: Creating a report with client-fabricated `createdAt` instead of `serverTimestamp()` (`request.time`).
10. **Immutable Ownership Tampering**: Updating an existing `IncidentReport` to change `reporterUid` or `reportCode`.
11. **Value & Resource Poisoning (1MB String / Out-of-bounds)**: Submitting `summary` with 2,000 characters (exceeding `maxLength: 600`) or `injuredCount: -5` or `campaignDay: 99`.
12. **ID Poisoning**: Creating a document with a 200-character or special-character document ID (`"../../evil;drop"`).

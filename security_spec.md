# Dream Touch Security Specification

## Data Invariants
1. **Default Deny**: All unspecified Firestore paths reject read and write operations.
2. **RBAC Admin Gate**: Administrative mutations (`products`, `orders`, `orderStatus`, `reviews` approval/delete, `admins`) require `request.auth != null`, `request.auth.token.email_verified == true`, and either the bootstrapped verified owner email (`rakib20600@gmail.com`) or an existing `/admins/{uid}` marker document.
3. **PII Isolation (Split Collection)**: Customer names and phone numbers reside strictly inside `/orders/{orderId}`, readable and writable only by verified admins. Public buyers look up crafting progress via single-document `get` on `/orderStatus/{orderRef}` with zero PII and zero public `list` access.
4. **Validation Blueprints & Temporal Integrity**: Every `create` and `update` invokes its `isValid*()` schema helper enforcing required keys, `hasOnly(...)` allowlist, bounded string/array sizes, exact ID regexes, immutable `createdAt`/`authorUid`, and server-enforced `request.time` timestamps.
5. **Review Moderation Gate**: Non-admin signed-in users may only create reviews with `authorUid == request.auth.uid` and `approved == false`. Public `get`/`list` queries on `/reviews` must enforce `resource.data.approved == true` (or `isAdmin()` or `resource.data.authorUid == request.auth.uid`).
6. **Atomic Order Sync**: Creating/updating/deleting orders writes `/orders/{ref}` and `/orderStatus/{ref}` together via `writeBatch`.

## Dirty Dozen Adversarial Payloads
1. **Unverified Admin Email Spoof**: Token `email: "rakib20600@gmail.com"`, `email_verified: false` reading `/orders/DT-2041` → **DENIED**.
2. **Anonymous PII Read**: Unauthenticated `get` on `/orders/DT-2041` → **DENIED**.
3. **Public Order Status Scraping**: Unauthenticated `list` on `/orderStatus` → **DENIED**.
4. **Shadow Field Injection on Product**: Admin `create` on `/products/test` with extra field `secretDiscount: 99` → **DENIED**.
5. **Non-Admin Product Write**: Regular signed-in user `create` on `/products/hacked` → **DENIED**.
6. **Self-Approved Review**: Regular user `create` on `/reviews/r1` with `approved: true` → **DENIED**.
7. **Spoofed Review Author**: User A `create` on `/reviews/r2` with `authorUid: "user-b"` → **DENIED**.
8. **Review Rating Out of Bounds**: User `create` on `/reviews/r3` with `rating: 9` → **DENIED**.
9. **ID Poisoning**: Write to `/products/` with 200-char ID or invalid characters (`../evil`) → **DENIED**.
10. **Client-Forged Timestamp**: Create review with client `createdAt: 1999-01-01` (`!= request.time`) → **DENIED**.
11. **Privilege Escalation**: Regular user `create` on `/admins/{ownUid}` → **DENIED**.
12. **PII Leak in Public Status**: Admin `create` on `/orderStatus/DT-9999` containing `phone` or `customerName` field → **DENIED**.

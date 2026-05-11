# Security Specification: StitchVeda Boutique Studio

## 1. Data Invariants
- An Order must belong to a specific User (Authenticated).
- Order measurements must be numbers and within reasonable physical bounds.
- Status must be one of: 'Cutting', 'Stitching', 'Finished'.
- Inventory items must belong to a specific User.
- Timestamps (createdAt) must be set by the server.

## 2. The "Dirty Dozen" Payloads

### P1: Identity Spoofing (Order)
Attacker (UID: `attacker_123`) tries to create an order for another user.
```json
{
  "customerName": "Victim",
  "userId": "victim_456",
  "bust": 34,
  "waist": 28,
  "status": "Cutting",
  "createdAt": "2024-03-20T10:00:00Z"
}
```
**Expected Outcome:** PERMISSION_DENIED (UID mismatch)

### P2: Resource Poisoning (Massive Strings)
Attacker sends a 1MB string as customer name.
```json
{
  "customerName": "A...<1MB string>...",
  "userId": "attacker_123",
  "bust": 34,
  "waist": 28,
  "status": "Cutting",
  "createdAt": "serverTimestamp"
}
```
**Expected Outcome:** PERMISSION_DENIED (Size constraint)

### P3: State Shortcut
User tries to skip "Cutting" and "Stitching" directly to "Finished" on creation, or update a finished order.
**Expected Outcome:** Handled via status enum validation.

### P4: Ghost Field Injection
Attacker tries to inject a hidden admin field.
```json
{
  "customerName": "John Doe",
  "userId": "attacker_123",
  "bust": 34,
  "waist": 28,
  "status": "Cutting",
  "isAdmin": true
}
```
**Expected Outcome:** PERMISSION_DENIED (Field not in schema / affectedKeys)

### P5: Timestamp Forge
User tries to set a past or future createdAt date.
**Expected Outcome:** PERMISSION_DENIED (Must match request.time)

### P6: ID Poisoning (Path Injection)
Attacker uses a 1.5KB string as Document ID.
**Expected Outcome:** PERMISSION_DENIED (isValidId constraint)

### P7: Inventory Category Hijack
User tries to use an invalid category for inventory.
**Expected Outcome:** PERMISSION_DENIED (Enum validation)

### P8: Cross-User List Query (Blanket Read)
Unauthenticated user or user without ownership trying to list all orders.
**Expected Outcome:** PERMISSION_DENIED (Query must filter by userId)

### P9: Update Immutable Field
User tries to change the `createdAt` or `userId` of an existing order.
**Expected Outcome:** PERMISSION_DENIED (Immutability check)

### P10: Orphaned Inventory
User tries to create inventory without a valid name.
**Expected Outcome:** PERMISSION_DENIED (Required fields)

### P11: Negative Quantity
User tries to set negative inventory quantity.
**Expected Outcome:** PERMISSION_DENIED (Range validation)

### P12: Unverified Email Access
User with unverified email tries to write.
**Expected Outcome:** PERMISSION_DENIED (email_verified check)

## 3. Test Runner (Draft)
A separate `firestore.rules.test.ts` will be created to verify these.

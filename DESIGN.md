# Decisions

A running record of product and security decisions, newest last. Each entry says what was
decided, when, why, and what it costs, so a later change does not quietly undo it.

## 25 Dec 2026 — the confirmed-email condition on the public clinic directory waits for the new build

**Decision.** `firestore.rules` does **not** require `request.auth.token.email_verified == true`
for writes to `clinicDirectory/{clinicId}` or `clinicDirectory/{clinicId}/doctors/{doctorId}`.
The condition is removed from the file, not commented out, so the deployed file is the source.

**Why.** The application has two builds. The new one (`/next/`) reloads the account, refreshes
the ID token, refuses to publish an unverified card, and shows the doctor a banner with
"resend the confirmation email" and "I confirmed, refresh". The old build that still serves the
live root has none of that: its only gate is the clinic's approval status, and every
`emailVerified` reference inside its bundle belongs to the Firebase SDK, not to app code. With
the condition deployed, an owner whose email is unconfirmed would press save, get
`permission-denied`, and see a generic failure with no explanation.

**When it comes back.** In the same deploy that puts the new build on the root domain, where the
screen explains the refusal and offers the resend.

**Cost of waiting.** An owner with an unconfirmed email can publish a public card until then.
The card carries only the fields a visitor needs (name, specialty, address, hours, price) and is
written by that clinic's own owner, so the exposure is a real clinic with an unverified address,
not an anonymous publisher.

**Open item.** Add the condition back to both blocks when the root switches to the new build.

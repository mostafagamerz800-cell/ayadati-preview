> **ملاحظة (22 ديسمبر 2026):** أُلغي طريق GitHub Actions. الطريق العامل الآن هو عامل Cloudflare،
> وموصوف في `docs/push-worker.md`. هذا الملف محفوظ للسياق التاريخي فقط.

# Push notifications

Web push, free tier only: no Blaze, no Cloud Functions, no FCM certificate. The browser
subscribes directly with our own VAPID key pair; the sender signs each message itself.

## Who sends

1. The Apps Script poller (already running every ~10 minutes, can be tightened) finds a new
   booking or an appointment inside the clinic's reminder window.
2. It reads that clinic's devices from `devices/{uid}/tokens/*`, and the clinic's
   `reminderLeadMinutes` (default 60) from the clinic document.
3. It dispatches `ayadati-push` to this repository with:

```json
{
  "title": "حجز جديد في عيادتك",
  "body": "مريم سعد · ١٠:٣٠ ص",
  "kind": "booking",              // or "reminder"
  "bookingId": "bk-…",
  "clinicId": "clinic-…",
  "subscriptions": [ /* the push subscription objects, verbatim */ ]
}
```

4. `.github/workflows/push-send.yml` signs and sends. It fails the run, visibly, if the
   dispatch is malformed, if the VAPID secrets are missing, or if any send fails; expired
   endpoints (404/410) are listed so the poller can prune them.

## Secrets the repository needs

| secret | value |
| --- | --- |
| `AYADATI_VAPID_PUBLIC` | the VAPID public key the client subscribes with |
| `AYADATI_VAPID_PRIVATE` | the matching private key |
| `AYADATI_VAPID_SUBJECT` | `mailto:` address or the site URL |

The public key is already in the app; the private key must be added here and never in the
app or in a dispatch payload.

## Why not FCM

Firebase will not mint a Web Push certificate on this project (Starter Tier): the console's
«Generate key pair» errors and an imported pair does not persist. Without the certificate the
FCM token route is closed, so the client subscribes with our own VAPID pair instead.

## Limits worth remembering

- The doctor's alert arrives on the poller's cadence, not instantly; a closed app can only be
  woken by the sender, and a Firestore trigger would need Blaze.
- iOS only receives a web push after the site is added to the home screen.
- Firestore rules cap an evaluation at 1,000 expressions. The booking update rule is at that
  ceiling, which is why a patient's attendance confirmation is a row beside the booking
  (`bookings/{id}/patientConfirm/{uid}`) and not a field on it.

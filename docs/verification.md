# Clinic verification (design, not yet built)

Decided 22 Dec 2026, from the owner's requirements.

## Rule of the road

A clinic is **not listed publicly until the admin approves it**. Absence, not a filter: an
unapproved clinic has no `clinicDirectory` entry at all, so no query bug can reveal it. The
entry is created at approval time from the clinic document that already exists.

The doctor keeps working on his clinic while he waits: hours, fee, photos, staff invites. All
of it is written to the same `clinics/{id}` document that becomes public on approval. There is
**no second staging copy** — that is where data gets lost.

Reception invites created during review survive approval unchanged: they live under
`clinics/{id}/members` and `receptionInvites`, and approval only adds the directory entry.

## Clinic document fields

| field | type | notes |
| --- | --- | --- |
| `regNumber` | string | رقم القيد في النقابة, digits only, 4-12 |
| `regDocPath` | string | storage path of the card or practice permit photo |
| `clinicPhotoPath` | string | one photo of the clinic, its sign or its interior |
| `doctorPhotoPath` | string | optional; never required, never marked missing |
| `verificationStatus` | string | `none` \| `pending` \| `approved` \| `rejected` |
| `verificationNote` | string | the admin's reason when rejected, ≤200 |
| `verified` | bool | true only after approval |
| `verifiedBy` | string | admin uid |
| `verifiedAt` | int | ms |

`verified` and `verifiedBy` are **admin-only** fields: the rules must refuse a clinic owner
write that touches them, and refuse a create that sets them.

## Surfaces

1. **Signup and clinic settings** — «رقم القيد», document upload, clinic photo, optional doctor
   photo. Images are compressed in the browser before upload (canvas, max 1280px, JPEG ~0.8),
   one clinic photo and one document per clinic, to stay inside the Spark plan.
2. **The doctor's own clinic while in review** — a clear «عيادتك في المراجعة» state naming what
   is missing, editable, never an error and never a dead end. Rejection shows the admin's reason
   and a resubmit button.
3. **Admin «طلبات التوثيق»** — pending clinics with the number, the document image, the clinic
   photo; approve, or reject with a typed reason. Approval stamps `verified`, `verifiedBy`,
   `verifiedAt` and writes the directory entry.
4. **Public** — approved clinics show a «موثّق» badge and the registration number on the card
   and on the clinic page. Unapproved clinics show nothing, and no nagging text anywhere.
5. **Admin header** — a count of pending verification requests, so the queue is visible without
   opening the page.

## Decisions still open

- Whether a feedback record stores the account's email so the admin page can name the writer,
  or shows «حساب مسجل» and nothing more.
- What happens to an approved clinic that later loses its registration number. The owner said
  this is a separate case and he will decide it; until then, approval is not revoked
  automatically.

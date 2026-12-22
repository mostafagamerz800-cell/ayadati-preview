# Doctor alerts: a push when a booking lands

## What the doctor gets
One notification per booking, on the doctor's own phone: «حجز جديد في <اسم العيادة>» and
«موعد جديد الساعة HH:mm.», tapping it opens the dashboard. No patient name, no phone, no
reason for the visit. The lock screen is readable by anyone holding the phone, so the copy
stays generic.

## What the sender is allowed to read
- `reminders` — the queue a booking already writes (clinicId, patientUid, slotAt, status,
  createdAt). This is the same queue the patient reminder uses.
- `clinics/{clinicId}/doctors` — the clinic's own doctor list, to find who to alert.
- `clinics/{clinicId}` — the clinic name for the title.
- `devices/{uid}/tokens/{id}` — each doctor's registered device.

It never reads `clinics/{clinicId}/bookings`. That was the condition on the patient reminder
and it holds for this one too.

## The code
In `docs/push-apps-script.gs`:
- `pushPending_(token)` — pending rows of the queue.
- `pushList_(path, token)` — list a subcollection (the clinic's doctors).
- `pushDoctorAlerts_(token, out)` — resolve doctors, push to their devices, keep a marker per
  queue row in the script property `PUSH_SENT_DOC` so a booking never rings twice, drop
  markers after two days.
- `pushReminders` calls it after the patient pass, before the status write.

## Deploy
1. Open the Apps Script project and read the deployed `pushReminders` first: the repo copy and
   the deployed one have drifted before (the repo copy still queries bookings).
2. Add the three helpers and the one call line to the deployed function. Change nothing else.
3. Save, then run `pushReminders` by hand and read the execution log.
4. Expect `doctorSent` in the log object. A device with no token is skipped; a `gone`
   subscription is dropped silently; a refusal lands in `failed` and `error`.

## Verify
- The doctor's phone must have enabled notifications on the dashboard once («فعّل إشعارات
  الحجوزات»), which writes `devices/{uid}/tokens/{deviceId}` with `role`.
- Create one booking for that clinic, run `pushReminders` by hand, and read the log.
- The queue row must stay `pending` for the patient; only `PUSH_SENT_DOC` changes.
- Cancelling the booking deletes the queue row, so no alert survives a cancellation.

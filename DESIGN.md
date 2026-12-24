# Design layer: what it is and where it goes

## From 24 December 2026 the source is the only reference

The source repository `ayadati-clinic-app` is the reference from now on. Every new change is
written there first and then built. Editing the built artifact directly is not allowed any more,
with one exception: moving the work that was written on the artifact before this date (the
language layer, the calculators, the paged lists, the preview guard) into the source, item by
item, once the inventory is agreed.

The default build is the ordinary `vite build`. The single-file build (`vite.single.config.ts`,
`scripts/build-pilot.mjs`) is used only when it is asked for explicitly.

Every change is shown first as a trial copy in its own folder on the preview repository
(`/preview/`, `/trial/…`). The live site does not change until the owner agrees to it.

### The known gap between the source and the live site

As of 24 December 2026 the source (`ayadati-clinic-app`, last commit `35b7df0`, 17 December 01:29)
is **184 commits behind** the live site. Most of those commits are small fixes written straight on
the built artifact. The gap is being closed in this order, one stage at a time, with a build and a
test on the new database after each stage:

1. The new Firebase project `ayadati-halan-site`, with the demo project behind `/demo`.
2. The language layer, the medical calculators, the paged lists and the entry guard.
3. Site reviews.
4. The flat 10 EGP per confirmed visit price, and the doctor degree field.
5. The rest: queue actions, prescriptions, Arabic-Indic digits and bidi, the audit defect fixes,
   the staff-only portals, sitemap and robots.

Until stage 1 lands, any build from the source points at the demo database and has no value for
the live site. This note is deleted only when the count reaches zero.

Written to be applied in the source repository when the token lands, and applied to
the bundle only as a stand-in. Two rules keep it movable:

1. Everything visual lives in one stylesheet, appended as `<style id="design-layer">`
   after the existing app styles, plus changes to CSS variables. No layout logic in JS.
2. Markup changes are limited to a named list of spots, each one line, each with the
   selector it belongs to. If a spot cannot be named that way, it waits for the source.

## Tokens

The app already exposes `--aya-*` variables. The layer redefines them once, at
`:root`, so every screen inherits the new scale instead of restyling per screen.

- Surface: `--aya-card` stays white-ish; add `--aya-card-2` for nested surfaces and
  `--aya-line-soft` for dividers inside a card, so a card inside a card does not need
  a border.
- Radius: `--aya-r-sm: 10px`, `--aya-r-md: 16px`, `--aya-r-lg: 24px`, `--aya-r-pill: 999px`.
  Today radii are ad hoc between 10 and 24.
- Shadow: one soft elevation, `0 10px 30px rgba(16,57,49,.07)`, and one lifted,
  `0 18px 40px rgba(16,57,49,.12)`. No third.
- Space: a 4px base, with the page gutter at 16px on phone and 24px at 720px and up.
- Type: one scale, 12 / 14 / 16 / 20 / 28 / 36. Numbers get `font-variant-numeric:
  tabular-nums` and the largest step available, so a count reads as the headline of
  its card.

## Surfaces

- A card is one surface, one radius, one shadow, and never a border plus a shadow.
- The coloured header area is the only place the deep green appears at full strength;
  cards sit on the canvas, not on each other.
- Generous white space is a spacing decision, not a padding number per component:
  card padding 16px phone, 20px desktop, and 12px between cards.

## Numbers as hierarchy

A metric card has three layers: label (12px, muted), value (the largest step,
tabular), and one line of context at most. No card carries two numbers of the same
weight.

## Navigation

Phone: the existing bottom pill, five destinations plus «المزيد» as a sheet. Desktop:
the existing side rail. The layer only aligns them: same order, same labels, the
active item marked by surface and weight, not by colour alone.

## Empty states

Every list has one sentence of what will appear and one action. No illustration
larger than 96px, no dashed placeholder box (the dashboard currently uses a dashed
one, which reads as unfinished).

## Chat, the rebuild rather than the repaint

Today a thread exists per patient per clinic, tied to a booking, with a read stamp and
a price-change broadcast. What a patient and a clinic actually need to say:

- Patient side: «أين دوري»، «تأخير»، «تأكيد الحضور»، «إعادة جدولة»، «استفسار عن السعر».
  Each becomes a one-tap message attached to the booking it is about, so the clinic
  sees the booking with the message, not a bare line of text.
- Clinic side: an inbox ordered by what needs an answer, with the queue position and
  the appointment in the row, and quick replies for the same five cases.
- Both sides: the booking card inside the conversation, so the thread is about
  something. Unread counts per thread, and a thread that closes when the visit closes.
- No audio, no attachments that need a recorder, nothing to transcribe.

## Order of work

1. Tokens and surfaces (one stylesheet, every screen).
2. Numbers and card hierarchy on the dashboard, the directory card, the patient portal.
3. Empty states.
4. Chat IA, which needs markup work and is the piece most worth waiting for the source.

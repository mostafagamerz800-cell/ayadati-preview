# Walks

Browser walks over the built files. They are the regression suite: every walk
opens the real `index.html` (or one of the standalone previews), drives it with a
headless Chrome, and asserts on what a person would see.

## Run

```bash
cd walks
npm install puppeteer-core        # once
bash run.sh                       # serves the repo on :8099 and runs every walk
```

`run.sh` prints one line per assertion and exits non-zero on any failure.
Screenshots land in `walks/shots/`, which is ignored by git.

`CHROME` in `lib.mjs` points at `/usr/bin/google-chrome`. Override the port with
`PORT=…` if 8099 is taken.

## What is covered

- **loading**: the wordmark alone on the brand gradient, pulsing, no image, no overflow.
- **marketing-phone / marketing-desktop**: title, hero, the CTA, the FAQ, RTL.
- **app-landing**: the three doors, and the book CTA opening the directory.
- **directory**: the search field, doctor cards, Arabic-Indic hours and result count.
- **auth-join / auth-signin**: the form, Google sign-in, and the empty-submit message.
- **messages-anon**: the screen asks for sign-in instead of failing.
- **landing-page, admin-preview, accounting-preview**: the standalone pages render.

Every walk also lints the screen: no Egyptian dialect, no Western digits inside
Arabic text, the product name spelled «عيادتي حالًا», and no horizontal overflow
at 390 wide.

## Signed-in walks

`bash run-signed-in.sh` starts the Auth and Firestore emulators, creates a
throwaway account inside them, and walks the portals that need a session:
dashboard, patient, messages, accounting, notifications, settings, my-clinics,
reception-team. No real account and no real data: the app is served with
`?emu=1`, which injects the emulator hosts before the bundle loads.

Needs `firebase-tools` 13.x (14 and later refuse to start the Firestore emulator
on Java 11) and a JDK. Firestore listens on 8081 because 8080 is often taken.

The emulator keys documents by the project id the app is configured with,
`calm-plate-hkm2h`, not by the `--project` the CLI was started with. Read them back
from `http://127.0.0.1:8081/v1/projects/calm-plate-hkm2h/databases/<named db>/documents/...`
when you need proof that a write stayed in the emulator. `billing.mjs` asserts exactly
that after it creates a clinic.
`walks/emu/firestore.emulator.rules` is emulator-only and must never be deployed.

## Not covered yet

The signed-in portals (patient dashboard, doctor, reception, the queue and the
chat) need an authenticated session. The plan is the local Firebase emulator with
a throwaway account, wired in through `window.__FIREBASE_DEFAULTS__`; until that
exists, those screens are only checked by hand.

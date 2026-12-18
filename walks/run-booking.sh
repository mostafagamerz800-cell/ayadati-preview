#!/bin/bash
# Signed-in walks: Firestore and Auth emulators, a throwaway account, no real data.
set -u
cd "$(dirname "$0")" || exit 1
PORT="${PORT:-8099}"
(cd emu && ../node_modules/.bin/firebase emulators:start --only auth,firestore --project demo-ayadati >/tmp/walks-booking-emu.log 2>&1) &
EMU=$!
UP=0
for i in $(seq 1 45); do
  if curl -s -o /dev/null http://127.0.0.1:9099/ && curl -s -o /dev/null http://127.0.0.1:8081/; then UP=1; echo "emulator up after ${i}s"; break; fi
  sleep 1
done
if [ "$UP" -ne 1 ]; then
  echo "FAIL  emulator  the Auth and Firestore emulators did not start; see /tmp/walks-booking-emu.log"
  tail -5 /tmp/walks-booking-emu.log
  kill $EMU 2>/dev/null
  pkill -f cloud-firestore-emulator 2>/dev/null
  exit 1
fi
PORT=$PORT node serve.mjs &
SRV=$!
sleep 1
WALK_BASE="http://localhost:$PORT" node booking.mjs "$@"
RC=$?
kill $SRV 2>/dev/null
kill $EMU 2>/dev/null
pkill -f cloud-firestore-emulator 2>/dev/null
exit $RC

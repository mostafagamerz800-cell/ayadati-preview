#!/bin/bash
# Serve the built files, run the walks, stop the server.
set -u
cd "$(dirname "$0")" || exit 1
PORT="${PORT:-8099}"
PORT=$PORT node serve.mjs &
SRV=$!
sleep 1
WALK_BASE="http://localhost:$PORT" node walks.mjs "$@"
RC=$?
WALK_BASE="http://localhost:$PORT" node calc.mjs || RC=1
kill $SRV 2>/dev/null
wait $SRV 2>/dev/null
exit $RC

#!/bin/sh
# Send one "I'm OK" for the person whose key is in FIVECLOSE_KEY.
#   FIVECLOSE_KEY=fco_... sh examples/curl.sh
# Set FIVECLOSE_BASE=https://fiveclose-staging.web.app to try it on staging.
set -eu
BASE="${FIVECLOSE_BASE:-https://fiveclose.com}"

# Check the key first (does not count as an I'm OK).
curl -sS "$BASE/api/v1/key" -H "Authorization: Bearer $FIVECLOSE_KEY"
echo

# The signal.
curl -sS -X POST "$BASE/api/v1/ok" -H "Authorization: Bearer $FIVECLOSE_KEY" -w '\nHTTP %{http_code}\n'

# A fall (the key needs "Report a fall" ticked). Uncomment to try: it alerts the person, then their circle.
# curl -sS -X POST "$BASE/api/v1/fall" -H "Authorization: Bearer $FIVECLOSE_KEY" -H "Content-Type: application/json" -d '{"tz":"Asia/Singapore"}'

# Status (the key needs "See whether your circle has been asked to check on you").
# curl -sS "$BASE/api/v1/status" -H "Authorization: Bearer $FIVECLOSE_KEY"

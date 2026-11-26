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

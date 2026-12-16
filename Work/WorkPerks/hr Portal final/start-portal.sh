#!/usr/bin/env bash
# Starts the portal and the policy reader together.
#
#   ANTHROPIC_API_KEY=sk-ant-... ./start-portal.sh
#
# The reader (ask/policy-reader.mjs) is what lets Policy intake read any
# company's documents — it sends the uploaded file to Claude. Without a key the
# portal still runs, and Policy intake falls back to its built-in reader, which
# only understands simple documents; the upload screen says which one ran.
set -euo pipefail
cd "$(dirname "$0")"

if [ -z "${ANTHROPIC_API_KEY:-}" ]; then
  echo
  echo "  ANTHROPIC_API_KEY is not set — documents will be read by the built-in reader only."
  echo "  Start with:  ANTHROPIC_API_KEY=sk-ant-... ./start-portal.sh"
fi

[ -d ask/node_modules/@anthropic-ai/sdk ] || (cd ask && npm install --silent)

node ask/policy-reader.mjs &
READER=$!
trap 'kill $READER 2>/dev/null' EXIT

PORT=5181 node serve-portal.mjs

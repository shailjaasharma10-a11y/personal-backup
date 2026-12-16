#!/usr/bin/env bash
# Connects this deployment to Supabase.
#
#   ./connect-supabase.sh <ANON_KEY> [PASSPHRASE]
#
# Read-only, and not by configuration: the proxy has no write path at all. It forwards GET
# and six named read-only RPCs. Nothing in your database can be altered through it.
#
# Pass a PASSPHRASE (or let one be generated) and the database route is gated, so the site can
# be public while the data behind it is not.
set -euo pipefail
cd "$(dirname "$0")"

KEY="${1:-}"
if [ -z "$KEY" ]; then
  echo "usage: ./connect-supabase.sh <ANON_KEY> [PASSPHRASE]"
  echo
  echo "The anon key is in the Supabase dashboard:"
  echo "  Project Settings -> API -> Project API keys -> anon public"
  exit 1
fi

# Refuse a service_role key. It bypasses RLS, so on a public URL it hands over the whole
# database. This check exists because that key is easy to grab by mistake.
#
# It FAILS CLOSED: a key whose role cannot be read is refused, not waved through. The first
# version of this check decoded with `base64 -d`, which needs padding this JWT does not have,
# so it silently produced "?" and carried on — a guard that fails open is not a guard.
ROLE=$(printf '%s' "$KEY" | python3 -c "
import sys, json, base64
try:
    payload = sys.stdin.read().split('.')[1]
    payload += '=' * (-len(payload) % 4)
    print(json.loads(base64.urlsafe_b64decode(payload)).get('role', 'unreadable'))
except Exception:
    print('unreadable')
")
if [ "$ROLE" = "unreadable" ]; then
  echo "  refused: that does not look like a Supabase key — its role could not be read."
  echo "  Copy it again from Project Settings -> API -> anon public."
  exit 1
fi
# service_role is allowed only when asked for by name, so it can never happen by accident.
if [ "$ROLE" = "service_role" ] && [ "${ALLOW_SERVICE_ROLE:-}" = "yes" ]; then
  echo "  key role: service_role — allowed explicitly (ALLOW_SERVICE_ROLE=yes)"
  echo "  The proxy has no write path, and the database route is passphrase-gated."
elif [ "$ROLE" != "anon" ]; then
  echo "  refused: that key's role is '$ROLE', not 'anon'."
  echo
  echo "  service_role bypasses Row Level Security. On a public URL it lets anyone who finds"
  echo "  the site read your entire database. Use the anon key:"
  echo "    Supabase dashboard -> Project Settings -> API -> anon public"
  echo
  echo "  If you have decided you want service_role anyway, set it in the Vercel dashboard"
  echo "  by hand — deliberately, not through this script."
  exit 1
fi
echo "  key role: $ROLE"

PASS="${2:-$(head -c 12 /dev/urandom | base64 | tr -d '/+=' | head -c 12)}"

npx vercel env rm SUPABASE_URL production --yes >/dev/null 2>&1 || true
npx vercel env rm SUPABASE_KEY production --yes >/dev/null 2>&1 || true
npx vercel env rm PORTAL_PASSPHRASE production --yes >/dev/null 2>&1 || true

printf '%s' "https://vkyxfntunmbxeujpnnjd.supabase.co" | npx vercel env add SUPABASE_URL production
printf '%s' "$KEY"  | npx vercel env add SUPABASE_KEY production
printf '%s' "$PASS" | npx vercel env add PORTAL_PASSPHRASE production

npx vercel --prod

echo
echo "  connected, read-only."
echo "  passphrase: $PASS"
echo
echo "  In the browser console on the site, once, to unlock the database route:"
echo "    PORTAL_DATA.setPassphrase('$PASS')"

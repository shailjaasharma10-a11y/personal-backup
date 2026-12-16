#!/usr/bin/env bash
# Compares every relation in the live Supabase against the counts recorded when it was
# cloned. Read-only: every request is a GET. Run this any time you want reassurance.
set -euo pipefail
cd "$(dirname "$0")"
set -a; . hr-console/.env.local; set +a
python3 - <<'PY'
import json, os, urllib.request
url = os.environ['SUPABASE_URL']; key = os.environ['SUPABASE_SERVICE_KEY']
man = json.load(open('_retired/clone/data/_manifest.json'))
def count(rel):
    r = urllib.request.Request(f"{url}/rest/v1/{rel}?select=*&limit=1",
        headers={'apikey':key,'Authorization':f'Bearer {key}','Prefer':'count=exact'})
    with urllib.request.urlopen(r) as resp:
        cr = resp.headers.get('content-range')
        return int(cr.split('/')[1]) if cr and '/' in cr else None
print(f"\n  live database vs the counts recorded at snapshot time ({man['takenAt'][:10]})\n")
changed = []
for rel, info in sorted(man['relations'].items()):
    before = info.get('inSource')
    if before is None: continue
    now = count(rel)
    if now != before:
        changed.append((rel, before, now))
        print(f"  CHANGED  {rel:<28} {before} -> {now}")
if changed:
    print(f"\n  {len(changed)} relation(s) differ.\n")
    raise SystemExit(1)
print(f"  all {sum(1 for i in man['relations'].values() if i.get('inSource') is not None)} relations unchanged\n")
PY

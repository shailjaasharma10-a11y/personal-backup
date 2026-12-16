#!/usr/bin/env bash
# Serves the deployable build locally, exactly as Vercel serves it: static files, no server
# logic, no database credentials. The data ships in deploy/public/data/bundle.json.
set -euo pipefail
cd "$(dirname "$0")/deploy/public"
echo
echo "  portal   http://localhost:5180/"
echo "  data     deploy/public/data/bundle.json  (snapshot; your changes stay in your browser)"
echo
exec python3 -m http.server 5180

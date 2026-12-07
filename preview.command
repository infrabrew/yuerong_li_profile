#!/bin/bash
set -e

cd "$(dirname "$0")"

PORT=8000
while lsof -iTCP:"$PORT" -sTCP:LISTEN -t >/dev/null 2>&1; do
  PORT=$((PORT + 1))
done

URL="http://127.0.0.1:${PORT}"

echo "============================================================"
echo "  Portfolio Local Preview Server"
echo "  Opening: ${URL}"
echo "  Edit any file in ./content/*.csv and refresh your browser."
echo "  Press Ctrl+C or close this window when finished."
echo "============================================================"

(sleep 1 && open "${URL}") &
exec python3 -m http.server "${PORT}" --bind 127.0.0.1

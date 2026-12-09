#!/bin/zsh
# Double-click me to play WORLD EXPLORER on the iPad (and this Mac).
# Open Safari on the iPad and type the address this window prints.
# Leave this window open while Patrick plays.
cd "$(dirname "$0")"
IP=$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || echo "")
LOG="${TMPDIR:-/tmp}/world-explorer-server.log"
isGame() { curl -sf "http://localhost:$1/index.html" 2>/dev/null | grep -q "World Explorer"; }
isFree() { python3 -c "import socket,sys; s=socket.socket(); s.bind(('0.0.0.0',int(sys.argv[1])))" "$1" 2>/dev/null; }
PORT=""
for p in 8040 8041 8042 8043 8044 8045 8046 8047 8048 8049; do
  if isGame $p; then PORT=$p; break; fi
  if isFree $p; then
    python3 -m http.server $p --bind 0.0.0.0 >"$LOG" 2>&1 &
    SERVER=$!
    PORT=$p
    break
  fi
done
for i in 1 2 3 4 5 6 7 8 9 10; do
  [ -n "$PORT" ] && isGame $PORT && break
  sleep 0.5
done
if [ -z "$PORT" ] || ! isGame $PORT; then
  echo "The game didn't start. Here's what went wrong:"
  [ -z "$PORT" ] && echo "   Every port from 8040 to 8049 is busy."
  cat "$LOG" 2>/dev/null
  echo ""
  echo "   If it says 'Operation not permitted': System Settings > Privacy & Security >"
  echo "   Files and Folders > Terminal, turn on 'Desktop Folder', then try again."
  [ -n "${SERVER:-}" ] && kill $SERVER 2>/dev/null
  read -k 1 "?Press any key to close."
  exit 1
fi
open "http://localhost:$PORT"
echo "🌍 World Explorer is running!"
echo ""
echo "   On this Mac:   http://localhost:$PORT"
if [ -n "$IP" ]; then
  echo "   On the iPad:   http://$IP:$PORT   (type this into Safari on the iPad)"
else
  echo "   (Couldn't find this Mac's Wi-Fi address. Is Wi-Fi on?)"
fi
echo ""
echo "   Hold the iPad sideways. Close this window to stop the game."
[ -n "${SERVER:-}" ] && wait $SERVER

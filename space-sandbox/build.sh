#!/bin/bash
# Builds Space Sandbox: bundles src/game.js (with Three.js) into one self-contained index.html.
# Needs /tmp/sb with three@0.170.0 and esbuild installed (npm i three@0.170.0 esbuild).
set -e
cd /tmp/sb
rm -rf src && cp -r /mnt/project-files/space-sandbox/src src
npx esbuild src/game.js --bundle --minify --format=iife --outfile=game.bundle.js --log-level=warning
python3 - <<'PY'
src=open('/mnt/project-files/space-sandbox/src/index.template.html').read()
js=open('/tmp/sb/game.bundle.js').read().replace('</script','<\\/script')
out=src.replace('<script src="game.bundle.js"></script>','<script>'+js+'</script>')
open('/mnt/project-files/space-sandbox/index.html','w').write(out)
print('built', len(out))
PY

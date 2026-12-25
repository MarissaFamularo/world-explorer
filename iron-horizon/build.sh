#!/bin/bash
# Builds Iron Horizon: bundles src/game.js (with Three.js) into one self-contained index.html.
# Needs /tmp/ih with three@0.170.0 and esbuild installed (npm i three@0.170.0 esbuild).
set -e
P=/mnt/project-files/iron-horizon
cd /tmp/ih
rm -rf src && cp -r $P/src src
npx esbuild src/game.js --bundle --minify --format=iife --outfile=game.bundle.js --log-level=warning
python3 - <<'PY'
P='/mnt/project-files/iron-horizon/'
src=open('/tmp/ih/src/index.template.html').read()
js=open('/tmp/ih/game.bundle.js').read().replace('</script','<\\/script')
out=src.replace('<script src="game.bundle.js"></script>','<script>'+js+'</script>')
open(P+'index.html','w').write(out)
open('/tmp/ih/index.html','w').write(out)
print('built', len(out))
PY

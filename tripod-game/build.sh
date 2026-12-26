#!/bin/bash
# Builds the Tripod game into one self-contained index.html.
# Needs /tmp/tg with three@0.170.0 and esbuild installed (npm i three@0.170.0 esbuild).
set -e
P=/mnt/project-files/tripod-game
cd /tmp/tg
rm -rf src && cp -r $P/src src
npx esbuild src/game.js --bundle --minify --format=iife --outfile=game.bundle.js --log-level=warning
python3 - <<'PY'
src=open('/tmp/tg/src/index.template.html').read()
js=open('/tmp/tg/game.bundle.js').read().replace('</script','<\\/script')
out=src.replace('<script src="game.bundle.js"></script>','<script>'+js+'</script>')
for f in ('/mnt/project-files/tripod-game/index.html','/tmp/tg/index.html'): open(f,'w').write(out)
# public.html is the one that goes on GitHub: it can be saved for offline play
P='/mnt/project-files/tripod-game/'
pub=out.replace('</title>','</title>\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icon-180.png">\n<link rel="icon" href="icon-180.png">',1)
i=pub.rindex('</body>'); pub=pub[:i]+open(P+'public/offline.html').read()+pub[i:]
open(P+'public.html','w').write(pub)
print('built',len(out))
PY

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
import base64,re
# public.html has none of the shared pictures in it; it is the one that goes on GitHub Pages
pub=re.sub(r'background-image:url\(art/[^)]+\);?','',out).replace('<body>','<body class="noart">').replace('</style>','  .noart .art { display:none; }\n</style>',1)
# offline mode only works from a real web address, so only the public page has it (public/ holds the other files that go next to it)
pub=pub.replace('</title>','</title>\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icon-180.png">\n<link rel="icon" href="icon-180.png">',1).replace('</body>',open(P+'public/offline.html').read()+'</body>',1)
assert 'art/' not in pub.split('<script>')[0]
open(P+'public.html','w').write(pub)
out=re.sub(r'url\((art/[^)]+)\)',lambda m:'url(data:image/jpeg;base64,'+base64.b64encode(open(P+'src/'+m[1],'rb').read()).decode()+')',out)
open(P+'index.html','w').write(out)
open('/tmp/ih/index.html','w').write(out)
print('built', len(out))
PY

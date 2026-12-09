set -e
cd /tmp/wg
rm -rf src && cp -r /mnt/project-files/world-explorer/src src
npx esbuild src/game.js --bundle --minify --format=iife --outfile=game.bundle.js --log-level=warning
python3 - <<'PY'
src=open('/mnt/project-files/world-explorer/src/index.template.html').read()
js=open('/tmp/wg/game.bundle.js').read().replace('</script','<\\/script')
out=src.replace('<script src="game.bundle.js"></script>','<script>'+js+'</script>')
open('/mnt/project-files/world-explorer/Play World Explorer.html','w').write(out); open('/mnt/project-files/world-explorer/index.html','w').write(out)
print('built', len(out))
PY

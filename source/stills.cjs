/* Draws the objects of source/world.js as pictures into assets/objects/. Run after changing an object:
     npx esbuild source/world.js --bundle --minify --format=iife --global-name=PA --outfile=assets/world.js    (needs three@0.180)
     node source/stills.cjs                                                                                  (needs playwright) */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage();
  p.on('pageerror', e => { console.error(e); process.exitCode = 1; });
  await p.addScriptTag({ path: path.join(root, 'assets/world.js') });
  const out = path.join(root, 'assets/objects'); fs.mkdirSync(out, { recursive: true });
  for (const n of await p.evaluate(() => Object.keys(PA.OBJECTS))) {
    const url = await p.evaluate(n => { const c = document.createElement('canvas'); c.width = c.height = 880; return PA.still(c, n); }, n);
    fs.writeFileSync(path.join(out, n + '.webp'), Buffer.from(url.split(',')[1], 'base64'));
  }
  await b.close();
})();

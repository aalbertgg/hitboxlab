// Build only public site files, preserving the existing URL structure.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
process.chdir(root);
const out = path.join(root, 'dist');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const pages = ['index.html', 'en/index.html', 'coches/octane/index.html', 'en/cars/octane/index.html', 'coches/fennec/index.html', 'en/cars/fennec/index.html', 'coches/dominus/index.html', 'en/cars/dominus/index.html'];
const publicFiles = [...pages, 'robots.txt', 'sitemap.xml', 'apple-touch-icon.png', 'favicon-32.png', 'favicon.svg', 'google5247de86612d0f5d.html', 'logo-mark.png', 'og-image.png'];
for (const file of publicFiles) {
  const dest = path.join(out, file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(path.join(root, file), dest);
}
fs.cpSync(path.join(root, 'assets'), path.join(out, 'assets'), { recursive: true });
// Render profile diagrams from their shared frame/scale and original body outlines.
const { replaceProfileBlueprint } = require('./profile-blueprints.cjs');
for (const page of pages.filter(p => /^(?:coches|en\/cars)\//.test(p))) {
  const car = page.split('/').at(-2);
  if (car === 'dominus') continue; // Own inline three-view diagram and zoom controls.
  const lang = page.startsWith('en/') ? 'en' : 'es';
  const dest = path.join(out, page);
  fs.writeFileSync(dest, replaceProfileBlueprint(fs.readFileSync(dest, 'utf8'), car, lang));
}
require('./build-fonts.cjs').buildComparatorFonts(root, out);
const { renderInformationalContent } = require('./render-content.cjs');
const { renderInitialComparator } = require('./render-comparator.cjs');
const pickerCode = fs.readFileSync(path.join(root, 'assets', 'car-picker.js'), 'utf8');
const sharedData = fs.readFileSync(path.join(root, 'assets', 'hitbox-data.js'), 'utf8');
for (const page of ['index.html', 'en/index.html']) {
  const dest = path.join(out, page);
  const rendered = renderInitialComparator(renderInformationalContent(fs.readFileSync(dest, 'utf8'), sharedData), sharedData, pickerCode);
  fs.writeFileSync(dest, rendered);
  console.log(page + ': informational sections available in initial HTML');
}
for (const kind of ['comparator', 'profile']) {
  const css = path.join(out, 'assets', 'tailwind-' + kind + '.css');
  execFileSync(process.execPath, [require.resolve('tailwindcss/lib/cli.js'), '-c', 'tailwind.' + kind + '.cjs', '-i', 'styles/tailwind.css', '-o', css, '--minify'], { stdio: 'inherit' });
  const result = fs.readFileSync(css, 'utf8');
  for (const selector of ['.font-display', '.text-team-blue', '.text-team-orange', '.bg-card', '.grid', '.hidden', '.flex']) {
    if (!result.includes(selector)) throw new Error('Missing utility ' + selector + ' in ' + kind);
  }
  if (kind === 'comparator') {
    for (const selector of ['.bg-team-blue\\/15', '.bg-team-orange\\/15', '.opacity-70', '.lg\\:sticky']) {
      if (!result.includes(selector)) throw new Error('Missing dynamic utility ' + selector);
    }
  }
  console.log(kind + ': ' + Buffer.byteLength(result) + ' bytes CSS; required utilities present');
}
for (const page of pages) {
  const html = fs.readFileSync(path.join(out, page), 'utf8');
  if (html.includes('cdn.tailwindcss.com')) throw new Error('Unexpected Play CDN in ' + page);
  for (const m of html.matchAll(/(?:src|href)="(\/assets\/[^"?#]+)"/g)) {
    if (!fs.existsSync(path.join(out, m[1].slice(1)))) throw new Error('Missing asset ' + m[1]);
  }
}
console.log('All ' + pages.length + ' HTML pages, assets, sitemap, robots and verification file ready.');

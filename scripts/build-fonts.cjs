// Self-host original fonts with upstream unicode ranges and licenses.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const entries = [
  {pkg:'@fontsource-variable/orbitron', family:'Orbitron', css:['index.css'], preload:['orbitron-latin-wght-normal.woff2'], display:'optional'},
  {pkg:'@fontsource/rajdhani', family:'Rajdhani', css:['400.css','500.css','600.css','700.css'], preload:['rajdhani-latin-400-normal.woff2','rajdhani-latin-600-normal.woff2','rajdhani-latin-700-normal.woff2'], display:'optional'},
  {pkg:'@fontsource-variable/caveat', family:'Caveat', css:['index.css'], preload:[], display:'swap'}
];
function buildComparatorFonts(root, out) {
  const dir = path.join(out, 'assets', 'fonts');
  fs.mkdirSync(dir,{recursive:true});
  const declarations=[], copied=new Set(), preloads=[];
  for(const entry of entries) {
    const source=path.join(root,'node_modules',entry.pkg);
    const license=fs.readdirSync(source).find(n=>/^license(?:\.txt|\.md)?$/i.test(n)||/^ofl(?:\.txt|\.md)?$/i.test(n));
    assert(license,'Missing font license: '+entry.pkg);
    fs.copyFileSync(path.join(source,license),path.join(dir,entry.family+'-LICENSE.txt'));
    for(const sheet of entry.css) {
      const css=fs.readFileSync(path.join(source,sheet),'utf8');
      const faces=[...css.matchAll(/@font-face\s*\{([^}]+)\}/g)];
      assert(faces.length,'No font faces in '+entry.pkg+'/'+sheet);
      for(const [,body] of faces) {
        const match=body.match(/url\(\s*['"]?([^'")\s]+\.woff2)['"]?\s*\)/i);
        assert(match,'Missing WOFF2 in '+entry.pkg+'/'+sheet);
        const file=path.basename(match[1]);
        const original=path.resolve(source,match[1]);
        assert(original.startsWith(source+path.sep),'Unexpected font path');
        assert(fs.existsSync(original),'Missing '+original);
        if(!copied.has(file)){fs.copyFileSync(original,path.join(dir,file));copied.add(file);}
        const clean=body.replace(/font-family\s*:[^;]+;/i,"font-family: '"+entry.family+"';")
          .replace(/font-display\s*:[^;]+;/i,'')
          .replace(/src\s*:[^;]+;/i,"src: url('./"+file+"') format('woff2');");
        assert(/font-weight\s*:/.test(clean),'Missing font weight');
        declarations.push('@font-face{'+clean+'font-display:'+entry.display+';}');
      }
    }
    for(const name of entry.preload){assert(copied.has(name),'Missing critical font '+name);preloads.push(name);}
  }
  fs.writeFileSync(path.join(dir,'comparator-fonts.css'),declarations.join('\n'));
  const tags=preloads.map(n=>'<link rel="preload" href="/assets/fonts/'+n+'" as="font" type="font/woff2" crossorigin>').join('\n');
  for(const page of ['index.html','en/index.html']){
    const dest=path.join(out,page);
    const html=fs.readFileSync(dest,'utf8');
    const marker='<!-- Local comparator font assets are inserted by the production build. -->';
    assert.equal(html.split(marker).length,2,'Missing unique font marker '+page);
    const next=html.replace(marker,tags);
    assert(!next.includes('fonts.googleapis.com')&&!next.includes('fonts.gstatic.com'),'External comparator fonts remain');
    fs.writeFileSync(dest,next);
  }
  console.log('Comparator font assets: '+copied.size+' WOFF2 files, '+preloads.length+' critical preloads; OFL licenses included.');
}
module.exports={buildComparatorFonts};

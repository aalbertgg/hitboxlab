// Generate the default comparator with the existing UI templates and update() logic.
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {parseHTML} = require('linkedom');
function between(s,a,b) {
  const start=s.indexOf(a),end=s.indexOf(b,start);
  assert(start>=0&&end>start,'Missing comparator render boundary: '+a);
  return s.slice(start,end);
}
function renderInitialComparator(html, sharedData, pickerCode) {
  const main=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).find(s=>s.includes('function renderComparator()'));
  assert(main,'Missing comparator script');
  const data=main.slice(0,main.indexOf('// ================= ESTRUCTURA'));
  const structure=between(main,'// ================= ESTRUCTURA','// Reuse the pre-rendered comparison');
  const calculations=between(main,'function card(team) {','// ================= SECCIONES EXTRA');
  const share=between(main,'const shareLabel =',"$('share').addEventListener");
  // Match the browser's locale flag when executing the extracted share-button template.
  const language=html.match(/<html\b[^>]*\blang="(es|en)"/i);
  assert(language,'Missing supported page language');
  const {document}=parseHTML('<html lang="'+language[1]+'"><body><div id="app"></div></body></html>');
  const context={document,location:{search:''},URLSearchParams,EN:document.documentElement.lang==='en'};
  const source=[sharedData,pickerCode,data,structure,
    "$('app').innerHTML = renderComparator();",
    "const carPickers = {blue:{sync(){}},orange:{sync(){}}}; function syncUrl(){}",
    calculations,share,'update();'].join('\n');
  vm.runInNewContext(source,context,{timeout:5000});
  const app=document.getElementById('app');
  assert.equal(app.querySelector('#nameA').textContent,'Octane');
  assert.equal(app.querySelector('#nameB').textContent,'Dominus');
  assert.equal(app.querySelector('#cards').children.length,2);
  assert.equal(app.querySelectorAll('#share').length,1);
  assert.equal(app.querySelector('#share-t').textContent,language[1]==='en'?'Copy link':'Copiar enlace','Incorrect share button language');
  assert.equal(app.querySelectorAll('#picker-blue, #picker-orange').length,2);
  for(const id of ['scoreA','scoreB','dims-blue','dims-orange','how-blue','how-orange','va-0','vb-8','dl-8']){
    assert(app.querySelector('#'+id).textContent.trim(),'Empty initial field '+id);
  }
  for(const team of ['blue','orange']){
    assert(app.querySelector('#top-'+team).getAttribute('style').includes('width:'));
    assert.equal(app.querySelectorAll('#picker-'+team+' [aria-pressed="true"]').length,1);
  }
  const ids=[...app.querySelectorAll('[id]')].map(e=>e.id);
  assert.equal(new Set(ids).size,ids.length,'Duplicate comparator ID');
  const placeholder='<div id="app" class="flex flex-col gap-8"></div>';
  assert.equal(html.split(placeholder).length,2,'Unexpected comparator placeholder');
  return html.replace(placeholder,()=>'<div id="app" class="flex flex-col gap-8">'+app.innerHTML+'</div>');
}
module.exports={renderInitialComparator};

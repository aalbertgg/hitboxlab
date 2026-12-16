// Render the existing informational sections into the initial HTML at build time.
// The browser and the build use the same renderExtra() function and hitbox data.
const vm = require('node:vm');

function between(source, start, end) {
  const a = source.indexOf(start), b = source.indexOf(end, a);
  if (a < 0 || b <= a) throw new Error('Missing render boundaries: ' + start);
  return source.slice(a, b);
}

function renderInformationalContent(html, sharedData) {
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
  const main = scripts.map(m => m[1]).find(s => s.includes('function renderExtra() {'));
  if (!main) throw new Error('Missing informational renderer');
  const end = main.indexOf('// ================= ESTRUCTURA');
  if (end < 0) throw new Error('Missing data boundary');
  const data = main.slice(0, end);
  const functions = between(main, 'function sketch(h) {', "$('extra').addEventListener('click'");
  const content = vm.runInNewContext(sharedData + '\n' + data + '\n' + functions + '\nrenderExtra();', {}, {timeout: 5000});
  if (typeof content !== 'string' || (content.match(/<svg viewBox="0 0 380 374"/g) || []).length !== 6 || !content.includes('<table')) {
    throw new Error('Informational HTML is incomplete');
  }
  const placeholder = '<div id="extra" class="flex flex-col gap-14"></div>';
  if (html.split(placeholder).length !== 2) throw new Error('Expected exactly one informational placeholder');
  return html.replace(placeholder, () => '<div id="extra" class="flex flex-col gap-14">' + content + '</div>');
}
module.exports = {renderInformationalContent};

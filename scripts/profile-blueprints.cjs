// Shared diagram frame and dimension annotations for the individual car profiles.
// Each silhouette is an original illustrative drawing, not a measured model or in-game asset.
const fs = require('node:fs');
const path = require('node:path');
const BEGIN = '<!-- profile-blueprint:start -->';
const END = '<!-- profile-blueprint:end -->';

const silhouettes = {
  octane: {
    side: `<g transform="translate(0 10)">
      <path d="M100 183 L111 166 L143 158 L174 126 L226 121 L257 145 L286 150 L296 167 L313 173 L313 184 L289 184" stroke="#eef2fb" stroke-width="2.2"/>
      <path d="M205 184 H184 M127 184 H112 L100 183" stroke="#eef2fb" stroke-width="2.2"/>
      <path d="M145 158 L177 132 L223 128 L249 147 M143 158 L249 147 M174 126 L177 158 M226 121 L224 154" stroke="#9aa5c0" stroke-width="1.25" opacity=".8"/>
      <path d="M273 146 L286 136 L302 137 L302 143 L286 144" stroke="#ff8a3d" stroke-width="1.5"/>
      <g stroke="#ff8a3d" stroke-width="2"><circle cx="151" cy="184" r="18"/><circle cx="257" cy="184" r="18"/></g>
      <g stroke="#9aa5c0" stroke-width="1.2"><circle cx="151" cy="184" r="8"/><circle cx="257" cy="184" r="8"/></g>
    </g>`,
    top: `<path d="M446 111.5 L453 87 L473 75 L530 75 L552 87 L560 111.5 L552 136 L530 148 L473 148 L453 136 Z" stroke="#eef2fb" stroke-width="2"/>
      <path d="M471 91 L485 84 H521 L537 92 L541 131 L523 139 H485 L469 131 Z M503 84 V139" stroke="#9aa5c0" stroke-width="1.25"/>`,
    front: `<path d="M444 300 L452 275 L469 253 H537 L554 275 L562 300 Z" stroke="#eef2fb" stroke-width="2.1"/>
      <path d="M467 269 L476 258 H530 L539 269 L543 282 H463 Z M454 291 H552" stroke="#9aa5c0" stroke-width="1.3"/>
      <path d="M444 294 H439 M567 294 H562" stroke="#ff8a3d" stroke-width="3"/>`
  },
  fennec: {
    // Front faces left. Short bonnet, taller athletic stance, wide wheel arches,
    // a compact cabin and abrupt rear; intentionally a simplified original outline.
    side: `<path d="M96 191 L96 169 L102 160 L117 156 L148 150 L170 132 L185 128 H246 L262 139 L278 155 L292 160 L302 174 L306 184 V193 H287 A23 23 0 0 0 241 193 H158 A23 23 0 0 0 112 193 Z" stroke="#eef2fb" stroke-width="2.2"/>
      <path d="M151 151 L174 135 L187 132 H243 L257 142 L266 153 H151 M183 135 L178 153 M231 132 L232 153 M148 158 L239 158 L245 168 M178 159 L175 185 H237" stroke="#9aa5c0" stroke-width="1.35" opacity=".85"/>
      <path d="M100 168 H119 L125 162 H144 M96 182 H110 M287 181 H305 M267 155 L287 157 M244 129 L259 128 L265 133" stroke="#eef2fb" stroke-width="1.3"/>
      <path d="M106 189 L112 177 L121 170 L134 167 L149 171 L157 181 M241 181 L249 171 L263 167 L278 171 L286 183 M164 186 H235" stroke="#9aa5c0" stroke-width="1.1"/>
      <g stroke="#ff8a3d" stroke-width="2"><circle cx="135" cy="197" r="20.5"/><circle cx="264" cy="197" r="20.5"/></g>
      <g stroke="#9aa5c0" stroke-width="1.2"><circle cx="135" cy="197" r="9"/><circle cx="264" cy="197" r="9"/></g>`,
    top: `<path d="M447 86 L455 75 L473 72.5 L538 72.5 L551 79 L560 89 V134 L551 144 L538 150 H473 L455 147 L447 137 Z" stroke="#eef2fb" stroke-width="2"/>
      <path d="M478 78 L490 87 L535 87 L548 95 V128 L535 137 H490 L478 145 Z M490 87 V137 M535 87 V137 M453 86 H475 V137 H453 Z" stroke="#9aa5c0" stroke-width="1.25"/>
      <path d="M457 81 H469 M457 142 H469 M550 88 V135" stroke="#eef2fb" stroke-width="1.1"/>`,
    front: `<path d="M444 298 L446 274 L455 265 L465 253 H541 L551 265 L560 274 L562 298 L557 301 H449 Z" stroke="#eef2fb" stroke-width="2.1"/>
      <path d="M467 258 H539 L547 274 H459 Z M448 279 H558 M451 297 H555" stroke="#9aa5c0" stroke-width="1.3"/>
      <path d="M477 282 H529 V292 H477 Z M481 285 H525 M481 289 H525 M449 302 V312 H441 V300 M557 302 V312 H565 V300" stroke="#9aa5c0" stroke-width="1.25"/>
      <g stroke="#eef2fb" stroke-width="1.5"><circle cx="465" cy="286.8" r="5.2"/><circle cx="541" cy="286.8" r="5.2"/><path d="M450 296 H556"/></g>`
  }
};

function renderProfileBlueprint(car, lang) {
  const shape = silhouettes[car];
  if (!shape || !['es','en'].includes(lang)) throw new Error('Unsupported profile blueprint');
  const es = lang === 'es', name = car === 'fennec' ? 'Fennec' : 'Octane';
  const [side,top,front,length,height,width,foot] = es
    ? ['VISTA LATERAL','VISTA SUPERIOR','VISTA FRONTAL','longitud','altura','anchura','HITBOX OCTANE · ESQUEMA TÉCNICO SIMPLIFICADO']
    : ['SIDE VIEW','TOP VIEW','FRONT VIEW','length','height','width','OCTANE HITBOX · SIMPLIFIED TECHNICAL DIAGRAM'];
  const labels = es ? [
    'Vista lateral: longitud 118,01 uu y altura 36,16 uu',
    'Vista superior: longitud 118,01 uu y anchura 84,20 uu',
    'Vista frontal: anchura 84,20 uu y altura 36,16 uu'
  ] : [
    'Side view: length 118.01 uu and height 36.16 uu',
    'Top view: length 118.01 uu and width 84.20 uu',
    'Front view: width 84.20 uu and height 36.16 uu'
  ];
  const description = es
    ? `Esquema orientativo del ${name} con la hitbox Octane en vista lateral, superior y frontal. Cotas proporcionales por vista; carrocería no medida.`
    : `Illustrative ${name} diagram with the Octane hitbox in side, top and front views. Proportional hitbox dimensions within each view; body geometry is not measured.`;
  const note = es
    ? 'Cotas de la hitbox Octane. La carrocería es una ilustración orientativa, no una medición de su encaje real.'
    : 'Dimensions refer to the Octane hitbox. The body outline is illustrative, not a measurement of its actual fit.';
  // Orthographic proportions are consistent within each view:
  // L/H = 118.01/36.16, L/W = 118.01/84.20, W/H = 84.20/36.16.
  // The three panels use different magnifications; positions and scales are shared by both cars.
  const lengthSide = 236, heightSide = (lengthSide*36.16/118.01).toFixed(2);
  const lengthTop = 122, widthTop = (lengthTop*84.20/118.01).toFixed(2);
  const widthFront = 128, heightFront = (widthFront*36.16/84.20).toFixed(2);
  const bottomSide = (126+Number(heightSide)).toFixed(2), bottomTop = (68+Number(widthTop)).toFixed(2), bottomFront = (251+Number(heightFront)).toFixed(2);
  const graphic = `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <rect x="28" y="34" width="348" height="316" rx="16" fill="url(#profilePanel)" stroke="#1f2a48"/>
    <rect x="394" y="34" width="218" height="148" rx="16" fill="url(#profilePanel)" stroke="#1f2a48"/>
    <rect x="394" y="202" width="218" height="148" rx="16" fill="url(#profilePanel)" stroke="#1f2a48"/>
    <g fill="#9aa5c0" font-family="Orbitron, sans-serif" font-size="12">
      <text x="48" y="58">${side}</text><text x="414" y="55">${top}</text><text x="503" y="224" text-anchor="middle" font-size="11">${front}</text>
    </g>
    <!-- Side view -->
    ${shape.side}
    <rect x="82" y="126" width="${lengthSide}" height="${heightSide}" rx="2" stroke="#33b5ff" stroke-width="1.5" stroke-dasharray="6 6" data-hitbox-view="side"/>
    <path d="M82 240H318 M82 234v12 M318 234v12" stroke="#ff8a3d" stroke-width="1.5"/>
    <path d="M64 126V${bottomSide} M58 126h12 M58 ${bottomSide}h12" stroke="#33b5ff" stroke-width="1.5"/>
    <!-- Top view. Length is horizontal; width is vertical. -->
    ${shape.top}
    <rect x="442" y="68" width="${lengthTop}" height="${widthTop}" rx="2" stroke="#33b5ff" stroke-width="1.5" stroke-dasharray="5 5" data-hitbox-view="top"/>
    <path d="M442 164H564 M442 160v8 M564 160v8" stroke="#ff8a3d" stroke-width="1.45"/>
    <path d="M430 68V${bottomTop} M426 68h8 M426 ${bottomTop}h8" stroke="#33b5ff" stroke-width="1.45"/>
    <!-- Front view -->
    ${shape.front}
    <rect x="439" y="251" width="${widthFront}" height="${heightFront}" rx="2" stroke="#33b5ff" stroke-width="1.5" stroke-dasharray="5 5" data-hitbox-view="front"/>
    <path d="M424 251V${bottomFront} M418 251h12 M418 ${bottomFront}h12" stroke="#33b5ff" stroke-width="1.5"/>
    <path d="M439 324H567 M439 318v12 M567 318v12" stroke="#ff8a3d" stroke-width="1.5"/>
  </g>
  <g fill="#eef2fb" font-family="Orbitron, sans-serif" font-size="11">
    <text x="200" y="260" text-anchor="middle">118.01 uu · ${length}</text>
    <text x="46" y="162" text-anchor="middle" transform="rotate(-90 46 162)">36.16 uu · ${height}</text>
    <text x="503" y="177" text-anchor="middle" font-size="10">118.01 uu · ${length}</text>
    <text x="416" y="111.5" text-anchor="middle" transform="rotate(-90 416 111.5)" font-size="9">84.20 uu · ${width}</text>
    <text x="409" y="279" text-anchor="middle" transform="rotate(-90 409 279)" font-size="9">36.16 uu · ${height}</text>
    <text x="503" y="343" text-anchor="middle">84.20 uu · ${width}</text>
    <text x="320" y="372" text-anchor="middle" fill="#9aa5c0" font-size="12">${foot}</text>
  </g>`;
  const definition = `<svg width="0" height="0" aria-hidden="true" class="absolute h-0 w-0 overflow-hidden"><defs><linearGradient id="profilePanel" x1="0" x2="1"><stop offset="0" stop-color="#33b5ff" stop-opacity=".10"/><stop offset="1" stop-color="#ff8a3d" stop-opacity=".06"/></linearGradient><g id="profileBlueprintContent">${graphic}</g></defs></svg>`;
  const desktop = `<svg viewBox="0 0 640 390" role="img" aria-label="${description}" class="hidden h-auto w-full sm:block"><use href="#profileBlueprintContent"/></svg>`;
  const regions = ['26 32 352 320','392 32 222 152','392 200 222 152'];
  const mobile = `<div class="grid gap-3 sm:hidden">${regions.map((box,i)=>`<svg viewBox="${box}" role="img" aria-label="${labels[i]}" class="h-auto w-full"><use href="#profileBlueprintContent"/></svg>`).join('')}</div>`;
  return [BEGIN,definition,desktop,mobile,`<p class="mt-2 text-xs leading-relaxed text-muted-foreground">${note}</p>`,END].join('\n');
}
function replaceProfileBlueprint(html, car, lang) {
  const a=html.indexOf(BEGIN), b=html.indexOf(END);
  if(a<0 || b<a || html.indexOf(BEGIN,a+BEGIN.length)!==-1 || html.indexOf(END,b+END.length)!==-1) throw new Error('Missing/duplicate profile blueprint region');
  return html.slice(0,a)+renderProfileBlueprint(car,lang)+html.slice(b+END.length);
}
module.exports={renderProfileBlueprint,replaceProfileBlueprint};
if(require.main===module){
  const root=path.resolve(__dirname,'..');
  for(const car of Object.keys(silhouettes)) for(const lang of ['es','en']){
    const file=path.join(root,lang==='es'?'coches':'en/cars',car,'index.html');
    fs.writeFileSync(file,replaceProfileBlueprint(fs.readFileSync(file,'utf8'),car,lang));
  }
}

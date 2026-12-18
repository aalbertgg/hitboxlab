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
    // Original, non-measured compact sport-hatch illustration: upright ends, broad
    // shoulders, nearly flat roof, large wheels and a short rear overhang.
    side: `<path d="M92 195 L92 164 Q92 159 99 157 L156 149 L184 131 Q191 126 199 126 H258 Q266 126 271 131 L284 148 L301 151 Q307 153 307 160 L308 181 L312 185 V194 L303 196 H296 A24 24 0 0 0 248 196 H153 A24 24 0 0 0 105 196 Z" stroke="#eef2fb" stroke-width="2.2"/>
      <path d="M160 149 L187 135 Q194 130 200 130 H256 Q262 130 266 135 L276 147 Z M239 130 L244 149 M158 155 L239 151 L278 151 M162 156 L162 181 M244 153 L239 183 M155 184 H237" stroke="#9aa5c0" stroke-width="1.25" opacity=".9"/>
      <path d="M94 163 L155 153 M94 183 H100 M299 181 H310 M92 193 H104 M296 192 H312 M153 191 H248" stroke="#eef2fb" stroke-width="1.2"/>
      <path d="M103 187 Q108 170 129 168 Q149 168 156 185 M246 186 Q250 169 272 168 Q293 169 299 187" stroke="#9aa5c0" stroke-width="1.2"/>
      <path d="M268 127 H289 L299 123 L302 128 L290 132 H274" stroke="#ff8a3d" stroke-width="1.45"/>
      <g stroke="#ff8a3d" stroke-width="2"><circle cx="129" cy="197" r="20.5"/><circle cx="272" cy="197" r="20.5"/></g>
      <g stroke="#9aa5c0" stroke-width="1.2"><circle cx="129" cy="197" r="9"/><circle cx="272" cy="197" r="9"/></g>`,
    top: `<g transform="translate(503 111.5) scale(1.05 .93) translate(-503 -111.5)"><path d="M447 85 Q447 79 455 77 L463 75 H478 L486 78 H522 L531 73 H549 Q557 73 559 81 V142 Q557 150 549 150 H531 L522 145 H486 L478 148 H463 L455 146 Q447 144 447 138 Z" stroke="#eef2fb" stroke-width="2"/>
      <path d="M483 80 Q473 111.5 483 143 M496 79 Q489 111.5 496 144 H544 V79 Z M483 80 L496 79 M483 143 L496 144 M452 88 H474 M452 135 H474 M451 102 H478 M451 121 H478" stroke="#9aa5c0" stroke-width="1.25"/>
      <path d="M551 77 H557 V146 H551 M458 79 V83 M458 140 V144" stroke="#eef2fb" stroke-width="1.05"/></g>`,
    front: `<g transform="translate(503 282) scale(.93 1.10) translate(-503 -282)"><path d="M440 297 L442 281 L450 275 L456 264 Q460 253 469 253 H537 Q546 253 550 264 L556 275 L564 281 L566 297 L563 303 H443 Z" stroke="#eef2fb" stroke-width="2.15"/>
      <path d="M468 258 H538 L548 273 H458 Z M448 279 H558 M458 274 L466 280 M548 274 L540 280" stroke="#9aa5c0" stroke-width="1.25"/>
      <path d="M447 283 H559 L555 296 H451 Z M476 285 H530 L533 293 H473 Z M478 288 H528 M478 291 H528 M445 298 H561 M443 303 V310 H450 V303 M556 303 V310 H563 V303" stroke="#9aa5c0" stroke-width="1.35"/>
      <g stroke="#eef2fb" stroke-width="1.45"><ellipse cx="461" cy="289" rx="5.49" ry="4.64"/><ellipse cx="545" cy="289" rx="5.49" ry="4.64"/></g></g>`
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

const views = require('./profile-views.json');
const marker = '<!-- profile-blueprint -->';
const style = `
.bp{min-width:0;background:#080f1d;padding:15px;border:1px solid #202840;border-radius:8px}
.bp header,.bpZoom header{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}
.bp h2,.bpZoom h2{font:600 12px Orbitron,sans-serif;letter-spacing:1px;text-transform:uppercase}
.bpGrid{display:grid;grid-template-columns:1.55fr 1fr;gap:8px;margin:12px 0}
.bpGrid button,.bpZoom{background-color:#08192e;background-image:linear-gradient(#3275ab20 1px,transparent 1px),linear-gradient(90deg,#3275ab20 1px,transparent 1px);background-size:18px 18px;border:1px solid #284866;color:#83d9ff;padding:10px;border-radius:6px;text-align:left;font:600 11px Orbitron,sans-serif;text-transform:uppercase;letter-spacing:1px}
.bpGrid button{display:flex;flex-direction:column;cursor:zoom-in;min-width:0}
.bpGrid button:first-child{grid-column:1/-1}
.bpGrid svg,.bpZoom svg{width:100%;margin:auto 0;padding-top:8px}
.bp button:hover,.bpZoom button:hover{border-color:#80daff}
.bpToggle,.bpZoom button{padding:7px 10px;border:1px solid #3275ab;color:#82d8ff;border-radius:5px;font:600 15px Rajdhani,sans-serif}
.bpZoom{margin:auto;width:min(96vw,1100px);padding:16px}
.bpZoom svg{max-height:73vh}
.bpZoom::backdrop{background:#010613de}
.bpOff .box{display:none}
.bp small{color:#ffab69;display:block;line-height:1.35}
@media(max-width:600px){.bpGrid{grid-template-columns:1fr}.bpGrid button:last-child svg{height:160px}.bpGrid button{padding:7px}main>header{padding:16px!important}}
`;
function replaceProfileBlueprint(html,car,lang){
  if(html.split(marker).length!==2 || !views[car]) throw Error('Missing or duplicate blueprint: '+car);
  const name=car[0].toUpperCase()+car.slice(1), es=lang==='es';
  const labels=es?['Lateral','Superior','Frontal']:['Side','Top','Front'];
  const buttons=views[car].map((svg,i)=>`<button type="button" aria-label="${es?'Ampliar':'Enlarge'} · ${name} · ${labels[i]}"><span>${labels[i]} +</span>${svg}</button>`).join('\n');
  const content=`<section class="bp" aria-labelledby="bpTitle">
    <svg height="0" width="0" aria-hidden="true"><defs><linearGradient id="paint" x2="0" y2="1"><stop stop-color="#285b89"/><stop offset="1" stop-color="#0b2138"/></linearGradient></defs></svg>
    <header><h2 id="bpTitle">${name} / Blueprint</h2>
    <button class="bpToggle" data-show="${es?'Mostrar hitbox':'Show hitbox'}" data-hide="${es?'Ocultar hitbox':'Hide hitbox'}">${es?'Ocultar hitbox':'Hide hitbox'}</button></header>
    <div class="bpGrid">${buttons}</div>
    <small>${es?'Posición aproximada de la hitbox · Pulsa para ampliar':'Approximate hitbox position · Tap to enlarge'}</small>
  </section>`;
  const zoom=`<dialog class="bpZoom" aria-labelledby="bpView"><header><h2 id="bpView"></h2><button>${es?'Cerrar':'Close'}</button></header><div></div></dialog>
  <script>
  (()=>{
    const panel=document.querySelector('.bp'), dialog=document.querySelector('.bpZoom');
    const toggle=panel.querySelector('.bpToggle');
    toggle.onclick=()=>{
      const hidden=panel.classList.toggle('bpOff');
      dialog.classList.toggle('bpOff',hidden);
      toggle.textContent=hidden?toggle.dataset.show:toggle.dataset.hide;
    };
    panel.querySelectorAll('.bpGrid button').forEach(button=>{
      button.onclick=()=>{
        dialog.querySelector('h2').textContent=button.getAttribute('aria-label').split(' · ').slice(1).join(' · ');
        dialog.querySelector('div').replaceChildren(button.querySelector('svg').cloneNode(true));
        dialog.showModal();
      };
    });
    dialog.querySelector('button').onclick=()=>dialog.close();
  })();
  </script>`;
  return html.replace('</head>','<style>'+style+'</style></head>').replace(marker,content).replace('</body>',zoom+'</body>');
}
module.exports={replaceProfileBlueprint};

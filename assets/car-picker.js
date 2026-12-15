// Bilingual grouped car picker. Native buttons and disclosure semantics.
const HitboxPicker = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  // Search-only aliases: displayed names, URLs and hitboxes remain unchanged.
  // Skyline and Ice Charger collaboration: Rocket League, May 17, 2023.
  // https://www.rocketleague.com/news/rule-the-streets-with-the-fast-and-furious-dodge-charger-srt-hellcat
  const fast = ["fast and furious", "fast furious", "a todo gas", "rapidos y furiosos"];
  const aliases = {
    "'99 Nissan Skyline GT-R R34": ["Nissan Skyline R34","Nissan GTR R34","1999 Nissan Skyline","Brian O'Conner",...fast],
    "Nissan Skyline GT-R (R32)": ["Nissan Skyline R32","Nissan GTR R32"],
    "Ice Charger": ["Dodge Ice Charger",...fast],
    "Fast & Furious Dodge Charger": ["70 Dodge Charger RT","1970 Dodge Charger",...fast],
    "Fast & Furious Dodge Charger SRT Hellcat": ["Dodge Hellcat","Charger Hellcat",...fast],
    "Fast & Furious Pontiac Fiero": ["Pontiac Fiero",...fast],
    "Fast & Furious Mazda RX-7": ["Mazda RX7",...fast],
    "'16 Batmobile": ["2016 Batmobile","Batman","Batman v Superman","Batmovil"],
    "'89 Batmobile": ["1989 Batmobile","Batman","Batmovil"],
    "Batmobile (2022)": ["2022 Batmobile","Batman","Batmovil"],
    "The Dark Knight Tumbler": ["Batman","Batmobile","Batmovil","El caballero oscuro"],
    "DeLorean Time Machine": ["Back to the Future","Regreso al futuro","Volver al futuro"],
    "Ecto-1": ["Ghostbusters","Cazafantasmas","Ecto 1"],
    "K.I.T.T.": ["KITT","Knight Rider","El coche fantastico"],
    "Bone Shaker": ["Hot Wheels"], "Twin Mill III": ["Hot Wheels","Twin Mill 3"],
    "Lightning McQueen": ["Cars","Rayo McQueen"], "Bumblebee": ["Transformers"],
    "The Mystery Machine": ["Scooby Doo","Maquina del misterio"],
    "Turtle Van": ["Teenage Mutant Ninja Turtles","TMNT","Tortugas ninja"],
    "007’s Aston Martin DB5": ["James Bond","007 DB5"],
    "007’s Aston Martin DBS": ["James Bond","007 DBS"],
    "007’s Aston Martin Valhalla": ["James Bond","007 Valhalla"],
    "Honda Civic Type R-LE": ["Honda Civic Type RLE","Honda Civic Type R Limited Edition"],
    "Volkswagen Golf GTI": ["VW Golf GTI"], "Volkswagen Golf GTI RLE": ["VW Golf GTI RLE"],
    "Formula 1 2021": ["F1 2021","Formula One 2021"], "Formula 1 2022": ["F1 2022","Formula One 2022"],
    "Jäger 619 RS": ["Jager 619","Jaeger 619"]
  };
  const fold = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  const normalize = s => fold(s).replace(/&/g," and ").replace(/['’]/g,"").replace(/[^a-z0-9]+/g," ").trim().replace(/\s+/g," ");
  const compact = s => s.replace(/ /g,"");
  const words = s => s.split(" ").filter(Boolean);
  function queryFor(raw) {
    // Expand collaboration abbreviations as whole terms, not individual letter searches.
    const full=normalize(fold(raw).replace(/\bf\s*&\s*f\b|\bff\b/g,"fast and furious"));
    const all=words(full), significant=all.filter(t=>t!=="and"&&t!=="y");
    return {full,tokens:significant.length?significant:all,joined:compact(full)};
  }
  function indexName(name) {
    const primary=normalize(name);
    const alternate=(Object.prototype.hasOwnProperty.call(aliases,name)?aliases[name]:[]).map(normalize);
    const fields=[primary,...alternate];
    return {name,primary,alternate,wordList:fields.flatMap(words),joined:fields.map(compact)};
  }
  function tokenMatches(entry,t) {
    return entry.wordList.some(w=>w===t||w.startsWith(t)||(t.length>=2&&w.includes(t))) ||
      (t.length>=3&&entry.joined.some(s=>s.includes(t)));
  }
  // At most one edit or adjacent transposition; fuzzy fallback only.
  function oneEdit(a,b) {
    if(a===b)return true;
    if(Math.abs(a.length-b.length)>1)return false;
    if(a.length===b.length){
      const diff=[];
      for(let i=0;i<a.length;i++)if(a[i]!==b[i])diff.push(i);
      return diff.length===1||(diff.length===2&&diff[1]===diff[0]+1&&a[diff[0]]===b[diff[1]]&&a[diff[1]]===b[diff[0]]);
    }
    const short=a.length<b.length?a:b,long=a.length<b.length?b:a;
    let i=0,j=0,skips=0;
    while(i<short.length&&j<long.length){if(short[i]===long[j]){i++;j++;}else{if(++skips>1)return false;j++;}}
    return true;
  }
  function score(entry,q,fuzzy=false) {
    if(!q.full)return 1;
    const p=entry.primary, pc=entry.joined[0];
    if(p===q.full||pc===q.joined)return 1000;
    if(entry.alternate.some(a=>a===q.full||compact(a)===q.joined))return 940;
    if(p.startsWith(q.full))return 900;
    if(p.includes(q.full))return 840;
    if(q.joined.length>=3&&pc.includes(q.joined))return 810;
    if(entry.alternate.some(a=>a.includes(q.full)||(q.joined.length>=3&&compact(a).includes(q.joined))))return 760;
    if(q.tokens.every(t=>tokenMatches(entry,t))){
      const direct=q.tokens.filter(t=>words(p).some(w=>w.includes(t))||(t.length>=3&&pc.includes(t))).length;
      return 600+direct*10;
    }
    if(fuzzy&&q.tokens.every(t=>tokenMatches(entry,t)||(t.length>=4&&entry.wordList.some(w=>w.length>=4&&oneEdit(t,w)))))return 300;
    return 0;
  }
  function ranked(entries,raw,lang) {
    const q=queryFor(raw);
    let matches=entries.map(e=>({entry:e,score:score(e,q)})).filter(e=>e.score);
    if(q.full&&!matches.length)matches=entries.map(e=>({entry:e,score:score(e,q,true)})).filter(e=>e.score);
    matches.sort((a,b)=>b.score-a.score||a.entry.name.localeCompare(b.entry.name,lang,{sensitivity:"base"}));
    return {q,matches};
  }
  function highlight(name,q) {
    if(!q.full)return esc(name);
    const chars=Array.from(name), map=[], pieces=[];
    chars.forEach((c,i)=>{
      for(const ch of fold(c).replace(/[^a-z0-9]/g,"")){pieces.push(ch);map.push(i);}
    });
    const text=pieces.join(""),marked=chars.map(()=>false);
    for(const token of new Set(q.tokens)){
      if(token.length<2)continue;
      let start=0,at;
      while((at=text.indexOf(token,start))!==-1){
        for(let i=map[at];i<=map[at+token.length-1];i++)marked[i]=true;
        start=at+token.length;
      }
    }
    let html="",active=false;
    chars.forEach((c,i)=>{
      if(marked[i]!==active){html+=marked[i]?'<mark class="car-picker-match">':"</mark>";active=marked[i];}
      html+=esc(c);
    });
    return html+(active?"</mark>":"");
  }
  const copy = lang => lang === "en" ? {
    search:"Search for a car…", searchLabel:"Search by car name", empty:"No matching cars", cars:"cars", pick:"Choose car"
  } : {
    search:"Buscar un coche…", searchLabel:"Buscar por nombre del coche", empty:"No se han encontrado coches", cars:"coches", pick:"Elegir coche"
  };
  function render(team, lists, hitboxes, selected, lang) {
    const t=copy(lang);
    const groups=Object.entries(lists).map(([key,cars])=>{
      const id="picker-"+team+"-"+key;
      const sorted=[...cars].sort((a,b)=>a.localeCompare(b,lang,{sensitivity:"base"}));
      return '<div class="car-picker-group" data-group="'+esc(key)+'">'+
        '<button type="button" class="car-picker-group-toggle" aria-expanded="false" aria-controls="'+id+'">'+
        '<span class="car-picker-group-name">'+esc(hitboxes[key].name)+'</span><span class="car-picker-count">'+cars.length+'</span><span class="car-picker-plus" aria-hidden="true"></span></button>'+
        '<div class="car-picker-options" id="'+id+'" hidden>'+sorted.map(name=>
          '<button type="button" class="car-picker-option" data-car-name="'+esc(name)+'" aria-pressed="'+(name===selected)+'"><span class="car-picker-option-name">'+esc(name)+'</span><span class="car-picker-check" aria-hidden="true">✓</span></button>'
        ).join("")+'</div></div>';
    }).join("");
    return '<div id="picker-'+team+'" class="car-picker" data-picker-team="'+team+'">'+
      '<button type="button" id="sel-'+team+'" class="car-picker-trigger" aria-expanded="false" aria-controls="picker-menu-'+team+'"><span class="car-picker-current">'+esc(selected)+'</span><span class="car-picker-chevron" aria-hidden="true"></span></button>'+
      '<div id="picker-menu-'+team+'" class="car-picker-menu" hidden>'+
      '<input class="car-picker-search" type="search" autocomplete="off" spellcheck="false" maxlength="100" placeholder="'+esc(t.search)+'" aria-label="'+esc(t.searchLabel)+'">'+
      '<div class="car-picker-groups">'+groups+'<p class="car-picker-empty" role="status" hidden>'+esc(t.empty)+'</p></div></div></div>';
  }
  function mount(root, onSelect) {
    const trigger=root.querySelector(".car-picker-trigger");
    const current=root.querySelector(".car-picker-current");
    const menu=root.querySelector(".car-picker-menu");
    const search=root.querySelector(".car-picker-search");
    const empty=root.querySelector(".car-picker-empty");
    const groupContainer=root.querySelector(".car-picker-groups");
    const lang=root.ownerDocument.documentElement.lang==="en"?"en":"es";
    const groups=[...root.querySelectorAll(".car-picker-group")].map(el=>({
      el, toggle:el.querySelector(".car-picker-group-toggle"),
      list:el.querySelector(".car-picker-options"),
      options:[...el.querySelectorAll(".car-picker-option")].map(opt=>({opt,label:opt.querySelector(".car-picker-option-name"),entry:indexName(opt.dataset.carName)}))
    }));
    function expanded(g,open){g.toggle.setAttribute("aria-expanded",String(open));g.list.hidden=!open;}
    const all=groups.flatMap(g=>g.options.map(o=>o.entry));
    let results=[];
    function filter(){
      const {q,matches}=ranked(all,search.value,lang);
      const scores=new Map(matches.map(m=>[m.entry.name,m.score]));
      results=matches.map(m=>m.entry.name);
      const groupScores=new Map();
      for(const g of groups){
        let count=0,best=0;
        const ordered=q.full?[...g.options].sort((a,b)=>(scores.get(b.entry.name)||0)-(scores.get(a.entry.name)||0)||a.entry.name.localeCompare(b.entry.name,lang,{sensitivity:"base"})):g.options;
        for(const o of ordered){
          const value=scores.get(o.entry.name)||0;
          o.opt.hidden=!value;
          o.label.innerHTML=value&&q.full?highlight(o.entry.name,q):esc(o.entry.name);
          if(value){count++;best=Math.max(best,value);}
          g.list.appendChild(o.opt);
        }
        g.el.hidden=count===0;
        g.el.querySelector(".car-picker-count").textContent=String(count);
        groupScores.set(g,best);
        expanded(g,!!q.full&&count>0);
      }
      const orderedGroups=q.full?[...groups].sort((a,b)=>groupScores.get(b)-groupScores.get(a)):groups;
      for(const g of orderedGroups)groupContainer.insertBefore(g.el,empty);
      empty.hidden=results.length!==0;
      groupContainer.scrollTop=0;
    }
    function choose(name){onSelect(name);close(true);}
    function close(focus=false){
      menu.hidden=true;trigger.setAttribute("aria-expanded","false");
      if(focus)trigger.focus();
    }
    function open(){
      search.value="";filter();
      menu.hidden=false;trigger.setAttribute("aria-expanded","true");
    }
    trigger.addEventListener("click",()=>menu.hidden?open():close());
    search.addEventListener("input",filter);
    search.addEventListener("keydown",event=>{
      if(event.key==="Enter"&&!event.isComposing&&!menu.hidden){
        event.preventDefault();
        if(queryFor(search.value).full&&results.length===1)choose(results[0]);
      }
    });
    for(const g of groups){
      g.toggle.addEventListener("click",()=>{
        const willOpen=g.list.hidden;
        for(const other of groups)expanded(other,false);
        expanded(g,willOpen);
      });
      for(const {opt} of g.options)opt.addEventListener("click",()=>{
        if(opt.hidden||g.list.hidden||menu.hidden)return;
        choose(opt.dataset.carName);
      });
    }
    root.addEventListener("keydown",event=>{
      if(event.key==="Escape"&&!menu.hidden){event.preventDefault();event.stopPropagation();close(true);}
    });
    document.addEventListener("click",event=>{if(!root.contains(event.target)&&!menu.hidden)close();});
    function sync(name){
      current.textContent=name;current.title=name;
      for(const g of groups)for(const {opt} of g.options)opt.setAttribute("aria-pressed",String(opt.dataset.carName===name));
    }
    return {sync,close};
  }
  return {render,mount};
})();

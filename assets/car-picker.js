// Bilingual grouped car picker. Native buttons and disclosure semantics.
const HitboxPicker = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const normalize = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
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
          '<button type="button" class="car-picker-option" data-car-name="'+esc(name)+'" aria-pressed="'+(name===selected)+'"><span>'+esc(name)+'</span><span class="car-picker-check" aria-hidden="true">✓</span></button>'
        ).join("")+'</div></div>';
    }).join("");
    return '<div id="picker-'+team+'" class="car-picker" data-picker-team="'+team+'">'+
      '<button type="button" id="sel-'+team+'" class="car-picker-trigger" aria-expanded="false" aria-controls="picker-menu-'+team+'"><span class="car-picker-current">'+esc(selected)+'</span><span class="car-picker-chevron" aria-hidden="true"></span></button>'+
      '<div id="picker-menu-'+team+'" class="car-picker-menu" hidden>'+
      '<input class="car-picker-search" type="search" autocomplete="off" spellcheck="false" placeholder="'+esc(t.search)+'" aria-label="'+esc(t.searchLabel)+'">'+
      '<div class="car-picker-groups">'+groups+'<p class="car-picker-empty" role="status" hidden>'+esc(t.empty)+'</p></div></div></div>';
  }
  function mount(root, onSelect) {
    const trigger=root.querySelector(".car-picker-trigger");
    const current=root.querySelector(".car-picker-current");
    const menu=root.querySelector(".car-picker-menu");
    const search=root.querySelector(".car-picker-search");
    const empty=root.querySelector(".car-picker-empty");
    const groups=[...root.querySelectorAll(".car-picker-group")].map(el=>({
      el, toggle:el.querySelector(".car-picker-group-toggle"),
      list:el.querySelector(".car-picker-options"),
      options:[...el.querySelectorAll(".car-picker-option")]
    }));
    function expanded(g,open){g.toggle.setAttribute("aria-expanded",String(open));g.list.hidden=!open;}
    function filter(){
      const q=normalize(search.value);
      let count=0;
      for(const g of groups){
        let matches=0;
        for(const option of g.options){
          const visible=!q||normalize(option.dataset.carName).includes(q);
          option.hidden=!visible;
          if(visible)matches++;
        }
        g.el.hidden=matches===0;
        g.el.querySelector(".car-picker-count").textContent=String(matches);
        count+=matches;
        expanded(g,!!q&&matches>0);
      }
      empty.hidden=count!==0;
    }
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
    for(const g of groups){
      g.toggle.addEventListener("click",()=>{
        const willOpen=g.list.hidden;
        for(const other of groups)expanded(other,false);
        expanded(g,willOpen);
      });
      for(const opt of g.options)opt.addEventListener("click",()=>{
        if(opt.hidden||g.list.hidden||menu.hidden)return;
        onSelect(opt.dataset.carName);close(true);
      });
    }
    root.addEventListener("keydown",event=>{
      if(event.key==="Escape"&&!menu.hidden){event.preventDefault();event.stopPropagation();close(true);}
    });
    document.addEventListener("click",event=>{if(!root.contains(event.target)&&!menu.hidden)close();});
    function sync(name){
      current.textContent=name;current.title=name;
      for(const g of groups)for(const opt of g.options)opt.setAttribute("aria-pressed",String(opt.dataset.carName===name));
    }
    return {sync,close};
  }
  return {render,mount};
})();

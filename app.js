'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const icons={
 library:'<rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><rect x="14" y="14" width="7" height="7" rx="1.2"/>',
 calc:'<rect x="4.4" y="2" width="15.2" height="20" rx="2"/><path d="M8 6.2h8M8.3 11h.1m3.6 0h.1m3.5 0h.1M8.3 14.6h.1m3.6 0h.1m3.6 0V18m-7.4.1h.1m3.6 0h.1" stroke-width="2.1"/>',
 save:'<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.6L5 21V4a1 1 0 0 1 1-1Z"/>',
 book:'<path d="M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v15"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.4"/><path d="m16 16 5 5"/>',
 globe:'<circle cx="12" cy="12" r="9.3"/><ellipse cx="12" cy="12" rx="4.3" ry="9.3"/><path d="M3 12h18"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 layers:'<path d="m2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5"/>',
 list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2" stroke-width="2.1"/>',
 house:'<path d="m2 11 10-9 10 9M5 9v12h14V9M10 21v-7h4v7"/>',
 factory:'<path d="M3 21V9l6 4V9l6 4 1-10h4l1 18ZM7 17h1m3 0h1m3 0h1"/>',
 farm:'<path d="M3 21L19 5m-2-2 4-1-1 5-4 2-1-2 2-4Zm-5 8c-4-1-4-5-3-8 3 1 5 5 3 8Zm-5 5c-4-1-4-5-3-8 3 1 5 5 3 8Zm6-4c1 4 5 4 8 3-1-3-5-5-8-3Zm-5 5c1 4 5 4 8 3-1-3-5-5-8-3Z"/>',
 size:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18m6-18v18M3 9h18M3 15h18"/>',
 Early:'<path d="M12 21v-5C12 8 7 8 2 8c.5 6 3 8 10 8Zm0 0c0-9 2-13 10-13 0 6-2.5 10-10 10M8 21h8"/>',
 Mid:'<path d="M4 21V10L2 8V3h4v3h4V3h4v3h4V3h4v5l-2 2v11ZM10 21v-5a2 2 0 1 1 4 0v5M4 10h16"/>',
 Late:'<path d="M4 16 2 6l6 5 4-8 4 8 6-5-2 10ZM5 20h14"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14M12 5v14"/>',
 fit:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',
 cube:'<path d="M12 2 2 7v10l10 5 10-5V7ZM2 7l10 5 10-5m-10 5v10"/>',
 print:'<path d="M6 9V3h12v6M6 17H2V9h20v8h-4M6 14h12v8H6Zm12-2h1"/>',
 check:'<path d="m4 12 5 5L20 6"/>'
};
icons.grid=icons.library;
const icon=name=>'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+icons[name]+'</svg>';
all('[data-ico]').forEach(el=>el.outerHTML=icon(el.dataset.ico));
const escapeHTML=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const data=window.cities.concat(window.production);
const order='starter bread sultan cider patrician coffee linen spices cathedral fish carpets wine nomads beer perfume tools envoys brocade ropes books meat dates leather'.split(' ');
const plans=order.map(k=>data.find(p=>p.id===k)).filter(Boolean).concat(data.filter(p=>!order.includes(p.id)));
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('atlas.'+key))??fallback}catch{return fallback}};
const write=(key,v)=>{try{localStorage.setItem('atlas.'+key,JSON.stringify(v));return true}catch{return false}};
const $cards=$('#cards'),$dialog=$('#reader'),$search=$('#search');
let view=read('view','grid'), page='layouts', stage='', saved=new Set(read('saved',[])),lastTrigger,scrollBefore=0,toastTimer;
const normalize=s=>s.toLowerCase().replace(/[’'.,&-]/g,' ').replace(/\s+/g,' ').trim();
plans.forEach(p=>p.text=normalize([p.title,p.stage+' game',p.type,p.region,p.type==='Residential'?'city town housing residences homes':'industry production chain',p.services||'',p.goods.join(' '),p.summary,...p.steps,...p.items.map(i=>i.name)].join(' ')));
const badge=p=>'<span class="stage '+p.stage+'">'+icon(p.stage)+p.stage+' game</span>';
const meta=p=>'<div class="meta"><span>'+icon('globe')+p.region+'</span><span>'+icon(({Residential:'house',Farming:'farm',Production:'factory'})[p.type])+p.type+'</span><span>'+icon('size')+p.w+' × '+p.h+'</span></div>';
const saveLabel=p=>(saved.has(p.id)?'Unsave ':'Save ')+p.title;
const bookmark=p=>'<button class="bookmark" data-save="'+p.id+'" aria-label="'+saveLabel(p)+'" title="'+saveLabel(p)+'" aria-pressed="'+saved.has(p.id)+'">'+icon('save')+'</button>';
function toast(msg){
  clearTimeout(toastTimer);$('#toast').textContent=msg;
  toastTimer=setTimeout(()=>$('#toast').textContent='',2050);
}
function refreshSaves(){
  $('#saveCount').textContent=saved.size||'';
  all('[data-save]').forEach(b=>{
    const p=plans.find(p=>p.id===b.dataset.save);
    b.setAttribute('aria-pressed',saved.has(p.id));b.setAttribute('aria-label',saveLabel(p));b.title=saveLabel(p);
  });
}
function toggleSave(id){
  const removing=saved.has(id);
  if(removing)saved.delete(id);else saved.add(id);
  const ok=write('saved',[...saved]);
  if(page==='saved')render();
  refreshSaves();
  if(!$dialog.open)toast(ok?(removing?'Layout removed from saved':'Layout saved in this browser'):'Saved changes last for this session only');
}
const cached=new Map();
const showCanvas=b=>{
  const id=b.dataset.map;
  if(!cached.has(id)){
    const canvas=document.createElement('canvas');
    canvas.width=1000;canvas.height=560;
    miniature(canvas,plans.find(p=>p.id===id));cached.set(id,canvas);
  }
  b.replaceChildren(cached.get(id));
};
const watcher=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(e.isIntersecting&&e.target.isConnected){showCanvas(e.target);watcher.unobserve(e.target)}
}),{rootMargin:'200px'});
function render(){
  const terms=normalize($search.value).split(' ').filter(Boolean),reg=$('#region').value,type=$('#type').value;
  const filtered=plans.filter(p=>(page!=='saved'||saved.has(p.id))&&(!stage||p.stage===stage)&&(!reg||reg===p.region)&&(!type||type===p.type)&&terms.every(t=>p.text.includes(t)));
  all('[data-stage]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.stage===stage));
  all('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view));
  $cards.className=view;
  watcher.disconnect();
  $cards.innerHTML=filtered.map(p=>'<article class="card"><a href="#plan/'+p.id+'" data-plan="'+p.id+'"><div class="preview graph" data-map="'+p.id+'" aria-hidden="true"></div>'+badge(p)+'<div class="card-info"><h2>'+p.title+'</h2>'+meta(p)+'<p class="blurb">'+p.summary+'</p></div></a>'+bookmark(p)+'</article>').join('');
  all('[data-map]').forEach(b=>watcher.observe(b));
  $('#found').hidden=!(stage||reg||type||terms.length);
  $('#howMany').textContent=filtered.length+' layout'+(filtered.length!==1?'s':'');
  const empty=$('#empty'),noSaves=page==='saved'&&!saved.size;
  empty.hidden=!!filtered.length;
  if(!filtered.length)empty.innerHTML=noSaves?icon('save')+'<h2>No saved layouts yet</h2><p>Bookmark a layout to find it here on this browser.</p><a class="btn primary" href="#layouts">Browse layouts</a>':icon('search')+'<h2>No matching layouts</h2><p>Try a different building, good, or game stage.</p><button class="btn primary" data-reset>Show all layouts</button>';
}
function reset(){
  stage='';$search.value='';$('#region').value='';$('#type').value='';render();
}
$('#stage').innerHTML=['','Early','Mid','Late'].map(s=>'<button data-stage="'+s+'">'+(s?s+' game':'All stages')+'</button>').join('');
$search.addEventListener('input',render);
$('#region').onchange=$('#type').onchange=render;
$('#clear').onclick=reset;
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!$dialog.open&&page!=='calculator'&&document.activeElement!==$search){
    e.preventDefault();$search.focus();
  }
});
document.addEventListener('click',e=>{
  const b=e.target.closest('button,a');
  if(!b)return;
  if(b.hasAttribute('data-stage')){stage=b.dataset.stage;render()}
  if(b.hasAttribute('data-view')){view=b.dataset.view;write('view',view);render()}
  if(b.hasAttribute('data-reset'))reset();
  if(b.hasAttribute('data-save'))toggleSave(b.dataset.save);
  if(b.hasAttribute('data-close'))dismiss();
  if(b.hasAttribute('data-plan')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){lastTrigger=b;scrollBefore=window.scrollY;}
  if(b.matches('#nav-layouts,.brand')&&page==='layouts'&&!$dialog.open){reset();scrollTo(0,0)}
});
const closeBtn='<button class="circle" data-close title="Close" aria-label="Close">'+icon('close')+'</button>';
const external=(url,label)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+'</a>';
function guide(){
  $dialog.className='guide';
  $dialog.innerHTML='<div class="dialog-head"><h2 id="dialog-title">Atlas guide</h2>'+closeBtn+'</div><div class="notes">'+
    '<h3>Find a plan</h3><p>Press <kbd>/</kbd> to search by building or good. Filter by stage, region or type, then bookmark plans to save them in this browser. Stages describe when a plan is useful, not a strict unlock order.</p>'+
    '<h3>Build from the tile plan</h3><p>Each grid square is one tile. Start at the upper left and count from 1. Select a building for its footprint and position. Select a row in the key to find every matching piece. Set farm fields manually and rotate them to match.</p>'+
    '<p>These original layouts have been checked for overlapping tiles and road connections. They have not been playtested. Confirm the green influence areas, emergency routes, fertility, irrigation, shorelines and river sites on your island.</p>'+
    '<h3>Estimate production</h3><p>Enter residents of each class, not the number of houses. The calculator adds the demand fractions for each good, then rounds up to whole buildings. It assumes normal productivity, continuous delivery and separate inputs for each chain.</p>'+
    '<h3>References</h3><ul><li>'+external('https://github.com/AnnoDesigner/anno-designer/tree/master/Presets','Anno Designer building footprints')+'</li><li>'+external('https://blog.nn2k.de/2010/05/01/anno-fibel-felder-platzieren/','Anno-Fibel field sizes and counts')+'</li><li>'+external(supply[0].source,'Resident consumption and thresholds')+'</li><li>'+external(supply[0].chainSource,'Production chain ratios')+'</li></ul></div>';
  $dialog.showModal();
}
$('#guide').onclick=$('#sources').onclick=guide;
function dismiss(){
  if(location.hash.startsWith('#plan/')){
    if(lastTrigger){history.back()}else{location.replace('#layouts')}
  }else $dialog.close();
}
$dialog.oncancel=e=>{e.preventDefault();dismiss()};
$dialog.onclick=e=>{
  if(e.target!==$dialog)return;
  const b=$dialog.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss();
};
function route(){
  const hash=location.hash.slice(1),p=hash.startsWith('plan/')&&plans.find(p=>p.id===hash.slice(5));
  if(p){
    if(!$('#cards').children.length)render();
    document.title=p.title+' · Layout Atlas';
    showPlan(p);return;
  }
  const returning=$dialog.open&&$dialog.className==='plan'&&lastTrigger;
  if($dialog.open)$dialog.close();
  const next=['calculator','saved'].includes(hash)?hash:'layouts';
  const same=next===page;page=next;
  const calc=page==='calculator',saving=page==='saved';
  all('nav a').forEach(a=>a.id==='nav-'+page?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  const title=calc?'Population Calculator':saving?'Saved Layouts':'Layout Atlas';
  $('#title').textContent=title;document.title=title+' · Anno 1404';
  $('#subtitle').textContent=calc?'Estimate production needs for each population class.':saving?'Your bookmarked layouts, saved in this browser.':'28 city and production layouts for Anno 1404.';
  $('#searchBox').hidden=$('#library').hidden=calc;$('#calculator').hidden=!calc;
  document.body.classList.toggle('calc',calc);
  if(calc){if(!$('#calculator').children.length)buildCalculator()}
  else if(!same)reset();else if(!returning)render();
  if(returning&&same){scrollTo(0,scrollBefore);lastTrigger.focus({preventScroll:true})}
  else scrollTo(0,0);
  lastTrigger=null;
}
window.addEventListener('hashchange',route);
document.addEventListener('DOMContentLoaded',()=>{refreshSaves();route()});

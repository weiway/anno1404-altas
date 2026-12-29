'use strict';
const classNames=['Peasants','Citizens','Patricians','Noblemen','Nomads','Envoys'];
const comma=v=>Number(v).toLocaleString('en-US');
let pop=read('population',[320,0,0,0,0,0]);
function buildCalculator(){
  const input=(n,i)=>'<label><span>'+n+'</span><input type="number" inputmode="numeric" min="0" max="9999999" step="1" value="'+pop[i]+'" data-class="'+i+'"></label>';
  $('#calculator').innerHTML='<div class="population panel"><div class="section-head"><h2>Residents</h2><button class="link" id="zero">Reset</button></div>'+
    '<div class="chiprow"><button data-preset="0">Early game</button><button data-preset="1">Mid game</button><button data-preset="2">Late game</button></div>'+
    '<h3>Occident</h3>'+classNames.map(input).slice(0,4).join('')+'<h3>Orient</h3>'+classNames.map(input).slice(4).join('')+
    '<p class="hint">Enter people, not houses. Game stage buttons load sample populations.</p></div>'+
    '<div><div class="panel output"><div class="section-head"><h2>Required production</h2><span id="total"></span></div><div id="chains"></div></div>'+
    '<p class="hint">Counts assume full output, standard consumption and dedicated inputs. Shared suppliers can reduce totals. Beggars, bonuses and shipping delays are excluded. <button class="link" id="calc-guide">See assumptions and sources</button></p></div>';
  const update=()=>{
    all('[data-class]').forEach((b,i)=>b.value=pop[i]);
    calcChains();
  };
  $('#zero').onclick=()=>{pop=[0,0,0,0,0,0];update()};
  $('#calc-guide').onclick=guide;
  const presets=[[320,0,0,0,0,0],[320,900,1250,0,600,0],[640,1800,4000,4500,1600,4600]];
  all('[data-preset]').forEach((b,i)=>b.onclick=()=>{pop=presets[i].slice();update()});
  all('[data-class]').forEach((b,i)=>{
    b.oninput=()=>{pop[i]=Math.min(9999999,Math.max(0,Math.floor(Number(b.value)||0)));calcChains()};
    b.onblur=()=>{b.value=pop[i]};
  });
  calcChains();
}
function calcChains(){
  write('population',pop);
  const total=pop.reduce((a,n)=>a+n,0);
  $('#total').textContent=comma(total)+' residents';
  let expanded=all('#chains details[open]').map(d=>d.dataset.good);
  const round=x=>Math.ceil(x-1e-9);
  $('#chains').innerHTML=supply.filter(s=>s.active(pop)).map(s=>{
    const need=s.rates.reduce((sum,rate,i)=>sum+(rate?pop[i]/rate:0),0),qty=round(need);
    const layout=plans.find(p=>p.goods.includes(s.name));
    const parts=s.chain.map(([name,ratio])=>'<li><span>'+name+'</span><strong>'+comma(round(ratio*qty))+'</strong></li>').join('');
    const rates=s.rates.map((n,i)=>n&&pop[i]?comma(n)+' '+classNames[i].toLowerCase():'').filter(Boolean);
    return '<details data-good="'+s.name+'" '+(expanded.includes(s.name)?'open':'')+'><summary><strong>'+s.name+'</strong><span>'+s.chain[0][0]+'</span><b>× '+comma(qty)+'</b>'+icon('down')+'</summary>'+
      '<div class="details"><p>'+s.note+'</p><ul>'+parts+'</ul><p>One finishing building supports about '+rates.join(' or ')+'.</p>'+
      (layout?'<a class="btn" data-plan="'+layout.id+'" href="#plan/'+layout.id+'">'+icon('library')+layout.title+'</a>':'')+'</div></details>';
  }).join('')||'<p class="zero">Enter residents or choose a sample population to see the buildings needed.</p>';
}

// Colors and abbreviated keys remain identical between the grid and the building list.
const swatches={
  house:'#d79a64',road:'#e6d1a3',market:'#7aa4b5',square:'#77b2b0',garden:'#a7bd7a',church:'#809cc7',
  chapel:'#899fc7',mosque:'#7bbeb4',sultan:'#67b2aa',cathedral:'#88aacf',fire:'#d97660',tavern:'#dfb55c',bath:'#7aaca1',
  noria:'#75bbc8',mill:'#d69669',water:'#8dc6da',workshop:'#baaccb',fish:'#9ac6b3',field:'#b2c07b',farm:'#e5ac6a',
  wheat:'#e8ca6c',herbs:'#a5bc7c',spice:'#e8a66d',indigo:'#9d9fcb',rose:'#da9993',grape:'#b0b975',coffee:'#97ba79',
};
const radii={square:20,market:20,chapel:16,tavern:22,church:26,cathedral:36,sultan:36,bath:25,mosque:24,fire:20};
const codes={house:'H',market:'M',square:'M',chapel:'C',cathedral:'IC',sultan:'SM',garden:'G',mosque:'Q',mill:'ML',noria:'N',tavern:'T',fire:'F',bath:'B',church:'C',fish:'FL',field:'F',farm:'A',workshop:'W'};
function buildKey(items) {
  const groups=[];
  const rank=k=>({road:4,water:5,garden:3,field:2}[k]||1);
  for(const piece of items.slice().sort((a,b)=>rank(a.kind)-rank(b.kind))){
    if(groups.some(g=>g.name===piece.name))continue;
    const siblings=items.filter(i=>i.name===piece.name),multiple=[...new Set(items.filter(i=>i.kind===piece.kind).map(i=>i.name))].length>1;
    const label=(codes[piece.kind]||'')+(multiple?groups.filter(g=>g.kind===piece.kind).length+1:'');
    const quantity=piece.kind==='road'?siblings.reduce((n,i)=>n+i.w*i.h,0):siblings.length;
    const color=swatches[piece.crop]||swatches[piece.kind]||'#d0c2a3';
    groups.push({name:piece.name,kind:piece.kind,label,quantity,color,w:piece.w,h:piece.h});
  }
  return groups;
}
function showPlan(p){
  const key=buildKey(p.items),sz=24;
  let selected=null,group=null,zoom=1,isTile=true;
  const shapes=p.items.map((a,i)=>{
    const k=key.find(v=>v.name===a.name),road=a.kind==='road';
    const label=k.label||(/water/.test(a.kind)?'Water':'');
    return '<g class="piece" data-piece="'+i+'"><title>'+escapeHTML(a.name)+' · '+a.w+' × '+a.h+' · Column '+(a.x+1)+', row '+(a.y+1)+'</title>'+
      '<rect x="'+a.x*sz+'" y="'+a.y*sz+'" width="'+a.w*sz+'" height="'+a.h*sz+'" fill="'+k.color+'" stroke="'+(road?'#ab9160':'#695a43')+'" stroke-width="'+(road ? .6 : 1.5)+'"/>'+
      (label?'<text x="'+((a.x+a.w/2)*sz)+'" y="'+((a.y+a.h/2)*sz+1)+'">'+label+'</text>':'')+'</g>';
  }).join('');
  const xmarks=Array.from({length:p.w},(_,i)=>'<text x="'+((i+.5)*sz)+'" y="-13">'+(i+1)+'</text>').join('');
  const ymarks=Array.from({length:p.h},(_,i)=>'<text x="-16" y="'+((i+.5)*sz)+'">'+(i+1)+'</text>').join('');
  const svg='<svg class="diagram" viewBox="-32 -30 '+(p.w*sz+39)+' '+(p.h*sz+37)+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+p.title+' tile plan, '+p.w+' columns by '+p.h+' rows">'+
    '<defs><pattern id="tiles" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0 24V0H24" fill="none" stroke="#55381d" stroke-width=".95" opacity=".55"/></pattern><clipPath id="map-area"><rect width="'+p.w*sz+'" height="'+p.h*sz+'"/></clipPath></defs>'+
    '<rect width="'+p.w*sz+'" height="'+p.h*sz+'" fill="#faf4de" stroke="#907d58"/><g class="marks">'+xmarks+ymarks+'</g>'+shapes+
    '<rect width="'+p.w*sz+'" height="'+p.h*sz+'" fill="url(#tiles)" pointer-events="none"/><g id="range" clip-path="url(#map-area)" pointer-events="none"></g></svg>';
  $dialog.className='plan';
  $dialog.innerHTML='<div class="dialog-head"><div><h2 id="dialog-title">'+p.title+'</h2>'+meta(p)+'</div><div class="toolrow">'+bookmark(p)+'<button class="circle print" title="Print plan" aria-label="Print plan">'+icon('print')+'</button>'+closeBtn+'</div></div>'+
    '<div class="plan-body"><div class="visual"><div class="maptools"><div class="seg"><button id="tile" aria-pressed="true">'+icon('size')+'Tile plan</button><button id="scene" aria-pressed="false">'+icon('cube')+'Illustration</button></div>'+
    '<div class="toolrow" id="scale"><button class="circle" data-zoom="-1" title="Zoom out" aria-label="Zoom out">'+icon('minus')+'</button><button class="circle" data-zoom="0" title="Fit plan" aria-label="Fit plan">'+icon('fit')+'</button><button class="circle" data-zoom="1" title="Zoom in" aria-label="Zoom in">'+icon('plus')+'</button></div></div>'+
    '<div class="board graph" tabindex="0" aria-label="Plan viewer"><div class="paper">'+svg+'<canvas width="1800" height="1000" hidden></canvas></div></div>'+
    '<div id="inspect" aria-live="polite"></div></div>'+
    '<aside>'+badge(p)+'<p class="summary">'+p.summary+'</p><h3>Building key</h3><div class="key">'+
    key.map((k,i)=>'<button data-key="'+i+'" aria-pressed="false"><span class="swatch" style="background:'+k.color+'">'+k.label+'</span><span>'+k.name+(k.kind==='road'?' tiles':'')+'</span><b>× '+k.quantity+'</b></button>').join('')+
    '</div><h3>Build order</h3><ol>'+p.steps.map(t=>'<li>'+t+'</li>').join('')+'</ol>'+
    '<p class="caution">Check service reach, terrain and fertility in-game. This plan has been checked for tile fit and road access only.</p>'+
    '<a class="btn primary" href="#calculator" id="plan-calc">'+icon('calc')+'Population calculator</a></aside></div>';
  if(!$dialog.open)$dialog.showModal();
  $dialog.scrollTop=0;
  const box=$('.board'),paper=$('.paper'),drawing=$('.diagram'),scene=$('.paper canvas');
  function display(){
    const a=selected===null?null:p.items[selected];
    const k=group===null?null:key[group];
    const owner=a?(a.kind==='field'?a.parent:a.kind==='farm'?[a.x,a.y].join(','):null):null;
    all('[data-key]').forEach((b,i)=>b.setAttribute('aria-pressed',i===group||!!(a&&a.name===key[i].name)));
    all('.piece').forEach((node,i)=>{
      const piece=p.items[i];
      const hit=k?piece.name===k.name:i===selected;
      const related=!!(owner&&(piece.parent===owner||[piece.x,piece.y].join(',')===owner));
      node.classList.toggle('dim',!!(k||a)&&!hit&&!related);
      node.classList.toggle('active',hit);
    });
    $('#range').innerHTML='';
    let note='One square = one tile. Select a building or a row in the key.';
    if(a){
      note='<strong>'+a.name+'</strong> · '+a.w+' × '+a.h+' tiles · Column '+(a.x+1)+', row '+(a.y+1);
      if(owner)note+='<br>Matching farm and fields highlighted.';
      const radius=a.kind==='noria'?(a.w===3?14:24):radii[a.kind];
      if(radius){
        const x=(a.x+a.w/2)*sz,y=(a.y+a.h/2)*sz;
        $('#range').innerHTML='<circle cx="'+x+'" cy="'+y+'" r="'+radius*sz+'" fill="#1e87851c" stroke="#0a5960" stroke-dasharray="7 5" stroke-width="3"/>';
        note+='<br>Estimated radius of '+radius+' tiles. Confirm coverage in-game.';
      }
    } else if(k) note='<strong>'+k.name+'</strong> · '+(k.kind==='road'?k.quantity+' road tiles':k.quantity+' total · '+k.w+' × '+k.h+' tiles each, including rotations.');
    $('#inspect').innerHTML=isTile?note:'Illustration for orientation. Use the tile plan for placement.';
  }
  function resize(direction){
    const before=zoom;
    zoom=direction===0?1:Math.min(4,Math.max(1,zoom+.5*direction));
    const bw=box.clientWidth,bh=box.clientHeight,x=(box.scrollLeft+bw/2)*zoom/before,y=(box.scrollTop+bh/2)*zoom/before;
    paper.style.width=paper.style.height=(zoom*100)+'%';
    box.scrollLeft=x-bw/2;box.scrollTop=y-bh/2;
    $('[data-zoom="-1"]').disabled=zoom===1;
    $('[data-zoom="1"]').disabled=zoom===4;
  }
  function mode(tiles){
    isTile=tiles;drawing.style.display=tiles?'block':'none';scene.hidden=tiles;
    $('#tile').setAttribute('aria-pressed',tiles);$('#scene').setAttribute('aria-pressed',!tiles);
    if(!tiles)miniature(scene,p);
    resize(0);display();
  }
  $('#tile').onclick=()=>mode(true);$('#scene').onclick=()=>mode(false);
  all('[data-zoom]').forEach(b=>b.onclick=()=>resize(Number(b.dataset.zoom)));
  all('[data-key]').forEach((b,i)=>b.onclick=()=>{selected=null;group=group===i?null:i;if(!isTile)mode(true);display()});
  let drag=null,dragged=false;
  box.onpointerdown=e=>{
    dragged=false;
    if(zoom>1&&e.pointerType==='mouse')drag={x:e.clientX,y:e.clientY,l:box.scrollLeft,t:box.scrollTop};
  };
  box.onpointermove=e=>{
    if(!drag)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.abs(dx)+Math.abs(dy)>3){dragged=true;box.setPointerCapture(e.pointerId)}
    if(dragged){box.scrollLeft=drag.l-dx;box.scrollTop=drag.t-dy;}
  };
  box.onpointerup=box.onpointercancel=()=>{drag=null};
  drawing.onclick=e=>{
    if(dragged)return;
    const g=e.target.closest('[data-piece]'),i=g?Number(g.dataset.piece):null;
    group=null;selected=selected===i?null:i;display();
  };
  $('.print').onclick=()=>{mode(true);group=selected=null;display();window.print()};
  $('#plan-calc').onclick=e=>{
    if(page==='calculator'&&lastTrigger){e.preventDefault();dismiss()}
  };
  resize(0);display();
}

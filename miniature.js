// Orthographic illustrations of the tile plans. All distances are in game tiles.
window.miniature = function drawAtlas(canvas, plan) {
  const {w:W,h:H,items}=plan, east=plan.region==='Orient';
  const ctx=canvas.getContext('2d');
  let seed=plan.id.split('').reduce((n,s)=>Math.imul(n,31)+s.charCodeAt(0),767);
  const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const pick=a=>a[Math.floor(r()*a.length)];
  const C=canvas.width, D=canvas.height;
  const S=Math.min(C*.91/(W+H),D*.91/((W+H)*.452+1.9));
  const ink='#483627', paper='#fbe7b8', bark='#695135', light='#f7ebcb';
  ctx.clearRect(0,0,C,D);
  ctx.save();
  ctx.translate((C-S*(W-H))/2, (D-(W+H)*S*.452)/2+S*.72);
  ctx.scale(S,S);
  ctx.lineJoin='round';ctx.lineCap='round';
  const xy=([x,y,z=0])=>[x-y,.452*(x+y)-z*1.05];
  function path(pts,color,edge,size=.06,close=true){
    ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));
    if(close)ctx.closePath();
    if (color){ctx.fillStyle=color;ctx.fill()}
    if (edge){ctx.lineWidth=size;ctx.strokeStyle=edge;ctx.stroke()}
  }
  const poly=(pts,c,e,s)=>path(pts.map(xy),c,e,s);
  const line=(a,b,c=ink,s=.055)=>path([xy(a),xy(b)],null,c,s,false);
  const tile=(x,y,w,h,z,c,e,s)=>poly([[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],c,e,s);
  function dot(x,y,z,width,height,c,edge,lw=.045){
    ctx.beginPath();ctx.ellipse(...xy([x,y,z]),width,height,0,0,Math.PI*2);
    ctx.fillStyle=c;ctx.fill();
    if(edge){ctx.lineWidth=lw;ctx.strokeStyle=edge;ctx.stroke()}
  }
  function box(x,y,w,h,z,d,a,b,c,e=ink,lw=.055){
    const X=x+w,Y=y+h,Z=z+d;
    poly([[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]],a,e,lw);
    poly([[X,y,z],[X,Y,z],[X,Y,Z],[X,y,Z]],b,e,lw);
    tile(x,y,w,h,Z,c,e,lw);
  }
  function flag(x,y,z,s=1) {
    line([x,y,z],[x,y,z+1.25*s],ink,.065);
    poly([[x,y,z+1.22*s],[x+.6*s,y,z+1.6*s],[x+1.32*s,y,z+1.76*s],[x+.65*s,y,z+1.23*s],[x,y,z+.84*s]],'#bd3520','#8e371f',.038);
    dot(x,y,z+1.28*s,.085,.085,'#e6ad40');
  }
  function leaves(x,y,z,a,kind) {
    const p=kind||pick([['#455833','#768438','#a2a848'],['#364d31','#557536','#929e4e'],['#68703d','#9ea245','#c1ba5c']]);
    for(let k=0;k<7;k++){
      const u=(r()-.5)*a*.86,v=(r()-.5)*a*.86;
      dot(x+u,y+v,z+(r()-.1)*a*.75,a*.65,a*.74,p[k>2?1:0],p[0],a*.1);
      dot(x+u-a*.21,y+v,z+a*.57,a*.39,a*.4,p[2]);
    }
  }
  function tree(x,y,s=1,palm=false){
    dot(x+s*.24,y,0,.78*s,.31*s,'#473b214d');
    line([x,y,0],[x,y,s*1.55],bark,.18*s);
    if(!palm){leaves(x,y,s*1.25,s*.64);return;}
    let [u,v]=xy([x,y,s*1.6]);
    for(let k=0;k<9;k++){
      const a=k*.698,b=(.85+r()*.35)*s,dx=Math.cos(a)*b,dy=Math.sin(a)*b*.52;
      path([[u,v],[u+dx*.52,v+dy*.52-.45*s],[u+dx,v+dy+.13*s],[u+dx*.61,v+dy*.5-.17*s]],pick(['#5b7131','#899341','#3d693a','#769342']),'#314626',.035);
    }
  }
  const roofs=[
    ['#d78442','#933d29','#efaa68'],['#ce5b32','#893928','#ec9a59'],
    ['#de773b','#974125','#ffbb77'],['#b3542d','#713420','#db8960'],
    ['#bd6431','#813728','#f6a350']
  ], slate=['#678196','#344957','#a2aeb0'], ochre=['#d2a043','#8f592a','#f9ce6f'];
  // Ridge runs along x or y. Define both visible faces in local coordinates.
  function gable(x,y,w,h,z,a,rot,p){
    let X=x+w,Y=y+h;
    const V=(u,v,t=0)=>rot?[x+v*w,y+u*h,z+t*a]:[x+u*w,y+v*h,z+t*a];
    poly([V(1,0),V(1,1),V(1,.5,1)],rot?paper:'#b9885b',ink);
    line(V(1,.5),V(1,.5,.95),bark,.08);
    const face=(v,c)=>poly([V(0,v),V(1,v),V(1,.5,1),V(0,.5,1)],c,ink,.07);
    face(0,rot?p[0]:p[1]);face(1,rot?p[1]:p[0]);
    for(let t=.18;t<.95;t+=.19)line(V(0,1-t/2,t),V(1,1-t/2,t),'#55240d51',.045);
    for(let i=0;i<9;i++){
      const u=r()*.9,t=r()*.88;
      line(V(u,1-t/2,t),V(u+.085,1-t/2,t),p[2]+'a8',.048);
    }
    line(V(0,.5,1),V(1,.5,1),p[2],.105);
    line(V(0,1),V(1,1),ink,.092);
  }
  function windows(x,y,w,h,z,d,n,frames=true){
    for(let q=0;q<2;q++){
      const t=q?h:w,m=n||Math.max(1,Math.round(t/.85));
      const P=(i,f)=>q?[x+w,y+h*i,z+d*f]:[x+w*i,y+h,z+d*f];
      if(frames){
        for(let j=0;j<=m;j++)line(P(j/m,0),P(j/m,1),bark,.075);
        line(P(0,.16),P(1,.16),bark,.069);
        line(P(0,.87),P(1,.87),bark,.079);
      }
      for(let j=0;j<m;j++) {
        const t=(j+.5)/m;
        line(P(t,.35),P(t,.69),'#403631',.19);
        line(P(t+.034,.37),P(t+.034,.62),q?'#87623a':'#916447',.059);
        if(frames&&j%2===1)line(P(j/m,.16),P((j+1)/m,.87),'#5a3a29ad',.056);
      }
    }
  }
  function cottage(x,y,w,h,base=0,sz=1,roof=pick(roofs),rot=r()>.5,fire=false) {
    const d=(.93+r()*.45)*sz,X=x+w,Y=y+h,z=base+d;
    box(x,y,w,h,base,d,pick([paper,'#f7d098','#ffe8c6']),'#b88459','#d7ab75');
    windows(x,y,w,h,base,d);
    line([x+w*.36,Y,base],[x+w*.36,Y,base+d*.53],'#553823',.31);
    gable(x-.11,y-.11,w+.22,h+.22,z,Math.min(w,h)*.54,rot,roof);
    if(r()<.53||fire){
      const a=fire?1.8:.7;
      box(X-.5,Y-.55,.29,.31,z+.34,a,'#ddad78','#96604c','#644332');
      if(fire) for(let i=0;i<5;i++)dot(X-.45+i*.17,Y-.4,z+.38+a+.25*i,.16+.05*i,.2+i*.048,'#ada69983');
    }
  }
  function tower(x,y,a,z,d,roof=slate,top=1.8){
    box(x,y,a,a,z,d,'#f2d59d','#b78c69','#c8ab83');
    windows(x,y,a,a,z+.4*d,d*.56,Math.max(1,Math.floor(a)),false);
    z+=d;
    box(x-.09,y-.09,a+.18,a+.18,z,.18,'#dbc396','#986d4e',light);
    const peak=[x+a/2,y+a/2,z+top*a];
    poly([[x-.15,y+a+.15,z+.22],[x+a+.15,y+a+.15,z+.22],peak],roof[0],ink,.079);
    poly([[x+a+.15,y-.15,z+.22],[x+a+.15,y+a+.15,z+.22],peak],roof[1],ink,.079);
    line([x-.1,y+a+.1,z+.21],peak,roof[2],.085);
    line(peak,[peak[0],peak[1],peak[2]+.4],ink,.06);
    dot(...peak,.11,.11,'#e9ae32',ink);
  }
  function dome(x,y,z,a){
    const [u,v]=xy([x,y,z]),g=ctx.createRadialGradient(u-.39*a,v-.68*a,.07*a,u,v,a*1.03);
    g.addColorStop(0,'#97d4b4');g.addColorStop(.55,'#25968c');g.addColorStop(1,'#125a63');
    ctx.beginPath();ctx.arc(u,v,a,Math.PI,2*Math.PI);ctx.ellipse(u,v,a,a*.31,0,0,Math.PI);
    ctx.fillStyle=g;ctx.fill();ctx.lineWidth=.082;ctx.strokeStyle=ink;ctx.stroke();
    line([x,y,z+a*.95],[x,y,z+a*1.3],'#88541d',.08);
    dot(x,y,z+a*1.27,.145,.145,'#eab63e',bark);
  }
  function oriental(x,y,w,h,d,hasDome=false) {
    box(x,y,w,h,0,d,'#f9d898','#bd8854','#ffe0ab');
    windows(x,y,w,h,0,d,0,false);
    tile(x+.18,y+.18,w-.36,h-.36,d,'#cf965c',bark,.042);
    if(hasDome)dome(x+w/2,y+h/2,d+.04,Math.min(w,h)*.61);
    else {tile(x+.28,y+.28,w-.56,h-.56,d,'#f3c580');box(x+.07,y+.1,.83,.76,d,.38,paper,'#c29364',light);}
  }
  function mosque(x,y,w,h){
    const a=Math.min(w,h)/6,mid=x+w/2;
    tile(x+.08,y+.08,w-.16,h-.16,.04,'#ecd197',bark);
    for(let u of [x+.34,x+w-.95]) minaret(u,y+.32);
    oriental(x+.72*a,y+.69*a,w-1.44*a,h-1.38*a,1.81*a,true);
    for(let i=0;i<3;i++) oriental(mid+(-1.83+i*1.31)*a,y+h-1.49*a,1.13*a,1.08*a,1.34*a,true);
    for(let u of [x+.26,x+w-.95])minaret(u,y+h-1.05);
    function minaret(u,v){
      const t=a*.6;box(u,v,t,t,0,3.86*a,paper,'#af8054',light);
      for(let f of [2.43,3.6])box(u-.12,v-.12,t+.24,t+.24,f*a,.21*a,paper,'#be8d5f',light);
      dome(u+t/2,v+t/2,3.88*a,t*.79);
    }
  }
  function cathedral(x,y,w,h,big){
    const k=big?2:1;
    tile(x,y,w,h,.01,'#dbc198',bark);
    const u=x+.9*k,v=y+h*.29,a=w-1.8*k,b=h*.42;
    box(u,v,a,b,0,2.3*k,paper,'#ae805b','#b5a385');
    windows(u,v,a,b,0,2.3*k,6,false);
    gable(u-.14,v-.18,a+.28,b+.36,2.3*k,1.56*k,false,slate);
    for(let j=0;j<6;j++){
      const px=u+a*j/6;
      box(px,v+b,.19*k,.4*k,0,2*k,light,'#9d7955',light);
    }
    if(big){tower(x+w*.46,y+h*.39,2.14,4,4,slate,2.46);
      for(let j=0;j<4;j++)tower(x+2+j*3.5,y+h-2.65,.76,0,3.4,slate);}
    tower(x+w-1.99*k,y+.73*k,1.36*k,0,3.68*k,slate,2.1);
    tower(x+w-2*k,y+h-2.23*k,1.36*k,0,3.65*k,slate,2.12);
  }
  function sails(x,y,z,s){
    let [u,v]=xy([x,y,z]);
    for(let i=0;i<4;i++){
      let a=.57+Math.PI*i/2;
      const P=(m,n)=>[u+s*(Math.cos(a)*m+Math.sin(a)*n),v+s*(Math.sin(a)*m-Math.cos(a)*n)];
      path([P(.25,0),P(1,.01),P(1,.22),P(.25,.14)],'#fff0c7',ink,.052);
      for(let j=.31;j<1;j+=.14)path([P(j,0),P(j,.16)],null,'#765130',.04);
      path([P(0,0),P(1,0)],null,bark,.09);
    }
    dot(x,y,z,.19,.19,'#643923',ink);
  }
  function square(x,y,w,h){
    tile(x,y,w,h,0,'#d8bc8d',bark);
    if(east)oriental(x+.3,y+.23,2,2,1.5,true);
    else {cottage(x+.45,y+.32,2.8,1.92,0,1.34,roofs[2]);tower(x+.41,y+.45,1.06,0,2.5,roofs[1],1.46);flag(x+.94,y+.97,4.04);}
    for(let k=0;k<5;k++){
      let u=x+(k<3?.52+1.72*k:w-1.33),v=y+(k<3?h-1.42:.42+1.54*(k-3));
      box(u,v,1.17,.88,0,.56,'#b6854e',bark,paper);
      for(let j=0;j<5;j++)tile(u+.24*j-.06,v-.06,.245,1,.65,j%2===0?['#b73c19','#d8932f','#467069'][k%3]:light);
    }
  }
  const fields={
    wheat:['#c18c2d','#e8b746','#ffe684'],hemp:['#557337','#90a750','#c9d885'],
    herbs:['#657a34','#a2a746','#ddd070'],indigo:['#434f79','#6a78a5','#adaada'],
    rose:['#636937','#bd645b','#ff9c8f'],grape:['#647538','#91a341','#bdc46e'],
    coffee:['#385937','#779442','#b0bd61'],spice:['#9f5125','#cb7833','#ffd263'],
    silk:['#718344','#99a958','#ded57e']
  };
  function field({x,y,w,h,crop}) {
    const p=fields[crop]||['#657732','#9ca54c','#c1ce64'];
    tile(x+.05,y+.05,w-.1,h-.1,0,p[0],bark,.08);
    if(crop==='cider'||crop==='date'){
      for(let i=.53;i<w;i+=1.11)for(let j=.5;j<h;j+=1.13){
        const u=x+i,v=y+j;
        tree(u,v,.66,crop==='date');
        if(crop==='cider')for(let l=0;l<4;l++)dot(u+r()*.63-.12,v+.22,.85+r()*.36,.083,.08,pick(['#e45122','#992815','#ffb122']));
      }
    }else if(['goat','pig','cattle'].includes(crop)){
      tile(x+.08,y+.08,w-.16,h-.16,.02,'#a9b35c','#776037');
      for(let i=0;i<6;i++){
        const u=x+.4+r()*(w-.8),v=y+.3+r()*(h-.6);
        dot(u,v,.16,.3,.19,crop==='pig'?'#eaab8d':light,bark);dot(u+.16,v-.1,.36,.13,.12,bark);
      }
    }else{
      const rot=(Math.floor((x+y)/4)%2===0);
      let m=rot?h:w,n=rot?w:h;
      for(let i=.19;i<m-.06;i+=.324){
        const V=(j,z=0)=>rot?[x+j,y+i,z]:[x+i,y+j,z];
        line(V(.13),V(n-.13),p[1],.31);
        for(let j=.18;j<n-.1;j+=.162){
          let d=r()*.28;
          line(V(j+.08,.015),V(j,d),r()>.69?p[2]:p[1],.117);
        }
      }
    }
    line([x,y+h,.03],[x+w,y+h,.03],'#77572f',.077);
    line([x+w,y,.03],[x+w,y+h,.03],'#836039',.077);
  }
  // Terrain, retaining edges, streets and cast shadows.
  ctx.save();ctx.shadowColor='#47321152';ctx.shadowBlur=S*.62;ctx.shadowOffsetY=S*.52;
  tile(0,0,W,H,-.41,'#846a39');ctx.restore();
  box(0,0,W,H,-.48,.48,'#ae8552','#83592f',east?'#d8b46b':'#9eaa62','#69532e',.071);
  for(let j=0;j<W*H*2;j++){
    const x=r()*W,y=r()*H;
    line([x,y],[x+.19,y],pick(['#72561d42','#ece39191','#fffcd043']),.14);
  }
  for(let x=0;x<W;x++)line([x,H,-.48],[x,H,0],'#46361a75');
  for(let y=0;y<H;y++)line([W,y,-.48],[W,y,0],'#46361a75');
  for(const {x,y,w,h,kind} of items){
    if(kind==='road'){
      tile(x,y,w,h,0,'#e3c992','#997842',.06);
      for(let i=0;i<w*h*4;i++){
        const X=x+.15+r()*(w-.34),Y=y+.08+r()*(h-.32);
        tile(X,Y,.16,.12,0,pick(['#fbecbcc5','#b688554e']));
      }
    }else if(kind==='water'){
      tile(x,y,w,h,0,'#639c9a','#375d62');
      for(let i=0;i<w*h*3;i++){
        const X=x+r()*(w-.45),Y=y+r()*(h-.36);
        line([X,Y],[X+.26,Y-.09],pick(['#46837d','#afd5bc','#b8cfb5']),.085);
      }
    }else if(kind!=='field'&&kind!=='garden'){
      tile(x+.43,y+.12,w-.18,h-.1,0,'#4d431866');
      if(kind==='house')tile(x+.04,y+.04,w-.08,h-.08,0,east?'#d7b981':'#a0a353','#7f712d',.05);
    }
  }
  const sorted=items.slice().sort((a,b)=>(a.x+a.y+(a.w+a.h)*.5)-(b.x+b.y+(b.w+b.h)*.5));
  for(const item of sorted){
    const {x,y,w,h,kind}=item;
    switch(kind){
      case 'field':field(item);break;
      case 'house':{
        if(r()>.29)tree(x+.45,y+.58,.65+r()*.32,east);
        if(east){oriental(x+.46,y+.42,2.1,2.19,1.16+r()*.99,r()>.84);}
        else {
          const roof=plan.stage==='Late'&&r()>.53?slate:pick(roofs), rot=r()>.57;
          cottage(x+.46,y+.49,1.89+r()*.39,1.8+r()*.43,0,plan.stage==='Early'?1:1.47,roof,rot);
        }
        if(r()>.7)tree(x+.45,y+2.44,.55,east);
        break;
      }
      case 'square':square(x,y,w,h);break;
      case 'chapel':
        cottage(x+.43,y+.2,2.08,h-.45,0,1.83,slate,true);
        tower(x+.77,y+h-1.83,1.46,0,3.65,slate,2.01);break;
      case 'church':case 'cathedral':cathedral(x,y,w,h,kind==='cathedral');break;
      case 'mosque':case 'sultan':mosque(x,y,w,h);break;
      case 'garden':for(let i=.53;i<w;i+=1.22)for(let j=.78;j<h;j+=1.4)tree(x+i,y+j,.88,east);break;
      case 'market':
        if(east){oriental(x+.26,y+.44,w-.53,h-.83,1.84,true);}
        else {cottage(x+.38,y+.48,w-.62,h-.79,0,1.61,roofs[1],false);tower(x+.34,y+.47,1.21,0,2.86,slate,1.05);}
        flag(x+1,y+1,4.1,1.3);break;
      case 'noria':
        oriental(x+.35,y+.35,w-.72,h-.75,1.16);
        dot(x+w/2,y+h/2,1.37,1.18,.58,'#348180','#755438',.18);
        for(let i=0;i<8;i++){
          const t=Math.PI*i/4;
          line([x+w/2,y+h/2,1.45],[x+w/2+Math.cos(t)*.84,y+h/2+Math.sin(t)*.84,1.45],bark,.095);
        }break;
      case 'mill':
        tower(x+.51,y+.34,1.98,0,3.63,roofs[0],.92);
        sails(x+1.59,y+2.45,3.32,2.65);break;
      case 'bath':oriental(x+.2,y+.36,w-.4,h-.61,1.6,true);break;
      case 'fish':
        for(let i=.16;i<3;i+=.45)line([x+i,y+3,0],[x+i,y+5,0],bark,.22);
        cottage(x+.24,y+.51,2.46,2.75,0,1.19,slate,true);
        break;
      case 'fire':case 'tavern':case 'workshop':case 'farm':
        tree(x+.34,y+.54,.84,east);
        if(east) oriental(x+.52,y+.34,w-.68,h-.51,kind==='workshop'?2.05:1.42,kind!=='farm');
        else cottage(x+.38,y+.4,w-.68,h-.78,0,kind==='farm'?1.15:1.5,kind==='workshop'?slate:pick(roofs),h>w,kind==='workshop');
        if(kind==='farm')box(x+.43,y+h-.53,.54,.49,0,.53,paper,bark,ochre[0]);
        if(kind==='fire')tower(x+.39,y+.4,1.23,0,2.52,roofs[1]);
        break;
    }
  }
  ctx.restore();
};

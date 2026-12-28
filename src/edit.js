let previousMode='pen';
function intermediate(){return !lot&&sel>0&&sel<pts.length-1}
function buttons(){
 if((lot||pts.length<2)&&mode==='station')mode='pen';
 press('route',!lot);press('lot',lot);press('solid',!dashed);press('dashed',dashed);
 for(let m of ['pen','station','hand'])press(m,m===mode);
 press('preview',!mode);
 $('station').hidden=lot;$('station').disabled=pts.length<2;
 $('dashCtrl').hidden=!dashed;
 $('retreat').closest('label').hidden=!retreatSeconds();
 $('camera').closest('label').hidden=$('camtype').value==='fixed';
 $('undo').disabled=!historyBack.length;$('redo').disabled=!historyNext.length;
 $('reverse').disabled=pts.length<2;$('out').disabled=$('play').disabled=$('preview').disabled=!valid();
 $('fresh').innerHTML=ico('plus')+'<span>'+(lot?'Nuevo lote':'Nueva ruta')+'</span>';
 $('fresh').title=lot?'Nuevo lote':'Nueva ruta';
 let selected=mode&&mode!=='hand'&&pts[sel];
 $('remove').disabled=!selected;
 $('nodeRow').hidden=!selected;$('tip').hidden=!!selected;
 if(selected){
  const p=pts[sel];
  $('role').textContent=lot?'Vértice '+(sel+1):sel===0?'Inicio':sel===pts.length-1?'Destino':p.stop?'Parada':'Punto '+(sel+1);
  $('asStop').hidden=!intermediate();$('asStop').textContent=p.stop?'Quitar parada':'+ Parada';
  $('resetName').hidden=!Number.isFinite(p.ly);$('curve').textContent=curved(p)?'Recto':'Curvar';$('curve').disabled=pts.length<2;
  if(document.activeElement!==$('name'))$('name').value=p.name||'';
 }
 $('tip').textContent=!mode?(playing?'Espacio para pausar':'Vuelve al trazado con la pluma o Esc'):mode==='hand'?'Arrastra para desplazar · Rueda o pellizco para acercar':mode==='station'?'Clic para insertar una parada entre dos puntos · Arrastra para ajustar':!pts.length?(lot?'Marca las esquinas del lote':'Haz clic para marcar el inicio'):pts.length===1?'Marca el destino · Arrastra para curvar':'Clic en la línea para insertar · Arrastra para mover · Rueda para acercar';
 $('play').innerHTML=ico(playing?'pause':'play');$('play').setAttribute('aria-label',playing?'Pausar':'Reproducir');
 $('lotName').hidden=!lot;$('nameControls').hidden=!yes('names');
 $('lotLabel').hidden=!lot;$('lotLabel').value=$('lotName').value;updateInspector();cursor();
}
function stop(){playing=false;cancelAnimationFrame(t0);buttons()}
function setMode(m){
 stop();mode=m;if(m)previousMode=m;sel=-1;progress=1;fit();buttons();paint()
}
function toggle(){
 if(!valid()||exporting)return;if(playing){stop();return}
 if(mode||progress>=.999)progress=0;
 mode='';playing=true;sel=-1;fit();begin=performance.now()-progress*clipSeconds()*1000;buttons();paint();t0=requestAnimationFrame(tick)
}
function seek(t){if(!valid())return;mode='';sel=-1;stop();progress=t;fit();paint()}
$('progress').oninput=()=>seek(num('progress')/1000);$('home').onclick=()=>valid()?seek(0):setMode('pen');
$('play').onclick=toggle;$('loop').onclick=()=>press('loop',$('loop').getAttribute('aria-pressed')!=='true');
for(let m of ['pen','station','hand'])$(m).onclick=()=>setMode(mode===m?'pen':m);
$('preview').onclick=()=>setMode(mode?'':previousMode);
const curved=p=>!!(p.ix||p.iy||p.ox||p.oy);
$('resetName').onclick=()=>edit(()=>{delete pts[sel].lx;delete pts[sel].ly});
$('curve').onclick=()=>edit(()=>{
 const p=pts[sel];if(curved(p)){p.ix=p.iy=p.ox=p.oy=0;return}
 const a=pts[sel-1]||(lot?pts.at(-1):p),b=pts[sel+1]||(lot?pts[0]:p);
 const d=dist(a,b)||1,dx=(b.x-a.x)/d,dy=(b.y-a.y)/d;
 p.ix=-dx*dist(a,p)*.36;p.iy=-dy*dist(a,p)*.36;p.ox=dx*dist(p,b)*.36;p.oy=dy*dist(p,b)*.36
});
$('asStop').onclick=()=>edit(()=>{pts[sel].stop=!pts[sel].stop;if(pts[sel].stop)$('pins').checked=true});
$('delete').onclick=$('remove').onclick=()=>{
 if(sel<0||!pts[sel])return;
 edit(()=>{pts.splice(sel,1);sel=-1;mode='pen'})
};
let beforeName;
$('name').onfocus=()=>{beforeName=snapshot()};
$('name').oninput=()=>{
 if(!pts[sel])return;
 pts[sel].name=$('name').value;
 if(pts[sel].name){$('names').checked=true;$('nameControls').hidden=false;if(intermediate())pts[sel].stop=true}
 updateInspector();paint()
};
$('name').onblur=()=>{if(beforeName)push(beforeName);beforeName=null};
function nearest(q){
 let best=Infinity,hit;
 for(let n=1;n<samples.length;n++){
  const a=samples[n-1],b=samples[n],x=b.x-a.x,y=b.y-a.y;
  const f=cl(((q.x-a.x)*x+(q.y-a.y)*y)/(x*x+y*y||1));
  const d=(q.x-a.x-f*x)**2+(q.y-a.y-f*y)**2;
  if(d<best){best=d;hit={i:b.i,t:lerp(a.i===b.i?a.t:0,b.t,f),d:Math.sqrt(d)}}
 }
 return hit
}
function insert(hit,q,near){
 const a=pts[hit.i],b=pts[(hit.i+1)%pts.length],t=hit.t;
 const l={x:a.x+a.ox,y:a.y+a.oy},r={x:b.x+b.ix,y:b.y+b.iy};
 const u=xy(a,l,t),v=xy(l,r,t),w=xy(r,b,t),i=xy(u,v,t),j=xy(v,w,t),h=xy(i,j,t);
 let p;
 if(near&&!a.ox&&!a.oy&&!b.ix&&!b.iy)p=point(h.x,h.y);
 else if(near){
  a.ox=u.x-a.x;a.oy=u.y-a.y;b.ix=w.x-b.x;b.iy=w.y-b.y;
  p=point(h.x,h.y,i.x-h.x,i.y-h.y,j.x-h.x,j.y-h.y)
 }else p=point(q.x,q.y);
 p.stop=!lot;sel=hit.i+1;pts.splice(sel,0,p);
 if(!lot)$('pins').checked=true;
 return p
}
function down(e){
 let q=coord(e),r=(e.pointerType==='touch'?15:9)*px(),prev=snapshot();
 if(pts[sel]){
  let p=pts[sel];
  for(let s of ['i','o'])if(Math.hypot(p[s+'x'],p[s+'y'])>r&&dist(q,{x:p.x+p[s+'x'],y:p.y+p[s+'y']})<r){
   grab={p,s,prev};return
  }
 }
 let id=-1,min=r;
 pts.forEach((p,i)=>{let d=dist(q,p);if(d<min){min=d;id=i}});
 if(id>=0){
  sel=id;
  if(mode==='station'&&intermediate()){pts[id].stop=true;$('pins').checked=true}
  grab={p:pts[id],s:'pos',prev,origin:q};buttons();paint();return
 }
 const label=nameBoxes.find(l=>Math.abs(q.x-l.cx)<l.w*.5&&Math.abs(q.y-l.cy)<l.h*.5);
 if(label&&mode!=='station'){
  sel=label.i;const p=pts[sel];
  grab={p,s:'label',prev,origin:q,offsetX:label.cx-p.x,offsetY:label.cy-p.y};buttons();paint();return
 }
 if(pts.length>=300){sel=-1;buttons();$('tip').textContent='Límite de 300 puntos. Puedes moverlos o eliminar alguno.';return}
 let hit=nearest(q),near=hit&&hit.d<=r;
 if(hit&&(near||mode==='station')){
   const p=insert(hit,q,near);grab={p,s:'pos',prev,origin:q}
 }else{
  let p=point(q.x,q.y);pts.push(p);sel=pts.length-1;grab={p,s:'new',prev}
 }
 rebuild();buttons();paint()
}
function drag(e){
 if(!grab)return;
 let {p,s,origin}=grab,q=coord(e);
 if(s==='label'){
  p.lx=0;p.ly=Math.min(-1,grab.offsetY+q.y-origin.y);paint();return
 }
 if(s==='pos'){
  if(origin&&dist(q,origin)<2*px())return;
  grab.origin=null;p.x=q.x;p.y=q.y
 }else{
  if(s==='new'&&dist(q,p)<3*px())return;
  let h=s==='new'?'o':s,b=h==='o'?'i':'o';p[h+'x']=q.x-p.x;p[h+'y']=q.y-p.y;
  if(!e.altKey){p[b+'x']=p.x-q.x;p[b+'y']=p.y-q.y}
 }
 rebuild();paint()
}
function finishDrag(){if(grab){let prev=grab.prev;grab=null;rebuild();push(prev);paint()}}


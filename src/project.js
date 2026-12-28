function snapshot(){return JSON.stringify({pts,lot})}
function push(before){
 if(before!==snapshot()){
  historyBack.push(before);if(historyBack.length>80)historyBack.shift();historyNext=[];
 }
 buttons()
}
function edit(fn){const prev=snapshot();fn();rebuild();push(prev);paint()}
function restore(a,b){
 if(!a.length)return;
 b.push(snapshot());({pts,lot}=JSON.parse(a.pop()));sel=-1;rebuild();setMode('pen')
}
async function loadImage(source,name,idx=-1,state=null){
 const next=new Image();next.src=source;await next.decode();
 if(next.width<64||next.height<64||Math.max(next.width/next.height,next.height/next.width)>8)throw Error('Tamaño incompatible');
 if(state){
  if(state.opts.retreat==null)state.opts.retreat=2.5;
  if(state.opts.hold==null)state.opts.hold=2.5;
  if(state.opts.lift==null)state.opts.lift=70;
  if(!state.opts.textColor)state.opts.textColor='#ffffff';
  if(state.face)state.opts.font=await installFace(state.face);
  else if(!systemFonts.has(state.opts.font))state.opts.font='Arial';
 }
 stop();workspaceVisible(true);src=source;changedControls=false;fileName=name;img=next;example=idx;
 const a=Math.min(1920/Math.max(img.width,img.height),1);
 W=A.width=Math.round(img.width*a/2)*2;H=A.height=Math.round(img.height*a/2)*2;B=Math.min(W,H)/1080;
 pts=[];rebuild();mode='pen';sel=-1;historyBack=[];historyNext=[];progress=1;
 $('fileName').textContent=name;
 if(state){
  pts=state.pts.map(p=>({...point(p.x,p.y,p.ix,p.iy,p.ox,p.oy),stop:!!(p.stop||p.name),lx:p.lx,ly:p.ly,name:String(p.name||"").slice(0,32)}));
  
  if(state.version===1&&pts.length){
   if(!state.lot){pts[0].name=state.opts.from;pts.at(-1).name=state.opts.to}
   else state.opts.lotName=state.opts.to;
   state.opts.names=true;state.opts.fontScale=100
  }
  lot=!!state.lot;dashed=!!state.dashed;styleID=state.styleID||0;$('preset').value=styleID;
  for(let k of options){if(!(k in state.opts))continue;const el=$(k);if(el.type==='checkbox')el.checked=!!state.opts[k];else el.value=state.opts[k]}
 }else if(idx>=0){
  lot=idx===1;$('names').checked=true;$('fontScale').value=100;$('rise').value=80;$('textColor').value='#ffffff';$('lift').value=70;$('lotName').value=lot?'Lote 07':'';
  $('pins').checked=true;$('tipLight').checked=true;$('duration').value=8;$('retreat').value=2.5;$('hold').value=2.5;$('ease').value='ease';$('dash').value=lot?13:19;
  if(idx===0){
   pts=[point(485,656,-10,-17),point(498,703,7,-15),point(369,785,26,-41),point(454,868,-59,-33),point(634,987,-77,-48),point(710,1015,-27,0),point(752,1018,-14,-1)];
   pts[2].stop=true;pts[0].name='Malecón';pts[0].ly=-194;pts[2].ly=-199;pts[2].name='Costera';pts.at(-1).name='Bahía Norte';
  }else if(idx===1)pts=[point(47,944),point(443,864),point(1017,982),point(581,1276)];
  else{
   pts=[point(580,876,-38,96),point(625,688,10,71),point(558,504,-12,69),point(712,430,-78,-17),point(942,453,-118,24),point(1089,340,-22,67),point(1137,205,-50,45)];
   pts[3].stop=pts[4].stop=true;pts[0].name='Playa';pts[0].ly=-69;pts[3].ly=-135;pts[3].name='Acantilado';pts[4].name='Bahía';pts.at(-1).name='Mirador';

  }
  rebuild();theme([0,1,3][idx]);$('pool').value=[72,48,57][idx];$('glow').value=[78,66,68][idx];$('width').value=[4,5,5][idx];$('camera').value=[60,32,76][idx];$('cloud').value=[7,10,50][idx];$('lift').value=[74,68,55][idx];$('fontScale').value=[96,108,104][idx];$('camtype').value='follow';
 }else{$('pins').checked=true;$('lotName').value='';$('lotLabel').value=''}
 rebuild();bg();resetView();sync();paint();fontStatus();
}
function exampleLoad(i){return loadImage([demoImage,lotImage,coastImage][i],['Bahía Norte · Ruta','Alto Verde · Lote','Costa · Cenital'][i],i)}
function checkReplace(){return !img||(example>=0&&!historyBack.length&&!changedControls)||confirm('¿Reemplazar la imagen y el trazado actuales? Guarda tu proyecto si quieres conservarlo.')}

$('upload').onclick=()=>$('file').click();
function checkState(o){
 if(![1,2].includes(o.version)||!/^data:image\/(png|jpeg|webp);base64,/.test(o.src)||!Array.isArray(o.pts)||o.pts.length>300||!o.opts)throw Error();
 for(let p of o.pts)for(let k of ['x','y','ix','iy','ox','oy'])if(!Number.isFinite(p[k])||Math.abs(p[k])>8000)throw Error()
}
async function importAsset(f){if(!f||!checkReplace())return;try{
 if(/\.json$/i.test(f.name)){let o=JSON.parse(await f.text());checkState(o);await loadImage(o.src,o.name,-1,o);return}
 if(!/^image\/(png|jpeg|webp)$/.test(f.type))throw Error();
 let data=await new Promise((ok,bad)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=bad;r.readAsDataURL(f)});await loadImage(data,f.name)
 }catch{sel=-1;if(img)buttons();$(img?'tip':'homeError').textContent='Elige una foto JPG, PNG, WebP o un proyecto JSON del editor válido.'}}
$('file').onchange=e=>{importAsset(e.target.files[0]);e.target.value=''};
window.onpaste=e=>{if(!exporting&&e.clipboardData.files.length)importAsset(e.clipboardData.files[0])};
$('undo').onclick=()=>restore(historyBack,historyNext);$('redo').onclick=()=>restore(historyNext,historyBack);
$('fresh').onclick=()=>{setMode('pen');sel=-1;edit(()=>{pts=[]})};
$('reverse').onclick=()=>{setMode('pen');sel=-1;edit(()=>{pts.reverse().forEach(p=>{[p.ix,p.ox]=[p.ox,p.ix];[p.iy,p.oy]=[p.oy,p.iy]})})};
$('route').onclick=()=>type(false);$('lot').onclick=()=>type(true);
function type(l){sel=-1;edit(()=>lot=l);setMode('pen')}
$('solid').onclick=()=>{dashed=false;sync();paint()};$('dashed').onclick=()=>{dashed=true;sync();paint()};
for(let k of options)$(k).oninput=()=>{if(['duration','hold','retreat','camtype','camera'].includes(k)&&playing)begin=performance.now()-1000*progress*clipSeconds();if(['dim','desat'].includes(k))bg();sync();paint()};


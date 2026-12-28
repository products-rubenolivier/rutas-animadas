function save(blob,name){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
const saveText=(s,n,type='text/plain')=>save(new Blob([s],{type}),n);
const mp4=window.MediaRecorder&&MediaRecorder.isTypeSupported('video/mp4;codecs=avc1.42E01E');
if(!mp4)$('format').options[0].textContent='Video · WebM';
function stem(){return lot?'Rutas-Lote':'Rutas-Ruta'}
function saveProject(){
 const opts={};for(let k of options)opts[k]=$(k).type==='checkbox'?yes(k):$(k).value;
 saveText(JSON.stringify({version:2,face:faces.get(face())?.data||null,src,name:fileName,pts,lot,dashed,styleID,opts}),stem()+'.json','application/json')
}
function routeSVG(){
 const f=n=>+n.toFixed(2);
 let d='M'+f(pts[0].x)+' '+f(pts[0].y);
 for(let i=0;i<pts.length-1+(lot?1:0);i++){let a=pts[i],b=pts[(i+1)%pts.length];d+=' C'+[a.x+a.ox,a.y+a.oy,b.x+b.ix,b.y+b.iy,b.x,b.y].map(f).join(' ')}
 let dash=dashed?' stroke-dasharray="'+f(num('dash')*B)+' '+f((num('dash')*.54+num('width')*.8)*B)+'"':'';
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'"><path d="'+d+(lot?'Z':'')+'" stroke="'+hex()+'" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+f(num('width')*B)+'" fill="'+(lot?hex():'none')+'" fill-opacity="0.2"'+dash+'/></svg>'
}
function afterEffects(){
 const args={w:W,h:H,sec:num('duration'),clip:clipSeconds(),vertices:pts.map(p=>[p.x,p.y]),incoming:pts.map(p=>[p.ix,p.iy]),outgoing:pts.map(p=>[p.ox,p.oy]),closed:lot,rgb:hex().slice(1).match(/../g).map(x=>parseInt(x,16)/255),width:num('width')*B,dash:dashed?num('dash')*B:0,glow:num('glow'),progress:Array.from({length:121},(_,k)=>routeFraction(k/120)),ease:$('ease').value};
 return '('+function(m){
 app.beginUndoGroup("Rutas - Ruta editable");
 try{
 var project=app.project||app.newProject();
 var c=project.items.addComp("Rutas - "+(m.closed?"Lote":"Ruta"),m.w,m.h,1,m.clip,30);
 var sh=c.layers.addShape();sh.name="Rutas";sh.property("ADBE Transform Group").property("ADBE Position").setValue([0,0]);
 sh.property("ADBE Transform Group").property("ADBE Anchor Point").setValue([0,0]);
 var group=sh.property("ADBE Root Vectors Group");
 var s=new Shape();s.vertices=m.vertices;s.inTangents=m.incoming;s.outTangents=m.outgoing;s.closed=m.closed;
 group.addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").setValue(s);
 var stroke=group.addProperty("ADBE Vector Graphic - Stroke");
 stroke.property("ADBE Vector Stroke Color").setValue(m.rgb);
 stroke.property("ADBE Vector Stroke Width").setValue(m.width);stroke.property("ADBE Vector Stroke Line Cap").setValue(2);
 if(m.dash>0){var dash=stroke.property("ADBE Vector Stroke Dashes");dash.addProperty("ADBE Vector Stroke Dash 1").setValue(m.dash);dash.addProperty("ADBE Vector Stroke Gap 1").setValue(m.dash*.54+m.width*.8)}
 var end=group.addProperty("ADBE Vector Filter - Trim").property("ADBE Vector Trim End");
 for(var j=0;j<m.progress.length;j++)end.setValueAtTime(m.sec*j/(m.progress.length-1),100*m.progress[j]);
 if(m.glow){var halo=sh.duplicate();halo.name="Resplandor";halo.moveAfter(sh);halo.property("ADBE Transform Group").property("ADBE Opacity").setValue(m.glow);halo.blendingMode=BlendingMode.ADD;
 try{halo.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2").property(1).setValue(m.width*3)}catch(err){}}
 c.openInViewer()
 }finally{app.endUndoGroup()}
 }.toString()+')('+JSON.stringify(args)+');'
}
function outputSize(maximum){
 const edge=maximum?3840:1920, pixels=maximum?3840*2160:1920*1080;
 const factor=Math.min(1,edge/Math.max(img.width,img.height),Math.sqrt(pixels/(img.width*img.height)));
 const even=n=>Math.max(2,Math.floor(n*factor/2+.000001)*2);
 return [even(img.width),even(img.height)]
}
function videoRate(w,h,maximum){
 return maximum?Math.round(cl(w*h*9,12000000,68000000)):Math.round(cl(w*h*5,4500000,11000000))
}
async function exportMovie(){
 const [w,h]=outputSize($('quality').value==='max');
 const initial={w:W,h:H,points:pts};
 const sx=w/W,sy=h/H;
 try{
  // Render from the source photo, never from a scaled copy of the editing canvas.
  pts=pts.map(p=>({...p,x:p.x*sx,y:p.y*sy,ix:p.ix*sx,iy:p.iy*sy,ox:p.ox*sx,oy:p.oy*sy,
    lx:Number.isFinite(p.lx)?p.lx*sx:undefined,ly:Number.isFinite(p.ly)?p.ly*sy:undefined}));
  W=A.width=w;H=A.height=h;B=Math.min(W,H)/1080;
  rebuild();bg();
  await encode()
 }finally{
  pts=initial.points;W=A.width=initial.w;H=A.height=initial.h;B=Math.min(W,H)/1080;
  rebuild();bg();fit();paint()
 }
}
function desc(){
 const max=outputSize(true),small=outputSize(false);
 $('quality').hidden=$('format').value!=='video';
 $('quality').options[0].textContent='Máxima · '+max.join(' × ')+' px';
 $('quality').options[1].textContent='Ligera · '+small.join(' × ')+' px';
 const docs={video:clipSeconds()+' s en total. El recorrido dura '+num('duration')+' s y el mapa final se mantiene '+num('hold')+' s.'+(retreatSeconds()?' El alejamiento de '+retreatSeconds()+' s termina antes de la pausa.':'')+' Se conserva la proporción de la foto. El zoom del lienzo no aparece en el video.',svg:'Solo el trazado vectorial editable. Conserva las curvas y los guiones. Importa el SVG sobre tu imagen en Figma.',ae:'Genera una composición con una línea editable y Recortar trazados. Coloca la foto debajo. Los efectos de vidrio, marcadores y nubes se incluyen en el video.',still:'Guarda el fotograma completo sin zoom ni guías de edición.',project:'Incluye la foto, la ruta y los ajustes. Vuelve a abrir el JSON con «Abrir imagen».'};
 $('details').textContent=docs[$('format').value];$('status').textContent=''
}
$('out').onclick=()=>{stop();$('pop').querySelector('h2').textContent=lot?'Exportar lote':'Exportar ruta';desc();$('pop').showModal()};
$('format').onchange=desc;$('close').onclick=()=>$('pop').close();$('pop').oncancel=ev=>{if(exporting)ev.preventDefault()};$('saveLocal').onclick=saveProject;
async function record(){
 const type=mp4?'video/mp4;codecs=avc1.42E01E':'video/webm;codecs=vp8';
 let stream,rec;
 try{
  render(0);stream=A.captureStream(30);rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:videoRate(W,H,$('quality').value==='max')});
  const chunks=[],done=new Promise((ok,bad)=>{rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};rec.onstop=ok;rec.onerror=bad});
  rec.start();const start=performance.now();let value=0;
  do{
   await new Promise(ok=>requestAnimationFrame(ok));value=cl((performance.now()-start)/(1000*clipSeconds()));render(value);
   $('status').textContent='Renderizando '+Math.round(value*100)+' %'
  }while(value<1);
  rec.stop();await done;if(!chunks.length)throw Error();
  save(new Blob(chunks,{type:mp4?'video/mp4':'video/webm'}),stem()+(mp4?'.mp4':'.webm'))
 }finally{if(rec&&rec.state==='recording')rec.stop();if(stream)stream.getTracks().forEach(k=>k.stop());paint()}
}
$('download').onclick=async()=>{
 if(exporting)return;let kind=$('format').value;exporting=true;$('quality').disabled=$('format').disabled=$('close').disabled=$('download').disabled=true;
 try{
  if(kind==='svg')saveText(routeSVG(),stem()+'.svg','image/svg+xml');
  if(kind==='ae')saveText(afterEffects(),stem()+'.jsx');
  if(kind==='still'){render(progress);let blob=await new Promise(ok=>A.toBlob(ok));save(blob,stem()+'.png')}
  if(kind==='project')saveProject();
  if(kind==='video')await exportMovie();
  $('status').textContent='Archivo generado. Revisa tus descargas.'
 }catch(e){$('status').textContent='No se pudo exportar. Prueba la calidad ligera en Chrome.';console.error(e)}
 finally{exporting=false;paint();$('quality').disabled=$('format').disabled=$('close').disabled=$('download').disabled=false}
};

let changedControls=false;
document.querySelector('aside').addEventListener('input',()=>changedControls=true);
$('looks').addEventListener('click',()=>changedControls=true);
$('swatches').addEventListener('click',()=>changedControls=true);
for(const id of ['solid','dashed'])$(id).addEventListener('click',()=>changedControls=true);
const workspace=document.querySelector('main');
const welcome=$('welcome');
function workspaceVisible(open) {
  document.body.classList.toggle('starting',!open);
  workspace.hidden=!open;
  welcome.hidden=open;
  $('homeError').textContent='';
  if(open)choosePanel('design');
}
function newProject() {
  if(img&&!checkReplace())return;
  stop();
  img=null;src=null;example=-1;fileName='';$('fileName').textContent='';
  pts=[];samples=[];total=0;historyBack=[];historyNext=[];sel=-1;grab=null;
  $('progress').value=1000;
  mode=previousMode='pen';lot=dashed=false;progress=1;styleID=0;
  for(const el of document.querySelectorAll('aside input')){
    if(el.type==='checkbox')el.checked=el.defaultChecked;
    else if(el.type!=='file')el.value=el.defaultValue;
  }
  for(const el of document.querySelectorAll('aside select'))if(el!==fontList)el.selectedIndex=0;
  $('lotLabel').value=$('lotName').value='';
  $('color').value='#ffbe62';
  $('format').value='video';
  press('loop',false);
  for(const d of document.querySelectorAll('details'))d.open=false;
  workspaceVisible(false);
  window.scrollTo(0,0);
}
$('newProject').onclick=newProject;
$('openPhoto').onclick=()=>$('photoFile').click();
$('openSaved').onclick=()=>$('savedFile').click();
for(const id of ['photoFile','savedFile']){
  $(id).onchange=e=>{importAsset(e.target.files[0]);e.target.value=''}
}
for(const b of welcome.querySelectorAll('[data-demo]')){
  b.onclick=async()=>{
    try{await exampleLoad(+b.dataset.demo)}
    catch(e){$('homeError').textContent='No se pudo abrir este ejemplo.';console.error(e)}
  }
}
window.ondragover=e=>{e.preventDefault();(img?stage:$('dropArea')).classList.add('drop')};
function clearDrag(){stage.classList.remove('drop');$('dropArea').classList.remove('drop')}
window.ondragleave=clearDrag;
window.ondrop=e=>{e.preventDefault();clearDrag();if(!exporting)importAsset(e.dataTransfer.files[0])};

// Líneas de nivel decorativas. No se insertan en la foto ni en el video.
const topo=$('topo');
for(let side=0;side<=1;side++)for(let i=0;i<28;i++){
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');
  let d='';
  for(let y=-12;y<=302;y+=3){
    const x=-(i*11)+250+22*Math.sin(y/45+i*.08)+28*Math.sin(y/77-i*.08)+12*Math.sin(y/23);
    d+=(d?'L':'M')+(side?930-x:x)+' '+(side?290-y:y);
  }
  path.setAttribute('d',d);topo.append(path)
}


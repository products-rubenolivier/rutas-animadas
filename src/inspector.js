// El panel y el lienzo comparten los mismos puntos. Los campos se reutilizan
// para no perder el foco del teclado al actualizar el trazado.
const sections = ['design','type','motion'];
function choosePanel(active) {
  for (const tab of sections) {
    $(tab+'Pane').hidden = tab !== active;
    press(tab+'Tab',tab === active);
  }
  $('panelBody').scrollTop = 0;
}
for (const tab of sections) $(tab+'Tab').onclick = () => choosePanel(tab);
choosePanel('design');

function presetPreview(theme, idx) {
  const b = document.createElement('button');
  b.title = theme[0];
  b.setAttribute('aria-label',theme[0]);
  const c = document.createElement('canvas');
  c.width = 120;
  c.height = 80;
  const k = c.getContext('2d'), col=theme[1];
  const bg=k.createLinearGradient(0,0,120,80);
  bg.addColorStop(0,'#121722');
  bg.addColorStop(1,col+'32');
  k.fillStyle=bg;k.fillRect(0,0,120,80);
  const curve = new Path2D('M-4 67 C30 66 26 19 69 35 Q96 46 122 7');
  k.lineCap='round';
  if(theme.at(-1))k.setLineDash([10,9]);
  k.shadowColor=col;
  k.lineWidth=theme[2]+1;
  k.strokeStyle=col;
  k.shadowBlur=theme[3]*.23;
  k.stroke(curve);k.stroke(curve);
  k.strokeStyle='#ffffffcc';k.lineWidth=1.5;k.stroke(curve);
  k.beginPath();k.arc(69,35,6,0,Math.PI*2);k.fillStyle='white';k.fill();
  b.append(c);
  b.onclick=()=>themeSelect(idx);
  $('looks').append(b);
}
function themeSelect(i){theme(i);updateLook()}
themes.forEach(presetPreview);
function updateLook(){
  $('lookName').textContent=themes[styleID]?.[0]||'Personalizado';
  Array.from($('looks').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===+styleID)));
}

function focusNode(i) {
  if(!pts[i])return;
  if(mode!=='pen')setMode('pen');
  sel=i;
  const p=pts[i];
  if(zoom>1){
    panX=(W*.5-p.x)*scale;
    panY=(H*.5-p.y)*scale;
    fit();
  }
  buttons();paint();
}
function pointRow(i){
  const row=document.createElement('div');
  row.className='waypoint';
  const icon=document.createElement('i');
  const role=document.createElement('span');
  const input=document.createElement('input');
  input.type='text';input.maxLength=30;input.placeholder='Añadir nombre';
  const locate=document.createElement('button');
  locate.innerHTML='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/></svg>';
  locate.onclick=()=>focusNode(i);
  let before=null;
  input.onfocus=()=>{
    before=snapshot();
    focusNode(i);
  };
  input.oninput=()=>{
    const p=pts[i];
    if(!p)return;
    p.name=input.value;
    if(p.name){$('names').checked=true;$('nameControls').hidden=false}
    $('name').value=input.value;
    paint()
  };
  input.onblur=()=>{if(before)push(before);before=null};
  input.onkeydown=e=>{
    if(e.key==='Enter'||e.key==='Escape'){e.preventDefault();input.blur()}
  };
  role.onclick=()=>focusNode(i);
  row.append(icon,role,input,locate);
  row.dataset.index=i;
  return row;
}
function updateInspector(){
  updateLook();
  const list=$('pointList');
  $('stops').hidden=lot;
  $('reverse').hidden=lot;
  $('addPoint').hidden=lot||pts.length<2;
  $('addPoint').textContent=mode==='station'?'Listo':'+ Parada';
  $('emptyHelp').hidden=!!pts.length;
  $('nextHelp').hidden=pts.length!==1&&mode!=='station';
  $('nextHelp').textContent=mode==='station'?'Haz clic sobre la foto para insertar una parada.':'Marca el destino en la foto.';
  $('lift').closest('label').hidden=!yes('pins');
  $('runMotion').disabled=!valid();
  $('runMotion').innerHTML=ico(playing?'pause':'play')+(playing?'Pausar':'Ver animación');
  if(lot)return;
  const ids=[];
  pts.forEach((p,i)=>{if(!i||i===pts.length-1||p.stop||p.name||i===sel)ids.push(i)});
  if(list.dataset.key!==ids.join(',')){
    const old=new Map([...list.children].map(el=>[+el.dataset.index,el]));
    for(const [i,el] of old)if(!ids.includes(i))el.remove();
    ids.forEach((id,n)=>{
      const el=old.get(id)||pointRow(id);
      if(list.children[n]!==el)list.insertBefore(el,list.children[n]||null);
    });
    list.dataset.key=ids.join(',');
  }
  ids.forEach((i,n)=>{
    const row=list.children[n],p=pts[i];
    const role=!i?'Inicio':i===pts.length-1?'Destino':p.stop?'Parada':'Punto';
    row.dataset.kind=role;
    row.classList.toggle('selected',i===sel);
    row.children[1].textContent=role;
    const ip=row.children[2];
    ip.setAttribute('aria-label',role+' '+(n+1));
    if(ip!==document.activeElement)ip.value=p.name||'';
    row.lastChild.title='Localizar '+role.toLowerCase()+' en el lienzo';
    row.lastChild.setAttribute('aria-label',row.lastChild.title);
  });
}
$('addPoint').onclick=()=>{
  $('station').click();
  if(innerWidth<=760)stage.scrollIntoView({block:'center'});
};
$('runMotion').onclick=toggle;
$('lotLabel').oninput=()=>{$('lotName').value=$('lotLabel').value;$('names').checked=true;$('nameControls').hidden=false;paint()};
$('lotName').addEventListener('input',()=>{$('lotLabel').value=$('lotName').value});


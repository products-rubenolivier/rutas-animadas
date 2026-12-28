const stage=$('stage'),overlay=$('guides'),ctx=overlay.getContext('2d');
let zoom=1,panX=0,panY=0,scale=1,left=0,topY=0,pan=null,space=false,spaceUsed=false;
function resetView(){zoom=1;panX=panY=0;fit();guides()}
function fit(){
 if(!img)return;
 const w=stage.clientWidth,h=stage.clientHeight;
 const z=mode?zoom:1;
 scale=Math.min(w/W,h/H)*z;
 const mx=Math.max(0,(W*scale-w)/2),my=Math.max(0,(H*scale-h)/2);
 if(mode){panX=cl(panX,-mx,mx);panY=cl(panY,-my,my)}
 left=(w-W*scale)*.5+(mode?panX:0);topY=(h-H*scale)*.5+(mode?panY:0);
 Object.assign(A.style,{left:left+'px',top:topY+'px',width:W*scale+'px',height:H*scale+'px'});
 $('zoom').textContent=Math.round(z*100)+' %';
 $('less').disabled=z<=1;$('more').disabled=z>=12;
 overlay.hidden=!mode;
 const d=Math.min(devicePixelRatio,2);
 if(overlay.width!==Math.round(w*d)||overlay.height!==Math.round(h*d)){overlay.width=Math.round(w*d);overlay.height=Math.round(h*d)}
 ctx.setTransform(d,0,0,d,0,0)
}
function cursor(hover=false){
 stage.style.cursor=pan?'grabbing':space||mode==='hand'?'grab':!mode?'pointer':hover?'move':'crosshair'
}
function guides(){
 if(!mode)return;
 const c=ctx;
 c.clearRect(0,0,overlay.width,overlay.height);
 const dot=(x,y,r,fill,stroke='#fff',lw=1.7)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()};
 c.save();c.translate(left,topY);
 c.shadowColor='#0008';c.shadowBlur=3;
 for(let i=0;i<pts.length;i++){
  const p=pts[i],x=p.x*scale,y=p.y*scale;
  if(i===sel){
   for(let s of ['i','o']){
    if(Math.hypot(p[s+'x'],p[s+'y'])*scale<8)continue;
    let a=x+p[s+'x']*scale,b=y+p[s+'y']*scale;
    c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineWidth=1.2;c.strokeStyle='white';c.stroke();dot(a,b,4,'#315bdd')
   }
   dot(x,y,10,'#336aff44','#8cb8ff',2)
  }
  const endpoint=!lot&&(i===0||i===pts.length-1);
  dot(x,y,endpoint?6:p.stop?5:4,i===sel?'#335bff':endpoint?(i===0?'#159e7c':hex()):p.stop?hex():'#1c2841');
 }
 c.restore()
}
function px(){return 1/scale}
function local(e){const r=stage.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
function coord(e){let p=local(e);return{x:cl((p.x-left)/scale,0,W),y:cl((p.y-topY)/scale,0,H)}}
function zoomAt(z,q={x:stage.clientWidth/2,y:stage.clientHeight/2}){
 if(!mode)setMode(previousMode);
 const next=cl(z,1,12),k=next/zoom;
 panX=k*panX+(1-k)*(q.x-stage.clientWidth/2);
 panY=k*panY+(1-k)*(q.y-stage.clientHeight/2);
 zoom=next;fit();guides()
}
$('more').onclick=()=>zoomAt(zoom*1.35);$('less').onclick=()=>zoomAt(zoom/1.35);
$('fit').onclick=$('zoom').onclick=()=>{if(!mode)setMode(previousMode);resetView()};
new ResizeObserver(()=>{if(img&&!exporting){fit();guides()}}).observe(stage);
stage.addEventListener('wheel',e=>{
 e.preventDefault();if(exporting||grab||!img)return;
 if(e.shiftKey&&zoom>1&&!e.ctrlKey){panX-=e.deltaX||e.deltaY;fit();guides();return}
 const change=e.deltaY*(e.deltaMode===1?16:1)*(e.ctrlKey?.009:.0022);
 zoomAt(zoom*Math.exp(-cl(change,-.55,.55)),local(e))
},{passive:false});
const touches=new Map();let pinch=null;
function pair(){
 const [a,b]=[...touches.values()];return {d:Math.max(1,dist(a,b)),c:xy(a,b,.5)}
}
stage.onpointerdown=e=>{
 if(exporting||!img||e.button>1)return;
 if(document.activeElement===$('name'))$('name').blur();
 e.preventDefault();stage.setPointerCapture(e.pointerId);
 if(e.pointerType==='touch'){
  touches.set(e.pointerId,local(e));
  if(touches.size===2){
   if(grab){({pts,lot}=JSON.parse(grab.prev));grab=null;sel=-1;rebuild();buttons();paint()}
   pinch=pair();pan=null;return
  }
  if(touches.size>2)return
 }
 if(!mode){setMode(previousMode);return}
 if(space||mode==='hand'||e.button===1||e.target!==A){
  pan={x:e.clientX-panX,y:e.clientY-panY};spaceUsed=true;cursor();return
 }
 down(e)
};
stage.onpointermove=e=>{
 if(!img||exporting)return;
 if(touches.has(e.pointerId))touches.set(e.pointerId,local(e));
 if(pinch&&touches.size>=2){
  const n=pair();panX+=n.c.x-pinch.c.x;panY+=n.c.y-pinch.c.y;zoomAt(zoom*n.d/pinch.d,n.c);pinch=n;return
 }
 if(pan){panX=e.clientX-pan.x;panY=e.clientY-pan.y;fit();guides();return}
 if(grab){drag(e);return}
 if(mode&&e.target===A){let q=coord(e);cursor(pts.some(p=>dist(p,q)<9*px())||nameBoxes.some(l=>Math.abs(q.x-l.cx)<l.w*.5&&Math.abs(q.y-l.cy)<l.h*.5))}
};
stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>{
 touches.delete(e.pointerId);if(touches.size<2)pinch=null;pan=null;finishDrag();cursor()
};
window.onblur=()=>{pan=null;space=false;cursor()};
window.onkeyup=e=>{if(e.key===' '&&space){space=false;if(!spaceUsed&&!$('pop').open)toggle();cursor()}};
window.onkeydown=e=>{
 if(!img||$('pop').open||exporting)return;
 if(e.target.closest('.waypoint')&&e.target.tagName==='INPUT')return;
 if(e.target.id==='name'&&(e.key==='Enter'||e.key==='Escape')){e.target.blur();return}
 if(['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)&&e.target.type!=='range')return;
 const k=e.key.toLowerCase();
 if((e.ctrlKey||e.metaKey)&&k==='z'){e.preventDefault();$(e.shiftKey?'redo':'undo').click();return}
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(k===' '){
  e.preventDefault();if(!e.repeat){space=true;spaceUsed=false;cursor()}return
 }
 if(k==='escape')setMode(mode?'pen':previousMode);
 if(k==='p'||k==='v')setMode('pen');
 if(k==='h')setMode('hand');
 if(k==='i'&&!lot)$('station').click();
 if(k==='0')$('fit').click();
 if(k==='+'||k==='=')$('more').click();
 if(k==='-')$('less').click();
 if(k==='delete'||k==='backspace'){e.preventDefault();$('remove').click()}
 if(sel>=0&&mode&&k.startsWith('arrow')){
  e.preventDefault();const delta=(e.shiftKey?10:1)*px();
  edit(()=>{const p=pts[sel];p.x=cl(p.x+delta*((k==='arrowright')-(k==='arrowleft')),0,W);p.y=cl(p.y+delta*((k==='arrowdown')-(k==='arrowup')),0,H)})
 }
};


let nameBoxes=[];
function nameStyle(size){
 g.font='600 '+size+'px '+JSON.stringify(face())+', sans-serif';
 g.letterSpacing=size*.048+'px';
 g.textAlign='center';g.textBaseline='middle';
}
function makeLabelPlan(){
 const size=B*num('fontScale')*.36,maxW=W*.75,items=[];
 const plan={size,maxW,items};
 if(!yes('names')||!pts.length)return plan;
 g.save();nameStyle(size);
 function locate(p,i,dest){
  const name=String(p.name||'').trim().toUpperCase();if(!name)return;
  const x=p.x,y=p.y,w=Math.min(maxW,g.measureText(name).width);
  const cx=cl(x,w/2+size*.5,W-w/2-size*.5);
  const pinH=dest&&yes('pins')?pinHeight(p):0;
  const base=y-pinH;
  const rise=Number.isFinite(p.ly)&&p.ly<0?-p.ly-pinH:num('rise')*B+size*.6;
  const top=size*.95,limit=Math.max(top,base-size*1.25);
  const target=cl(base-Math.max(size*1.25,rise),top,limit);
  // Reserve the space for every label before playback, even for hidden stops.
  const overlap=v=>items.some(b=>Math.abs(cx-b.cx)<(b.w+w)*.5+size*.4&&Math.abs(v-b.cy)<size*1.5);
  let cy=target;
  if(overlap(cy)){
   const candidates=[top,limit];
   for(const b of items)candidates.push(b.cy-size*1.55,b.cy+size*1.55);
   candidates.sort((a,b)=>Math.abs(a-target)-Math.abs(b-target));
   cy=candidates.find(v=>v>=top&&v<=limit&&!overlap(v))??target
  }
  items.push({name,x,y,base,cx,cy,w,i,dest})
 }
 if(lot&&pts.length>2)locate({...center(),name:$('lotName').value},0,true);
 if(!lot&&pts.length>1)locate(pts.at(-1),pts.length-1,true);
 for(let i=0;i<pts.length-(lot?0:1);i++)locate(pts[i],i,false);
 g.restore();
 return plan
}
function labelAlpha(l,pr,editing){
 if(editing)return 1;
 // Start exactly once, independently of the camera or viewport edge.
 let start=0;
 if(l.dest)start=.84;
 else if(l.i>0){
  const d=(stationD[l.i]||0)/(total||1);
  let low=0,high=.82;
  for(let k=0;k<14;k++){
   const mid=(low+high)/2;
   if(routeFraction(mid)<d)low=mid;else high=mid;
  }
  start=high;
 }
 const duration=cl(.64/num('duration'),.048,.16);
 return sm((pr-start)/duration)
}
function drawNames(plan,pr,editing){
 const {items,size,maxW}=plan;
 if(editing)nameBoxes=items.filter(l=>!(lot&&l.dest)).map(l=>({...l,h:size*1.4}));
 if(!items.length)return;
 const m=g.getTransform(),list=[];
 g.save();g.resetTransform();g.shadowColor='transparent';g.shadowBlur=0;
 nameStyle(size);
 for(const l of items){
  let opacity=labelAlpha(l,pr,editing);
  if(opacity<=0)continue;
  const cx=l.cx*m.a+m.e,cy=l.cy*m.d+m.f;
  const x=l.x*m.a+m.e,y=(editing?l.y:l.base)*m.d+m.f;
  if(!editing&&$('camtype').value==='follow'){
   const margin=Math.min(cx-l.w/2,W-cx-l.w/2,cy-size*.48,H-cy-size*.48);
   opacity*=smooth5(margin/(size*.78));
   if(!opacity)continue
  }
  const end=cy+size*.72;
  g.globalAlpha=opacity;
  if(y>end+2*B){
    g.strokeStyle=hex();g.lineWidth=2.5*B;
    g.beginPath();g.moveTo(x,y);g.lineTo(x,end);g.stroke();
    circle(x,end,3.5*B,'white');circle(x,y,4*B,'white')
  }
  list.push({name:l.name,cx,cy,opacity})
 }
 for(const l of list){
  g.globalAlpha=l.opacity;g.fillStyle=$('textColor').value;
  g.fillText(l.name,l.cx,l.cy,maxW)
 }
 g.restore()
}

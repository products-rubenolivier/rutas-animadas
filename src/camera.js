let stationD=[];
const smooth5=x=>{x=cl(x);return x*x*x*(10+x*(6*x-15))};

// Arc distance to travel time. Spend a little longer at tight turns, then
// smoothly return to cruising speed. Recompute only after the path changes.
let timedPath,travelTable;
function bendPace(u){
 if(total<1||u<=0||u>=1)return u;
 const n=384;
 if(timedPath!==samples){
  timedPath=samples;
  const p=Array.from({length:n+1},(_,i)=>at(i/n*total));
  const effort=new Float64Array(n+1);
  for(let i=1;i<n;i++){
   const a=p[Math.max(0,i-8)],b=p[i],c=p[Math.min(n,i+8)];
   const dot=((b.x-a.x)*(c.x-b.x)+(b.y-a.y)*(c.y-b.y))/(dist(a,b)*dist(b,c)||1);
   effort[i]=.78*(1-cl(dot,-1,1))
  }
  travelTable=new Float64Array(n+1);
  for(let i=1;i<=n;i++){
   let cost=1;
   for(let k=-8;k<=8;k++)cost+=(effort[i+k]||0)*(9-Math.abs(k))/81;
   travelTable[i]=travelTable[i-1]+cost
  }
 }
 const d=u*travelTable[n];
 let a=0,b=n;
 while(b-a>1){const m=(a+b)>>1;if(travelTable[m]<d)a=m;else b=m}
 return (a+(d-travelTable[a])/(travelTable[b]-travelTable[a]))/n
}
function routeFraction(pr){
 const u=cl(pr/.82),ease=$('ease').value;
 if(ease==='linear')return u;
 // Integrated smoothstep velocity with a constant-speed middle section.
 const a=ease==='fast'?.08:.20,b=ease==='fast'?.36:.22;
 const ramp=x=>x*x*x*(1-.5*x),v=1/(1-(a+b)*.5);
 const d=u<a?a*v*ramp(u/a):u>1-b?1-b*v*ramp((1-u)/b):v*(u-a*.5);
 return bendPace(cl(d))
}

// Ease into the limits of the photo without a sudden pan stop.
function boundedPan(target,span,room){
 if(span<=0)return 0;
 const radius=Math.min(span*.38,room*.56);
 // A soft maximum and minimum keep a little motion even near image edges.
 const soft=x=>Math.max(x,0)+radius*Math.log1p(Math.exp(-Math.abs(x)/radius));
 return soft(target)-soft(target-span)
}
// Reserve space for nearby names without tying the camera to faraway stops.
// Use the same limits for the whole move, even before a label is revealed.
let framedSamples,extents;
function framing(plan,z,zoom){
 if(framedSamples!==samples){
  framedSamples=samples;
  let minX=W,minY=H,maxX=0,maxY=0;
  for(const p of samples){
   minX=Math.min(minX,p.x);minY=Math.min(minY,p.y);
   maxX=Math.max(maxX,p.x);maxY=Math.max(maxY,p.y)
  }
  extents={minX,minY,maxX,maxY}
 }
 let x0=0,y0=0,x1=(z-1)*W,y1=(z-1)*H;
 const pad=plan.size*.84;
 for(const item of plan.items){
  const {cx,cy,w,y}=item;
  const half=w/2+pad;
  if((extents.maxX-cx)*zoom+half<W*.73)x1=Math.min(x1,cx*z-half);
  if((cx-extents.minX)*zoom+half<W*.73)x0=Math.max(x0,cx*z+half-W);
  if((extents.maxY-cy)*zoom+pad*1.55<H*.73)y1=Math.min(y1,cy*z-pad*1.55);
  if((y-extents.minY)*zoom+pad<H*.73)y0=Math.max(y0,y*z+pad-H);
 }
 const range=(a,b,full)=>{
   if(!full)return [0,0];
   const w=smooth5(((b-a)/full-.1)/.18);
   return [a*w,lerp(full,b,w)]
 };
 return [range(x0,x1,(z-1)*W),range(y0,y1,(z-1)*H)]
}
function tracking(frac,t,editing,plan){
 const amount=num('camera')/100,kind=$('camtype').value;
 if(editing||!total||amount===0||kind==='fixed')return;
 if(kind==='pull'){
  const z=1+amount*(1-smooth5(t));
  g.translate((1-z)*W*.5,(1-z)*H*.5);g.scale(z,z);return
 }
 // Sample symmetrically in time, after the path timing is applied. This
 // gives the same gentle turn when playing, scrubbing or encoding offline.
 const span=Math.min(.068,.48/num('duration'),t,.82-t);
 let q=at(frac*total);
 if(span>1e-6){
  let x=0,y=0,w=0;
  for(let j=-12;j<=12;j++){
   const s=j/12,k=(1-s*s)**3,v=at(routeFraction(t+s*span)*total);
   x+=v.x*k;y+=v.y*k;w+=k
  }
  q={x:x/w,y:y/w}
 }
 // Hold the close framing to the end. Only the destination and current
 // point need space; distant labels travel naturally with the photo.
 const dest=plan.items.find(l=>l.dest);
 const end=pts.at(-1);
 const subject=lot?center():end;
 const above=dest?subject.y-dest.cy:yes('pins')?pinHeight(subject):0;
 const maxZoom=above>0?Math.max(1,(H*.90-plan.size)/above):Infinity;
 const zoom=Math.min(1+amount,maxZoom);
 const closeLot=lot?smooth5((t-.49)/.46):0;
 const z=1+(zoom-1)*(.94+.06*smooth5(frac))*(1-closeLot);
 const settle=smooth5((frac-.72)/.28);
 const focusX=q.x;
 const focusY=q.y;
 const lift=lot?0:settle*Math.max(0,above*z+plan.size-H*.57);
 const aimX=focusX*z-W*.50;
 const aimY=focusY*z-H*.57-lift;
 const [[x0,x1],[y0,y1]]=lot?[[0,(z-1)*W],[0,(z-1)*H]]:framing(plan,z,zoom);
 const dx=x0+boundedPan(aimX-x0,x1-x0,W*.245);
 const dy=y0+boundedPan(aimY-y0,y1-y0,H*.245);
 g.translate(-dx,-dy);g.scale(z,z)
}
function stations(f,editing){
 if(lot||!yes('pins'))return;
 for(let i=1;i<pts.length-1;i++){
   const p=pts[i];if(!p.stop)continue;
   const t=editing?1:sm((f-stationD[i]/total+.002)/.052);
   if(!t)continue;
   g.save();g.globalAlpha=t;
   rings(p.x,p.y,B*(.27+.19*Math.sin(t*PI)),0,.95);
   blob(p.x,p.y,45*B,18*B,hex(),.76);
   circle(p.x,p.y,9*B,hex());circle(p.x,p.y,5*B,'#fff');g.restore()
 }
}

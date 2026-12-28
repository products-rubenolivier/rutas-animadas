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

// Frame the moving tip, never the bounding box of all previous labels.
// Use a single lens for the trip. A route near a photo edge needs more
// magnification, but changing focal length at every turn causes pumping.
let edgeSamples,edgeSpace;
function tripZoom(amount){
 if(edgeSamples!==samples){
  edgeSamples=samples;
  edgeSpace=.5;
  for(const p of samples)edgeSpace=Math.min(edgeSpace,p.x/W,1-p.x/W,p.y/H,1-p.y/H)
 }
 const required=.415/Math.max(.01,edgeSpace);
 return Math.min(3.5,Math.max(1+amount,Math.min(required,1+amount*(lot?1.6:2.2))))
}

// Smoothly ease into each physical edge. Outside this narrow band the
// position is exact. Do not synthesize or mirror any part of the map.
function fitAxis(ideal,span,edge){
 if(span<=0)return 0;
 const r=Math.min(edge*.085,span*.46);
 if(ideal<=-r)return 0;
 if(ideal>=span+r)return span;
 if(ideal<r)return (ideal+r)**2/(4*r);
 if(ideal>span-r)return span-(span-ideal+r)**2/(4*r);
 return ideal
}
function tracking(frac,t,editing,plan,overview=0){
 const amount=num('camera')/100,kind=$('camtype').value;
 if(editing||!total||amount===0||kind==='fixed')return;
 if(kind==='pull'){
  const z=1+amount*(1-smooth5(t));
  g.translate((1-z)*W*.5,(1-z)*H*.5);g.scale(z,z);return
 }
 const tip=at(frac*total),zoom=tripZoom(amount);
 const dest=plan.items.find(l=>l.dest),end=pts.at(-1);
 const above=lot?0:dest?end.y-dest.cy:yes('pins')?pinHeight(end):0;
 // Leave space for the pin without pulling the camera toward the last
 // point prematurely. The axes remain attached to the actual path tip.
 const upperMargin=Math.max(plan.size*1.6,H*.085);
 const needed=above?Math.max(1,(H*.595-upperMargin)/above):zoom;
 const finish=smooth5((t-.55)/.31);
 const z=lerp(zoom,Math.min(zoom,needed),finish);
 const targetY=lerp(.505,Math.max(.505,Math.min(.61,(above*Math.min(zoom,needed)+upperMargin)/H)),finish);
 const xpan=x=>fitAxis(x*z-W*.5,(z-1)*W,W);
 const ypan=y=>fitAxis(y*z-H*targetY,(z-1)*H,H);
 const exactX=xpan(tip.x),exactY=ypan(tip.y);
 // Filter the pan itself, so the camera can ease into a turn or edge.
 // Bound the filter's deviation from the true on-screen position.
 const span=Math.min(.053,.39/num('duration'),t,.82-t);
 let dx=exactX,dy=exactY;
 if(span>1e-6){
  let x=0,y=0,w=0;
  for(let j=-12;j<=12;j++){
   const u=j/12,k=(1-u*u)**3,p=at(routeFraction(t+u*span)*total);
   x+=xpan(p.x)*k;y+=ypan(p.y)*k;w+=k
  }
  const correct=(axis,v,size,tipPos)=>{
   const maxShift=Math.max(0,Math.min(.032*size,tipPos*.38,(size-tipPos)*.38));
   return maxShift>0?axis+maxShift*Math.tanh((v-axis)/maxShift):axis
  };
  dx=correct(dx,x/w,W,tip.x*z-exactX);
  dy=correct(dy,y/w,H,tip.y*z-exactY)
 }
 // Pull back from the actual arrival transform, with zero speed at both ends.
 // The same scale ratio on both axes keeps the entire frame within the photo.
 if(overview>=1)return;
 const scale=Math.pow(z,1-overview);
 const ratio=z>1.000001?(scale-1)/(z-1):1-overview;
 g.translate(-dx*ratio,-dy*ratio);g.scale(scale,scale)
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

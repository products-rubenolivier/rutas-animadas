'use strict'
const lotImage='data:image/png;base64,@@LOT@@',coastImage='data:image/png;base64,@@COAST@@';
const $=s=>document.getElementById(s),num=id=>+$(id).value,yes=id=>$(id).checked,
 A=$('art'),g=A.getContext('2d',{alpha:false}),photo=document.createElement('canvas'),fog=document.createElement('canvas');
let W,H,B,img,src,fileName,lot=false,dashed=false,pts=[],samples=[],total=0,progress=1,playing=false,mode='pen',sel=-1,grab=null,t0=0,exporting=false,historyBack=[],historyNext=[],example=0,styleID=0;
const PI=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,u)=>a+u*(b-a),sm=x=>cl(x)**2*(3-2*cl(x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),hex=()=>$('color').value;
const point=(x,y,ix=0,iy=0,ox=-ix,oy=-iy)=>({x,y,ix,iy,ox,oy});
const xy=(a,b,t)=>({x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t)});
function noise(){
 fog.width=fog.height=640;const k=fog.getContext('2d'),d=k.createImageData(640,640);let seed=77;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const v=new Float32Array(640*640);
 for(let n=4;n<=256;n*=2){
 let a=Float32Array.from({length:n*n},rand),amp=(4/n)**.77;
 for(let j=0;j<640;j++){let y=j*n/640,l=Math.floor(y),m=(l+1)%n,dy=sm(y-l);
 for(let i=0;i<640;i++){let x=i*n/640,b=Math.floor(x),r=(b+1)%n,dx=sm(x-b);
 v[j*640+i]+=(lerp(lerp(a[l*n+b],a[l*n+r],dx),lerp(a[m*n+b],a[m*n+r],dx),dy)-.5)*amp}}
 }
 for(let i=0;i<v.length;i++){let x=i%640/320-1,y=Math.floor(i/640)/320-1,z=cl(v[i]+.35),edge=sm((Math.hypot(x,y)-.25)*1.34);
 d.data.set([194+60*z,213+40*z,226+28*z,250*sm((z-.29)*1.5)*edge],4*i)}k.putImageData(d,0,0)
}
noise();
function bg(){
 // Keep detail for close crops even when the editing canvas is smaller.
 const density=Math.max(1,Math.min(img.width/W,img.height/H,3.5,8192/Math.max(W,H),Math.sqrt(20000000/(W*H))));
 photo.width=Math.round(W*density);photo.height=Math.round(H*density);
 const c=photo.getContext('2d');c.setTransform(photo.width/W,0,0,photo.height/H,0,0);c.fillStyle='#131c24';c.fillRect(0,0,W,H);
 c.imageSmoothingQuality='high';c.filter='saturate('+(100-num('desat'))+'%) brightness('+(100-num('dim'))+'%)';c.drawImage(img,0,0,W,H);c.filter='none';
 const grad=c.createLinearGradient(0,0,0,H);
 grad.addColorStop(0,'#01183747');grad.addColorStop(.45,'#06121e00');grad.addColorStop(1,'#00112030');c.fillStyle=grad;c.fillRect(0,0,W,H)
}
function rebuild(){
 samples=[];total=0;stationD=[0];
 if(!pts.length)return;samples.push({...pts[0],d:0});
 for(let i=0;i<pts.length-1+(lot&&pts.length>2?1:0);i++){
 let a=pts[i],b=pts[(i+1)%pts.length],h={x:a.x+a.ox,y:a.y+a.oy},k={x:b.x+b.ix,y:b.y+b.iy};
 let N=cl(Math.ceil((dist(a,h)+dist(h,k)+dist(k,b))/2.1),8,1800);
 for(let j=1;j<=N;j++){let t=j/N,f=1-t;let q={x:f*f*f*a.x+3*f*f*t*h.x+3*f*t*t*k.x+t*t*t*b.x,y:f*f*f*a.y+3*f*f*t*h.y+3*f*t*t*k.y+t*t*t*b.y};
 total+=dist(samples.at(-1),q);samples.push({...q,d:total,i,t})}stationD[i+1]=total;
 }
}
function at(d){let lo=0,hi=samples.length-1;while(lo<hi){let m=(lo+hi)>>1;if(samples[m].d<d)lo=m+1;else hi=m}
 let b=samples[lo],a=samples[lo-1]||b;return xy(a,b,cl((d-a.d)/(b.d-a.d||1)))}
function blob(x,y,rx,ry,col,alpha){
 if(rx<=0||ry<=0||alpha<=0)return;
 g.save();g.translate(x,y);g.scale(rx,ry);g.globalAlpha*=cl(alpha);g.globalCompositeOperation='lighter';let l=g.createRadialGradient(0,0,0,0,0,1);
 l.addColorStop(0,col);l.addColorStop(.25,col+'82');l.addColorStop(.62,col+'23');l.addColorStop(1,col+'00');g.fillStyle=l;g.fillRect(-1,-1,2,2);g.restore()
}
function circle(x,y,r,col,w=0){g.beginPath();g.arc(x,y,r,0,2*PI);if(w){g.lineWidth=w;g.strokeStyle=col;g.stroke()}else{g.fillStyle=col;g.fill()}}
function rings(x,y,u,t,amount){
 let aspect=.83-.58*num('depth')/100,co=hex();g.save();g.translate(x,y);g.scale(u,u*aspect);
 for(let i=0;i<4;i++){
  let r=[35,56,97,120][i];g.save();g.globalAlpha*=[.95,.8,.95,.58][i]*amount;
  if(i===2){g.setLineDash([175,22,20,13]);g.lineDashOffset=-t*36}
  if(i===3){g.setLineDash([2,11]);g.lineDashOffset=t*18}
  g.shadowColor=co;g.shadowBlur=9*B;circle(0,0,r,i===2?'#fff8de':co,i===2?2.9:2);g.restore()
 }
 g.restore()
}
function pinElevation(p) {
 // Leave room for the pin when the destination sits near the top of a photo.
 return Math.min(B*num('lift')*.68,p.y*.24);
}
function pinHeight(p){
 const labeled=yes('names')&&(lot?$('lotName').value:p.name);
 const headroom=labeled?B*num('fontScale')*.36*2.55:6*B;
 return Math.min(B*(lot?157:142)+pinElevation(p),Math.max(B*14,p.y-headroom))
}
function pin(p,f,t,pr){
 if(f<=0)return;const x=p.x,y=p.y,col=hex(),glass=num('glass')/100,light=num('pool')/100;
 const u=B*(lot?1.12:1)*(.88+.05*f)*cl((pinHeight(p)-pinElevation(p))/(142*B*(lot?1.12:1)),.08,1);
 g.save();g.globalAlpha*=f;
 blob(x,y,205*u,71*u,col,light*(lot?.42:.8));blob(x,y,80*u,25*u,'#fff3cc',light*(lot?.64:1));blob(x,y,179*u,3*u,col,light*.92);
 rings(x,y,u,t,1);
 const rise=cl((pr-.835)/.165),depth=pinElevation(p);
 const lift=depth*smooth5(rise);
 const view=g.getTransform();
 const drift=lift*.32*((view.a*x+view.e-W/2)/W);
 const size=u*(1+lift/(B*1500));
 if(lift>1){
  blob(x,y,25*u,9*u,col,.62);
  blob(x+drift,y-lift,14*u,11*u,'#fffced',.43);
 }
 g.save();g.translate(x+drift,y-lift);g.scale(size,size);
 const shape=new Path2D('M0 0 C-8 -17 -44 -62 -44 -92 A44 44 0 1 1 44 -92 C44 -63 8 -17 0 0Z');
 let gr=g.createLinearGradient(-45,-97,45,-60);
 for(let [pos,c] of [[0,'#ffffff'],[.25,col],[.47,'#ffffff'],[.7,col],[1,'#fff5dc']])gr.addColorStop(pos,c);
 g.save();g.clip(shape);g.globalAlpha*=glass*.88;
 if(glass>0){g.drawImage(photo,cl(x-40*u,0,W-80*u)*photo.width/W,cl(y-lift-130*u,0,H-120*u)*photo.height/H,80*u*photo.width/W,120*u*photo.height/H,-49,-142,98,154)}
 g.fillStyle=col+'4d';g.fill(shape);g.fillStyle='#ffffff36';g.beginPath();g.ellipse(-14,-123,63,33,-.45,0,2*PI);g.fill();g.restore();
 g.shadowBlur=20*u*num('glow')/100;g.shadowColor=col;g.lineWidth=6+glass*5;g.strokeStyle=glass>.02?gr:'#ffffff';g.stroke(shape);
 g.lineWidth=1.4;g.strokeStyle='#ffffff';g.stroke(shape);circle(0,-92,18,'#ffffff',glass<.25?4:0);
 g.restore();
 g.restore()
}
function center(){
 if(!lot)return pts.at(-1);
 let a=0,x=0,y=0;for(let i=1;i<samples.length;i++){let q=samples[i-1],p=samples[i],w=q.x*p.y-p.x*q.y;a+=w;x+=(q.x+p.x)*w;y+=(p.y+q.y)*w}
 let mid={x:pts.reduce((v,p)=>v+p.x,0)/pts.length,y:pts.reduce((v,p)=>v+p.y,0)/pts.length};
 return Math.abs(a)>5?{x:cl(x/(3*a),0,W),y:cl(y/(3*a),0,H)}:mid
}
function pathLine(end,t){
 if(end<=.01)return;
 const dep=num('depth')/100,c=hex(),gl=num('glow')/100,sh=num('shine')/100;
 const start=Math.min(...pts.map(p=>p.y)),rng=Math.max(H*.18,Math.max(...pts.map(p=>p.y))-start);
 const pieces=[];let dash=num('dash')*B,stop=0;
 // All distances are measured along the cubic, independently of handle spacing.
 while(stop<end){
  let q=at(stop),z=lerp(1,.38+.82*cl((q.y-start)/rng),dep);
  let b=Math.min(end,stop+(dashed?dash*z:Math.max(18,32*B)));
  let line=new Path2D();line.moveTo(q.x,q.y);for(let d=stop+2.2;d<b;d+=2.2){let v=at(d);line.lineTo(v.x,v.y)}
  let v=at(b);line.lineTo(v.x,v.y);pieces.push({line,w:Math.max(.6,z*num('width')*B),mid:(stop+b)/2});
  stop=b+(dashed?(dash*.54+num('width')*.8*B)*z:0)
 }
 g.save();g.lineCap='round';g.lineJoin='round';
 const shineCenter=((t+.18)%2.75)/2.75*end;
 for(let j=0;j<3;j++){
  if(j===0&&!gl)continue;
  for(let r of pieces){
   g.lineWidth=r.w*[1.95,1,.39][j];g.globalAlpha=[gl*.5,1,.82][j];
   g.strokeStyle=j===2?'#fffde6':c;g.shadowBlur=j===0?B*21*gl:j===1?B*8*gl:0;g.shadowColor=c;g.stroke(r.line)
  }
 }
 g.restore();
 if(sh&&end>40){let p=at(shineCenter);let h=sh*Math.sin(PI*shineCenter/end);
 blob(p.x,p.y,78*B,14*B,c,h*.78);blob(p.x,p.y,24*B,12*B,'#fffddb',h)}
}
function render(pr=progress,editing=false){
 const overview=retreatFraction(pr);
 pr=motionFraction(pr);
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.save();let t=pr*num('duration');
 const f=editing?1:routeFraction(pr),plan=makeLabelPlan();
 tracking(f,pr,editing,plan,overview);g.imageSmoothingQuality="high";g.drawImage(photo,0,0,W,H);
 if(num('cloud')){g.save();g.globalAlpha=num('cloud')/100;g.drawImage(fog,(-.22+smooth5(pr)*.12)*W,(-.08-smooth5(pr)*.055)*H,W*1.31,H*1.24);g.restore()}
 if(total>.1){
  let end=total*f,arrival=editing?1:smooth5((pr-.804)/.105),p=center();
  if(lot&&pts.length>2){
   g.save();g.beginPath();g.moveTo(samples[0].x,samples[0].y);for(let q of samples)g.lineTo(q.x,q.y);g.closePath();g.clip();
   g.globalCompositeOperation='screen';g.globalAlpha=.32*num('pool')/100*(.2+.8*f);g.fillStyle=hex();g.fill();
   g.globalAlpha=.85*sm((f-.63)/.37);blob(p.x,p.y,W*.39,H*.18,hex(),num('pool')/100);g.restore()
  }
  pathLine(end,t);stations(f,editing);
  if(yes('pins')&&!lot){let a=pts[0];rings(a.x,a.y,B*.36,t,.86);circle(a.x,a.y,B*6,'white')}
  if(!editing&&yes('tipLight')){
   let q=at(end),u=B*(1-.53*arrival)/Math.sqrt(g.getTransform().a);
   blob(q.x,q.y,68*u,49*u,hex(),.94);blob(q.x,q.y,78*u,3*u,'#fffbde',.93);blob(q.x,q.y,21*u,21*u,'#ffffff',1);circle(q.x,q.y,6*u,'#ffffff')
  }
  if(!editing&&yes('pins')&&(!lot||pts.length>2))pin(p,arrival,t,pr)
 }
 drawNames(plan,pr,editing);g.restore()
}

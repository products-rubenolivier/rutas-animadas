let stationD=[];
function tracking(frac,t,editing,plan){
 const amount=num('camera')/100,kind=$('camtype').value;
 if(editing||amount===0||kind==='fixed')return;
 const pull=kind==='pull'||!total;
 let z=pull?1+amount*(1-sm(t)):1+amount*(.45+.55*sm(t/.15))*(1-sm((t-.695)/.295));
 let aimX=.5,aimY=.5;
 if(!pull){
  let q={x:0,y:0},weight=0;
  for(let j=-12;j<=12;j++){
   let v=at(cl(frac+j*.009+.009)*total),w=13-Math.abs(j);
   q.x+=w*v.x;q.y+=w*v.y;weight+=w
  }
  aimX=sm((q.x/weight/W-.15)/.7);aimY=sm((q.y/weight/H-.15)/.7)
 }
 // Compute continuous pan bounds for the whole composition, not only visible names.
 const bounds=s=>{
  let x0=W*(1-s),x1=0,y0=H*(1-s),y1=0;
  for(const l of plan.items){
   const pad=plan.size*.45;
   x0=Math.max(x0,l.w/2+pad-s*l.cx);
   x1=Math.min(x1,W-l.w/2-pad-s*l.cx);
   y0=Math.max(y0,plan.size*.9-s*l.cy);
   y1=Math.min(y1,H-Math.min(pad,H-l.y)-s*l.y)
  }
  return {x0,x1,y0,y1,ok:x0<=x1+.00001&&y0<=y1+.00001}
 };
 let b=bounds(z);
 if(!b.ok){
  let lo=1,hi=z;
  for(let n=0;n<16;n++){
   let mid=(lo+hi)/2;
   if(bounds(mid).ok)lo=mid;else hi=mid
  }
  z=lo;b=bounds(z)
 }
 g.translate(cl((1-z)*W*aimX,b.x0,b.x1),cl((1-z)*H*aimY,b.y0,b.y1));
 g.scale(z,z)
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

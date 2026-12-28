// Un solo track AVC, un chunk de muestras en orden de presentación.
function packMovie(parts,config,keys){
 const u8=(...a)=>new Uint8Array(a),be4=x=>u8(x>>>24,x>>>16,x>>>8,x),be2=x=>u8(x>>>8,x),z=n=>new Uint8Array(n),text=x=>new TextEncoder().encode(x);
 const cat=(...arr)=>{let out=z(arr.reduce((s,x)=>s+x.length,0)),off=0;for(let a of arr){out.set(a,off);off+=a.length}return out};
 const box=(tag,...data)=>cat(be4(8+data.reduce((s,a)=>s+a.length,0)),text(tag),...data);
 const full=(tag,flags,...data)=>box(tag,be4(flags),...data);
 const type=box('ftyp',text('isom'),be4(512),text('isomiso2avc1mp41'));
 const size=parts.map(p=>p.length),dataLen=size.reduce((s,a)=>s+a,0);
 const count=parts.length,clock=be4(30000),len=be4(count*1000);
 const matrix=cat(be4(65536),z(12),be4(65536),z(12),be4(1073741824));
 const mvhd=full('mvhd',0,z(8),clock,len,be4(65536),be2(256),z(10),matrix,z(24),be4(2));
 const tkhd=full('tkhd',7,z(8),be4(1),z(4),len,z(16),matrix,be4(W*65536),be4(H*65536));
 const mdhd=full('mdhd',0,z(8),clock,len,be2(0x55c4),z(2));
 const hdlr=full('hdlr',0,z(4),text('vide'),z(12),text('Rutas'),z(1));
 const dinf=box('dinf',full('dref',0,be4(1),full('url ',1)));
 const avc=box('avc1',z(6),be2(1),z(16),be2(W),be2(H),be4(72*65536),be4(72*65536),z(4),be2(1),z(32),be2(24),be2(65535),box('avcC',config));
 function movie(off){
 const table=box('stbl',full('stsd',0,be4(1),avc),full('stts',0,be4(1),be4(count),be4(1000)),full('stss',0,be4(keys.length),...keys.map(be4)),full('stsc',0,be4(1),be4(1),be4(count),be4(1)),full('stsz',0,z(4),be4(count),...size.map(be4)),full('stco',0,be4(1),be4(off)));
 const minf=box('minf',full('vmhd',1,z(8)),dinf,table);
 return box('moov',mvhd,box('trak',tkhd,box('mdia',mdhd,hdlr,minf)))
 }
 return new Blob([type,movie(type.length+movie(0).length+8),be4(dataLen+8),text('mdat'),...parts],{type:'video/mp4'})
}
async function encode(){
 if(!window.VideoEncoder||!window.VideoFrame)return record();
 const fps=30,n=Math.round(clipSeconds()*fps),moving=Math.round(num('duration')*fps),cfg={codec:W*H>3500000?'avc1.420034':'avc1.420032',width:W,height:H,bitrate:videoRate(W,H,$('quality').value==='max'),framerate:fps,avc:{format:'avc'},latencyMode:'realtime',hardwareAcceleration:'prefer-software'};
 if(!(await VideoEncoder.isConfigSupported(cfg)).supported){
  cfg.hardwareAcceleration='no-preference';
  if(!(await VideoEncoder.isConfigSupported(cfg)).supported)return record();
 }
 let dec,frames=[],keys=[],failure,last=-1;
 const enc=new VideoEncoder({output:(chunk,meta)=>{
  if(meta?.decoderConfig?.description)dec=new Uint8Array(meta.decoderConfig.description);
  if(chunk.timestamp<=last)failure=Error('Orden de las muestras');last=chunk.timestamp;
  let buf=new Uint8Array(chunk.byteLength);chunk.copyTo(buf);frames.push(buf);if(chunk.type==='key')keys.push(frames.length)
 },error:e=>failure=e});
 try{
 enc.configure(cfg);
 for(let i=0;i<n;i++){
  if(failure)throw failure;
  if(i<=moving)render(i/n);
  let frame=new VideoFrame(A,{timestamp:Math.round(i*1000000/fps),duration:Math.round(1000000/fps)});
  enc.encode(frame,{keyFrame:i%60===0});frame.close();
  if(i%3===0||enc.encodeQueueSize>4){$('status').textContent='Renderizando '+Math.round(100*i/n)+' % · '+i+' / '+n;do{await new Promise(ok=>setTimeout(ok,2))}while(enc.encodeQueueSize>4&&!failure)}
 }
 await enc.flush();
 if(failure||!dec||frames.length!==n)throw failure||Error('No se obtuvo el video completo');
 save(packMovie(frames,dec,keys),stem()+'.mp4')
 }finally{if(enc.state!=='closed')enc.close();paint()}
}

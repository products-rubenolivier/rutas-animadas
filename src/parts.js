const icons={swap:'M3 7h18l-5-5M21 17H3l5 5',photo:'M3 4h18v16H3z M3 17l6-6 5 5 3-3 4 4 M15 8h1',down:'M12 3v12m-5-5 5 5 5-5M3 15v6h18v-6',pen:'M3 21l4-14 8-3 5 5-3 8-14 4zM3 21l9-9M14 3l7 7M10 10h3v3h-3z',move:'M5 3l15 10-7 1-4 7z',pin:'M12 22S4 13 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13zM10 8h4v3h-4z',undo:'M9 5l-6 6 6 6M3 11h11q7 0 7 8',redo:'M15 5l6 6-6 6M21 11H10q-7 0-7 8',plus:'M12 4v16 M4 12h16',home:'M6 5v14M18 5l-9 7 9 7z',loop:'M3 12V9q0-3 3-3h14l-4-4m4 4-4 4M21 12v3q0 3-3 3H4l4 4m-4-4 4-4',save:'M4 3h12l4 4v14H4zM8 3v6h8V3M8 21v-7h8v7',play:'M6 4l13 8-13 8z',pause:'M6 4h4v16H6zM14 4h4v16h-4z'};

Object.assign(icons,{
 folder:'M3 19V5h7l2 3h9v11H3zM3 11h18',
 letter:'M4 8V4h16v4M12 4v16m-4 0h8',
 movie:'M3 5h18v14H3zM10 9l5 3-5 3z',
 polygon:'M5 5h4v4H5zM16 3h4v4h-4zM14 16h4v4h-4zM3 15h4v4H3zM9 6l7-1M6 9l-1 6m2 2 7 1m3-2 1-9',
 road:'M5 10a3 3 0 1 0 0-6 3 3 0 1 0 0 6M19 20a3 3 0 1 0 0-6 3 3 0 1 0 0 6M8 7h8a2.5 2.5 0 0 1 0 5H8a2.5 2.5 0 0 0 0 5h8',
 hand:'M7 11V5a1.6 1.6 0 0 1 3.2 0v5-7a1.6 1.6 0 0 1 3.2 0v7-5a1.6 1.6 0 0 1 3.2 0v6-3a1.6 1.6 0 0 1 3.2 0v6a8 8 0 0 1-15 4l-3-6a1.7 1.7 0 0 1 3-1L7 14z',
 fit:'M9 4H4v5m0 6v5h5m6 0h5v-5m0-6V4h-5',minus:'M5 12h14',
 remove:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 stop:'M12 5a7 7 0 1 0 0 14 7 7 0 1 0 0-14M2 12h3m14 0h3M9 12h6m-3-3v6',
 eye:'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
});
const ico=id=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[id]+'"/></svg>';
document.querySelectorAll('[data-i]').forEach(b=>b.insertAdjacentHTML('afterbegin',ico(b.dataset.i)));
const options=['font','fontScale','names','rise','textColor','lift','lotName','camtype','width','color','depth','camera','glow','shine','glass','pool','tipLight','duration','retreat','hold','ease','dim','desat','cloud','pins','dash'];
const themes=[
 ['Oro al atardecer','#ffbe62',4,85,83,90,78,15,35,9,87,false],
 ['Perímetro de luz','#e1ff70',6,92,65,16,72,17,33,12,63,true],
 ['Cristal polar','#82eaff',5,74,96,97,67,30,77,25,80,false],
 ['Cenital con nubes','#ffcc63',6,73,90,76,66,21,50,68,0,false],
 ['Blanco editorial','#ffffff',3,20,10,17,27,32,85,11,70,true]
];
function theme(i){if(!img)return;styleID=i;let [n,color,width,glow,shine,glass,pool,dim,desat,cloud,depth,dash]=themes[i];Object.entries({color,width,glow,shine,glass,pool,dim,desat,cloud,depth}).forEach(([k,v])=>$(k).value=v);dashed=dash;$('preset').value=i;bg();sync();paint()}
themes.forEach((a,i)=>$('preset').add(new Option(a[0],i)));
$('preset').onchange=()=>theme(num('preset'));
for(let c of ['#ffc066','#ffffff','#83f3ed','#c6ff67','#ff7854']){let b=document.createElement('button');b.style.setProperty('--c',c);b.title='Color '+c;b.onclick=()=>{$('color').value=c;paint()};$('swatches').append(b)}
const press=(s,v)=>$(s).setAttribute('aria-pressed',String(v));
function valid(){return pts.length>=(lot?3:2)&&total>1}
function retreatSeconds(){return $('camtype').value==='follow'&&num('camera')>0?num('retreat'):0}
function activeSeconds(){return num('duration')+retreatSeconds()}
function clipSeconds(){return activeSeconds()+num('hold')}
function inFinalHold(value){return value*clipSeconds()>=activeSeconds()-1e-8}
function retreatFraction(value){
 const seconds=retreatSeconds();
 if(!seconds)return 0;
 return smooth5((value*clipSeconds()-num('duration'))/seconds)
}
function motionFraction(value){return cl(value*clipSeconds()/num('duration'))}
function clock(){$('fullTime').textContent=clipSeconds().toFixed(1)+' s';$('progress').value=Math.round(progress*1000);$('clock').textContent=(clipSeconds()*progress).toFixed(1)+' / '+clipSeconds().toFixed(1)+' s';bar($('progress'))}
function paint(){if(!img)return;clock();render(progress,!!mode);guides()}
function bar(el){el.style.setProperty('--f',((+el.value- +el.min)/(+el.max- +el.min))*100+'%');if(el.dataset.unit)el.previousElementSibling.querySelector('output').textContent=el.value+el.dataset.unit}
function sync(){document.querySelectorAll('input[type=range]').forEach(bar);buttons();clock()}
function tick(t){
 if(!playing)return;
 const wasStill=inFinalHold(progress);
 progress=cl((t-begin)/1000/clipSeconds());
 if(wasStill&&inFinalHold(progress))clock();else paint();
 if(progress>=1){if($('loop').getAttribute('aria-pressed')==='true'){begin=t}else{stop();return}}
 t0=requestAnimationFrame(tick)
}
let begin=0;

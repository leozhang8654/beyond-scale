// Keep original links and image filenames independent of the hanging order.
const original = works.map((w,i)=>({...w,asset:i,anchor:String(i+1)}));
const additions = typeof mirrorWorks==='undefined' ? [] : mirrorWorks.map((w,j)=>({
 ...w,asset:original.length+j,anchor:'mirror-'+(j+1)
}));
const mirrors = original.filter(w=>w.room===0).flatMap((w,i)=>[w,...additions.slice(2*i,2*i+2)]);
works.splice(0,works.length,...mirrors,...original.filter(w=>w.room!==0));
const mirrorCredit = mirrors.length+' 件 · '+new Set(mirrors.map(w=>w.artist)).size+' 位作者';
const $=x=>document.getElementById(x),main=document.querySelector('main'),art=$('art'),frame=$('frame'),dialog=$('catalog'),N=works.length;
const rooms=[['镜面',mirrorCredit,'每幅 Brian S. Kissinger 的电脑桌布旁，都挂着两幅 1997 至 2003 年间的 IRTC 光线追踪比赛作品。沿着海面望过去，玻璃球的倒影慢慢变成了岛屿、神庙和城市。'],['悬陆','Filip Hodas · Matthias Jung','山体离开地表，房屋跟着升空。留意画面里的倒影、阴影，和悬在空中的那条缝。'],['巨影','Clemens Gritl · Simon Stålenhag','穿过没有行人的混凝土城市，沿公路进入荒原。在这里，一辆车就足以改变整座建筑的大小。']];
let index=-1,seq=0,z=1,x=0,y=0,idle,dialogBuilt=false;
const num=i=>String(i).padStart(2,'0'),img=i=>'img/'+works[i].asset+'.webp',button=(p,text,fn)=>{const b=document.createElement('button');b.innerHTML=text;b.onclick=fn;p.append(b);return b};
rooms.forEach(([name],r)=>button($('rooms'),'<em>'+['I','II','III'][r]+'</em>'+name,()=>go(works.findIndex(w=>w.room===r))));
function go(target){
 let i=(target+N)%N,w=works[i];reset();index=i;const ticket=++seq;
 const next=new Image();next.onload=()=>{
 if(ticket!==seq)return;
 art.src=next.src;art.alt=w.title+' · '+w.artist;art.style.animation='none';void art.offsetWidth;art.style.animation='appear .38s ease-out'; 
 for(let k of [(i+1)%N,(i-1+N)%N]){const a=new Image();a.src=img(k)}
 };next.src=img(i);
 document.title=w.title+' · 无岸';history.replaceState(null,'','#'+w.anchor);
 $('name').textContent=w.title;$('author').innerHTML=w.artist+'<span>·</span>'+w.year;
 $('count').innerHTML=num(i+1)+'<span>/ &nbsp;'+N+'</span>';
 [...$('rooms').children].forEach((b,r)=>b.setAttribute('aria-current',r===w.room));
 const a=works.findIndex(v=>v.room===w.room),n=works.filter(v=>v.room===w.room).length;
 const start=Math.max(a,Math.min(i-4,a+n-9));
 $('strip').replaceChildren();
 for(let j=start;j<Math.min(start+9,a+n);j++){
 let b=button($('strip'),'<img src="img/'+works[j].asset+'t.webp" alt="'+works[j].title+'">',()=>go(j));b.title=works[j].title;b.setAttribute('aria-current',j===i)}
 $('notes').innerHTML='<div class="mini">展厅 '+['I','II','III'][w.room]+' &nbsp; / &nbsp; '+rooms[w.room][0]+'</div><h2>'+w.title+'</h2><h3>'+w.orig+'</h3><div>'+w.artist+' · '+w.year+'</div><p>'+w.note+'</p><a rel="noopener noreferrer" target="_blank" href="'+w.url+'">原作出处 · '+w.source+'</a><small>'+(w.anchor.startsWith('mirror-')?'中文标题为译名或导览名，年份为参赛年份。':w.room===0?'中文标题为译名。':'中文标题为本展导览名。')+'图像版权归原作者所有。</small>';
 $('details').scrollTop=0
}
function overview(){
 reset();if(!dialogBuilt){
 rooms.forEach(([name,artist,text],r)=>{
 const group=document.createElement('section');group.innerHTML='<h2>'+name+'<span>'+artist+'</span></h2><p class="text">'+text+'</p><div class="tiles"></div>';$('list').append(group);
 works.forEach((w,i)=>{if(w.room===r){const b=button(group.lastChild,'<div><img loading="lazy" src="img/'+w.asset+'t.webp" alt=""></div><span>'+num(i+1)+'　'+w.title+'<small style="display:block;margin-top:4px;font-size:13px;color:#aeb0b8">'+w.artist+'</small></span>',()=>{dialog.close();detail(false);go(i)});b.dataset.index=i}})
 });dialogBuilt=true}
 dialog.showModal();dialog.querySelectorAll('[data-index]').forEach(b=>b.setAttribute('aria-current',+b.dataset.index===index));dialog.querySelector('[aria-current=true]').scrollIntoView({block:'center'})
}
function detail(on){reset();$('details').hidden=!on;$('info').setAttribute('aria-expanded',on)}
function wake(){clearTimeout(idle);main.classList.remove('idle');if(main.classList.contains('clean'))idle=setTimeout(()=>main.classList.add('idle'),2200)}
async function full(){
 reset();detail(false);let on=main.classList.toggle('clean');$('leave').hidden=!on;wake();
 try{if(on)await document.documentElement.requestFullscreen();else if(document.fullscreenElement)await document.exitFullscreen()}catch{}
}
document.onfullscreenchange=()=>{if(!document.fullscreenElement){reset();main.classList.remove('clean','idle');$('leave').hidden=true}};
function pan(){
 let mx=Math.max(0,(art.clientWidth*z-frame.clientWidth)/2),my=Math.max(0,(art.clientHeight*z-frame.clientHeight)/2);
 x=Math.min(mx,Math.max(-mx,x));y=Math.min(my,Math.max(-my,y));art.style.transform='translate('+x+'px,'+y+'px) scale('+z+')';$('reset').textContent=Math.round(z*100)+'%'
}
function reset(){z=1;x=y=0;main.classList.remove('zooming');$('zoom').hidden=true;pan()}
function scale(value,e){
 if(value<=1.01){reset();return}
 let old=z;z=Math.min(6,value);let r=art.getBoundingClientRect(),px=e?(e.clientX-r.left)/r.width-.5:0,py=e?(e.clientY-r.top)/r.height-.5:0;
 main.classList.add('zooming');$('zoom').hidden=false;
 if(old===1){x=-px*art.clientWidth*z;y=-py*art.clientHeight*z}else{x*=z/old;y*=z/old}pan()
}
const points=new Map();let drag,dist0,z0;
const distance=()=>{let [a,b]=[...points.values()];return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
frame.onpointerdown=e=>{
 if(e.button!==0)return;frame.setPointerCapture(e.pointerId);points.set(e.pointerId,e);
 drag={a:e.clientX,b:e.clientY,x,y,hit:e.target===art};if(points.size===2){dist0=distance();z0=z;drag=null}
};
frame.onpointermove=e=>{
 if(!points.has(e.pointerId))return;points.set(e.pointerId,e);
 if(points.size===2&&dist0){scale(z0*distance()/dist0);return}
 if(drag&&z>1){x=drag.x+e.clientX-drag.a;y=drag.y+e.clientY-drag.b;pan()}
};
frame.onpointercancel=e=>{points.delete(e.pointerId);drag=null};
frame.onpointerup=e=>{
 points.delete(e.pointerId);if(!drag)return;
 let dx=e.clientX-drag.a,dy=e.clientY-drag.b;
 if(z===1&&Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))go(index+(dx<0?1:-1));
 else if(Math.hypot(dx,dy)<8&&drag.hit){if(z>1)reset();else scale(2,e)}
 drag=null
};
frame.onwheel=e=>{if(z>1||e.ctrlKey){e.preventDefault();scale(z*Math.exp(-e.deltaY*.003),z===1?e:null)}};
window.onresize=pan;document.addEventListener('pointermove',wake);document.addEventListener('pointerdown',wake);
$('plus').onclick=()=>scale(z*1.35);$('minus').onclick=()=>scale(z/1.35);$('reset').onclick=$('exitZoom').onclick=reset;
$('back').onclick=()=>go(index-1);$('forward').onclick=()=>go(index+1);
$('all').onclick=overview;$('dismiss').onclick=()=>dialog.close();$('hide').onclick=()=>detail(false);$('info').onclick=()=>detail($('details').hidden);$('leave').onclick=$('expand').onclick=full;
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 let k=e.key.toLowerCase();if(dialog.open){if(k==='g')dialog.close();return}
 wake();
 if(k==='arrowright'||k==='arrowleft'){e.preventDefault();go(index+(k==='arrowright'?1:-1))}
 if(k==='home')go(0);if(k==='end')go(N-1);if(k==='g')overview();if(k==='f')full();
 if(k==='i'&&!main.classList.contains('clean'))detail($('details').hidden);
 if(k==='escape'){if(z>1)reset();else if(main.classList.contains('clean'))full();else detail(false)}
 if(k==='+'||k==='=')scale(z*1.3);if(k==='-')scale(z/1.3);
 if(e.target===art&&(k==='enter'||k===' ')){e.preventDefault();if(z>1)reset();else scale(2)}
});
dialog.querySelector('.mini').textContent='　'+N+' 件';
function visitHash(){go(Math.max(0,works.findIndex(w=>w.anchor===location.hash.slice(1))))}
window.addEventListener('hashchange',visitHash);
visitHash();

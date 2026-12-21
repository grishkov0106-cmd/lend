/* fx.js — только анимации. Если он не загрузится, каталог всё равно работает. */
(function(){
'use strict';
try{
const FX={reveal:true,parallax:true,tilt:true,flip:true,hearts:true};
const $=s=>document.querySelector(s);
const grid=$('.grid'),hero=$('.hero'),dialog=$('dialog'),product=$('#product');
if(!grid||!hero)return;
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),mouse=matchMedia('(hover:hover) and (pointer:fine)');
const ok=()=>!reduce.matches&&typeof Element.prototype.animate==='function';
const anim=(el,f,o)=>{try{return el.animate(f,o)}catch(e){return null}};
const near=(e,s)=>e.target&&e.target.closest?e.target.closest(s):null;
const done=(a,fn)=>{if(a&&a.finished)a.finished.then(fn,fn);else fn()};
const ease='cubic-bezier(.2,.7,.25,1)';
const rise=[{opacity:0,translate:'0 18px'},{opacity:1,translate:'0 0'}];

/* фотографии проявляются */
function fadeIn(img){
 if(img.dataset.fx)return;
 img.dataset.fx='1';
 const show=()=>{img.classList.add('loaded');if(ok())anim(img,[{opacity:0},{opacity:1}],{duration:500})};
 if(img.complete)show();else{img.addEventListener('load',show,{once:true});img.addEventListener('error',show,{once:true})}
}
const scan=r=>{if(r)r.querySelectorAll('img').forEach(fadeIn)};

/* появление блоков при скролле */
const io=new IntersectionObserver(list=>{
 for(const en of list){
  if(!en.isIntersecting)continue;
  io.unobserve(en.target);
  if(FX.reveal&&ok())anim(en.target,rise,{duration:460,delay:+(en.target.dataset.delay||0),easing:ease,fill:'backwards'});
 }
},{threshold:.05});

/* параллакс первого экрана */
const layers=[['.lead',14],['.bird',-30],['.flower',20],['.thread',46],['.shine',-52]].map(p=>[$(p[0]),p[1]]).filter(p=>p[0]);
let heroH=hero.offsetHeight||1,raf=0;
function frame(){
 raf=0;
 const on=FX.parallax&&ok()&&innerWidth>720,p=Math.max(0,Math.min(1,scrollY/heroH));
 for(const l of layers)l[0].style.setProperty('--par',(on?(l[1]*p).toFixed(1):0)+'px');
}
const onScroll=()=>{if(!raf)raf=requestAnimationFrame(frame)};
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',()=>{heroH=hero.offsetHeight||1;onScroll()},{passive:true});

/* наклон карточки за курсором */
let tilted=null;
function untilt(){if(tilted){tilted.style.removeProperty('--rx');tilted.style.removeProperty('--ry');tilted=null}}
grid.addEventListener('pointermove',e=>{
 if(!FX.tilt||!mouse.matches||!ok())return;
 const pic=near(e,'.pic');
 if(!pic){untilt();return}
 if(tilted&&tilted!==pic)untilt();
 tilted=pic;
 const r=pic.getBoundingClientRect();
 pic.style.setProperty('--rx',(((e.clientY-r.top)/r.height-.5)*-6).toFixed(2)+'deg');
 pic.style.setProperty('--ry',(((e.clientX-r.left)/r.width-.5)*6).toFixed(2)+'deg');
},{passive:true});
grid.addEventListener('pointerleave',untilt,{passive:true});

/* FLIP: карточки переезжают при фильтре и сортировке */
let snap=null,snapH=0,timer=0;
function takeSnap(){
 if(!FX.flip||!ok())return;
 snap=new Map();
 for(const el of grid.children)if(el.dataset.id&&!el.classList.contains('ghost'))snap.set(el.dataset.id,el.getBoundingClientRect());
 snapH=grid.offsetHeight;
 clearTimeout(timer);timer=setTimeout(()=>{snap=null},200);
}
document.addEventListener('click',e=>{if(near(e,'.filters button,#saved,.like'))takeSnap()},true);
document.addEventListener('change',e=>{if(near(e,'select'))takeSnap()},true);
new MutationObserver(recs=>{
 const box=grid.getBoundingClientRect();
 for(const rec of recs)for(const n of rec.removedNodes){
  if(n.nodeType!==1||!n.dataset||!n.dataset.id||!snap)continue;
  const old=snap.get(n.dataset.id);
  if(!old||grid.querySelector('[data-id="'+n.dataset.id+'"]'))continue;
  n.classList.add('ghost');n.setAttribute('aria-hidden','true');
  n.querySelectorAll('button').forEach(b=>b.tabIndex=-1);
  n.style.left=(old.left-box.left)+'px';n.style.top=(old.top-box.top)+'px';n.style.width=old.width+'px';
  grid.appendChild(n);
  done(anim(n,[{opacity:1,scale:'1'},{opacity:0,scale:'.9'}],{duration:220,easing:'ease-in'}),()=>n.remove());
 }
 scan(grid);
 if(!snap)return;
 const before=snap,h0=snapH;snap=null;
 const cards=[...grid.children].filter(el=>el.dataset.id&&!el.classList.contains('ghost'));
 const rects=new Map(cards.map(el=>[el.dataset.id,el.getBoundingClientRect()])),h1=grid.offsetHeight;
 for(const el of cards){
  const a=before.get(el.dataset.id),b=rects.get(el.dataset.id);
  if(!a||!b)continue;
  const dx=a.left-b.left,dy=a.top-b.top;
  if(dx||dy)anim(el,[{translate:dx+'px '+dy+'px'},{translate:'0 0'}],{duration:380,easing:ease});
 }
 if(Math.abs(h1-h0)>2){
  grid.style.alignContent='start';
  done(anim(grid,[{height:h0+'px'},{height:h1+'px'}],{duration:340,easing:ease}),()=>{grid.style.alignContent=''});
 }
}).observe(grid,{childList:true});

/* вспышка у сердечка и пульс счётчика */
document.addEventListener('click',e=>{
 const like=near(e,'.like');
 if(!like||!FX.hearts||!ok()||like.getAttribute('aria-pressed')!=='true')return;
 like.classList.remove('pop');void like.offsetWidth;like.classList.add('pop');
 setTimeout(()=>like.classList.remove('pop'),520);
});
const badge=$('#saved span');
if(badge)new MutationObserver(()=>{if(ok()&&badge.textContent)anim(badge,[{scale:'1'},{scale:'1.35',offset:.4},{scale:'1'}],{duration:320})}).observe(badge,{childList:true,characterData:true,subtree:true});

/* окно товара: фото из расфокуса, текст по строчкам */
if(product)new MutationObserver(()=>{
 if(!dialog.open||!ok())return;
 scan(product);
 const photo=product.querySelector('img'),col=product.querySelector('div');
 if(photo)anim(photo,[{opacity:.35,filter:'blur(6px)'},{opacity:1,filter:'blur(0px)'}],{duration:520,easing:ease});
 if(col)[...col.children].forEach((el,i)=>anim(el,rise,{duration:380,delay:90+i*55,easing:ease,fill:'backwards'}));
}).observe(product,{childList:true});

/* запуск */
scan(document);
for(const el of document.querySelectorAll('.catalog .row,footer'))io.observe(el);
document.querySelectorAll('.filters button').forEach((el,i)=>{el.dataset.delay=i*45;io.observe(el)});
document.documentElement.classList.add('fx-ready');
setTimeout(()=>document.querySelectorAll('img').forEach(i=>i.classList.add('loaded')),2500);
frame();
}catch(e){console.warn('Анимации отключены:',e)}
})();
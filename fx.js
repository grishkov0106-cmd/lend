/* fx.js — только визуальное движение. Скролл остаётся системным:
   скрипт нигде не перехватывает колесо и не двигает страницу во время прокрутки. */
(function(){
'use strict';
var W=window,D=document;
try{
var KEY='nastya-fx2';
var state={on:true,glide:true,parallax:true,power:1,speed:1};
try{
 var s=JSON.parse(localStorage.getItem(KEY)||'{}');
 ['on','glide','parallax'].forEach(function(k){if(typeof s[k]==='boolean')state[k]=s[k]});
 ['power','speed'].forEach(function(k){if(typeof s[k]==='number'&&isFinite(s[k]))state[k]=Math.min(1.6,Math.max(.4,s[k]))});
}catch(e){}
var motion=W.__motion||(W.__motion={on:true});
W.__fx=1;

var $=function(q,r){return (r||D).querySelector(q)};
var $$=function(q,r){return [].slice.call((r||D).querySelectorAll(q))};
var grid=$('.grid'),hero=$('.hero'),dlg=$('dialog'),product=$('#product'),header=$('header');
if(!grid||!hero)return;
var mqReduce=matchMedia('(prefers-reduced-motion: reduce)');
var mqFine=matchMedia('(hover:hover) and (pointer:fine)');
var mqPhone=matchMedia('(max-width:720px)');
var WAAPI=typeof Element.prototype.animate==='function';
var EASE='cubic-bezier(.2,.7,.25,1)',root=D.documentElement,body=D.body;
function dur(ms){return Math.max(90,Math.round(ms/state.speed))}
function anim(el,frames,opts){
 if(!el||!WAAPI||!state.on)return null;
 try{return el.animate(frames,opts)}catch(e){return null}
}
function after(a,fn){if(a&&a.finished)a.finished.then(fn,fn);else fn()}

var leadEl=$('.lead'),album=$('.album'),threadPath=$('.thread path');
var layers=[[leadEl,16],[$('.bird'),-34],[$('.flower'),22],[$('.thread'),52],[$('.shine'),-58]].filter(function(p){return p[0]});
var heroH=hero.offsetHeight||1,barHeight=header?header.offsetHeight:0;
function measure(){
 heroH=hero.offsetHeight||1;
 barHeight=header?header.offsetHeight:0;
 root.style.setProperty('--bar-h',(barHeight+12)+'px');
}
measure();
if(W.ResizeObserver&&header)new ResizeObserver(function(){
 var h=header.offsetHeight;
 if(h!==barHeight){barHeight=h;root.style.setProperty('--bar-h',(h+12)+'px')}
}).observe(header);

var rail=D.createElement('div');rail.className='fx-rail';body.appendChild(rail);
var topBtn=D.createElement('button');
topBtn.type='button';topBtn.className='fx-top';topBtn.setAttribute('aria-label','Наверх');
topBtn.innerHTML='<svg aria-hidden="true"><use href="#arrow"/></svg>';
body.appendChild(topBtn);

var panel=D.createElement('div');
panel.className='fx-panel';
panel.innerHTML='<h3>Движение<button type="button" class="fx-min" aria-label="Свернуть панель">–</button></h3><div class="fx-body">'+
'<div class="fx-row"><span>Анимации</span><button type="button" class="fx-sw" data-k="on" aria-label="Анимации" aria-pressed="true"></button></div>'+
'<div class="fx-row"><span>Плавные переходы</span><button type="button" class="fx-sw" data-k="glide" aria-label="Плавные переходы по ссылкам" aria-pressed="true"></button></div>'+
'<div class="fx-row"><span>Параллакс</span><button type="button" class="fx-sw" data-k="parallax" aria-label="Параллакс" aria-pressed="true"></button></div>'+
'<div class="fx-row"><span>Сила</span><input class="fx-range" data-k="power" type="range" min="40" max="160" step="5" aria-label="Сила эффекта"><i class="fx-val" data-v="power"></i></div>'+
'<div class="fx-row"><span>Скорость</span><input class="fx-range" data-k="speed" type="range" min="60" max="160" step="5" aria-label="Скорость анимаций"><i class="fx-val" data-v="speed"></i></div>'+
'<button type="button" class="fx-reset">Сбросить настройки</button><p class="fx-note"></p></div>';
body.appendChild(panel);
var note=$('.fx-note',panel),minBtn=$('.fx-min',panel);
function sheetState(){
 var open=!panel.classList.contains('min');
 body.classList.toggle('fx-sheet-open',open&&mqPhone.matches);
 minBtn.textContent=open?'–':'+';
 minBtn.setAttribute('aria-label',open?'Свернуть панель':'Развернуть панель');
}
if(mqPhone.matches)panel.classList.add('min');
sheetState();
minBtn.addEventListener('click',function(){panel.classList.toggle('min');sheetState();wake()});
function noteText(){
 note.textContent=mqReduce.matches
  ?'Система просит меньше движения — здесь анимации включены принудительно.'
  :'Прокрутка системная: страница не перехватывает колесо и палец.';
}
function sync(){
 $$('.fx-sw',panel).forEach(function(b){b.setAttribute('aria-pressed',String(!!state[b.getAttribute('data-k')]))});
 $$('.fx-range',panel).forEach(function(r){r.value=String(Math.round(state[r.getAttribute('data-k')]*100))});
 $$('.fx-val',panel).forEach(function(v){v.textContent=Math.round(state[v.getAttribute('data-v')]*100)+'%'});
 motion.on=state.on;
 root.classList.toggle('fx-on',state.on);
 root.classList.toggle('fx-off',!state.on);
 if(!state.on||!state.parallax)clearVars();
 noteText();
 try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}
 wake();
}
$$('.fx-sw',panel).forEach(function(b){
 b.addEventListener('click',function(){var k=b.getAttribute('data-k');state[k]=!state[k];sync()});
});
$$('.fx-range',panel).forEach(function(r){
 r.addEventListener('input',function(){
  var k=r.getAttribute('data-k');
  state[k]=Math.min(1.6,Math.max(.4,(+r.value)/100));
  sync();
 });
});
$('.fx-reset',panel).addEventListener('click',function(){
 state.on=true;state.glide=true;state.parallax=true;state.power=1;state.speed=1;sync();
});
if(mqReduce.addEventListener)mqReduce.addEventListener('change',noteText);
function onPhoneChange(){
 if(mqPhone.matches)panel.classList.add('min');else panel.classList.remove('min');
 sheetState();measure();wake();
}
if(mqPhone.addEventListener)mqPhone.addEventListener('change',onPhoneChange);

/* ---------- переходы по ссылкам: единственное, что двигает страницу ---------- */
function maxScroll(){return Math.max(0,(root.scrollHeight||0)-W.innerHeight)}
var glideRAF=0,gliding=false,prevBehavior='';
function stopGlide(){
 if(!gliding)return;
 gliding=false;
 cancelAnimationFrame(glideRAF);
 root.style.scrollBehavior=prevBehavior;
}
function glide(to){
 stopGlide();
 var from=W.scrollY,end=Math.max(0,Math.min(to,maxScroll()));
 if(!state.on||!state.glide||Math.abs(end-from)<2){W.scrollTo(0,end);return}
 prevBehavior=root.style.scrollBehavior;
 root.style.scrollBehavior='auto';
 gliding=true;
 var total=dur(Math.min(1100,420+Math.abs(end-from)*.22)),t0=performance.now();
 function step(now){
  if(!gliding)return;
  var k=Math.min(1,(now-t0)/total);
  var e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
  W.scrollTo(0,from+(end-from)*e);
  if(k<1)glideRAF=requestAnimationFrame(step);
  else{gliding=false;root.style.scrollBehavior=prevBehavior}
 }
 glideRAF=requestAnimationFrame(step);
}
['wheel','touchstart','pointerdown','keydown'].forEach(function(ev){
 W.addEventListener(ev,stopGlide,{passive:true});
});
topBtn.addEventListener('click',function(){glide(0)});
D.addEventListener('click',function(e){
 if(e.target&&e.target.closest&&e.target.closest('#saved'))stopGlide();
 if(e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 var a=e.target&&e.target.closest?e.target.closest('a[href^="#"]'):null;
 if(!a)return;
 var id=a.getAttribute('href').slice(1);
 if(!id)return;
 var t=D.getElementById(id);
 if(!t)return;
 e.preventDefault();e.stopPropagation();
 if(location.hash!=='#'+id)history.pushState(null,'','#'+id);
 t.tabIndex=-1;t.focus({preventScroll:true});
 glide(t.getBoundingClientRect().top+W.scrollY-(barHeight+14));
},true);

/* ---------- активный раздел ---------- */
var nav=$('nav'),navLinks=$$('nav a'),sections=[];
navLinks.forEach(function(a){
 var el=D.getElementById(a.getAttribute('href').slice(1));
 if(el)sections.push({link:a,el:el});
});
var activeLink=null;
function setActive(link){
 if(link===activeLink)return;
 activeLink=link;
 navLinks.forEach(function(a){
  if(a===link)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');
 });
 if(link&&nav&&nav.scrollWidth>nav.clientWidth+4){
  var left=link.offsetLeft-nav.clientWidth/2+link.offsetWidth/2;
  try{nav.scrollTo({left:left,behavior:state.on?'smooth':'auto'})}catch(e){nav.scrollLeft=left}
 }
}

/* ---------- один цикл: только читает позицию, только рисует ---------- */
var running=false,prevY=W.scrollY,vel=0,idle=0,visible=new Set();
function wake(){if(running)return;running=true;idle=0;requestAnimationFrame(loop)}
function loop(){
 var y=W.scrollY,dv=y-prevY;
 prevY=y;
 vel+=(dv-vel)*.18;
 if(Math.abs(vel)<.04)vel=0;
 paint(y,vel);
 if(Math.abs(dv)<.4&&Math.abs(vel)<.04&&!gliding)idle++;else idle=0;
 if(idle>20){running=false;return}
 requestAnimationFrame(loop);
}
function paint(y,v){
 var max=maxScroll(),i;
 rail.style.scale=(max>0?Math.min(1,y/max):0).toFixed(4)+' 1';
 if(y>560)topBtn.classList.add('on');else topBtn.classList.remove('on');
 body.classList.toggle('scrolled',y>24);
 var current=null,probe=barHeight+40;
 for(i=0;i<sections.length;i++){
  if(sections[i].el.getBoundingClientRect().top<=probe)current=sections[i].link;
 }
 setActive(current);
 if(!state.on)return;
 var p=state.power,k=Math.max(0,Math.min(1,y/(heroH||1)));
 var pics=[],rects=[];
 visible.forEach(function(el){if(grid.contains(el)){pics.push(el);rects.push(el.getBoundingClientRect())}});
 if(state.parallax){
  for(i=0;i<layers.length;i++)layers[i][0].style.setProperty('--par',(layers[i][1]*k*p).toFixed(1)+'px');
  if(album){album.style.setProperty('--hs',(1-.05*k*p).toFixed(4));album.style.setProperty('--ho',(1-.5*k).toFixed(3))}
  if(leadEl)leadEl.style.setProperty('--lo',(1-.65*k).toFixed(3));
  if(threadPath)threadPath.style.setProperty('--dash',(-y*.4).toFixed(1));
 }
 var sk=Math.max(-.5,Math.min(.5,v*.03))*p;
 for(i=0;i<pics.length;i++){
  var img=pics[i].firstElementChild;
  if(!img)continue;
  var r=rects[i],t=Math.max(-1,Math.min(1,((r.top+r.height/2)-W.innerHeight/2)/W.innerHeight));
  img.style.setProperty('--py',(state.parallax?(-t*8*p).toFixed(1):0)+'px');
  img.style.setProperty('--sk',sk.toFixed(2)+'deg');
 }
}
function clearVars(){
 layers.forEach(function(p){p[0].style.removeProperty('--par')});
 if(album){album.style.removeProperty('--hs');album.style.removeProperty('--ho')}
 if(leadEl)leadEl.style.removeProperty('--lo');
 if(threadPath)threadPath.style.removeProperty('--dash');
 $$('.pic img').forEach(function(i){i.style.removeProperty('--py');i.style.removeProperty('--sk')});
 $$('.pic').forEach(function(p){p.style.removeProperty('--rx');p.style.removeProperty('--ry')});
 $$('.btn').forEach(function(b){b.style.removeProperty('--mx');b.style.removeProperty('--my')});
}

/* ---------- появление блоков ---------- */
var revealIO=new IntersectionObserver(function(list){
 list.forEach(function(en){
  if(!en.isIntersecting)return;
  revealIO.unobserve(en.target);
  var el=en.target,kind=el.getAttribute('data-fx'),d=+(el.getAttribute('data-fx-delay')||0);
  var frames=kind==='focus'
   ?[{opacity:0,translate:'0 26px',filter:'blur(7px)'},{opacity:1,translate:'0 0',filter:'blur(0px)'}]
   :kind==='pop'
   ?[{opacity:0,translate:'0 18px',scale:'.94'},{opacity:1,translate:'0 0',scale:'1'}]
   :[{opacity:0,translate:'0 22px'},{opacity:1,translate:'0 0'}];
  anim(el,frames,{duration:dur(kind==='focus'?760:620),delay:dur(d),easing:EASE,fill:'backwards'});
 });
},{threshold:.08,rootMargin:'0px 0px -4% 0px'});
function tag(el,kind,delay){
 if(!el||el.hasAttribute('data-fx'))return;
 el.setAttribute('data-fx',kind);el.setAttribute('data-fx-delay',String(delay||0));
 revealIO.observe(el);
}
tag($('.catalog h2'),'focus',0);
tag($('.sort'),'rise',140);
$$('.filters button').forEach(function(b,i){tag(b,'pop',i*60)});
$$('.details>div').forEach(function(col,i){
 $$('h2,p,a',col).forEach(function(el,j){tag(el,'rise',i*100+j*90)});
});
$$('footer>*').forEach(function(el,i){tag(el,'rise',i*100)});

var seen=new Set();
var cardIO=new IntersectionObserver(function(list){
 list.forEach(function(en){
  if(!en.isIntersecting)return;
  cardIO.unobserve(en.target);
  var el=en.target,r=el.getBoundingClientRect();
  seen.add(el.getAttribute('data-id'));
  var cols=getComputedStyle(grid).gridTemplateColumns.split(' ').length||1;
  var col=Math.min(cols-1,Math.max(0,Math.round(r.left/Math.max(1,r.width))));
  anim(el,[{opacity:0,translate:'0 34px',scale:'.965'},{opacity:1,translate:'0 0',scale:'1'}],
   {duration:dur(660),delay:dur(col*80),easing:EASE,fill:'backwards'});
 });
},{threshold:.06});
var visIO=new IntersectionObserver(function(list){
 list.forEach(function(en){if(en.isIntersecting)visible.add(en.target);else visible.delete(en.target)});
 wake();
},{rootMargin:'25% 0px 25% 0px'});
function fadeImg(img){
 if(!img||img.getAttribute('data-fx-img'))return;
 img.setAttribute('data-fx-img','1');
 var show=function(){anim(img,[{opacity:0},{opacity:1}],{duration:dur(520),easing:'ease-out'})};
 if(img.complete)show();else img.addEventListener('load',show,{once:true});
}
function scanGrid(){
 $$('.grid > article').forEach(function(a){
  if(a.classList.contains('ghost'))return;
  if(!seen.has(a.getAttribute('data-id')))cardIO.observe(a);
  var pic=$('.pic',a);
  if(pic){visIO.observe(pic);fadeImg($('img',pic))}
 });
 visible.forEach(function(p){if(!grid.contains(p))visible.delete(p)});
}

/* ---------- FLIP при фильтре и сортировке ---------- */
var snap=null,snapH=0,snapTimer=0;
function takeSnap(){
 if(!state.on)return;
 snap=new Map();
 $$('.grid > article').forEach(function(a){
  if(!a.classList.contains('ghost'))snap.set(a.getAttribute('data-id'),a.getBoundingClientRect());
 });
 snapH=grid.offsetHeight;
 clearTimeout(snapTimer);
 snapTimer=setTimeout(function(){snap=null},220);
}
D.addEventListener('click',function(e){
 if(e.target&&e.target.closest&&e.target.closest('.filters button,#saved,.like'))takeSnap();
},true);
D.addEventListener('change',function(e){
 if(e.target&&e.target.closest&&e.target.closest('select'))takeSnap();
},true);
new MutationObserver(function(recs){
 var box=grid.getBoundingClientRect(),had=!!snap,before=snap,h0=snapH;
 if(had){
  recs.forEach(function(rec){
   [].forEach.call(rec.removedNodes,function(n){
    if(n.nodeType!==1||!n.getAttribute)return;
    var id=n.getAttribute('data-id');
    if(!id||n.classList.contains('ghost'))return;
    var old=before.get(id);
    if(!old||grid.querySelector('[data-id="'+id+'"]'))return;
    n.classList.add('ghost');n.setAttribute('aria-hidden','true');
    $$('button',n).forEach(function(b){b.tabIndex=-1});
    n.style.left=(old.left-box.left)+'px';
    n.style.top=(old.top-box.top)+'px';
    n.style.width=old.width+'px';
    grid.appendChild(n);
    after(anim(n,[{opacity:1,scale:'1'},{opacity:0,scale:'.9'}],{duration:dur(240),easing:'ease-in'}),function(){n.remove()});
   });
  });
 }
 snap=null;
 var cards=$$('.grid > article').filter(function(a){return !a.classList.contains('ghost')});
 if(had&&before){
  var rects=cards.map(function(a){return a.getBoundingClientRect()}),h1=grid.offsetHeight;
  cards.forEach(function(a,i){
   var id=a.getAttribute('data-id');
   seen.add(id);
   var was=before.get(id),now=rects[i];
   if(!was)return;
   var dx=was.left-now.left,dy=was.top-now.top;
   if(dx||dy)anim(a,[{translate:dx+'px '+dy+'px'},{translate:'0 0'}],{duration:dur(420),easing:EASE});
  });
  if(Math.abs(h1-h0)>2){
   grid.style.alignContent='start';
   after(anim(grid,[{height:h0+'px'},{height:h1+'px'}],{duration:dur(380),easing:EASE}),function(){grid.style.alignContent=''});
  }
 }
 scanGrid();
 wake();
}).observe(grid,{childList:true});

/* ---------- наклон и магнитные кнопки: только мышь ---------- */
var tilted=null;
function untilt(){if(tilted){tilted.style.removeProperty('--rx');tilted.style.removeProperty('--ry');tilted=null}}
grid.addEventListener('pointermove',function(e){
 if(!state.on||!mqFine.matches||e.pointerType==='touch')return;
 var pic=e.target&&e.target.closest?e.target.closest('.pic'):null;
 if(!pic){untilt();return}
 if(tilted&&tilted!==pic)untilt();
 tilted=pic;
 var r=pic.getBoundingClientRect();
 pic.style.setProperty('--rx',(((e.clientY-r.top)/r.height-.5)*-7).toFixed(2)+'deg');
 pic.style.setProperty('--ry',(((e.clientX-r.left)/r.width-.5)*7).toFixed(2)+'deg');
},{passive:true});
grid.addEventListener('pointerleave',untilt,{passive:true});
grid.addEventListener('pointercancel',untilt,{passive:true});

var magnet=null;
function unmagnet(){if(magnet){magnet.style.removeProperty('--mx');magnet.style.removeProperty('--my');magnet=null}}
D.addEventListener('pointermove',function(e){
 if(!state.on||!mqFine.matches||e.pointerType==='touch')return;
 var b=e.target&&e.target.closest?e.target.closest('.btn'):null;
 if(!b){unmagnet();return}
 if(magnet&&magnet!==b)unmagnet();
 magnet=b;
 var r=b.getBoundingClientRect();
 b.style.setProperty('--mx',((e.clientX-r.left-r.width/2)*.14).toFixed(1)+'px');
 b.style.setProperty('--my',((e.clientY-r.top-r.height/2)*.22).toFixed(1)+'px');
},{passive:true});

/* ---------- избранное ---------- */
D.addEventListener('click',function(e){
 var like=e.target&&e.target.closest?e.target.closest('.like'):null;
 if(!like||!state.on||like.getAttribute('aria-pressed')!=='true')return;
 like.classList.remove('pop');void like.offsetWidth;like.classList.add('pop');
 setTimeout(function(){like.classList.remove('pop')},560);
 for(var i=0;i<7;i++){
  var sp=D.createElement('i');
  sp.className='fx-spark';
  sp.style.background=i%2?'#d9a441':'#922e51';
  like.appendChild(sp);
  var ang=(Math.PI*2*i)/7,dist=20+Math.random()*12;
  (function(node,x,y){
   after(anim(node,[{translate:'0px 0px',opacity:1,scale:'1'},{translate:x+'px '+y+'px',opacity:0,scale:'.3'}],
    {duration:dur(520+Math.random()*160),easing:EASE}),function(){node.remove()});
  })(sp,Math.cos(ang)*dist,Math.sin(ang)*dist);
 }
});

/* ---------- окно товара ---------- */
if(product)new MutationObserver(function(){
 if(!dlg||!dlg.open||!state.on)return;
 var img=$('img',product),col=$('div',product);
 fadeImg(img);
 if(img)anim(img,[{opacity:.3,filter:'blur(8px)'},{opacity:1,filter:'blur(0px)'}],{duration:dur(560),easing:EASE});
 if(col)[].slice.call(col.children).forEach(function(el,i){
  anim(el,[{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],
   {duration:dur(420),delay:dur(100+i*60),easing:EASE,fill:'backwards'});
 });
}).observe(product,{childList:true});

$$('figure img').forEach(fadeImg);
scanGrid();
try{if(typeof reveal!=='undefined'&&reveal&&reveal.disconnect)reveal.disconnect()}catch(e){}
W.addEventListener('scroll',wake,{passive:true});
W.addEventListener('touchstart',wake,{passive:true});
W.addEventListener('resize',function(){measure();sheetState();wake()},{passive:true});
W.addEventListener('orientationchange',function(){setTimeout(function(){measure();sheetState();wake()},220)});
W.addEventListener('load',function(){measure();wake()});
if(W.visualViewport)W.visualViewport.addEventListener('resize',function(){measure();wake()},{passive:true});
if(W.ResizeObserver)new ResizeObserver(function(){measure()}).observe(hero);
sync();
measure();
wake();
}catch(err){if(W.console)console.warn('fx выключен:',err)}
})();

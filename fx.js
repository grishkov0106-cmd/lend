/* fx.js — инерционный скролл, параллакс, reveal, FLIP, липкая шапка, панель «Движение». */
(function(){
'use strict';
var W=window,D=document;
try{
var KEY='nastya-fx';
var state={on:true,smooth:true,power:1};
try{
 var s=JSON.parse(localStorage.getItem(KEY)||'{}');
 if(typeof s.on==='boolean')state.on=s.on;
 if(typeof s.smooth==='boolean')state.smooth=s.smooth;
 if(typeof s.power==='number'&&isFinite(s.power))state.power=Math.min(1.5,Math.max(.4,s.power));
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
'<div class="fx-row"><span>Плавный скролл</span><button type="button" class="fx-sw" data-k="smooth" aria-label="Плавный скролл" aria-pressed="true"></button></div>'+
'<div class="fx-row"><span>Сила</span><input class="fx-range" type="range" min="40" max="150" step="5" aria-label="Сила эффекта"></div>'+
'<button type="button" class="fx-reset">Сбросить настройки</button><p class="fx-note"></p></div>';
body.appendChild(panel);
var range=$('.fx-range',panel),note=$('.fx-note',panel),minBtn=$('.fx-min',panel);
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
  :'Настройки сохраняются в этом браузере.';
}
function sync(){
 $$('.fx-sw',panel).forEach(function(b){b.setAttribute('aria-pressed',String(!!state[b.getAttribute('data-k')]))});
 range.value=String(Math.round(state.power*100));
 motion.on=state.on;
 root.classList.toggle('fx-on',state.on);
 root.classList.toggle('fx-off',!state.on);
 if(!state.on)clearVars();
 noteText();
 try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}
 wake();
}
$$('.fx-sw',panel).forEach(function(b){
 b.addEventListener('click',function(){var k=b.getAttribute('data-k');state[k]=!state[k];sync()});
});
range.addEventListener('input',function(){state.power=(+range.value)/100;sync()});
$('.fx-reset',panel).addEventListener('click',function(){state.on=true;state.smooth=true;state.power=1;sync()});
if(mqReduce.addEventListener)mqReduce.addEventListener('change',noteText);
function onPhoneChange(){
 if(mqPhone.matches)panel.classList.add('min');else panel.classList.remove('min');
 sheetState();measure();wake();
}
if(mqPhone.addEventListener)mqPhone.addEventListener('change',onPhoneChange);

function maxScroll(){return Math.max(0,(root.scrollHeight||0)-W.innerHeight)}
var target=W.scrollY,current=W.scrollY,expected=W.scrollY,wheelOn=false;
W.addEventListener('wheel',function(e){
 if(!state.on||!state.smooth||!mqFine.matches||e.ctrlKey)return;
 if(dlg&&dlg.open)return;
 if(e.target&&e.target.closest&&e.target.closest('.fx-panel,dialog,nav'))return;
 e.preventDefault();
 var d=e.deltaY;
 if(e.deltaMode===1)d*=16;else if(e.deltaMode===2)d*=W.innerHeight;
 target=Math.max(0,Math.min(target+d*state.power,maxScroll()));
 wheelOn=true;wake();
},{passive:false});

var glideRAF=0;
function glide(to){
 cancelAnimationFrame(glideRAF);
 wheelOn=false;
 var from=W.scrollY,end=Math.max(0,Math.min(to,maxScroll()));
 if(!state.on||Math.abs(end-from)<2){W.scrollTo(0,end);expected=target=current=end;return}
 var dur=Math.min(1150,430+Math.abs(end-from)*.24),t0=performance.now();
 function step(now){
  var k=Math.min(1,(now-t0)/dur);
  var e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
  var y=from+(end-from)*e;
  W.scrollTo(0,y);expected=target=current=Math.round(y);
  if(k<1)glideRAF=requestAnimationFrame(step);
 }
 glideRAF=requestAnimationFrame(step);
}
topBtn.addEventListener('click',function(){glide(0)});
D.addEventListener('click',function(e){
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

var running=false,prevY=W.scrollY,vel=0,idle=0,visible=new Set();
function wake(){if(running)return;running=true;idle=0;requestAnimationFrame(loop)}
function loop(){
 var y=W.scrollY;
 if(Math.abs(y-expected)>2){target=y;current=y;wheelOn=false}
 if(wheelOn){
  current+=(target-current)*.16;
  if(Math.abs(target-current)<.5){current=target;wheelOn=false}
  expected=Math.round(current);
  W.scrollTo(0,expected);
  y=expected;
 }
 var dv=y-prevY;prevY=y;
 vel+=(dv-vel)*.25;
 if(Math.abs(vel)<.05)vel=0;
 paint(y,vel);
 if(!wheelOn&&Math.abs(dv)<.5&&Math.abs(vel)<.05)idle++;else idle=0;
 if(idle>24){running=false;return}
 requestAnimationFrame(loop);
}
function paint(y,v){
 var max=maxScroll(),i;
 rail.style.scale=(max>0?Math.min(1,y/max):0).toFixed(4)+' 1';
 if(y>560)topBtn.classList.add('on');else topBtn.classList.remove('on');
 body.classList.toggle('scrolled',y>24);
 body.classList.toggle('compact',y>240);
 var current=null,probe=barHeight+40;
 for(i=0;i<sections.length;i++){
  if(sections[i].el.getBoundingClientRect().top<=probe)current=sections[i].link;
 }
 setActive(current);
 if(!state.on)return;
 var p=state.power,k=Math.max(0,Math.min(1,y/(heroH||1)));
 var pics=[],rects=[];
 visible.forEach(function(el){if(grid.contains(el)){pics.push(el);rects.push(el.getBoundingClientRect())}});
 for(i=0;i<layers.length;i++)layers[i][0].style.setProperty('--par',(layers[i][1]*k*p).toFixed(1)+'px');
 if(album){album.style.setProperty('--hs',(1-.05*k*p).toFixed(4));album.style.setProperty('--ho',(1-.5*k).toFixed(3))}
 if(leadEl)leadEl.style.setProperty('--lo',(1-.65*k).toFixed(3));
 if(threadPath)threadPath.style.setProperty('--dash',(-y*.4).toFixed(1));
 var sk=Math.max(-.8,Math.min(.8,v*.05))*p;
 for(i=0;i<pics.length;i++){
  var img=pics[i].firstElementChild;
  if(!img)continue;
  var r=rects[i],t=Math.max(-1,Math.min(1,((r.top+r.height/2)-W.innerHeight/2)/W.innerHeight));
  img.style.setProperty('--py',(-t*8*p).toFixed(1)+'px');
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
  anim(el,frames,{duration:kind==='focus'?760:620,delay:d,easing:EASE,fill:'backwards'});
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
   {duration:660,delay:col*80,easing:EASE,fill:'backwards'});
 });
},{threshold:.06});
var visIO=new IntersectionObserver(function(list){
 list.forEach(function(en){if(en.isIntersecting)visible.add(en.target);else visible.delete(en.target)});
 wake();
},{rootMargin:'25% 0px 25% 0px'});
function fadeImg(img){
 if(!img||img.getAttribute('data-fx-img'))return;
 img.setAttribute('data-fx-img','1');
 var show=function(){anim(img,[{opacity:0},{opacity:1}],{duration:520,easing:'ease-out'})};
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
    after(anim(n,[{opacity:1,scale:'1'},{opacity:0,scale:'.9'}],{duration:240,easing:'ease-in'}),function(){n.remove()});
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
   if(dx||dy)anim(a,[{translate:dx+'px '+dy+'px'},{translate:'0 0'}],{duration:420,easing:EASE});
  });
  if(Math.abs(h1-h0)>2){
   grid.style.alignContent='start';
   after(anim(grid,[{height:h0+'px'},{height:h1+'px'}],{duration:380,easing:EASE}),function(){grid.style.alignContent=''});
  }
 }
 scanGrid();
 measure();
 wake();
}).observe(grid,{childList:true});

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
    {duration:520+Math.random()*160,easing:EASE}),function(){node.remove()});
  })(sp,Math.cos(ang)*dist,Math.sin(ang)*dist);
 }
});

if(product)new MutationObserver(function(){
 if(!dlg||!dlg.open||!state.on)return;
 var img=$('img',product),col=$('div',product);
 fadeImg(img);
 if(img)anim(img,[{opacity:.3,filter:'blur(8px)'},{opacity:1,filter:'blur(0px)'}],{duration:560,easing:EASE});
 if(col)[].slice.call(col.children).forEach(function(el,i){
  anim(el,[{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],{duration:420,delay:100+i*60,easing:EASE,fill:'backwards'});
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

/* ============================================================
   Броши от Насти — витрина + анимации
   Дизайн не менялся: добавлено только движение.
   Всё уважает системную настройку «Уменьшить движение».
   ============================================================ */
const FX={
 reveal:true,     // появление блоков при скролле
 parallax:true,   // лёгкий параллакс фото на первом экране
 tilt:true,       // карточка наклоняется за курсором
 flip:true,       // плавная перестановка при фильтре и сортировке
 hearts:true,     // кольцо-вспышка у сердечка
 progress:false   // полоска прогресса чтения сверху (новый элемент, выключено)
};

const categories=['Все броши','Животные','Птицы','Растения','Другие','Избранное'];
const items=[
 [2,'Лис',1300,1,14308668,'Эта брошь уже нашла хозяина. Можно заказать похожую — оттенки и детали могут немного отличаться.'],
 [5,'Тюльпан',1000,3,13948376,'Жёлтый тюльпан с зелёными листьями. Небольшой весенний акцент на платье или жакете.'],
 [0,'Снегирь',1350,2,14444213,'Снегирь на веточке с красными ягодами. В комплекте идёт коробочка.'],
 [9,'Трёхлистник',1300,3,13764205,'Синие лепестки и подвеска в форме капли. Можно обсудить другой цвет.'],
 [1,'Оленёнок',1350,1,14359525,'Можно носить как брошь или заказать в виде подвески на ёлку. В подарочной упаковке.'],
 [4,'Радуга',1280,4,14172459,'Радуга из бисера и кристаллов. Можно сделать подвеской или брелоком.'],
 [10,'Ящерица',1200,1,13720338,'Ящерица в зелёных и бирюзовых оттенках. Цвет для заказа можно выбрать.'],
 [6,'Осенний лист',1150,3,13915699,'Лист в золотистых и зелёных тонах с подвеской. Можно приколоть на пальто, берет или шарф.'],
 [8,'Совушка',1250,2,13819325,'Сова в академической шапочке на стопке книг.'],
 [11,'Ёжик',1400,1,13603879,'Маленький ёжик с россыпью коричневых и медовых кристаллов.'],
 [12,'Медуза',1200,1,13272510,'Морская брошь с подвижными нитями бусин.'],
 [3,'Огненная коза',1250,1,14237610,'Можно заказать как брошь, брелок или ёлочную подвеску.'],
 [7,'Скорпион',1450,1,13868075,'Скорпион с изогнутым хвостом в оттенках синего.'],
 [13,'Губы',1000,4,13585932,'Брошь с красными и розовыми кристаллами.']
].map(([photo,name,price,group,id,info])=>({photo,name,price,group,id,info}));
const $=s=>document.querySelector(s), grid=$('.grid'), dialog=$('dialog');
let group=0, favorites=new Set();
try{favorites=new Set(JSON.parse(localStorage.getItem('nastya-favs')||'[]').filter(id=>items.some(x=>x.id===id)))}catch{}
const money=x=>x.price.toLocaleString('ru-RU')+' ₽';
const icon='<svg aria-hidden="true"><use href="#heart"/></svg>';
$('.filters').innerHTML=categories.map((name,i)=>`<button data-index="${i}" data-delay="${i*45}">${name}</button>`).join('');

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const precise=matchMedia('(hover:hover) and (pointer:fine)');
const canAnimate=typeof Element.prototype.animate==='function';
const motion=()=>canAnimate&&!reduced.matches;
const noAnim={finished:Promise.resolve()};
function play(el,frames,options){
 if(!el||!canAnimate)return noAnim;
 try{return el.animate(frames,options)}catch{return noAnim}
}
document.documentElement.classList.add('fx-ready');

/* ---------- появление блоков при скролле ---------- */
function makeReveal(){
 const io=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   const el=entry.target;
   io.unobserve(el);
   if(!FX.reveal||!motion())continue;
   const delay=el.dataset.delay!==undefined?+el.dataset.delay
    :Math.min(3,Math.floor(entry.boundingClientRect.left/Math.max(1,entry.boundingClientRect.width)))*55;
   play(el,[{opacity:0,translate:'0 18px'},{opacity:1,translate:'0 0'}],
    {duration:460,delay,easing:'cubic-bezier(.2,.7,.25,1)',fill:'backwards'});
  }
 },{threshold:0.03});
 return io;
}
const reveal=makeReveal(), cardReveal=makeReveal();
function observeStatics(){
 const second=$('.details>div+div');
 if(second)second.dataset.delay=110;
 for(const el of document.querySelectorAll('.catalog .row,.filters button,.details>div,footer'))reveal.observe(el);
}

/* ---------- плавное проявление фотографий ---------- */
function watchImages(root){
 for(const img of root.querySelectorAll('img')){
  if(img.complete)img.classList.add('loaded');
  else{
   img.addEventListener('load',()=>img.classList.add('loaded'),{once:true});
   img.addEventListener('error',()=>img.classList.add('loaded'),{once:true});
  }
 }
}

/* ---------- параллакс первого экрана + прогресс ---------- */
const hero=$('.hero'), lead=$('.lead'), bird=$('.bird'), flower=$('.flower'), thread=$('.thread'), shine=$('.shine');
const parallaxLayers=[lead,bird,flower,thread,shine];
let heroH=1, bar=null, scrollRAF=0;
if(FX.progress){bar=document.createElement('div');bar.className='scroll-progress';document.body.appendChild(bar)}
function measure(){heroH=hero.offsetHeight||1}
function clearParallax(){for(const el of parallaxLayers)el.style.removeProperty('--par')}
function parallax(){
 if(!FX.parallax||!motion()||innerWidth<721){clearParallax();return}
 const p=Math.max(0,Math.min(1,scrollY/heroH));
 lead.style.setProperty('--par',(14*p).toFixed(1)+'px');
 bird.style.setProperty('--par',(-30*p).toFixed(1)+'px');
 flower.style.setProperty('--par',(20*p).toFixed(1)+'px');
 thread.style.setProperty('--par',(46*p).toFixed(1)+'px');
 shine.style.setProperty('--par',(-52*p).toFixed(1)+'px');
}
function progress(){
 if(!bar)return;
 const max=document.documentElement.scrollHeight-innerHeight;
 bar.style.scale=(max>0?Math.min(1,scrollY/max):0).toFixed(4)+' 1';
}
function onScroll(){
 if(scrollRAF)return;
 scrollRAF=requestAnimationFrame(()=>{scrollRAF=0;parallax();progress()});
}
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',()=>{measure();onScroll()},{passive:true});
addEventListener('load',()=>{measure();onScroll()});
if(window.ResizeObserver)new ResizeObserver(measure).observe(hero);
function onMotionChange(){clearParallax();resetTilt(tiltEl);onScroll()}
if(reduced.addEventListener)reduced.addEventListener('change',onMotionChange);
else if(reduced.addListener)reduced.addListener(onMotionChange);

/* ---------- наклон карточки за курсором ---------- */
let tiltEl=null, tiltRAF=0, tiltX=0, tiltY=0;
function resetTilt(el){
 if(!el)return;
 el.style.removeProperty('--rx');
 el.style.removeProperty('--ry');
 if(el===tiltEl)tiltEl=null;
}
if(FX.tilt){
 grid.addEventListener('pointermove',event=>{
  if(!precise.matches||!motion())return;
  const pic=event.target.closest('.pic');
  if(!pic){resetTilt(tiltEl);return}
  const r=pic.getBoundingClientRect();
  tiltX=((event.clientY-r.top)/r.height

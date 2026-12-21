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
const motionState=window.__motion||(window.__motion={on:true});
const reduced={get matches(){return !motionState.on}};
const barOffset=()=>{const v=parseInt(getComputedStyle(document.documentElement).getPropertyValue('--bar-h'),10);return isFinite(v)&&v>0?v:18};
let group=0, favorites=new Set();
try{favorites=new Set(JSON.parse(localStorage.getItem('nastya-favs')||'[]').filter(id=>items.some(x=>x.id===id)))}catch{}
const money=x=>x.price.toLocaleString('ru-RU')+' ₽';
const icon='<svg aria-hidden="true"><use href="#heart"/></svg>';
$('.filters').innerHTML=categories.map((name,i)=>`<button data-index="${i}">${name}</button>`).join('');
const reveal=new IntersectionObserver(entries=>{
 for(const entry of entries){
  if(!entry.isIntersecting)continue;
  const el=entry.target;
  reveal.unobserve(el);
  if(!reduced.matches)el.animate(
   [{opacity:0,translate:'0 18px'},{opacity:1,translate:'0 0'}],
   {duration:460,delay:Math.min(3,Math.floor(entry.boundingClientRect.left/entry.boundingClientRect.width))*55,
    easing:'cubic-bezier(.2,.7,.25,1)',fill:'backwards'}
  );
 }
},{threshold:0.03});
function updateCount(){
 const count=$('#saved span');
 count.hidden=!favorites.size;
 count.textContent=favorites.size;
}
function render(){
 updateCount();
 reveal.disconnect();
 document.querySelectorAll('.filters button').forEach((btn,i)=>btn.setAttribute('aria-pressed',group===i));
 let list=items.filter(x=>group===5?favorites.has(x.id):!group||x.group===group);
 const sort=$('select').value;
 if(sort!=='default')list.sort((a,b)=>(a.price-b.price)*(sort==='low'?1:-1));
 grid.innerHTML=list.map(x=>`<article data-id="${x.id}">
 <button class="card"><span class="pic"><img src="assets/p${x.photo}.jpg" alt="" loading="lazy"></span><b>${x.name}</b><span class="price">${money(x)}</span></button>
 <button class="like" aria-label="Избранное — ${x.name}" aria-pressed="${favorites.has(x.id)}">${icon}</button></article>`).join('')||'<p class="empty">Нажмите на сердечко у понравившейся броши, чтобы сохранить её здесь.</p>';
 if(!window.__fx){
  for(const card of grid.children)reveal.observe(card);
  reveal.observe($('#about'));
 }
}
$('.filters').onclick=e=>{
 const button=e.target.closest('button');
 if(button&&group!==+button.dataset.index){group=+button.dataset.index;render()}
};
let frame;
function stopScroll(){cancelAnimationFrame(frame)}
for(const event of ['wheel','touchstart','pointerdown','keydown','popstate'])
 window.addEventListener(event,stopScroll,{passive:true});
function goToSection(target){
 stopScroll();
 const start=scrollY;
 const end=Math.max(0,Math.min(start+target.getBoundingClientRect().top-barOffset(),document.documentElement.scrollHeight-innerHeight));
 const duration=Math.min(900,430+Math.abs(end-start)*.19);
 const then=performance.now();
 function tick(now){
  const t=reduced.matches?1:Math.min(1,Math.max(0,(now-then)/duration));
  window.scrollTo({top:start+(end-start)*t*t*(3-2*t),behavior:'instant'});
  if(t<1)frame=requestAnimationFrame(tick);
 }
 tick(then);
}
document.querySelectorAll('a[href^="#"]').forEach(link=>link.addEventListener('click',event=>{
 if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 const target=$(link.hash);
 if(!target)return;
 event.preventDefault();
 if(location.hash!==link.hash)history.pushState(null,'',link.hash);
 target.tabIndex=-1;
 target.focus({preventScroll:true});
 goToSection(target);
}));
$('#saved').onclick=()=>{group=5;render();$('.filters button:last-child').focus({preventScroll:true});goToSection($('#catalog'))};
$('select').onchange=render;
grid.onclick=e=>{
 const article=e.target.closest('article');
 if(!article||article.classList.contains('ghost'))return;
 const x=items.find(a=>a.id===+article.dataset.id);
 if(!x)return;
 if(e.target.closest('.like')){
  favorites.has(x.id)?favorites.delete(x.id):favorites.add(x.id);
  try{localStorage.setItem('nastya-favs',JSON.stringify([...favorites]))}catch{}
  if(group===5){
   render();
   ($('.like')||$('.filters button:last-child')).focus({preventScroll:true});
  }else{
   updateCount();
   const like=article.querySelector('.like');
   like.setAttribute('aria-pressed',favorites.has(x.id));
   if(!reduced.matches)like.querySelector('svg').animate(
    [{scale:'1'},{scale:'1.38',offset:.35},{scale:'.92',offset:.72},{scale:'1'}],{duration:370});
  }
  return;
 }
 $('#product').innerHTML=`<img src="assets/p${x.photo}.jpg" alt="Брошь «${x.name}»"><div><h2 id="name">${x.name}</h2><p class="price">${money(x)}</p><p>${x.info}</p><p>Уточните наличие и цену у Насти.</p><a class="btn" href="https://vk.me/broochesotnasty" target="_blank" rel="noopener"><svg><use href="#vk"/></svg>Написать в ВК</a><a href="https://vk.ru/product-218489760_${x.id}" target="_blank" rel="noopener">Карточка в ВК ↗</a></div>`;
 dialog.showModal();
 dialog.scrollTop=0;
};
$('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
render();

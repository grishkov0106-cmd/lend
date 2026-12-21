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
const money=x=>x.price.toLocaleString('ru-RU')+' ₽';
const icon='<svg aria-hidden="true"><use href="#heart"/></svg>';
$('.filters').innerHTML=categories.map((name,i)=>`<button data-index="${i}">${name}</button>`).join('');
function render(){
 const count=$('#saved span');
 count.hidden=!favorites.size;
 count.textContent=favorites.size;
 document.querySelectorAll('.filters button').forEach((btn,i)=>btn.setAttribute('aria-pressed',group===i));
 let list=items.filter(x=>group===5?favorites.has(x.id):!group||x.group===group);
 const sort=$('select').value;
 if(sort!=='default')list.sort((a,b)=>(a.price-b.price)*(sort==='low'?1:-1));
 grid.innerHTML=list.map(x=>`<article data-id="${x.id}">
 <button class="card"><span class="pic"><img src="assets/p${x.photo}.jpg" alt="" loading="lazy"></span><b>${x.name}</b><span class="price">${money(x)}</span></button>
 <button class="like" aria-label="Избранное — ${x.name}" aria-pressed="${favorites.has(x.id)}">${icon}</button></article>`).join('')||'<p class="empty">Нажмите на сердечко у понравившейся броши, чтобы сохранить её здесь.</p>';
}
$('.filters').onclick=e=>{if(e.target.closest('button')){group=+e.target.closest('button').dataset.index;render()}};
$('#saved').onclick=()=>{group=5;render();$('#catalog').scrollIntoView();$('.filters button:last-child').focus({preventScroll:true})};
$('select').onchange=render;
grid.onclick=e=>{
 const article=e.target.closest('article');
 if(!article)return;
 const x=items.find(a=>a.id===+article.dataset.id);
 if(e.target.closest('.like')){
  favorites.has(x.id)?favorites.delete(x.id):favorites.add(x.id);
  try{localStorage.setItem('nastya-favs',JSON.stringify([...favorites]))}catch{}
  render();
  ($('[data-id="'+x.id+'"] .like')||$('.filters button:last-child')).focus({preventScroll:true});
  return;
 }
 $('#product').innerHTML=`<img src="assets/p${x.photo}.jpg" alt="Брошь «${x.name}»"><div><h2 id="name">${x.name}</h2><p class="price">${money(x)}</p><p>${x.info}</p><p>Уточните наличие и цену у Насти.</p><a class="btn" href="https://vk.me/broochesotnasty" target="_blank" rel="noopener"><svg><use href="#vk"/></svg>Написать в ВК</a><a href="https://vk.ru/product-218489760_${x.id}" target="_blank" rel="noopener">Карточка в ВК ↗</a></div>`;
 dialog.showModal();
};
$('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
render();

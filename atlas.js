/* Atlas, an offline-first catalog and interactive star chart. */
(function(host){
'use strict';
const M=Market,C=StarChart,{esc}=C,{locations}=M,{jobs}=ChartData;
const atlas=$('#atlas'),plot=$('#plot'),svg=$('#mapView'),pin=$('#pinInfo'),rows=$('#offerRows'),sheet=$('#sourceSheet');
const mobile=()=>mobileQuery.matches||innerWidth<720;
const active=()=>!atlas.hidden;
const icon=id=>'<svg aria-hidden="true"><use href="#ic-'+id+'"/></svg>';
const link=(url,txt)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(txt)+' ↗</a>';
const set=(q,s)=>$(q).textContent=s;
const money=x=>M.price(x)+' aUEC';
const getWiki=it=>'https://starcitizen.tools/'+encodeURIComponent(it.n.replaceAll(' ','_'));
const blank=()=>({x:0,y:0,z:1});
let info={loot:[]},item,offers=[],sector='',chosen=0,mode='shops',sort=0,view=blank(),frame=0,mapW=0,mapH=0,showRows=75;
let photoNo=0,slot=-1;
let found=[],current=0,painted=0,preview=0,changing=false;
const types={planet:'Планета',moon:'Спутник',station:'Станция',city:'Город',outpost:'Поселение',poi:'Объект'};
const dataSrc=['EverArk','CCU Ladder','UEX','UEX · обновлено','Citadel','VerseBase'];
const cargo=it=>it.k==='cargo'?' / SCU':'';
const targets=()=>mode==='loot'?info.loot:mode==='jobs'?missionTargets():offers;
function missionTargets(){
 const pts=new Map();
 for(const id of item.j){
  const [, , ,sys, , , ,regions]=jobs[id];
  for(const name of Acquisition.regionNames(regions)){
   const loc=Acquisition.byName[name];if(!sys.includes(C.points[loc].s))continue;
   if(!pts.has(loc))pts.set(loc,{loc,sys:C.points[loc].s,area:true,ids:[],shop:'Задания'});
   const marker=pts.get(loc);marker.ids.push(id);marker.shop='Задания в районе · '+marker.ids.length;
  }
 }
 if(item.w.length)for(const o of offers.filter(o=>o.type==='Обмен'))pts.set(o.loc,o);
 return Array.from(pts.values());
}
const lookupPlace=p=>M.places.find(a=>a.loc===p.id&&a.s===p.s);
const fromSys=n=>locations[n]?.[1];
const flag=f=>item.f.includes(f);
const where=o=>locations[o.loc][0];
const special=n=>n==='F7A Hornet Mk II'?'F7A Hornet Mk II Executive':n==='F8C Lightning'?'F8C Lightning Executive':'';
function below(loc,id){
 let p=C.points[loc];while(p){if(p.id===id)return true;p=C.bodies[p.parent]}
 return false;
}
function assetsIn(a){
 const info=[];
 for(const it of M.entries){
  for(const o of (it.f.includes('W')||it.f.includes('E')||it.k==='key'?M.offers(it):it.o)){
   if(fromSys(o.loc)===a.s&&(!a.loc||below(o.loc,a.loc)))info.push({...o,product:it});
  }
 }
 return info.sort((a,b)=>(a.price??1e14)-(b.price??1e14)||a.product.n.localeCompare(b.product.n));
}
function navigateTo(it){
 if(!it)return;
 const missionQuery=query.value.trim();
 hideSearch();closeMenu();query.blur();
 if(it.go!=null){query.value='';find.classList.remove('open');navigate(it.go);return}
 query.value=it.n;find.classList.add('open');show(it);
 const mq=M.norm(missionQuery);
 if(mq.length>=4&&it.tasks.includes(mq)&&!it.str.includes(mq)){
  switchMode('jobs');
  const relevant=Array.from(rows.querySelectorAll('.quest')).filter(el=>M.norm(el.textContent).includes(mq));
  for(const entry of relevant.reverse()){entry.classList.add('local');const intro=rows.querySelector('.questIntro');if(intro)intro.after(entry)}
 }
}
function rowText(it){
 if(it.go!=null)return 'Перейти';
 if(it.loc!=null)return it.s===it.n?'Карта':it.s;
 if(it.min)return 'от '+money(it.min)+cargo(it);
 if(it.f.includes('W'))return 'Обмен';
 if(it.f.includes('E'))return 'Награда';
 if(it.j.length||/[CS]/.test(it.f))return 'Чертёж';
 if(it.f.includes('L'))return 'Добыча';
 return it.f.includes('P')?'Концепт':it.extra?.method?Acquisition.describe(it).tag:'Нет цены';
}
function moreMatches(){
 if(painted>=found.length)return;
 let html='';const lim=min(painted+48,found.length);
 for(let i=painted;i<lim;i++){
  const it=found[i],ico=it.loc!=null?'orbit':it.go!=null?'next':'model';
  html+='<div role="option" class="result" id="option'+i+'" aria-selected="'+(i===current)+'" data-option="'+i+'">'+icon(ico)+'<span class="resultText">'+esc(it.n)+'<em>'+esc([M.labels[it.k],it.loc==null?it.m:''].filter(Boolean).join(' · '))+'</em></span><small class="'+(it.min?'priced':'')+'">'+esc(rowText(it))+'</small></div>';
 }
 list.insertAdjacentHTML('beforeend',html);painted=lim;
}
const touchSearch=()=>mobile()||matchMedia('(any-pointer: coarse)').matches||navigator.maxTouchPoints>0;
function fitSearch(){
 if(list.hidden)return;
 const viewport=window.visualViewport;
 const bottom=viewport?viewport.offsetTop+viewport.height:window.innerHeight;
 const top=find.getBoundingClientRect().bottom+10;
 list.style.setProperty('--available-search',max(96,Math.floor(bottom-top-15))+'px');
}
window.visualViewport?.addEventListener('resize',fitSearch);
window.visualViewport?.addEventListener('scroll',fitSearch);
window.addEventListener('resize',fitSearch);
function suggest(openFirst=false){
 clearTimeout(preview);const term=query.value.trim(),q=M.norm(term);current=painted=0;
 found=M.search(term,Infinity);
 if(q)for(const [n,kw,go] of topics)if(M.norm(n+' '+kw).includes(q)){
  const result={n,go,k:'lore',f:'',j:[]};
  if(go==='timer'&&['таймер','executive hangar','таймер executive hangar','timer'].includes(q))found.unshift(result);else found.push(result);
 }
 list.innerHTML=found.length?'<div class="resultNote">'+(q?'Найдено · '+M.price(found.length):'Быстрый доступ · '+M.price(M.entries.length)+' позиций в базе')+'</div>':'<div class="empty">Совпадений нет. Попробуй часть названия или производителя.</div>';
 moreMatches();
 if(!q)list.insertAdjacentHTML('beforeend','<button id="allItems" type="button">Весь каталог · '+M.price(M.entries.length)+icon('next')+'</button>');
 list.scrollTop=0;list.hidden=false;fitSearch();
 query.setAttribute('aria-expanded','true');find.classList.add('open');
 if(found.length)query.setAttribute('aria-activedescendant','option0');else query.removeAttribute('aria-activedescendant');
 if(openFirst&&!touchSearch()&&q.length>=3&&found.length&&found[0].go==null){
  preview=setTimeout(()=>{if(!list.hidden&&item!==found[current]&&found[current]?.go==null)show(found[current])},245);
 }
}
function hideSearch(){
 clearTimeout(preview);list.hidden=true;query.setAttribute('aria-expanded','false');query.removeAttribute('aria-activedescendant');find.classList.toggle('open',!!query.value);
}
function leave(){
 hideSearch();query.value='';query.blur();find.classList.remove('open');atlas.hidden=true;stage.classList.remove('charted');
 item=null;photoNo++;pin.hidden=true;closeMenu();touch=null;updateAudio();
}
host.Atlas={leave,active,hideSearch,open:name=>navigateTo(M.find(name)||M.places.find(a=>a.n===name))};
query.addEventListener('focus',()=>{closeMenu();suggest();if(query.value)query.select()});
query.addEventListener('click',()=>{if(list.hidden)suggest()});
query.addEventListener('input',e=>{if(!e.isComposing)suggest(true)});
query.addEventListener('search',()=>{
 if(!list.hidden&&query.value.trim()&&found[current])navigateTo(found[current]);
});
query.addEventListener('compositionend',()=>suggest(true));
query.addEventListener('keydown',e=>{
 if(e.isComposing)return;
 if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(list.hidden)leave();else{hideSearch();query.blur();if(active())query.value=item.n}return}
 if(e.key==='Tab'){hideSearch();return}
 if(!['ArrowDown','ArrowUp','Enter'].includes(e.key))return;
 e.preventDefault();e.stopPropagation();if(list.hidden)suggest();
 clearTimeout(preview);if(!found.length)return;
 if(e.key==='Enter'){navigateTo(found[current]);return}
 $('#option'+current)?.setAttribute('aria-selected','false');
 current=(current+(e.key==='ArrowDown'?1:-1)+found.length)%found.length;
 while(painted<=current)moreMatches();
 const op=$('#option'+current);op.setAttribute('aria-selected','true');op.scrollIntoView({block:'nearest'});
 query.setAttribute('aria-activedescendant',op.id);
 if(!touchSearch()&&query.value&&found[current].go==null)preview=setTimeout(()=>show(found[current]),240);
});
list.addEventListener('scroll',()=>{if(list.scrollTop+list.clientHeight>list.scrollHeight-95)moreMatches()});
list.addEventListener('click',e=>{if(e.target.closest('#allItems')){query.value='каталог';query.focus();suggest();query.select();return}
 const el=e.target.closest('[data-option]');if(el)navigateTo(found[+el.dataset.option])});
$('.clear').onclick=()=>{leave()};
$('#mobileLeave').onclick=$('#leaveMap').onclick=leave;
$('#whereGet').onclick=$('#openMap').onclick=()=>navigateTo(M.find(ships[selection].name)||M.find('350r'));
document.addEventListener('pointerdown',e=>{
 if(!find.contains(e.target)&&!list.hidden){hideSearch();if(active()){query.value=item.n;find.classList.add('open')}else if(!query.value)find.classList.remove('open')}
 if(!nav.hidden&&!nav.contains(e.target)&&!burger.contains(e.target)&&e.target!==scrim)closeMenu();
});
window.addEventListener('keydown',e=>{
 if(!active()||e.target===query||document.querySelector('dialog[open]'))return;
 if(e.key==='Escape'){if(!nav.hidden)closeMenu();else if(!list.hidden)hideSearch();else if(chosen)unpin();else if(sector&&item.loc==null)setSector('');else leave()}
 if(e.key==='/'){e.preventDefault();query.focus()}
});
function show(it){
 if(!it)return;
 if(zoom)expand(false);
 atlas.hidden=false;updateAudio();stage.classList.add('charted');closeMenu();item=it;atlas.scrollTop=0;
 offers=it.loc==null?M.offers(it):assetsIn(it);
 info=Acquisition.describe(it);
 mode=offers.length?'shops':info.loot.length?'loot':it.j.length||it.w.length?'jobs':'shops';sort=0;
 profile();
 setSector(it.loc!=null?it.s:'',it.loc||0,it.loc?2.45:1);
 resizeMap();
}
function profile(){
 const it=item,loc=it.loc!=null;$('.profile').classList.toggle('isLocation',loc);
 $('.profile').scrollTop=0;set('#itemGroup',M.labels[it.k]||'Каталог');set('#itemName',it.n);
 const p=loc?C.points[it.loc]:null;
 set('#itemMaker',loc?(p?[types[p.t],p.parent,p.s].filter(Boolean).join(' · '):'Звёздная система'):[it.m,it.c].filter(Boolean).join(' · '));
 for(const el of ['#turntable','.itemLinks'])$(el).hidden=loc;
 $('#photoState').textContent='';photoNo++;
 $('#traits').replaceChildren();$('#itemFoot').replaceChildren();
 if(loc){
  set('#priceCaption','Позиций в продаже');set('#priceMain',M.price(new Set(offers.filter(o=>o.price).map(o=>o.product.id)).size));
  set('#description',offers.length?'Выбери товар из списка, чтобы сравнить цены и способы получения во всех системах.':'В данном месте нет подтверждённых магазинов в текущей базе. Выбери другую точку на карте.');
  $('#itemFoot').innerHTML=link(getWiki(it),'Star Citizen Wiki');return;
 }
 slot=ships.findIndex(ship=>M.compact(ship.name)===it.key&&it.k==='v');
 $('#hangar').hidden=slot<0;
 loadPicture(it);
 const tags=[],desc=[];
 if(it.min)tags.push('Купить');
 if(flag('S'))tags.push('Стартовый чертёж');else if(flag('C')||it.j.length)tags.push('Крафт');
 if(info.loot.length)tags.push('<button data-loot>Добыча</button>');else if(flag('L'))tags.push('Добыча');
 if(info.tag&&!tags.join(' ').includes(info.tag))tags.push(info.tag);
 if(flag('W'))tags.push('Викело');if(flag('E'))tags.push('Executive');
 if(flag('P'))tags.push('Концепт');
 set('#priceCaption',it.min?(it.k==='cargo'?'Минимум за 1 SCU':'Минимальная цена'):'Покупка за aUEC');
 $('#priceMain').innerHTML=it.min?M.price(it.min)+' <small>aUEC</small>':'Нет цены';
 if(it.j.length||it.w.length)tags.push('<button data-jobs>Задания · '+(it.j.length+it.w.length)+'</button>');
 $('#traits').innerHTML=tags.map(s=>s.startsWith('<')?s:'<span>'+s+'</span>').join('');
 if(flag('W'))desc.push('Обмен у Викело через контракты. Пункты выдачи отмечены в Stanton. Проверь условия выбранного обмена.');
 if(flag('E'))desc.push('Случайная награда в одном из ангаров Executive в Pyro. Для доступа собери семь разных плат DCHS.');
 if(info.message)desc.push(info.message);
 if(flag('S'))desc.push('Стартовый чертёж доступен для изготовления.');
 else if(it.j.length)desc.push('В заданиях можно получить чертёж для изготовления предмета. Награда зависит от контракта.');
 else if(flag('C'))desc.push('Есть чертёж для изготовления. Подтверждённого задания в базе пока нет.');
 if(flag('L')&&!info.message)desc.push('Встречается в добыче. Конкретное место выпадения не подтверждено.');
 if(flag('P'))desc.push('Проект корабля. Доступность в игре не подтверждена.');
 if(!desc.length)desc.push(it.min?'Нажми на магазин, чтобы увидеть его расположение на карте.':'В этом срезе нет подтверждённой продажи или способа получения.');
 $('#description').innerHTML=esc(desc.join(' '))+(special(it.n)?'<div><button class="detailAction" data-variant>Версия Executive ↗</button></div>':'');
 if(flag('E'))$('#description').insertAdjacentHTML('beforeend','<div class="boards">'+Array.from({length:7},(_,i)=>'<button data-board="'+(i+1)+'">0'+(i+1)+'</button>').join('')+'</div>');
 $('#itemFoot').innerHTML=(it.extra?.slug?link('https://verse-base.com/items/'+it.extra.slug+'.html',it.extra.show3d?'3D на VerseBase':'На VerseBase'):'')+link(getWiki(it),'Star Citizen Wiki')+((flag('E')||it.extra?.method==='key')?link('https://starcitizen.tools/Guide:Executive_Hangars','Ангары Executive'):'');
 if(flag('E')||it.n.includes('Comp-Board')||it.n.includes('PYAM '))$('#itemFoot').insertAdjacentHTML('beforeend','<button class="timerInline" type="button">Таймер Executive Hangar ↗</button>');
}
$('#hangar').onclick=()=>{if(slot>=0){useShip(slot);navigate(0)}};
$('.profile').addEventListener('click',e=>{
 if(e.target.closest('.timerInline'))openPyamTimer();
 if(e.target.closest('[data-loot]')){if(sector)setSector('');switchMode('loot');onMobile('#vendors')}
 if(e.target.dataset.board)navigateTo(M.entries.find(r=>r.n.startsWith('DCHS-0'+e.target.dataset.board)));
 if(e.target.closest('[data-variant]'))navigateTo(M.find(special(item.n)));
 if(e.target.closest('[data-jobs]')){if(sector)setSector('');switchMode('jobs');onMobile('#vendors')}
});
function loadPicture(it){
 const ticket=photoNo,hint=$('#imageHint'),photo=$('#still'),open=$('#openStill'),view=$('#picture');
 open.hidden=view.hidden=true;hint.textContent='Поиск фотографии…';hint.hidden=false;photo.removeAttribute('src');
 Photos.get(it).then(url=>{
  if(ticket!==photoNo||item!==it)return;
  photo.alt=it.n;photo.src=url;
  hint.hidden=true;open.hidden=view.hidden=false;view.textContent='Увеличить';
  view.onclick=open.onclick=()=>Photos.zoom(url,it.n);
  const src=Photos.known[it.n]?.[0]&&url===galleryAssets[it.n]?Photos.known[it.n][0]:url;
  if(url===palatinoPic){photo.alt='Комплект Palatino Mark I';$('#photoState').textContent='На фото весь комплект Palatino Mark I'}
  else $('#photoState').innerHTML=link(src,new URL(src,location.href).hostname);
 }).catch(()=>{
  if(ticket!==photoNo||item!==it)return;
  hint.textContent='Точное фото не найдено';view.hidden=false;view.textContent='Повторить';
  view.onclick=()=>{photoNo++;loadPicture(it)};
  $('#photoState').innerHTML=link('https://www.google.com/search?tbm=isch&q='+encodeURIComponent('Star Citizen "'+it.n+'"'),'Найти фото');
 });
}
function switchMode(m){
 mode=m;chosen=0;view=blank();pin.hidden=true;renderList();redraw();
}
function priceBtn(o,i){
 const [n,s,b,t]=locations[o.loc],pt=C.points[o.loc],browse=!!o.product;
 const headline=browse?o.product.n:n,sub=[browse?n:'',o.shop,pt.tag||b,s].filter((v,i,a)=>v&&a.indexOf(v)===i).join(' · ');
 const extra=o.price?dataSrc[o.src]+' · '+(n.includes('Clearing')?'4.10.2':o.src===3?'онлайн':o.src===4?'за 1 SCU':'цена за единицу'):o.type==='Обмен'?'Сверь пункт сдачи с выбранным контрактом.':o.type==='Награда'?'Случайная награда · Pyro':'Contested Zones · Pyro';
 return '<button class="sell'+(!browse&&chosen===o.loc?' active':'')+'" data-vendor="'+i+'" data-id="'+o.loc+'"><i class="pin"></i><b>'+esc(headline)+'</b><strong>'+esc(o.price?money(o.price)+cargo(o.product||item):o.type)+'</strong><small>'+esc(sub)+'</small>'+(!browse&&chosen===o.loc?'<span class="shopText">'+esc(extra)+'</span>':'')+'</button>';
}
function questRow(id){
 const [title,type,contact,sys,rep,slug,section,regions,vurl]=jobs[id];
 const details=[sys||'Система не указана',contact||'Заказчик не указан',section||type].filter(Boolean).join(' · ');
 const places=Acquisition.regionNames(regions).filter(n=>sys.includes(C.bodies[n].s));
 const local=places.some(n=>C.bodies[n].id===chosen);
 return '<div class="quest'+(local?' local':'')+'"><b>'+esc(title)+'</b><p>'+esc(details)+(rep?'<br><span>Мин. ранг · '+esc(rep)+'</span>':'')+'</p>'+
 (places.length?'<div class="areaLinks">'+places.map(n=>'<button data-quest-pin="'+C.bodies[n].id+'">'+esc(n)+' ↗</button>').join('')+'</div>':M.systems.includes(sys)?'<button data-quest-sys="'+sys+'">Карта '+sys+' ↗</button>':'')+
 (slug?link('https://cculadder.com/missions/'+encodeURIComponent(slug)+'/','Условия'):'')+
 (vurl?link('https://verse-base.com/missionen/'+vurl+'.html','Регион'):'')+'</div>';
}
function exchangeRow(name){
 const parts=ChartData.trades[name];
 const needs=parts?.length?'<details><summary>Что принести · '+parts.length+'</summary>'+parts.map(([n,count])=>{
  const r=M.find(n);return '<div class="ingredient">'+(r?'<button data-component="'+r.id+'">'+esc(n)+'</button>':'<span>'+esc(n)+'</span>')+'<b>× '+esc(count)+'</b></div>';
 }).join('')+'</details>':'';
 return '<div class="quest"><b>'+esc(name)+'</b><p>Wikelo · Stanton</p>'+needs+link('https://everark-sc.com/en/wikelo','Условия обмена')+'</div>';
}
function lootRow(o){
 return '<button class="sell'+(chosen&&o.loc===chosen?' active':'')+'" data-area="'+o.loc+'" data-system="'+o.sys+'"><i class="pin"></i><b>'+esc(o.n)+'</b><strong>'+esc(o.sys)+'</strong><small>'+esc(o.shop)+'</small></button>';
}
let filtered=[];
function renderList(retain=false){
 if(!retain){rows.scrollTop=0;showRows=75}
 const scroll=rows.scrollTop;
 filtered=offers.filter(o=>!sector||fromSys(o.loc)===sector);
 if(sort===1)filtered.sort((a,b)=>(b.price??-1)-(a.price??-1));
 if(sort===2)filtered.sort((a,b)=>where(a).localeCompare(where(b))||a.shop.localeCompare(b.shop));
 const tasks=item.j.filter(i=>!sector||jobs[i][3].includes(sector));
 const trades=(!sector||sector==='Stanton')?item.w:[];
 const nq=tasks.length+trades.length,unknown=item.j.filter(i=>!jobs[i][3]).length;
 const scope=sector||'Все системы',browse=item.loc!=null;
 const drops=info.loot.filter(r=>!sector||r.sys===sector);
 $('#listLoot').hidden=!info.loot.length;
 $('#listLoot').setAttribute('aria-pressed',mode==='loot');
 $('#tabsOffer').classList.toggle('three',!!info.loot.length);
 $('#listSales').innerHTML=(browse?'Товары':item.f.match(/[WE]/)||item.k==='key'?'Где взять':'Магазины')+' <span>'+M.price(filtered.length)+'</span>';
 $('#listQuests').innerHTML='Задания <span>'+nq+'</span>';$('#listQuests').hidden=browse;
 $('#listSales').setAttribute('aria-pressed',mode==='shops');$('#listQuests').setAttribute('aria-pressed',mode==='jobs');
 set('#placeScope',scope);
 $('#sortOrder').hidden=mode!=='shops'||filtered.length<2;
 $('#sortOrder').innerHTML=['Дешевле','Дороже','По месту'][sort]+'<svg viewBox="0 0 20 20"><path d="M5 3v14m-3-3 3 3 3-3M15 17V3m-3 3 3-3 3 3"/></svg>';
 $('#sortOrder').title='Сменить сортировку';
 let html='';
 if(mode==='loot'){
  if(drops.length)html='<div class="note questIntro">Возможные места находок. Метка указывает район поиска. Выпадение зависит от сервера и события.</div>'+drops.map(lootRow).join('');
  else html='<p class="note">Здесь нет известных районов поиска.</p><button class="detailAction" data-all>Все системы</button>';
 }else if(mode==='shops'){
  if(filtered.length){
   html=filtered.slice(0,showRows).map(priceBtn).join('');
   if(filtered.length>showRows)html+='<button class="detailAction" data-more>Ещё '+min(75,filtered.length-showRows)+' из '+M.price(filtered.length-showRows)+'</button>';
  }else if(sector&&offers.length){
   html='<p class="note">Здесь нет предложений по выбранной позиции.</p><button class="detailAction" data-all>Все системы · '+M.price(offers.length)+'</button>';
  }else{
   html='<p class="note">Магазины с подтверждённой ценой не найдены.</p>';
   if(nq)html+='<button class="detailAction" data-tasks>Где взять задание</button>';
   if(special(item.n))html+='<button class="detailAction" data-special>Где получить Executive</button>';
   if(drops.length)html+='<button class="detailAction" data-drops>Где искать добычу</button>';
   else if(info.message)html+='<p class="note">'+esc(info.message)+'</p>';
   else if(flag('L'))html+='<p class="note">Предмет отмечен как добыча. Точной точки появления в базе нет.</p>';
   if(!browse&&!nq&&!special(item.n))html+=link(getWiki(item),'Проверить в Wiki');
  }
 }else{
  if(trades.length){
   html+='<div class="note questIntro"><strong>Обмен у Викело</strong><br>Открой mobiGlas (F1) → Contracts. Найди заказчика Wikelo и сверь требования и место сдачи. Состав обменов может измениться.</div>';
   for(const name of trades)html+=exchangeRow(name);
  }
  if(tasks.length){
   html+='<div class="note questIntro"><strong>Возможная награда — чертёж</strong><br>В указанной системе открой mobiGlas (F1) → Contracts. Ищи по разделу и заказчику. Если задания нет, проверь ранг и доступность на сервере.</div>';
   const local=missionTargets().find(o=>o.loc===chosen)?.ids||[];
   if(local.length)tasks.sort((a,b)=>Number(local.includes(b))-Number(local.includes(a)));
   html+=tasks.map(questRow).join('');
  }
  if(!nq)html+='<p class="note">'+(sector?'В этой системе подтверждённых заданий по позиции нет.':'Для этой позиции в базе нет подтверждённых заданий.')+'</p>';
  if(sector&&unknown)html+='<p class="note">Без указанной системы · '+unknown+'. Видны в общем списке.</p>';
  if(sector&&nq<item.j.length+item.w.length)html+='<button class="detailAction" data-all>Все задания · '+(item.j.length+item.w.length)+'</button>';
  if(!nq&&!sector)html+=link('https://cculadder.com/missions/','Каталог контрактов');
 }
 rows.innerHTML=html;rows.scrollTop=scroll;
 if(chosen&&!browse&&mode!=='jobs'){
  const first=rows.querySelector('.active');if(first&&!mobile())rows.scrollTop=first.getBoundingClientRect().top-rows.getBoundingClientRect().top+rows.scrollTop;
 }
}
function onMobile(target){
 if(mobile())requestAnimationFrame(()=>$(target).scrollIntoView({block:'start',behavior:reduced.matches?'auto':'smooth'}));
}
$('#listLoot').onclick=()=>switchMode('loot');
$('#listSales').onclick=()=>switchMode('shops');
$('#listQuests').onclick=()=>switchMode('jobs');
$('#sortOrder').onclick=()=>{sort=(sort+1)%3;renderList()};
rows.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.vendor!=null){
  const o=filtered[+d.vendor];
  if(o.product){navigateTo(o.product);setSector(fromSys(o.loc),o.loc,2.25);return}
  setSector(fromSys(o.loc),o.loc,sector===fromSys(o.loc)?max(2.2,view.z):2.2);onMobile('#skyMap');
 }
 if('area' in d){setSector(d.system,+d.area,2.1);onMobile('#skyMap')}
 if('drops' in d)switchMode('loot');
 if('component' in d)navigateTo(M.entries[+d.component]);
 if('questPin' in d){const pt=C.points[+d.questPin];setSector(pt.s,pt.id,2.2);onMobile('#skyMap')}
 if('all' in d)setSector('');
 if('more' in d){showRows+=75;renderList(true)}
 if('tasks' in d)switchMode('jobs');
 if('special' in d)navigateTo(M.find(special(item.n)));
 if(d.questSys){setSector(d.questSys);onMobile('#skyMap')}
});
function resizeMap(){
 if(!active())return;
 const w=innerWidth,h=innerHeight;
 if(mapW!==w||mapH!==h){
  $('#atlasStars').innerHTML='<svg viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="xMidYMid slice">'+C.space(w,h)+'</svg>';mapW=w;mapH=h;
 }
 redraw();
}
function redraw(){
 if(frame)return;frame=requestAnimationFrame(()=>{
  frame=0;if(!active())return;
  const w=plot.clientWidth,h=plot.clientHeight;if(!w||!h)return;
  svg.setAttribute('viewBox','0 0 '+w+' '+h);
  const points=targets();
  svg.innerHTML=sector?C.draw(w,h,sector,view,points,chosen):C.overview(w,h,points,mode==='jobs'?item.j:[]);
  $('#minus').disabled=!sector;$('#plus').disabled=view.z>=12.995;
  const marked=points.some(o=>(o.sys||fromSys(o.loc))===sector&&o.loc);
  set('#tipMap',!sector?(mobile()?'Коснись звезды':'Выбери систему на карте'):(marked?(mode==='jobs'?'Районы заданий':mode==='loot'?'Районы поиска':'Оранжевые метки · где взять'):'Перемещай карту')+'  ·  ×'+view.z.toFixed(1));
 });
}
function setSector(s='',id=0,z=1){
 const p=C.points[id];
 if((s!==sector||id!==chosen)&&!reduced.matches&&active())svg.animate([{opacity:.34,transform:'scale(.96)'},{opacity:1,transform:'scale(1)'}],{duration:270,easing:'ease-out'});
 sector=s;chosen=id;view=p?{x:p.x,y:p.y,z}:blank();
 all('#viewTabs button').forEach(el=>el.setAttribute('aria-current',el.dataset.sector===s));
 if(p)describePin(p);else pin.hidden=true;
 renderList();redraw();
}
function unpin(){chosen=0;pin.hidden=true;renderList();redraw()}
function describePin(p){
 const sales=targets().filter(o=>below(o.loc,p.id)),here=sales.filter(o=>o.loc===p.id);
 const cheapest=sales.filter(o=>o.price).sort((a,b)=>a.price-b.price)[0];
 const msg=here[0]?.area?here[0].shop:sales.length?(here.length&&item.loc==null?here[0].shop+(here[0].price?' · '+money(here[0].price)+cargo(item):' · '+here[0].type):(mode==='shops'?'Предложений · ':'Районов · ')+M.price(sales.length)+(cheapest?' · от '+money(cheapest.price):'')):'Нет предложений по выборке';
 pin.innerHTML='<button class="dismiss" aria-label="Закрыть метку">'+icon('close')+'</button><b>'+esc(p.n)+'</b><p>'+esc([types[p.t],p.tag,p.parent,p.s].filter((s,i,a)=>s&&a.indexOf(s)===i).join(' · '))+'</p><p>'+esc(msg)+'</p>'+
 (p.id!==item.loc&&lookupPlace(p)&&p.t!=='poi'?'<button class="toLocation">Ассортимент локации ↗</button>':'');
 pin.hidden=false;
}
pin.onclick=e=>{
 if(e.target.closest('.dismiss'))unpin();
 if(e.target.closest('.toLocation'))navigateTo(lookupPlace(C.points[chosen]));
};
function pickPin(id){
 const p=C.points[id];if(!p)return;
 if(mode==='shops'&&offers.some(o=>o.loc===id))sort=0;
 setSector(p.s,id,max(view.z,p.r?2.45:1.75));
}
function changeZoom(f,x=plot.clientWidth/2,y=plot.clientHeight/2){
 const w=plot.clientWidth,h=plot.clientHeight;
 if(!sector){
  if(f>1){
   const list=C.layout(w,h),dist=a=>Math.hypot(a.x-x,a.y-y);
   const closest=list.sort((a,b)=>dist(a)-dist(b))[0].s;
   const prim=targets()[0];
   const best=prim?(prim.sys||fromSys(prim.loc)):'Stanton';
   setSector(x===w/2&&y===h/2?best:closest);
  }return;
 }
 if(view.z<=1.001&&f<1){setSector('');return}
 let z=clamp(view.z*f,1,13),scale=C.scale(w,h,view.z);
 view.x=clamp(view.x+(x-w/2)*(1-view.z/z)/scale,-555,555);
 view.y=clamp(view.y+(y-h/2)*(1-view.z/z)/scale,-490,490);view.z=z;
 if(z===1){view=blank();if(chosen)unpin()}
 redraw();
}
all('#viewTabs button').forEach(b=>b.onclick=()=>setSector(b.dataset.sector));
$('#minus').onclick=()=>changeZoom(1/1.53);
$('#plus').onclick=()=>changeZoom(1.53);
$('#recenter').onclick=()=>setSector(sector);
const cursors=new Map();
let shift=null,dist=0;
function spacing(){let [a,b]=cursors.values();return Math.hypot(a.x-b.x,a.y-b.y)}
plot.onpointerdown=e=>{
 if(pin.contains(e.target)||e.button!==0)return;
 const el=e.target.closest('[data-sun],[data-pin]');
 plot.setPointerCapture(e.pointerId);
 cursors.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(cursors.size===1){shift={x:e.clientX,y:e.clientY,X:view.x,Y:view.y,s:el?.dataset.sun,id:+el?.dataset.pin,move:false}}
 else {shift=null;dist=spacing()}
};
plot.onpointermove=e=>{
 if(!cursors.has(e.pointerId))return;
 cursors.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(cursors.size>=2){
  const d=spacing(),[a,b]=cursors.values(),r=plot.getBoundingClientRect();
  if(d>2&&dist>2)changeZoom(d/dist,(a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top);
  dist=d;return;
 }
 if(!shift)return;
 const dx=e.clientX-shift.x,dy=e.clientY-shift.y;
 if(Math.hypot(dx,dy)>5)shift.move=true;
 if(shift.move&&sector){
  const k=C.scale(plot.clientWidth,plot.clientHeight,view.z);
  view.x=clamp(shift.X-dx/k,-555,555);view.y=clamp(shift.Y-dy/k,-490,490);redraw();
 }
};
plot.onpointerup=e=>{
 if(!cursors.has(e.pointerId))return;cursors.delete(e.pointerId);
 if(shift&&!shift.move){
  if(shift.s)setSector(shift.s);
  else if(shift.id)pickPin(shift.id);
  else if(chosen)unpin();
 }
 shift=null;
};
plot.onpointercancel=plot.onlostpointercapture=e=>{cursors.delete(e.pointerId);if(!cursors.size)shift=null};
plot.addEventListener('wheel',e=>{
 e.preventDefault();e.stopPropagation();
 const r=plot.getBoundingClientRect();
 changeZoom(Math.exp(clamp(-e.deltaY*(e.deltaMode?.046:.0019),-.58,.58)),e.clientX-r.left,e.clientY-r.top);
},{passive:false});
plot.onkeydown=e=>{
 const k=e.key;if(k==='+'||k==='='||k==='-'){e.preventDefault();changeZoom(k==='-'?.77:1.3);return}
 if(!k.startsWith('Arrow')||!sector)return;
 e.preventDefault();view.x=clamp(view.x+((k==='ArrowRight')-(k==='ArrowLeft'))*65/view.z,-555,555);
 view.y=clamp(view.y+((k==='ArrowDown')-(k==='ArrowUp'))*65/view.z,-490,490);redraw();
};
if(window.ResizeObserver)new ResizeObserver(resizeMap).observe(plot);
window.addEventListener('resize',resizeMap);
$('#sources').onclick=()=>{
 const prices=M.entries.filter(x=>x.min).length,vehicles=M.entries.filter(x=>x.k==='v').length;
 set('#snapshotInfo','Срез Alpha 4.10.3 с отдельными данными 4.10 и 4.10.2. Всего позиций — '+M.price(M.entries.length)+'. Из них '+vehicles+' варианта кораблей и наземной техники. Известны цены для '+M.price(prices)+' позиций. База неполная.');
 sheet.showModal();
};
$('#reloadMarket').onclick=async()=>{
 $('#reloadMarket').disabled=true;set('#refreshState','Проверяю прайсы UEX…');
 try{
  const {count,partial}=await M.refresh();
  set('#refreshState',(partial?'Частичное обновление. ':'')+'Обработано позиций · '+M.price(count)+'. Остальные цены сохранены.');
  set('#patchMark','UEX + 4.10.3');if(item)show(item);
 }catch{set('#refreshState','UEX сейчас недоступна. Сохранил прежние цены.')}
 finally{$('#reloadMarket').disabled=false}
};
})(window);

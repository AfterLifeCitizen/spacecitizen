/* Acquisition sources. A planet marker represents a type of site, not a guaranteed spawn. */
(function(host){
const P=StarChart.points, byName=Object.fromEntries(Object.values(P).map(p=>[p.n,p.id]));
const places={'Distribution centres':'Распределительные центры','ASD research facilities':'Исследовательские комплексы ASD','Bunkers':'Бункеры','Security Post Kareah':'Security Post Kareah','Forward operating bases':'Передовые базы','Drug labs':'Нелегальные лаборатории','Junk sites':'Свалки','Siege of Orison (event)':'Событие Siege of Orison','ASD labs':'Лаборатории ASD','Boarded ships (missions)':'Корабли по заданию','Wrecks and crash sites':'Обломки и места крушений','Outlaw station':'Станция вне закона','Outposts':'Аванпосты','Abandoned outposts':'Заброшенные аванпосты','Caves':'Пещеры','Asteroid bases':'Астероидные базы','Klescher prison (stashes)':'Тайники в тюрьме Klescher','Platforms above Orison (event)':'Платформы Орисона во время события','Contested Zones':'Спорные зоны станций','Rest stops':'Перевалочные станции'};
const regions={'Region A':['Pyro I','Monox'],'Region B':['Bloom'],'Region C':['Pyro IV','Pyro V'],'Region D':['Terminus']};
function regionNames(tags=[]){return [...new Set(tags.flatMap(z=>regions[z]||[z]))].filter(n=>byName[n])}
const method={
 account:['В ангаре','Предмет привязан к аккаунту. Проверь раздел My Hangar в профиле RSI.'],
 merc:['Добыча','Встречается у наёмников NPC. Фиксированная точка в базе не указана.'],
 dc:['Добыча','Ищи в распределительных центрах на Hurston и microTech.'],
 concierge:['Награда','Награда программы Concierge, привязанная к аккаунту.'],
 promo:['Промо','Специальное издание. Подтверждённого способа получить его сейчас в игре нет.'],
 event:['Событие','Награда события. Даты его возвращения в базе нет.'],
 notloot:['Нет добычи','В таблице добычи предмет не значится.'],
 twitch:['Twitch Drops','Награда кампании Twitch Drops. Текущая доступность не подтверждена.'],
 ref:['Награда','Предмет из реферальной программы. Кампания могла завершиться.'],
 wikelo:['Викело','Указан в наградах Викело. Точное название контракта не подтверждено.'],
 subscriber:['Подписка','Предмет из набора Subscriber Flair.'],
 kareah:['Добыча','Ищи на станции Security Post Kareah у спутника Cellin.'],
 cz:['Добыча','Встречается в Contested Zones системы Pyro. Станции отмечены как возможные районы поиска.'],
 asd:['Добыча','Ищи в лабораториях ASD в системе Pyro.'],
 asd2:['Добыча','Встречается в исследовательских комплексах ASD в Stanton.'],
 bases:['Добыча','Встречается на астероидных базах. Уточнения по отдельным базам отсутствуют.'],
 goblin:['Событие','Награда Goblin Gathering. Проверь сроки проведения события.'],
 luminalia:['Событие','Награда праздника Luminalia. Набор подарков меняется каждый год.'],
 foxwell:['Добыча','Встречается у патрулей Foxwell Security.'],
 security:['Добыча','Встречается у элитных сотрудников корпоративной охраны.'],
 crusader:['Добыча','Встречается у сотрудников Crusader Security.'],
 locker:['Добыча','Ищи в гражданских раздевалках.'],
 clean:['Награда','Награда Clean Air. Текущая доступность не подтверждена.'],
 xeno:['Событие','Встречался во время события XenoThreat. Доступность зависит от события.'],
 built:['В комплекте','Устанавливается в базовой комплектации.'],
 overdrive:['Архив событий','В 2024 году за прохождение Overdrive Initiative выдавали улучшение до F7A Mk II. Новый запуск события не подтверждён.'],
 key:['Получение','']
};
function describe(it){
 const info=it.extra||{},k=info.method;
 let [tag='',message='']=method[k]||[];
 if(k==='built')message='Штатный компонент техники '+info.factory+'. Возможность снять его отдельно не подтверждена.';
 let areas=info.loot||[];
 if(!areas.length){
  if(k==='dc')areas=[['Distribution centres','Stanton',['Hurston','microTech']]];
  if(k==='cz')areas=[['Contested Zones','Pyro',['Checkmate Station','Orbituary','Ruin Station']]];
  if(k==='kareah')areas=[['Security Post Kareah','Stanton',['Security Post Kareah']]];
  if(k==='asd')areas=[['ASD labs','Pyro',['Pyro I','Pyro IV']]];
  if(k==='asd2')areas=[['ASD research facilities','Stanton',['Arial','Aberdeen','Magda','Ita','Cellin','Daymar','Yela','Lyria','Wala','Calliope','Clio','Euterpe']]];
 }
 if(k==='key'){
  message=it.n.includes('Comp-Board')?'Плата для ангаров Executive. Ищи принтер в указанной зоне на станции.':it.n.startsWith('OLP')?'Карта орбитальной лазерной платформы. Для ангаров Executive нужна другая карта — PYAM Supervisor.':it.n.startsWith('PYAM Supervisor')?'Красная карта. Печатается на одной из двух станций на орбите Bloom.':it.n.startsWith('PYAM Security')?'Синяя карта. Печатается в спорных зонах Checkmate и Orbituary.':'Ищи принтер карты в Ghost Arena на Ruin Station.';
 }
 const grouped=new Map();
 for(let [key,sys,bodies] of areas){
  if(key==='Security Post Kareah')bodies=['Security Post Kareah'];
  if(key==='Contested Zones'&&sys==='Pyro')bodies=['Checkmate Station','Orbituary','Ruin Station'];
  for(const name of bodies){
   const loc=byName[name]||0,n=loc?name:'Космос · '+sys;
   const code=sys+n;
   if(!grouped.has(code))grouped.set(code,{loc,sys,n,reasons:[],area:true});
   const ob=grouped.get(code);
   if(!ob.reasons.includes(places[key]||key))ob.reasons.push(places[key]||key);
   ob.shop=ob.reasons.join(' · ');
  }
 }
 if(info.loot?.length)message='На вкладке «Добыча» показаны районы поиска. Содержимое контейнеров меняется.';
 return {tag,message,loot:[...grouped.values()]};
}
host.Acquisition={describe,regionNames,byName};
})(window);

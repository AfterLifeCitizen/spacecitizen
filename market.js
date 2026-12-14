/* Offline index and optional live UEX overlays. No search terms sent to UEX. */
(function(host){
'use strict';
const db=ChartData, locations=db.locations;
const labels={v:'Корабли и техника',g0:'Личное снаряжение',g5:'Боеприпасы',g6:'Обвесы',g7:'Шлемы',g8:'Броня',g9:'Скафандры',g10:'Рюкзаки',g11:'Одежда',g12:'Медицина',g13:'Еда и напитки',g14:'Инструменты',c0:'Корабельные системы',c5:'Турели',c6:'Крепления',c7:'Ракеты',c8:'Бомбы',c9:'Подвесы',c10:'Генераторы щита',c11:'Реакторы',c12:'Охладители',c13:'Квантовые двигатели',c14:'Модули перехода',c15:'Радары',c16:'Системы защиты',c17:'Добыча ресурсов',c18:'Утилизация',c19:'Оборудование',c20:'Баки',c21:'Жизнеобеспечение',misc:'Предметы',box:'Контейнеры',paint:'Раскраски',decor:'Интерьер',blade:'Бортовые компьютеры',loc:'Локации',sys:'Система',planet:'Небесное тело',lore:'Полёт'};
const category={v:'пилот корабль корабли техника шаттл космолет транспорт ship fighter vehicle',g0:'оружие fps пушка',g5:'патроны батарея боезапас магазин',g6:'модули насадки крепление прицел',g7:'шлем каска',g8:'броня бронь доспехи сет',g9:'поддевка комбинезон скафандр',g10:'рюкзак сумка',g11:'одежда куртка',g12:'аптечка медицина лечение',g13:'еда вода',g14:'мультитул инструмент',c10:'щит щиты шилд',c11:'электростанция реактор генератор power',c12:'кулер радиатор',c13:'квант движок квантовый двигатель прыжковый двигатель квантовый привод quantum drive qd',c17:'майнинг шахтер',c18:'утилизация сальваж salvaging',box:'коробка ящик контейнер хранение карго cargo сторалл сторал сторолл стор олл scu box',blade:'авионика блейд'};
const alias={atzkav:'атзкав атцкав ацкав атзкаф азкав ацкаф атзкавская электронная lbco',yubarev:'юбарев юбарёв юбарь',gladius:'гладиус гладиусс',sabre:'сабр сейбр сэйбр',hornet:'хорнет хорнэт',f7a:'ф7а',f7c:'ф7с',mk:'мк',aegis:'эгис аегис',anvil:'анвил',spirit:'спирит',clash:'клэш клеш клаш',guardian:'гардиан гвардиан',avenger:'авенджер',carrack:'каррак карак',titan:'титан',cutlass:'катласс катлас',black:'блэк черный',corsair:'корсар',andromeda:'андромеда',perseus:'персей',syulen:'сюлен суен суйлен',starlancer:'старлансер',zeus:'зевс',vulture:'вальчер вулчер',drake:'дрейк',morozov:'морозов','350r':'350р',pisces:'писцес',crusader:'крусейдер крузейдер',polaris:'поларис',reclaimer:'реклеймер',mustang:'мустанг',orion:'орион',mercury:'меркурий',starfarer:'старфарер',mole:'мол моул',starfighter:'истребитель',nomad:'номад',valor:'валор',medpen:'медпен шприц',maxlift:'макслифт трактор',microtech:'микротек микротех',stanton:'стантон стентон',pyro:'пиро пайро',nyx:'никс нюкс',lorville:'лорвиль',orison:'орисон',levski:'левски',bloom:'блум',checkmate:'чекмейт чекмэйт',ruin:'руин',orbituary:'орбитуари',arccorp:'аркорп арккорп',hurston:'хёрстон херстон',helmet:'шлем',sniper:'снайпер снайперская снайперка',rifle:'винтовка',pistol:'пистолет',arms:'руки наручи',legs:'ноги',core:'торс грудь нагрудник',light:'легкий легкая',medium:'средний средняя',heavy:'тяжелый тяжелая',armour:'броня',tool:'тул',multi:'мульти',bolt:'болт',suit:'костюм',tractor:'тракторный луч гравилуч',executive:'экзекьютив exec',vanguard:'вангард',890:'890j'};
Object.assign(labels,{key:'Ключи и платы',cargo:'Товары и ресурсы'});
Object.assign(category,{key:'ключ карта ключ карта доступа ключкарта пропуск плата ключи',cargo:'сырье материал товар ресурсы руда торговля карго сцю',paint:'скин ливрея раскраска краска',decor:'сувенир украшения декор'});
Object.assign(alias,{constellation:'констелейшен конни констеллейшн',taurus:'таурус',phoenix:'феникс',aquila:'аквила',super:'супер',raven:'рейвен',pyam:'пиам пайам пиэм пям',supervisor:'супервайзер красная',security:'секьюрити синяя безопасность',olp:'олп',crypt:'крипт',comp:'комп',board:'плата',gold:'золото золотой',titanium:'титан',copper:'медь',steel:'сталь',iron:'железо',aluminum:'алюминий',agricium:'агрициум',quantanium:'квантаний',diamond:'алмаз',remnant:'остатки',livery:'скин',morozov:'морозов',dchs:'дчс',kareah:'карея',combat:'боевой',aril:'арил',armor:'броня',yubarev:'юбарев юбарёв юбарь юбарев',yela:'йела ела',cruz:'круз',gladius:'гладиус гладиусс гладиас',cutlass:'катласс катлас кутласс',crusader:'крусейдер крузейдер крусадер',guardian:'гардиан гвардиан гуардиан',new:'нью',babbage:'бэббидж бебидж баббидж беббидж'});
Object.assign(alias,{galaxy:'галакси гэлакси галактика',atls:'атлас атлс',rcmbnt:'рекомбинант',scorpius:'скорпиус скорпион',rsi:'рси',everus:'эверус эверос',harbor:'харбор',baijini:'байджини',grimhex:'гримхекс грим хекс',nyx:'никс нюкс',daymar:'деймар дэймар',wala:'вала',lyria:'лирия',covalex:'ковалекс',levski:'левски',magnus:'магнус',idris:'идрис',ironclad:'айронклад айронклед',javelin:'джавелин',apollo:'аполло',kraken:'кракен',asgard:'асгард',hull:'халл',reliant:'релиант',aurora:'аврора аурора',m50:'м50',arrow:'эрроу арроу',buccaneer:'баканир буканир',artemis:'артемис',klescher:'клешер',raven:'рейвен',phoenix:'феникс',sabre:'сабр сейбр сэйбр сабре',quantainium:'квантаний квантаниум квантаиний',reclaimer:'реклеймер риклеймер',warden:'варден',eclipse:'эклипс',mercenary:'наемник',shubin:'шубин',lorville:'лорвиль лорвилль',parallax:'параллакс',pyro:'пиро пайро пиро',pisces:'писцес писес',patch:'патч',fighter:'истребитель',ruin:'руин руины',orbituary:'орбитуари орбитуарий'});
Object.assign(alias,{orbituary:'орбитури орбитуари орбитуарий орбитуэри',palatino:'палатино'});
const norm=s=>String(s||'').toLowerCase().replace(/ё/g,'е').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zа-я0-9+]+/g,' ').trim();
const compact=s=>norm(s).replaceAll(' ','');
const entries=[],places=[],index=new Map,systems=['Stanton','Pyro','Nyx'],fmt=new Intl.NumberFormat('ru-RU');
const price=n=>fmt.format(n);
function build(it){
 const name=norm(it.n);let words=new Set(norm([it.n,it.m,it.c].join(' ')).split(' '));
 let a=[...words].map(v=>alias[v]||'').join(' ');
 if(/^palatino .*mark i$/.test(name))a+=' prototype mk 1 mk1 прототип мк1 мк 1 броня пилота комплект';
 if(name.startsWith('dchs'))a+=' дчс компборд плата '+Number(name.slice(5,7));
 if(name.includes('mk iv'))a+=' мк4 mk4';
 if(it.k==='key'&&name.includes('pyam supervisor'))a+=' редка красная ключ карта супервизор';
 if(it.extra?.alias)a+=' '+it.extra.alias;
 if(it.k==='cargo'&&name.includes('recycled material composite'))a+=' rmc рмц рмк';
 if(name.includes('mk ii'))a+=' mk2 мк2 мк ii mk 2 мк 2';
 if(name.includes('pyro ryt'))a+=' мультитул мультиинструмент';
 if(name.includes('f7a')&&name.includes('mk ii'))a+=' f7a mk ii f7a mk2 f7amkii';
 if(it.f.includes('W'))a+=' wikelo викело уикело';
 if(it.f.includes('E'))a+=' executive pyam exec экзекьютив';
 if(it.k==='v'&&/combat/i.test(it.c))a+=' истребитель';
 if(it.k==='box'&&name.includes('1 8'))a+=' маленькая коробка 1/8 ску';
 it.t=name;it.key=compact(name);it.alt=norm(a);it.str=norm([name,it.key,it.m,it.c,labels[it.k],category[it.k],a].join(' '));
 it.tasks=norm(it.j.flatMap(id=>[db.jobs[id][0],db.jobs[id][2]]).concat(it.w).join(' '));
 it.min=it.o.length?Math.min(...it.o.map(v=>v.price)):0;
 return it;
}
function add([n,k,m,c,f,p,j=[],w=[],bc=0,extra={}]){
 const o=[];for(let i=0;i<p.length;i+=3){let [loc,shop]=db.shops[p[i]];o.push({loc,shop,price:p[i+1],src:p[i+2]})}
 const it=build({n,k,m,c,f,o,j,w,bc,extra,id:entries.length});
 index.set((k==='v'?'v':'i')+it.key,it);entries.push(it);return it;
}
db.rows.forEach(add);
const find=n=>entries.find(r=>r.n===n||r.extra.alias===n);
function waypoint(n,k,m,s,loc,c=''){
 const it=build({n,k,m,s,loc,c,f:'',o:[],j:[],w:[],id:'loc'+loc+s});places.push(it);
}
for(const s of systems)waypoint(s,'sys','Звёздная система',s,0,'система');
for(const [id,[n,s,b,t]] of Object.entries(locations))waypoint(n,'loc',[b,s].filter(Boolean).join(' · '),s,+id,[t,t==='Station'?'станция':t==='City'?'город':'аванпост',id==='23'?'грим хекс':'' ].join(' '));
function edit(a,b){if(Math.abs(a.length-b.length)>1)return false;let i=0,j=0,d=0;
 while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++d>1)return false;if(a.length>=b.length)i++;if(b.length>=a.length)j++}return d+a.length-i+b.length-j<=1}
function search(str,limit=28){
 let q=norm(str).replace(/^(?:где (?:купить|наити|получить|взять)|(?:как|где) достать|как получить|сколько стоит|цена) /,'').replace(/снаиперск(ую|ои)/g,'снаиперская').replace(/винтовк(у|и|ои)/g,'винтовка'),x=compact(q),tok=q.split(' '),rank=[];
 if(['все','каталог','все вещи','все предметы'].includes(q))return entries.slice().sort((a,b)=>a.n.localeCompare(b.n));
 if(!q)return ['Atzkav Sniper Rifle','Gladius','F7A Hornet Mk II Executive','Stor*All 1 SCU Self-Storage Container','Clash Core','MedPen (Hemozal)'].map(find).filter(Boolean);
 function score(it){
  let r=0;
  if(it.t===q||it.key===x||(it.extra?.alias&&compact(it.extra.alias)===x))r=1010;
  else if(alias[it.t]&&norm(alias[it.t]).split(' ').includes(q))r=988;
  else if(it.key.startsWith(x))r=718;
  else if(it.alt.split(' ').includes(q))r=650;
  else if(it.key.includes(x))r=607;
  else if(tok.every(w=>it.str.includes(w)))r=490;
  else if(q.length>=4&&it.tasks.includes(q))r=375;
  else if(q==='добыча'&&it.f.includes('L'))r=370;
  else if((q==='крафт'||q==='чертеж')&&/[CS]/.test(it.f))r=372;
  else if((q==='задания'||q==='квесты')&&it.tasks)r=370;
  else return;
  if(it.loc!=null&&norm(alias[it.t]).includes(q))r+=216;
  if(it.k==='v')r+=9;
  if(it.k==='cargo'&&it.min&&it.alt.split(' ').includes(q))r+=12;
  if(it.min)r+=27;
  if(it.f.includes('P'))r-=23;
  if(it.k==='g5'&&!/magazine|ammo|battery|патрон|батаре|магазин/.test(q))r-=58;
  if(it.n==='Atzkav Sniper Rifle'&&/атзкав|ацкав|атцкав|atzkav/.test(q))r+=80;
  if(it.n==='F7A Hornet Mk II'&&['f7a','хорнет','hornet','ф7а','f7a mk2','f7a mk ii'].includes(q))r+=167;
  if(it.n==='Stor*All 1 SCU Self-Storage Container'&&['ящик 1','контейнер 1','1 scu'].includes(q))r+=64;
  rank.push([r-it.t.length*.45,it]);
 }
 entries.forEach(score);places.forEach(score);
 if(!rank.length&&x.length>3&&x.length<35)for(let it of entries)if(edit(x,it.key)||edit(x,it.t.split(' ')[0]))rank.push([it.min?38-it.t.length:-it.t.length,it]);
 rank.sort((a,b)=>b[0]-a[0]||a[1].n.localeCompare(b[1].n));
 const result=rank.slice(0,limit).map(r=>r[1]);result.total=rank.length;return result;
}
function offers(it){
 const list=it.o.slice();
 if(it.extra?.method==='key'){
  const board=it.n.match(/^DCHS-0([1-7])/);
  const pts=board?[[0,45,45,45,51,55,55,51][+board[1]]]:it.n.startsWith('PYAM Supervisor')?[98,99]:it.n.startsWith('PYAM Security')?[45,51]:it.n.startsWith('OLP')?[]:[55];
  for(let loc of pts)list.push({loc,shop:board?(loc===55?'The Vault':'Contested Zone'):loc===55?'Ghost Arena':'Принтер карт',type:board?'Плата':'Ключ-карта'});
 }
 if(it.f.includes('E'))list.push({loc:96,shop:'Executive Hangar',type:'Награда'});
 if(it.f.includes('W'))for(let loc of [93,94,95])list.push({loc,shop:'Wikelo Emporium',type:'Обмен'});
 return list.sort((a,b)=>(a.price??1e14)-(b.price??1e14)||a.loc-b.loc||a.shop.localeCompare(b.shop));
}
const short={'checkmate':45,'grimhex':23,'seraphim':37,'starlightservice':57,'equipmentcontestedzonecheckmate':45,'orisongeneralhospital':12,'crusaderdiscoverycenterrefreshments':12};
for(const [id,[n]] of Object.entries(locations)){short[compact(n)]=+id;if(/^[A-Z]{3}-L/.test(n))short[compact(n.slice(0,6))]=+id}
function merge(rows){
 let changed=new Set;
 for(let [n,v,s,amount] of rows){
  if(typeof s!=='string'||typeof n!=='string'||!Number.isFinite(amount)||amount<=0)continue;
  const suffix=s.split(' - ').at(-1),loc=short[compact(suffix)]||short[compact(suffix.replace(/ [(](Stanton|Nyx|Pyro)[)]$/i,''))];
  if(!loc)continue;
  const shop=suffix===s?s:s.slice(0,-suffix.length-3);
  if(v)n=n.replace(/^(Aegis( Dynamics)?|Origin( Jumpworks)?|Anvil( Aerospace)?|Tumbril|Drake( Interplanetary)?|RSI|Crusader( Industries)?|Greycat( Industrial)?|C\.O\.|Mirai|MISC|Gatac|Aopoa|Esperia|Banu|Argo|Grey's Market|Kruger)\s+/i,'');
  if(v)n=n.replace(/^Constellation (?!Mk )/,'Constellation Mk IV ');
  let it=index.get((v?'v':'i')+compact(n))||add([n.slice(0,130),v?'v':'misc','','','',[]]);
  let same=it.o.find(r=>r.loc===loc&&(compact(r.shop)===compact(shop)||compact(r.shop)===compact(s)));
  if(same){same.price=amount;same.src=3}else it.o.push({loc,shop,price:amount,src:3});changed.add(it);
 }
 changed.forEach(build);return changed.size;
}
async function refresh(){
 const req=await Promise.allSettled(['items_prices_all','vehicles_purchases_prices_all'].map(async path=>{
  const r=await fetch('https://api.uexcorp.uk/2.0/'+path,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(25000)});
  if(!r.ok)throw Error();const {data}=await r.json();if(!Array.isArray(data))throw Error();return data;
 }));
 let rows=[];req.forEach((v,i)=>{for(const r of v.value||[])if(r.price_buy>0)rows.push([i?r.vehicle_name:r.item_name,i,r.terminal_name,+r.price_buy])});
 const count=merge(rows);if(!count)throw Error();
 try{localStorage.setItem('atlas-uex',JSON.stringify([Date.now(),rows]))}catch{}
 return {count,partial:req.some(v=>!v.value?.length)};
}
try{const [t,rows]=JSON.parse(localStorage.getItem('atlas-uex'));if(Date.now()-t<12*3600e3)merge(rows)}catch{}
host.Market={search,entries,locations,labels,places,offers,find,price,waypoint,norm,compact,refresh,merge,systems};
})(window);

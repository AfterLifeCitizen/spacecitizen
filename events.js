/* Fan estimate. The local calibration supersedes any patch-dependent clock. */
(function(host){
 const minute=60000,open=60*minute,reset=5*minute,cycle=185*minute,unit=24*minute;
 const base=Date.parse('2026-12-13T15:02:44Z');
 function phase(now,anchor=base){
  const age=((now-anchor)%cycle+cycle)%cycle;
  const start=now-age,active=age<open,restarting=age>=open&&age<open+reset;
  const charging=!active&&!restarting;
  const lamps=active?5-Math.floor(age/(12*minute)):charging?Math.floor((age-open-reset)/unit):0;
  const event=active?start+open:restarting?start+open+reset:start+cycle;
  const light=active?start+(6-lamps)*12*minute:charging?start+open+reset+(lamps+1)*unit:event;
  return {active,restarting,charging,lamps,start,event,light,remaining:event-now,next:start+cycle};
 }
 host.PyamClock={phase,base,cycle};
 if(typeof document==='undefined')return;
 const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
 const panel=$('#timerSheet'),btn=$('#timerBtn'),el=$('#timerBody'),tick=$('#timerMini');
 const key='pyam-calibration-4.10.3';
 const load=(key,fallback)=>{try{return localStorage.getItem(key)||fallback}catch{return fallback}};
 const keep=(key,v)=>{try{localStorage.setItem(key,String(v))}catch{}};
 const pad=n=>String(n).padStart(2,'0');
 let anchor=Number(load(key,base))||base;
 function countdown(ms){
  const t=Math.max(0,Math.ceil(ms/1000));
  return [Math.floor(t/3600),Math.floor(t%3600/60),t%60].map(pad).join(':');
 }
 function time(t){
  const zone=$('#clockZone').value;
  return new Date(t).toLocaleString('ru-RU',{...(zone==='local'?{}:{timeZone:zone}),hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
 }
 function day(t){
  const zone=$('#clockZone').value;
  return new Date(t).toLocaleString('ru-RU',{...(zone==='local'?{}:{timeZone:zone}),day:'numeric',month:'short'});
 }
 let rendered='';
 function showTime(){
  const now=Date.now(),state=phase(now,anchor);
  const title=state.active?'До закрытия':state.restarting?'До зарядки':'До открытия';
  const flag=state.active?'open':state.restarting?'reset':'charge';
  tick.textContent=countdown(state.remaining);btn.dataset.phase=flag;
  btn.title='Executive Hangar · '+title.toLowerCase()+' '+tick.textContent;
  btn.setAttribute('aria-label',btn.title);
  if(!panel.open)return;
  el.dataset.phase=flag;
  $('#timerStatus').textContent=state.active?'Открыт':state.restarting?'Перезапуск':'Зарядка';
  $('#timerTitle').textContent=title;
  $('#timerValue').textContent=tick.textContent;
  $('#timeStep').textContent=(state.restarting?'Конец перезапуска через ':state.charging?'Следующая зелёная через ':'Лампа погаснет через ')+countdown(state.light-now);
  const cache=[flag,state.lamps,state.start,$('#clockZone').value].join('-');
  if(rendered===cache)return;
  rendered=cache;
  $('#calInfo').textContent=anchor===base?'Расчёт по расписанию 4.10.3. После патча время может сдвинуться.':'Вручную синхронизировано с игрой на этом устройстве.';
  $('#signals').innerHTML=Array.from({length:5},(_,i)=>'<i class="'+(i<state.lamps?'green':state.charging?'red':'off')+'"></i>').join('');
  $('#signals').setAttribute('aria-label','Зелёных ламп '+state.lamps+' из пяти');
  $('#windowList').innerHTML=Array.from({length:3},(_,i)=>{
   const from=state.next+i*cycle,until=from+open;
   return '<div><span>'+day(from)+'</span><b>'+time(from)+' – '+(day(from)===day(until)?'':day(until)+' ')+time(until)+'</b></div>';
  }).join('');
 }
 function openTimer(){
  if(!panel.open){closeSearch();closeMenu();panel.showModal()}
  rendered='';showTime();
 }
 btn.onclick=$('#timerMenu').onclick=openTimer;
 host.openPyamTimer=openTimer;
 $('#clockZone').value=load('pyam-zone','local');
 $('#clockZone').onchange=()=>{keep('pyam-zone',$('#clockZone').value);showTime()};
 $('#adjust').onclick=()=>{
  const past=Number($('#lampEvent').value)*minute;
  anchor=Date.now()-past;keep(key,anchor);showTime();
 };
 $('#resetAnchor').onclick=()=>{anchor=base;keep(key,base);showTime()};
 $('#pyamLocation').onclick=()=>{panel.close();host.Atlas.open('PYAM-EXHANG-0-1')};
 panel.addEventListener('click',e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}});
 const cal=$('#giftCalendar'),giftStart=Date.UTC(2026,11,10,16),dayMs=86400000;
 const giftUrl='https://robertsspaceindustries.com/en/comm-link/transmission/21461-Luminalia-2956';
 let oldDay=-1;
 function calendar(){
  const now=Date.now(),count=Math.max(0,Math.min(13,Math.floor((now-giftStart)/dayMs)+1));
  if(oldDay===count)return;oldDay=count;
  $('#giftNumber').textContent=count+' / 13';
  cal.innerHTML=Array.from({length:13},(_,i)=>{
   const label='День '+(i+1)+' · '+(10+i)+' декабря 2026, 19:00 МСК';
   return '<a href="'+giftUrl+'" target="_blank" rel="noopener noreferrer" aria-label="'+label+'" title="'+label+'" class="'+(i<count?'released':'')+(i===count-1?' latest':'')+'">'+(i+10)+'</a>';
  }).join('');
  $('#giftTime').textContent=count===13?'Все 13 дат прошли. Срок получения смотри на RSI.':'По одному подарку в 19:00 МСК · 16:00 UTC';
  if(count===13&&now<giftStart+13*dayMs)$('#giftTime').textContent='Последний подарок открылся в 19:00 МСК.';
 }
 function tickPage(){showTime();calendar()}
 tickPage();setInterval(tickPage,1000);document.addEventListener('visibilitychange',tickPage);
})(globalThis);


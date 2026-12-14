'use strict';
const art={"assets/alloy.webp":"assets/alloy.webp","assets/ship0.webp":"assets/ship0.webp","assets/ship1.webp":"assets/ship1.webp","assets/ship2.webp":"assets/ship2.webp","assets/ship3.webp":"assets/ship3.webp","assets/thumb0.webp":"assets/thumb0.webp","assets/thumb1.webp":"assets/thumb1.webp","assets/thumb2.webp":"assets/thumb2.webp","assets/thumb3.webp":"assets/thumb3.webp"};
const galleryAssets={"Gladius":"assets/gladius.webp","F7A Hornet Mk II":"assets/hornet.webp","Sabre":"assets/sabre.webp","350r":"assets/350r.webp"},palatinoPic="assets/palatino-mark-i.png";

const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const {min,max,abs,cos,sin,PI,round}=Math, clamp=(x,a=0,b=1)=>max(a,min(x,b)),mix=(x,y,n)=>x+(y-x)*n;
const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
const mobileQuery=matchMedia('(max-aspect-ratio: 1/1), (max-width:680px) and (min-height:540px)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const stage=$('#stage'),vehicle=$('#vehicle'),hull=$('#hull'),first=$('#firstPaint'),grab=$('#grab'),orbit=$('#orbit'),pyro=$('#pyro'),horizon=$('#horizon'),trail=$('#flames');
const ships=[
 {name:'Gladius',title:'GLADIUS',make:'Aegis Dynamics',type:'Лёгкий истребитель',alt:'гладиус гладиусс эгис истребитель',official:'gladius/Gladius'},
 {name:'F7A Hornet Mk II',title:'HORNET',make:'Anvil Aerospace',type:'Средний истребитель',alt:'хорнет мк 2 мк2 f7a hornet mk2 анвил',official:'anvil-hornet-mkii/F7A-Hornet-Mk-II'},
 {name:'Sabre',title:'SABRE',make:'Aegis Dynamics',type:'Стелс-истребитель',alt:'сабр сейбр сэйбр эгис',official:'sabre/Sabre'},
 {name:'350R',title:'350R',make:'Origin Jumpworks',type:'Гоночный корабль',alt:'ориджин гонки 350р',official:'origin-300/350r'}
];
const shapes={
 A:[109,'M0 80 40 0H69L109 80H86L79 65H30L23 80ZM38 48H71L55 15H54Z'],
 B:[94,'M0 0H70Q91 0 91 19V23Q91 34 81 38Q94 41 94 55V60Q94 80 73 80H0ZM21 16V32H63Q70 32 70 26V22Q70 16 63 16ZM21 47V64H65Q72 64 72 58V53Q72 47 65 47Z'],
 C:[97,'M97 29H75V26Q75 18 64 18H33Q22 18 22 29V51Q22 62 33 62H64Q75 62 75 54V51H97V57Q97 80 69 80H27Q0 80 0 54V26Q0 0 27 0H69Q97 0 97 23Z'],
 D:[99,'M0 0H69Q99 0 99 29V51Q99 80 69 80H0ZM22 18V62H62Q77 62 77 48V32Q77 18 62 18Z'],
 E:[83,'M0 0H83V17H22V31H77V48H22V63H83V80H0Z'],
 G:[101,'M100 26H78Q78 17 67 17H34Q22 17 22 29V51Q22 63 34 63H68Q80 63 80 55V49H49V34H101V56Q101 80 74 80H27Q0 80 0 54V26Q0 0 27 0H73Q100 0 100 23Z'],
 H:[97,'M0 0H22V30H75V0H97V80H75V49H22V80H0Z'],
 I:[22,'M0 0H22V80H0Z'],L:[80,'M0 0H22V62H80V80H0Z'],
 N:[101,'M0 0H30L80 57V0H101V80H72L21 23V80H0Z'],
 O:[102,'M28 0H74Q102 0 102 26V54Q102 80 74 80H28Q0 80 0 54V26Q0 0 28 0ZM35 18Q22 18 22 29V51Q22 62 35 62H67Q80 62 80 51V29Q80 18 67 18Z'],
 P:[95,'M0 0H71Q95 0 95 23V32Q95 55 71 55H22V80H0ZM22 17V38H63Q73 38 73 29V26Q73 17 63 17Z'],
 R:[97,'M0 0H71Q95 0 95 23V31Q95 47 79 51L97 80H72L56 54H22V80H0ZM22 17V37H64Q73 37 73 29V25Q73 17 64 17Z'],
 S:[94,'M92 25H71Q71 16 62 16H31Q22 16 22 22V24Q22 30 31 30L68 31Q94 31 94 52V59Q94 80 68 80H26Q0 80 0 60V55H22Q22 64 31 64H63Q72 64 72 57V55Q72 49 63 49L26 48Q1 48 1 27V21Q1 0 26 0H66Q92 0 92 20Z'],
 T:[92,'M0 0H92V18H57V80H35V18H0Z'],
 U:[98,'M0 0H22V51Q22 62 35 62H63Q76 62 76 51V0H98V54Q98 80 71 80H27Q0 80 0 54Z'],
 V:[110,'M0 0H24L55 62 86 0H110L69 80H41Z'],
 Y:[104,'M0 0H26L52 33 78 0H104L63 51V80H41V51Z'],
 Z:[91,'M0 0H91V17L32 62H91V80H0V62L59 18H0Z'],
 3:[92,'M1 25Q1 0 25 0H66Q90 0 90 19V25Q90 36 79 39Q92 42 92 55V61Q92 80 68 80H24Q0 80 0 56H21Q21 64 30 64H62Q70 64 70 58V54Q70 48 62 48H33V32H61Q69 32 69 26V22Q69 16 61 16H30Q22 16 22 25Z'],
 5:[92,'M2 0H88V17H23V32Q28 27 42 27H65Q92 27 92 48V58Q92 80 67 80H24Q0 80 0 56H21Q21 64 30 64H62Q70 64 70 56V51Q70 44 62 44H34Q24 44 22 49H2Z'],
 0:[95,'M26 0H69Q95 0 95 25V55Q95 80 69 80H26Q0 80 0 55V25Q0 0 26 0ZM32 17Q21 17 21 28V52Q21 63 32 63H63Q74 63 74 52V28Q74 17 63 17Z']
};
function word(s,spacing=9){
 let x=0,paths='';
 for(const ch of s){if(ch===' '){x+=42;continue}const [w,d]=shapes[ch];paths+='<path fill-rule="evenodd" transform="translate('+x+' 0)" d="'+d+'"/>';x+=w+spacing;}
 return '<svg aria-hidden="true" viewBox="0 0 '+(x-spacing)+' 80" preserveAspectRatio="xMinYMid meet" xmlns="http://www.w3.org/2000/svg">'+paths+'</svg>';
}
$('#brandName').innerHTML=word('STAR CITIZEN',13);
const motto=$('#motto');
for(let token of ['EVERYTHING','IS','POSSIBLE']){let el=document.createElement('span');el.innerHTML=word(token,10);motto.append(el);}
const views=[0,1.45,2.77,4.09,5.41,7.45],stop=7.45;
let W=0,H=0,mobile=false,total=0,k=0,p=0,walk=0,zoom=false,selection=0;
let ready=false,display=[],custom=[],angles=[0,0,0],drag=null,active=false,dest=0,prevTime=0;
const chapters=all('.chapter'),route=all('#route button'),garage=$('#garage'),hint=$('#scrollCue');
const fx=$('#groundFX').getContext('2d'),man=$('#walker').getContext('2d'),stars=$('#stars').getContext('2d');
const dust=Array.from({length:360},(_,i)=>[Math.random(),Math.random(),Math.random()**3,Math.random()]);
const getModel=(n=selection)=>custom[n]||(display[n]??=Fleet.build(n));
/* Camera and destination state. The home route stays behind the dock. */
const gate=$('#starGate'),skyPort=$('#skyPort'),dockedUI=$('#port'),berth=$('#orbitalPhoto'),hall=$('#dockHall'),cut=$('#skipApproach');
let trip=null,moored=false,departure=0,frameVelocity=0,turn=0,goingUp=false,courseSide=1,scrollMark=scrollY;
$('#portName').innerHTML=word('ORBITUARY',11);
function angleForDirection(){
 // Positive turns swing past the left wing at the hangar, negative turns pass the right wing at the pad.
 const phase=(isPhoto()?smooth(.43,1.195,p):smooth(.04,1.05,p))*(1-smooth(5.95,6.85,p));
 return courseSide*PI*smooth(0,1,turn)*phase;
}
function updateCourse(dt,diff){
 const displacement=dest-scrollMark;
 if(trip){goingUp=true;courseSide=-1;turn=1}
 else{
  if(abs(displacement)>3||abs(displacement)>=.8&&abs(diff)<1){
   if(!turn||turn===1)courseSide=p>3.7?-1:1;
   goingUp=displacement<0;scrollMark=dest;
  }
  if(pos<=.01&&dest<=.01){goingUp=false;turn=0}
  if(pos>=stop*k&&diff>=0){goingUp=false;turn=0}
  const inc=dt/360;
  turn=reduced.matches?Number(goingUp):clamp(turn+(goingUp?inc:-inc));
  if(turn===1||turn===0)courseSide=p>3.7?-1:1;
 }
}
function drawGate(){
 const available=!trip&&!moored&&p>=7.32;
 gate.hidden=!available;
 if(available)gate.style.opacity=(.54+.46*smooth(7.32,7.44,p)).toFixed(2);
}
function startTransfer(){
 if(trip||moored||p<7.3)return;
 closeMenu();closeSearch();toggleRadio(false);
 touch=null;gate.hidden=true;
 dockedUI.scrollTop=0;dockedUI.style.opacity='0';berth.style.opacity='0';hall.style.opacity='0';opacity($('#approachTitle'),0);
 departure=clamp((pos-stop*k)/(total-stop*k));
 trip={start:performance.now(),t:0,begin:p};
 stage.classList.add('transit');skyPort.hidden=false;cut.hidden=false;
 $('#head').inert=true;cut.focus({preventScroll:true});
 if(reduced.matches)finishTransfer();else request();
}
function transferFrame(now){
 const t=trip.t=clamp((now-trip.start)/(4550+departure*680));
 const start=departure*.145;
 const launch=smooth(start,start+.49,t),run=departure*(1-smooth(0,max(.01,start+.03),t));
 const gap=total-stop*k;
 const target=(mix(trip.begin,4.64,launch))*k+run*gap;
 frameVelocity=(target-pos)/18;
 pos=dest=target;window.scrollTo(0,target);
 turn=1;goingUp=true;courseSide=-1;
 paint(now);
 let arrival=smooth(start+.27,.64,t),fadeIn=smooth(.805,.978,t);
 berth.style.opacity=arrival;
 berth.style.transform='translate3d(0,'+(-16*(1-arrival))+'%,0) scale('+(1+.15*arrival+.82*smooth(.62,.92,t))+')';
 hall.style.opacity=smooth(.752,.854,t);
 hall.style.transform='scale('+(1+.31*smooth(.76,1,t))+')';
 opacity($('#approachTitle'),smooth(.49,.61,t)*(1-smooth(.714,.79,t)));
 dockedUI.hidden=false;dockedUI.inert=true;dockedUI.style.opacity=fadeIn;
 $('#portInterior').style.transform='scale('+(1.065-.065*fadeIn)+')';
 $('#portLinks').style.transform='translateY('+((1-fadeIn)*54)+'px)';
 if(t>=1){finishTransfer();return}
 request();
}
function finishTransfer(){
 if(!trip)return;
 trip=null;moored=true;
 stage.classList.add('moored');stage.classList.remove('transit');
 $('#head').inert=false;skyPort.hidden=true;cut.hidden=true;gate.hidden=true;
 dockedUI.inert=false;dockedUI.hidden=false;dockedUI.style.opacity='1';dockedUI.scrollTop=0;
 $('#portLinks').style.transform=$('#portInterior').style.transform='none';
 $('#portName').focus({preventScroll:true});
 frameVelocity=0;updateAudio();
}
function departPort(restore=true){
 if(!trip&&!moored)return;
 trip=null;moored=false;skyPort.hidden=cut.hidden=dockedUI.hidden=true;
 stage.classList.remove('transit','moored');$('#head').inert=false;
 pos=dest=scrollMark=stop*k+departure*(total-stop*k);
 window.scrollTo(0,pos);
 goingUp=false;turn=0;frameVelocity=0;invalidate();paint(performance.now());
 if(restore){
  gate.focus({preventScroll:true});
  if(!reduced.matches)stage.animate?.([{opacity:.13},{opacity:1}],{duration:480,easing:'ease-out'});
 }
 request();
}
gate.onclick=startTransfer;cut.onclick=finishTransfer;
$('#backBloom').onclick=()=>departPort();
$('#orbitalMarket').onclick=()=>window.Atlas.open('Orbituary');
window.addEventListener('keydown',e=>{
 if((!trip&&!moored)||document.querySelector('dialog[open]')||window.Atlas?.active()||!nav.hidden||!list.hidden||!radio.hidden||e.target===query)return;
 if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();departPort();return}
 if(trip&&[' ','Enter'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();finishTransfer()}
},true);

function opacity(el,f,hit=false){
 el.style.opacity=clamp(f).toFixed(3);
 el.style.visibility=f<=.001?'hidden':'visible';
 if(hit)el.inert=f<.38;
}
function resize(){
 const rect=stage.getBoundingClientRect(),width=round(rect.width),height=round(rect.height);
 if(!width||!height)return;
 const firstLayout=!W,rotated=!firstLayout&&abs(width-W)>80;
 const prevK=k,prevMax=total,oldScroll=window.scrollY;
 const narrow=mobileQuery.matches;
 const smallHeightChange=!firstLayout&&width===W&&abs(H-height)<190;
 if(width===W&&height===H&&narrow===mobile)return;
 W=width;H=height;mobile=narrow;
 // Bound full-screen canvases on high-density tablets.
 const px=min(2,window.devicePixelRatio||1.25,Math.sqrt(2950000/(W*H)));
 for(const c of [fx,man,stars]){
  if(!c)continue;
  const cw=round(W*px),ch=round(H*px);
  if(c.canvas.width!==cw)c.canvas.width=cw;
  if(c.canvas.height!==ch)c.canvas.height=ch;
  c.setTransform(px,0,0,px,0,0);
 }
 // Address bar changes should not change the route under the user's finger.
 if(!smallHeightChange){
  k=max(H,460);
  total=round(stop*k+max(2.85*H,1.97*W,1330));
 }
 $('#space').style.height=(total+H)+'px';
 if(rotated&&!trip&&!moored&&prevK>0){
  const before=oldScroll/prevK;
  const newY=before<=stop?before*k:stop*k+clamp((oldScroll-stop*prevK)/(prevMax-stop*prevK))*(total-stop*k);
  window.scrollTo(0,newY);pos=newY;
 }
 dest=clamp(window.scrollY,0,total);scrollMark=dest;invalidate();request();
}
function navigate(t){
 if(moored||trip)departPort(false);
 if(t==='timer'){window.openPyamTimer();return}if(window.Atlas?.active())window.Atlas.leave();closeMenu();closeSearch();if(zoom)expand(false);
 let n=t==='end'?total:Math.min(total,Number(t)*k);
 window.scrollTo({top:n,behavior:reduced.matches?'instant':'smooth'});
}
function request(){if(!active){active=true;requestAnimationFrame(frame)}}
function frame(time){
 active=false;
 const dt=clamp(time-(prevTime||time-16),8,42);prevTime=time;
 if(trip){transferFrame(time);return}
 if(moored){updateAudio();return}
 const diff=dest-pos;
 updateCourse(dt,diff);
 const step=reduced.matches||abs(diff)<.32?diff:diff*(1-Math.exp(-dt/(p<1.24?98:73)));
 frameVelocity=step/dt;
 pos+=step;
 paint(time);
 if(abs(pos-dest)>.01||turn>0&&turn<1||abs(frameVelocity)>.018)request();
}
let pos=scrollY,lastRaster='',dragChanged=false;
function invalidate(){lastRaster=''}
function drawMesh(g,view,ortho,w,land,fast,force=false){
 const stable=!fast||reduced.matches;let size=stable?Math.min(1490,Math.max(470,Math.round(w*1.52))):Math.min(g.i.length>100000?412:556,Math.max(310,Math.round(w*.83)));
 const key=[selection,size,stable,round(ortho*100),...view.map(a=>round(a*215)),round(land*50)].join('|');
 if(!ready||(!force&&lastRaster===key))return;
 lastRaster=key;
 try{Raster.onCanvas(hull,g,size,view,ortho,stable,land)}
 catch{hull.hidden=true;first.hidden=false;return}
 first.hidden=true;hull.hidden=false;
}
function angleMix(a,b,t){
 let d=(b-a)%(2*PI);
 if(d>PI)d-=2*PI;if(d< -PI)d+=2*PI;
 return a+d*t;
}
function paint(now){
 const g=getModel(),q=mobile;
 p=Math.min(stop,pos/k);walk=clamp((pos-stop*k)/(total-stop*k));
 const take=isPhoto()?smooth(.43,1.225,p):smooth(.025,1.15,p),intro=1-smooth(.03,.71,p),approach=smooth(5.96,7.44,p),flat=take*(1-smooth(5.97,6.93,p)),u=walk;
 const fade=smooth(5.93,6.95,p);
 let homeSize=zoom?min(W*1.08,H*1.35):q?min(W*1.025,H*.611):min(W*.682,H*1.14);
 if(selection===1)homeSize*=1.104;
 let homeX=q||zoom?W*.5:W*.674,homeY=zoom?H*.515:H*(q?.568:.481);
 if(q&&!zoom){
  let top=Math.max(205,Math.min(245,.33*H)),bottom=H-(H>.95*W?min(190,W*.127+89):134);
  homeY=H*.566+(H<710?8:0);
  homeSize=min(homeSize,(bottom-top)*1.75);
 }
 const cruiseWidth=q?min(W*.65,H*.316):min(.328*W,.537*H);
 let X=mix(homeX,W*(q?.5:.704),take),Y=mix(homeY,H*(q?.701:.48),take),size=mix(homeSize,cruiseWidth,take);
 let curve=smooth(1.81,2.44,p)-smooth(3.12,3.8,p)+smooth(4.44,5.11,p);
 let lean=(sin(PI*smooth(1.81,2.44,p))-sin(PI*smooth(3.12,3.8,p))+sin(PI*smooth(4.44,5.11,p)))*.355;
 if(!q){X-=curve*W*.406;Y+=H*.055*sin((p-1.11)*2.44)*flat;}
 else{Y+=H*.03*sin(p*3)*flat;lean*=.16;}
 if(trip){lean=0}
 const shipFinal=Math.min(W*(q?.9:.606),H*.956),ground=H*.812;
 const base=[.155,.162,.148,.161][selection],landedX=(q?.431:.307)*W;
 const cam=(q?1.09:1.04)*W*u;
 X=mix(X,landedX,smooth(5.89,7.1,p))-cam;
 size=mix(size,shipFinal,smooth(6.01,7.22,p));
 const low=ground-size*base;
 Y=mix(Y,low,smooth(6.06,7.42,p))-.065*H*Math.sin(approach*PI);
 if(trip){
  const chase=smooth(0,.54,trip.t),coast=smooth(.34,.69,trip.t);
  X=mix(X,W*.5,chase);Y=mix(Y,H*(.64-.38*coast),smooth(.19,.62,trip.t));
  size*=1-.76*coast;
 }
 vehicle.style.width=vehicle.style.height=size+'px';
 vehicle.style.transform='translate3d('+(X-size/2)+'px,'+(Y-size/2)+'px,0) rotate('+(lean*flat+angleForDirection())+'rad)';
 let view=angles.map((a,i)=>angleMix(a,[0,PI/2,PI/2][i],take));
 if(p>5.95){
  const align=smooth(5.95,6.85,p),tilt=smooth(6.16,7.01,p);
  view=[PI*align-.072*tilt,PI/2-(PI/2-.117)*tilt,(PI/2)*(1-align)];
 }
 const turning=(take>0&&take<1||p>5.95&&p<7.22)&&(abs(pos-dest)>1||!!trip);
 const atHome=p<=.01&&!dragChanged&&!custom[selection]&&!zoom;
 if((!atHome||first.hidden)&&(!isPhoto()||p>.18&&(first.hidden||take>0)||zoom)){
  drawMesh(g,view,flat,size,fade,!!drag||turning||!!trip);
 }
 
 const trailAlpha=smooth(.48,.97,p)*(1-smooth(5.92,6.41,p));
 opacity(trail,trailAlpha);
 if(trailAlpha>0){
  trail.style.transformOrigin='center 18%';trail.style.transform='scaleY('+(1+.125*Math.sin(p*47))+')';
  const jets=[[.39,.5,.61],[.379,.5,.621],[.419,.5,.581],[.407,.5,.593]][selection];
  for(let i=0;i<3;i++){let b=trail.children[i];b.style.left=(jets[i]-.05)*100+'%';
   b.style.top=((-30+[0,1.9,3.8,.4][selection]+(selection===1&&i!==1?12:0))+(i===1?-10:0))+'%';b.style.opacity=(custom[selection]?i===1:selection>1?i!==1:true)?1:0;}
 }
 const showPhoto=!!isPhoto(),shot=showPhoto?smooth(.045,.57,p):1;
 if(showPhoto&&shot<1){
  const shift=smooth(.038,.49,p);
  gallery.style.opacity=String(1-smooth(.026,.497,p));
  gallery.style.visibility='visible';
  galleryImg.style.transform='translate3d(0,'+((q?1.7:-1.3)*shift)+'%,0) scale('+(1+.067*shift)+')';
  galleryImg.style.filter=shift>.005?'blur('+(shift*12).toFixed(2)+'px) brightness('+(1-.52*shift)+')':'none';
  vehicle.style.opacity=String(smooth(.19,.51,p));
  $('#imagePlane').style.transform='scale('+(1.24-.24*shot)+')';
 }else{
  gallery.style.opacity='0';gallery.style.visibility='hidden';
  vehicle.style.opacity=trip?String(1-smooth(.54,.702,trip.t)):'1';
  $('#imagePlane').style.transform='none';
 }
 const live=p<.095&&!trip;
 grab.style.left=(X-size*.465)+'px';grab.style.top=(Y-size*.334)+'px';grab.style.width=(size*.93)+'px';grab.style.height=(size*.668)+'px';
 grab.hidden=!live;
 opacity(garage,intro,true);opacity(hint,intro,true);
 $('#headline').style.translate=q?'none':(intro-1)*65+'px 0';
 stage.classList.toggle('cruise',p>.54);
 document.querySelector('#track').style.opacity=smooth(4.41,5.08,p)*(1-smooth(5.78,6.32,p));
 const wideOrbit=(1-smooth(.15,1.38,p))+smooth(3.21,4.46,p)*(1-smooth(5.62,6.73,p));
 opacity(orbit,wideOrbit);
 orbit.style.transform=p<2?'translateY('+(-p*56)+'%) scale('+(1+.39*take)+')':'translateY('+(44-(p-3.1)*27)+'%) scale('+(1.3+(p-3)*.245)+')';
 opacity(pyro,smooth(.36,1.52,p)*(1-smooth(3.12,4.49,p)));
 pyro.style.backgroundPosition='left '+(34+(p-1.35)*13)+'%';
 opacity(horizon,smooth(5.98,6.85,p));
 horizon.style.backgroundSize=max(W*1.24,H*2.4005)+'px '+H+'px';
 horizon.style.backgroundPosition=(q?(6+82*u):(5+91*u))+'% bottom';
 const rise=1-approach;
 horizon.style.transform='translateY('+(rise*47)+'%)';
 const falloff=rise>.001?'linear-gradient(to bottom,transparent 0%,rgba(0,0,0,.24) '+(rise*19)+'%,black '+(rise*65)+'%)':'none';
 horizon.style.maskImage=falloff;horizon.style.webkitMaskImage=falloff;
 opacity($('#mist'),Math.sin(PI*smooth(5.9,6.98,p))*.87);
 $('#shade').style.opacity=1-.32*fade;
 if(stars){
 stars.clearRect(0,0,W,H);
 if(p>.13&&p<6.45){
  const tf=smooth(.13,1.12,p)*(1-smooth(5.75,6.44,p));
  for(let [x0,y0,j,a] of dust){
   let x=x0*W,y=((y0+10-p*(.09+.77*j))%1)*H;
   stars.fillStyle='rgba(200,225,249,'+(tf*(.1+.63*a))+')';stars.fillRect(x,y,1+.7*j,1+j*(2+min(57,abs(pos-dest)*.14)));
  }
 }
 if(p>6.89){
  const ceiling=smooth(6.89,7.36,p);
  for(const [x0,y0,j,a] of dust.slice(0,95)){
   const x=((x0+2-.095*u)%1)*W,y=y0*H*.41;
   if(y>H*.33&&x<W*.21)continue;
   stars.fillStyle='rgba(233,242,255,'+(.055+.57*a*a*ceiling)+')';
   stars.beginPath();stars.arc(x,y,.23+.68*j,0,2*PI);stars.fill();
  }
 }
 }
 for(const item of chapters){
  const d=p-Number(item.dataset.at),a=1-smooth(.282,.65,abs(d));
  opacity(item,a,true);
  item.style.transform='translateY('+(-50-d*88)+'%)';
 }
 opacity($('#landing'),smooth(6.73,7.345,p)*(1-smooth(.012,.234,u)));
 const {px,py,bodyHeight}=fx&&man?Surface.draw({w:W,h:H,fx,man,x:X,y:Y,size,land:approach,u,ground,mobile:q,cam,base,shipId:selection}):{px:W*.92,py:ground,bodyHeight:min(H*.219,W*.22)};
 if(u>.02){
  const left=W*((q?.071:.079)+.29*(1-u)),right=px-bodyHeight*.201;
  motto.style.left=left+'px';
  const width=W*(q?.71:.74);
  const clip=clamp((right-left)/width);
  motto.style.clipPath='inset(0 '+(100-clip*100)+'% 0 0)';
  motto.style.top=(py-bodyHeight*(q?.751:.741))+'px';motto.style.transform='translateY(-50%)';
  opacity(motto,smooth(.06,.22,u));
 }else opacity(motto,0);
 const examine=$('#inspectPilot');
 examine.hidden=trip!==null||u<.21||!px;
 if(!examine.hidden){
  const hit=max(44,bodyHeight*.47);
  Object.assign(examine.style,{width:hit+'px',height:(bodyHeight*1.03)+'px',left:(px-hit/2)+'px',top:(py-bodyHeight)+'px'});
 }
 drawGate();
 opacity($('#walkHint'),smooth(7.11,7.41,p)*(1-smooth(.04,.31,u)));
 opacity($('#return'),smooth(.91,.995,u),true);
 opacity($('#route'),smooth(.53,1.13,p)*(1-smooth(7.09,7.45,p)),true);
 let current=0;views.forEach((v,i)=>{if(p>=v-.64)current=i});
 route.forEach((b,i)=>b.setAttribute('aria-current',String(i===current)));
 updateAudio();
}
$('#inspectPilot').onclick=()=>window.Atlas.open('Palatino Core Mark I');
const gallery=$('#photoHangar'),photoSwitch=$('#switchView'),galleryImg=gallery.querySelector('img');
let webView=true,webURL='',imageSerial=0;
function refreshPhotoView(){
 const showWeb=!!webURL&&webView&&!custom[selection];
 stage.classList.toggle('viewPhoto',showWeb);
 photoSwitch.hidden=!webURL||!!custom[selection];
 photoSwitch.textContent=showWeb?'3D-демо':'Фото';
 $('#model span').textContent=custom[selection]?'Моя модель':showWeb?'Загрузить 3D':'Демо-модель';
 $('#expand').title=showWeb?'Увеличить фото':zoom?'Свернуть модель':'Развернуть модель';
 $('#expand').setAttribute('aria-label',$('#expand').title);
 grab.setAttribute('aria-label',showWeb?'Увеличить фото корабля':'Повернуть 3D-модель мышью или стрелками');
 request();
}
function loadShipImage(id){
 const serial=++imageSerial;webURL='';gallery.hidden=true;refreshPhotoView();
 if(custom[id])return;
 const it=Market.find(ships[id].name)||Market.find('350r');
 Photos.get(it).then(url=>{
  if(serial!==imageSerial||custom[id])return;
  webURL=url;gallery.style.setProperty('--ship-photo','url("'+url+'")');galleryImg.src=url;galleryImg.alt=ships[id].name;gallery.hidden=false;refreshPhotoView();
 }).catch(()=>{});
}
function isPhoto(){return webView&&webURL&&!custom[selection]&&!zoom}
function zoomShipPhoto(){if(webURL)Photos.zoom(webURL,ships[selection].name)}
photoSwitch.onclick=()=>{webView=!webView;refreshPhotoView()};
grab.addEventListener('click',()=>{if(isPhoto())zoomShipPhoto()});
function useShip(id){
 selection=(id+4)%4;
 const g=getModel(),ship=ships[selection];
 angles=g.home.slice();dragChanged=false;invalidate();
 $('#reset').hidden=true;
 $('#make').textContent=ship.make;
 $('#shipTitle').setAttribute('aria-label',ship.name);
 $('#shipTitle').innerHTML=word(ship.title);
 $('#role').textContent=ship.type;
 loadShipImage(selection);
 $('#count b').textContent='0'+(selection+1);
 $('#count i').style.transform='translateX('+(100*selection)+'%)';
 all('#ships button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===selection)));
 first.src=art['assets/ship'+selection+'.webp'];first.hidden=!!g.name;hull.hidden=!g.name;
 if(!reduced.matches&&p<.1){
  $('#imagePlane').animate?.([{opacity:0,translate:'3% 0'},{opacity:1,translate:'0px 0'}],{duration:380,easing:'ease-out'});
 }
 request();
}
function expand(force){
 zoom=typeof force==='boolean'?force:!zoom;
 stage.classList.toggle('focus',zoom);$('#expand use').setAttribute('href',zoom?'#ic-min':'#ic-max');
 let label=zoom?'Свернуть модель':'Развернуть модель';
 $('#expand').setAttribute('aria-label',label);$('#expand').title=label;
 if(zoom)grab.focus({preventScroll:true});
 invalidate();request();
}
function reset(){angles=getModel().home.slice();dragChanged=false;$('#reset').hidden=true;request();}
$('#expand').onclick=()=>isPhoto()?zoomShipPhoto():expand();
$('#reset').onclick=reset;
$('#prev').onclick=()=>useShip(selection-1);
$('#next').onclick=()=>useShip(selection+1);
all('#ships button').forEach((el,i)=>el.onclick=()=>useShip(i));
all('[data-go]').forEach(el=>el.addEventListener('click',()=>navigate(el.dataset.go)));
function startDrag(e){
 if(isPhoto()||e.button!==0||drag)return;
 if(e.pointerType!=='touch'||zoom)e.currentTarget.setPointerCapture?.(e.pointerId);
 drag={x:e.clientX,y:e.clientY,a:angles.slice(),id:e.pointerId};
}
grab.addEventListener('pointerdown',startDrag);
grab.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(e.pointerType==='touch'&&!zoom&&!drag.locked){
  if(max(abs(dx),abs(dy))<8)return;
  if(abs(dy)>=abs(dx)){endDrag();return}
  drag.locked=true;
 }
 if(Math.hypot(dx,dy)<2)return;
 const rate=6/min(W*(mobile?.94:.6),H);
 angles[0]=drag.a[0]+dx*rate;angles[1]=clamp(drag.a[1]+dy*rate,-1.565,1.565);
 dragChanged=true;$('#reset').hidden=false;$('#dragHint').style.display='none';request();
});
function endDrag(){if(!drag)return;drag=null;$('#dragHint').style.display='';request()}
for(let event of ['pointerup','pointercancel','lostpointercapture'])grab.addEventListener(event,endDrag);
grab.ondblclick=reset;
grab.onkeydown=e=>{
 if(isPhoto()){if(e.key==='Enter'||e.key===' '){e.preventDefault();zoomShipPhoto()}return}
 let rates={ArrowUp:[0,.13],ArrowDown:[0,-.13],ArrowLeft:[-.16,0],ArrowRight:[.16,0]}[e.key];if(!rates)return;
 e.preventDefault();e.stopPropagation();angles[0]+=rates[0];angles[1]=clamp(angles[1]+rates[1],-1.565,1.565);dragChanged=true;$('#reset').hidden=false;request();
};
const find=$('#find'),query=$('#query'),list=$('#matches'),nav=$('#navigation'), burger=$('#hamburger'),scrim=$('#scrim');
const topics=[
 ['Новости Star Citizen','последние новости news события обновления патч alpha 5.0 ptu twitch drops daymar rally календарь',1.45],
 ['Luminalia 2956','луминалия люминалия подарки адвент календарь декабрь luminalia',2.77],
 ['Squadron 42','сквадрон 42 sq42 2027 релиз дата выхода',4.09],
 ['Executive Hangar','таймер executive hangar ангар экзекьютив pyam timer','timer'],
 ['Мои соцсети','afterlife telegram youtube телеграм ютуб рик RickPrimeOmegaDevice afterlifecitizen',5.41],
 ['Посадка','космонавт выход блум поверхность',7.45],
 ['EVERYTHING IS POSSIBLE','финал космонавт фраза', 'end']
];
function closeSearch(){window.Atlas?.hideSearch()}
function closeMenu(){burger.setAttribute('aria-expanded','false');nav.hidden=scrim.hidden=true}
burger.onclick=()=>{if(nav.hidden){closeSearch();burger.setAttribute('aria-expanded','true');nav.hidden=scrim.hidden=false;}else closeMenu()};
scrim.onclick=closeMenu;
window.addEventListener('keydown',e=>{
 if(trip||moored||document.querySelector('dialog[open]')||e.target===query||$('#importer').open||window.Atlas?.active())return;
 if(e.key==='Escape'){if(zoom)expand(false);closeSearch();closeMenu();return}
 if(!nav.hidden)return;
 if(e.key==='/'&&!zoom){e.preventDefault();query.focus();return}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault();let dir=e.key==='ArrowRight'?1:-1;
  if(p<.08)useShip(selection+dir);
  else window.scrollBy({top:dir*(p>7.1?W*.22:k*.65),behavior:'smooth'});
 }
 if(zoom&&e.key===' '){e.preventDefault();reset()}
});
window.addEventListener('scroll',()=>{if(trip||moored)return;dest=clamp(scrollY,0,total);request()},{passive:true});
window.addEventListener('wheel',e=>{
 if(trip||moored||document.querySelector('dialog[open]')||window.Atlas?.active()||p<7||!nav.hidden||!list.hidden||$('#importer').open)return;
 if(abs(e.deltaX)>abs(e.deltaY)){e.preventDefault();window.scrollBy(0,e.deltaX);}
},{passive:false});
let touch=null;
function blockedGesture(){
 return trip||moored||zoom||window.Atlas?.active()||!nav.hidden||!list.hidden||document.querySelector('dialog[open]');
}
stage.addEventListener('touchstart',e=>{
 touch=null;
 if(e.touches.length!==1||blockedGesture()||e.target.closest('input,button,a,dialog,#find,#navigation,#atlas,#port'))return;
 const t=e.touches[0];
 touch={x:t.clientX,y:t.clientY,sy:window.scrollY,walking:p>=7,axis:null,id:t.identifier};
},{passive:true});
stage.addEventListener('touchmove',e=>{
 if(!touch)return;
 if(e.touches.length!==1||blockedGesture()){touch=null;return}
 const t=e.touches[0], dx=touch.x-t.clientX, dy=touch.y-t.clientY;
 if(!touch.axis&&max(abs(dx),abs(dy))>10)touch.axis=abs(dx)>abs(dy)*1.25?'x':'y';
 if(touch.walking&&touch.axis==='x'){
  if(e.cancelable)e.preventDefault();
  window.scrollTo(0,clamp(touch.sy+dx*2.5,0,total))
 }
},{passive:false});
stage.addEventListener('touchcancel',()=>touch=null,{passive:true});
stage.addEventListener('touchend',e=>{
 const swipe=touch;touch=null;
 if(!swipe||blockedGesture()||e.touches.length||swipe.axis==='x')return;
 const end=e.changedTouches[0];if(!end||end.identifier!==swipe.id)return;
 const dy=swipe.y-end.clientY;
 if(abs(dy)<38||abs(dy)<abs(swipe.x-end.clientX)*1.15)return;
 // Some embedded WebViews eat a drag starting on a fixed element. Avoid double scrolling.
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(touch||blockedGesture()||abs(window.scrollY-swipe.sy)>1)return;
  const target=clamp(swipe.sy+dy*1.35,0,total);
  if(abs(target-swipe.sy)>1)window.scrollTo({top:target,behavior:reduced.matches?'auto':'smooth'});
 }));
},{passive:true});
window.addEventListener('resize',resize);
document.fonts?.ready.then(()=>request());
/* One media element keeps the permission to play as the queue advances. */
const ambient=$('#levski'),soundSwitch=$('#sound'),radio=$('#radio');
const tracks=[{"title":"Return to Levski","artist":"Pedro Macedo Camacho","length":291.21,"url":"assets/levski-ambient.mp3?v=orbit3"},{"title":"Arrival","artist":"HEALER","length":155.59,"url":"assets/02-arrival.mp3"},{"title":"Cosmic","artist":"Avenged Sevenfold","length":451.27,"url":"assets/03-cosmic.mp3"},{"title":"Sextape","artist":"Deftones","length":243.96,"url":"assets/04-sextape.mp3"},{"title":"(O)rdinary","artist":"Avenged Sevenfold","length":173.48,"url":"assets/05-o-rdinary.mp3"},{"title":"And All Things Will End","artist":"Avenged Sevenfold","length":461.09,"url":"assets/06-and-all-things-will-end.mp3"}];
const seek=$('#seekMusic'),playKey=$('#playSong'),musicGain=$('#musicGain'),windGain=$('#windGain');
let context,master,lpf,musicBus,mediaSource,playRequest=0,wantsPlay=true,needsTap=false;
let currentSong=0,localAudio='',flightEnabled=false,userSeeking=false,isLoaded=false;
const rt=seconds=>Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0');
function tint(slider){
 slider.style.setProperty('--fill',(100*Number(slider.value)/Number(slider.max))+'%');
}
function progressBar(){
 const dur=Number.isFinite(ambient.duration)&&ambient.duration>0?ambient.duration:tracks[currentSong].length;
 seek.max=String(dur);if(!userSeeking)seek.value=String(ambient.currentTime||0);
 $('#runTime').textContent=rt(+seek.value);$('#fullTime').textContent=rt(dur);
 seek.setAttribute('aria-valuetext',rt(+seek.value)+' из '+rt(dur));tint(seek);
}
function labelSound(){
 const playing=!ambient.paused&&!needsTap&&wantsPlay;
 playKey.dataset.playing=String(playing);playKey.setAttribute('aria-label',playing?'Пауза':'Воспроизвести');
 soundSwitch.dataset.playing=String(playing);
 soundSwitch.title=tracks[currentSong].title+' · '+tracks[currentSong].artist;
 $('#audioStatus').textContent=needsTap?'Нажми ▶':playing?'Играет':!wantsPlay?'Пауза':'Загрузка…';
}
function volumes(){
 // Each bundled recording was level-matched and attenuated to keep the initial output quiet, even on mobile.
 const target=Number(musicGain.value)*.06;
 if(musicBus){
  musicBus.gain.setTargetAtTime(target,context.currentTime,.028);
 }else{
  ambient.volume=min(1,target);
 }
 ambient.muted=+musicGain.value===0;
 for(const f of [musicGain,windGain]){f.nextElementSibling.textContent=f.value+'%';tint(f)}
 updateAudio();
}
function audioGraph(){
 if(!context){
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  try{
   context=new AC();
   master=context.createGain();master.gain.value=0;
   const wind=context.createBuffer(1,context.sampleRate*5,context.sampleRate),d=wind.getChannelData(0);
   let last=0;
   for(let i=0;i<d.length;i++){last=.96*last+.05*(Math.random()*2-1);d[i]=last;}
   const noise=context.createBufferSource();noise.buffer=wind;noise.loop=true;
   lpf=context.createBiquadFilter();lpf.type='lowpass';lpf.Q.value=.12;
   noise.connect(lpf).connect(master).connect(context.destination);noise.start();
  }catch{master=null}
 }
 if(!context)return;
 function attach(){
  if(!musicBus&&context.state==='running'&&location.protocol!=='file:'){
   try{
    const bus=context.createGain();bus.gain.value=Number(musicGain.value)*.06;
    mediaSource=context.createMediaElementSource(ambient);
    mediaSource.connect(bus).connect(context.destination);musicBus=bus;
    ambient.volume=1;volumes();
   }catch{}
  }
 }
 if(context.state==='running')attach();
 else context.resume().then(attach).catch(()=>{});
}
function updateAudio(){
 if(!context||!master||!lpf)return;
 const now=context.currentTime;
 const velocity=min(1,Math.max(Math.abs(dest-pos)/125,Math.abs(frameVelocity)*.29));
 const flying=smooth(.15,.83,p)*(1-smooth(6.78,7.44,p));
 const weight=trip?Math.sin(PI*trip.t):flying;
 const amp=flightEnabled&&!document.hidden&&!window.Atlas?.active()?weight*(.025+.033*velocity)*(+windGain.value*.01):0;
 master.gain.setTargetAtTime(amp,now,.095);
 lpf.frequency.setTargetAtTime(175+velocity*340+80*flying,now,.12);
}
async function syncSound(){
 if(!isLoaded)return;
 const seq=++playRequest;
 if(!wantsPlay||document.hidden){ambient.pause();updateAudio();labelSound();return}
 try{
  needsTap=false;
  await ambient.play();
  if(seq!==playRequest)return;
  labelSound();
 }catch(error){
  if(seq!==playRequest||error.name==='AbortError')return;
  needsTap=true;labelSound();
  if(error.name!=='NotAllowedError')$('#audioStatus').textContent='Повтори запуск';
 }
}
function nextUrl(n){return tracks[n].url}
function changeSong(index,start=true){
 currentSong=(index+tracks.length)%tracks.length;
 const song=tracks[currentSong];
 ++playRequest;ambient.pause();localAudio=nextUrl(currentSong);
 ambient.src=localAudio;
 if('mediaSession' in navigator&&'MediaMetadata' in window){
  try{navigator.mediaSession.metadata=new MediaMetadata({title:song.title,artist:song.artist,album:'Afterlife'})}catch{}
 }
 $('#trackTitle').textContent=song.title;$('#trackArtist').textContent=song.artist;
 all('#queue button').forEach((el,i)=>el.setAttribute('aria-current',String(i===currentSong)));
 wantsPlay=start;needsTap=false;isLoaded=true;userSeeking=false;
 volumes();progressBar();labelSound();syncSound();
}
function playPause(shouldPlay){
 wantsPlay=shouldPlay;needsTap=false;
 if(shouldPlay){flightEnabled=true;audioGraph()}
 syncSound();
}
for(const [i,t] of tracks.entries()){
 const btn=document.createElement('button');btn.type='button';
 btn.innerHTML='<span>'+String(i+1).padStart(2,'0')+'</span><div><b>'+t.title+'</b><small>'+t.artist+'</small></div><span>'+rt(t.length)+'</span>';
 btn.onclick=()=>{audioGraph();if(currentSong===i)playPause(ambient.paused||needsTap);else changeSong(i)};
 $('#queue').append(btn);
}
playKey.onclick=()=>playPause(ambient.paused||needsTap);
$('#backSong').onclick=()=>{audioGraph();changeSong(currentSong-1)};
$('#skipSong').onclick=()=>{audioGraph();changeSong(currentSong+1)};
seek.oninput=()=>{userSeeking=true;progressBar()};
seek.onchange=()=>{
 const seconds=Number(seek.value);
 userSeeking=false;
 if(ambient.readyState>0)ambient.currentTime=seconds;
 else ambient.addEventListener('loadedmetadata',()=>ambient.currentTime=seconds,{once:true});
 progressBar();
};
seek.addEventListener('pointercancel',()=>{userSeeking=false;progressBar()});
for(const f of [musicGain,windGain])f.oninput=()=>{audioGraph();volumes()};
for(const ev of ['timeupdate','durationchange','loadedmetadata','seeked'])ambient.addEventListener(ev,progressBar);
for(const ev of ['play','pause','playing'])ambient.addEventListener(ev,labelSound);
ambient.addEventListener('ended',()=>{if(wantsPlay)changeSong(currentSong+1)});
ambient.addEventListener('error',()=>{needsTap=true;labelSound();$('#audioStatus').textContent='Ошибка загрузки'});
function toggleRadio(show,restore=false){
 if(show){closeMenu();closeSearch();query.blur();progressBar()}
 soundSwitch.setAttribute('aria-expanded',String(show));radio.hidden=!show;
 if(!show&&restore)soundSwitch.focus({preventScroll:true});
}
soundSwitch.onclick=()=>toggleRadio(radio.hidden);
$('#closeRadio').onclick=()=>toggleRadio(false,true);
document.addEventListener('pointerdown',e=>{
 if(!radio.hidden&&!radio.contains(e.target)&&!soundSwitch.contains(e.target))toggleRadio(false)
},true);
document.addEventListener('focusin',e=>{
 if(!radio.hidden&&!radio.contains(e.target)&&!soundSwitch.contains(e.target))toggleRadio(false)
});
window.addEventListener('keydown',e=>{
 if(radio.hidden)return;
 if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();toggleRadio(false,true);return}
 if(radio.contains(e.target)&&!['Tab','Shift'].includes(e.key))e.stopPropagation();
},true);
function unlockAudio(e){
 if(!e.isTrusted||document.hidden)return;
 flightEnabled=true;
 if(!context||context.state!=='running'||!musicBus)audioGraph();
 if(!radio.contains(e.target)&&wantsPlay&&(needsTap||ambient.paused))syncSound();
 if(context?.state==='running'&&musicBus&&(!wantsPlay||!ambient.paused)){
  for(const name of gestures)window.removeEventListener(name,unlockAudio,true);
 }
}
const gestures=['pointerdown','pointerup','click','touchend','keydown'];
for(const name of gestures)window.addEventListener(name,unlockAudio,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{syncSound();if(!document.hidden)request()});
window.addEventListener('pageshow',e=>{if(e.persisted)syncSound()});
if('mediaSession' in navigator){
 for(const [a,fn] of Object.entries({play:()=>playPause(true),pause:()=>playPause(false),nexttrack:()=>changeSong(currentSong+1),previoustrack:()=>changeSong(currentSong-1)})){
  try{navigator.mediaSession.setActionHandler(a,fn)}catch{}
 }
}
document.addEventListener('DOMContentLoaded',()=>changeSong(0),{once:true});

$('#menuRadio').onclick=()=>toggleRadio(true);
const dialog=$('#importer'),pick=$('#pick'),msg=$('#message');
function openFiles(){
 closeMenu();closeSearch();
 $('#modalName').textContent=ships[selection].name;
 $('#official').href='https://robertsspaceindustries.com/en/pledge/ships/'+ships[selection].official;
 $('#fileStatus').textContent=custom[selection]?'Подключён файл '+custom[selection].name+'.':'Фотографии ангара от RSI включены в сайт. В анимации полёта используется демонстрационная модель. Можно подключить свой файл.';
 $('#unload').hidden=!custom[selection];msg.className='';msg.textContent='Файлы остаются в этом браузере.';
 dialog.showModal();
}
$('#model').onclick=$('#manage').onclick=openFiles;
$('#attach').onclick=()=>pick.click();
function updateThumb(n){
 let pic=all('#ships img')[n],g=custom[n];
 if(!g){
  const it=Market.find(ships[n].name)||Market.find('350r');
  pic.classList.remove('webThumb');
  pic.src=art['assets/thumb'+n+'.webp'];
  Photos.get(it).then(url=>{if(!custom[n]){pic.src=url;pic.classList.add('webThumb')}}).catch(()=>{});
 }
 else{pic.classList.remove('webThumb');const tmp=document.createElement('canvas');Raster.onCanvas(tmp,g,348,g.home);pic.src=tmp.toDataURL('image/webp',.92);}
}
pick.onchange=async()=>{
 const files=Array.from(pick.files),axis=$('#axis').value,n=selection;pick.value='';if(!files.length)return;
 msg.textContent='Читаю геометрию и материалы…';msg.className='';$('#attach').disabled=true;
 try{
  const data=await Models.load(files,axis);custom[n]=data;updateThumb(n);
  useShip(n);navigate(0);
  try{await Models.storage('put',n,{files,axis});dialog.close();}
  catch{msg.textContent='Модель подключена до закрытия страницы. Браузер не смог сохранить файл.';$('#unload').hidden=false;}
 }catch(e){msg.className='error';msg.textContent=(/^[А-ЯЁ]/.test(e.message)?e.message:'Не удалось открыть модель. Проверь формат и комплект файлов.');}
 finally{$('#attach').disabled=false}
};
$('#unload').onclick=async()=>{
 const n=selection;custom[n]=null;updateThumb(n);useShip(n);await Models.storage('delete',n).catch(()=>{});dialog.close();
};
dialog.onclick=e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();}};
function start(){
 useShip(0);resize();pos=dest;for(let i=0;i<4;i++)updateThumb(i);
 const texture=new Image();
 texture.onload=()=>{
  try{let c=document.createElement('canvas');c.width=texture.naturalWidth;c.height=texture.naturalHeight;let ctx=c.getContext('2d');ctx.drawImage(texture,0,0);Raster.setTexture(ctx.getImageData(0,0,c.width,c.height).data,c.width,c.height);}catch{}
  ready=true;invalidate();request();
 };
 texture.onerror=()=>{ready=true;request()};texture.src=art['assets/alloy.webp'];
 for(let i=0;i<4;i++)Models.storage('get',i).then(async v=>{
  if(!v||custom[i])return;custom[i]=await Models.load(v.files,v.axis);updateThumb(i);if(selection===i)useShip(i);
 }).catch(()=>{});
}
start();
window.flightStarted=true;

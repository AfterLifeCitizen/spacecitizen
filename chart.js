/* Schematic orbital coordinates for information display. */
(function(host){
 const {systems,locations,waypoint}=Market,{cos,sin,hypot,min,max,PI}=Math;
 const esc=x=>String(x??'').replace(/[<>"'&]/g,z=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[z]));
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),f=n=>+n.toFixed(2);
 const stars={Stanton:['#ffe9b8','#ffac45','#b54f14'],Pyro:['#ffd4aa','#ff6132','#c92a0a'],Nyx:['#e4faff','#89d1ff','#2465da']};
 const groups={Stanton:[['Hurston',-125,-94,22,'#bb835a',['Arial','Aberdeen','Magda','Ita']],['Crusader',125,166,32,'#d7b79a',['Cellin','Daymar','Yela']],['ArcCorp',263,-177,21,'#ad7362',['Lyria','Wala']],['microTech',-353,184,23,'#a9d8fa',['Calliope','Clio','Euterpe']]],
 Pyro:[['Pyro I',72,57,14,'#bd603d',[]],['Monox',-136,-74,18,'#bc9570',[]],['Bloom',134,-162,22,'#85b9bb',[]],['Pyro V',-243,148,34,'#c4b271',['Ignis','Vatra','Adir','Fairo','Fuego','Vuur','Pyro IV']],['Terminus',368,153,23,'#77899f',[]]],
 Nyx:[['Nyx I',-72,90,17,'#b67e59',[]],['Nyx II',146,-115,20,'#c09d74',[]],['Delamar',-270,-110,17,'#a19387',[]],['Nyx III',258,265,30,'#80b7cc',[]]]};
 const fixed={9:[286,-204],10:[-144,-117],11:[-381,192],12:[151,189],18:[303,-146],22:[-172,-68],23:[195,219],35:[-346,237],37:[78,210],34:[-294,-302],36:[404,-42],38:[100,352],45:[27,-134],46:[19,350],47:[-368,-153],48:[-315,191],49:[344,-229],50:[-402,-260],51:[167,-189],52:[-134,162],53:[33,247],54:[-276,-107],55:[405,184],56:[386,-320],57:[90,-108],86:[-292,-129],87:[-58,-246],88:[297,43],89:[-195,192],90:[165,-207],91:[-418,113],92:[358,-225],93:[-302,129],94:[173,112],95:[-89,-150],96:[-64,58],97:[211,156],98:[240,10],99:[-73,-207]};
 const lag={45:'PYR2-L4',46:'PYR6-L4',47:'PYR6-L3',48:'PYR5-L2',49:'PYR6-L5',51:'Bloom',52:'PYR3-L3',53:'PYR5-L5',54:'PYR5-L4',55:'Terminus',57:'PYR3-L1',98:'PYR3-L4',99:'PYR3-L5'};
 const points={},bodies={},region={};let auto=-1;
 function seed(s){let v=934753;for(const c of String(s))v=(v*31+c.charCodeAt(0))>>>0;return ()=>((v=Math.imul(v,1664525)+1013904223>>>0)/4294967296)}
 function add(p){points[p.id]=p;(region[p.s]??=[]).push(p);if(p.id<0){if(p.r)bodies[p.n]=p;waypoint(p.n,p.r?'planet':'loc',[p.parent,p.s].filter(Boolean).join(' · '),p.s,p.id,p.t)}}
 for(let s of systems)for(let [n,x,y,r,tint,moons] of groups[s]){
  add({n,s,x,y,r,tint,id:auto--,t:'planet'});
  moons.forEach((v,i)=>{const a=.25+2*PI*i/moons.length,R=(moons.length>4?90:65)+(i%2)*14;
   add({n:v,id:auto--,s,t:'moon',x:x+(v==='Yela'?65:cos(a)*R),y:y+(v==='Yela'?44:sin(a)*R*.81),r:v==='Pyro IV'?10:6,tint:['#95abc1','#d6ae88','#9a9c92','#c6bdb2'][i%4],parent:n})
  })
 }
 function place(n,body,s,t){
  const star=bodies[body],rand=seed(n);
  if(!star||star.s!==s){let a=rand()*2*PI;return [410*cos(a),327*sin(a)]}
  const l=n.match(/^[A-Z]{3}-L(\d)/);
  if(l){let j=+l[1],a=Math.atan2(star.y/.83,star.x)+[0,0,0,PI,PI/3,-PI/3][j],r=hypot(star.x,star.y/.83)+[0,-57,55,0,0,0][j];return [r*cos(a),r*sin(a)*.83]}
  let a=rand()*2*PI,dist=t==='poi'?star.r*.6+rand()*12:star.r+12+rand()*19;
  return [star.x+cos(a)*dist,star.y+sin(a)*dist];
 }
 for(let [id,[n,s,b,t]] of Object.entries(locations)){
  const [x,y]=fixed[id]||place(n,b,s,t);
  add({id:+id,n,s,x,y,t:t.toLowerCase(),parent:b,tag:lag[id]});
 }
 for(const [n,type,parent,s] of ChartData.pois){
  if(!systems.includes(s)||Object.values(points).some(p=>p.n===n))continue;
  const b=parent==='MicroTech'?'microTech':parent,[x,y]=place(n,b,s,'poi');
  add({n,id:auto--,s,t:'poi',x,y,parent:b,tag:type});
 }
 for(const [n,x,y] of [['PYAM-FARSTAT-1-3',-74,-55],['PYAM-FARSTAT-3-5',-104,-173],['PYAM-FARSTAT-5-1',-191,119],['PYAM-FARSTAT-5-3',243,-148],['PYAM-FARSTAT-6-2',427,179]])add({n,x,y,s:'Pyro',id:auto--,t:'station'});
 const circ=(x,y,r,a)=>'<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r)+'" '+a+'/>';
 const path=(d,a)=>'<path d="'+d+'" '+a+'/>';
 const orb=(x,y,a,b,c)=>'<ellipse cx="'+f(x)+'" cy="'+f(y)+'" rx="'+f(a)+'" ry="'+f(b)+'" '+c+'/>';
 const label=(x,y,n,size,color,other='')=>'<text x="'+f(x)+'" y="'+f(y)+'" fill="'+color+'" font-size="'+f(size)+'" stroke="#040a12" stroke-width="4" paint-order="stroke" '+other+'>'+esc(n)+'</text>';
 let defs='<defs>';
 for(let n of systems){const [a,b,c]=stars[n];
 defs+='<radialGradient id="halo'+n+'"><stop stop-color="'+a+'"/><stop offset=".09" stop-color="'+b+'" stop-opacity=".85"/><stop offset=".25" stop-color="'+b+'" stop-opacity=".36"/><stop offset=".5" stop-color="'+c+'" stop-opacity=".21"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient><radialGradient id="sun'+n+'" cx=".42" cy=".4" r=".65"><stop stop-color="white"/><stop offset=".52" stop-color="'+a+'"/><stop offset=".91" stop-color="'+b+'"/><stop offset="1" stop-color="#fffdec"/></radialGradient>'}
 defs+='<radialGradient id="planetShadow" cx=".23" cy=".25" r=".76"><stop stop-color="#fff" stop-opacity=".56"/><stop offset=".45" stop-color="#101525" stop-opacity=".12"/><stop offset=".93" stop-color="#040916" stop-opacity=".89"/><stop offset="1" stop-color="#060b17"/></radialGradient></defs>';
 function sun(s,x,y,r){
  const [a,b]=stars[s];let z=circ(x,y,r*6.8,'fill="url(#halo'+s+')"')+orb(x,y,r*5.7,.76,'fill="'+a+'" opacity=".22"')+orb(x,y,r*2.7,.53,'fill="'+a+'" opacity=".78"')+circ(x,y,r,'fill="url(#sun'+s+')" stroke="'+a+'" stroke-width=".58"');
  const rng=seed(s);let d='';for(let i=0;i<90;i++){let p=rng()*6.28,l=r*(1+rng()*.16);d+='M'+f(x+cos(p)*r)+' '+f(y+sin(p)*r)+'L'+f(x+cos(p)*l)+' '+f(y+sin(p)*l)}
  return z+path(d,'stroke="'+b+'" stroke-width=".7" opacity=".8"');
 }
 function globe(p,x,y,r){
  let z=circ(x,y,r,'fill="'+p.tint+'"'),v=seed(p.n),t='';
  if(r>7){
   for(let i=0;i<(r>18?90:38);i++){
    const h=v()*2-1,w=Math.sqrt(1-h*h),a=(v()-.5)*w*1.35;
    const line=['Pyro V','Crusader','Nyx III'].includes(p.n);
    let len=line?w*.96:w*.24*v();
    t+='M'+f(x+((line?0:a)-len)*r)+' '+f(y+h*r)+'h'+f(2*r*len);
   }
   z+=path(t,'stroke="#f0f3ff" stroke-width="'+f(max(.45,r*.043))+'" opacity=".2"');
  }
  return z+circ(x,y,r,'fill="url(#planetShadow)" stroke="'+p.tint+'" stroke-width=".78" stroke-opacity=".93"');
 }
 function space(w,h){
  const rand=seed('132'),arr=[];for(let i=0;i<min(1800,w*h/650);i++)arr.push(circ(rand()*w,rand()*h,.29+rand()**5*.75,'fill="'+(i%8?'#d8ebff':'#8accff')+'" opacity="'+f(.15+.65*rand())+'"'));return arr.join('')
 }
 function layout(w,h){return systems.map((s,i)=>({s,x:[.24,.51,.76][i]*w,y:[.275,.661,.232][i]*h,r:[.032,.04,.027][i]*min(w,h*1.07)}))}
 function overview(w,h,offers,missions=[]){
  const nodes=layout(w,h),small=w<445||h<380;let str=defs;
  for(let i=0;i<3;i++){let a=nodes[i],b=nodes[(i+1)%3];str+=path('M'+a.x+' '+a.y+' L'+b.x+' '+b.y,'stroke="#8aa7c7" stroke-opacity=".43" stroke-dasharray="4 7"')}
  for(let {s,x,y,r} of nodes){
   const list=offers.filter(o=>(o.sys||points[o.loc]?.s)===s),cl=stars[s],ps=region[s].filter(o=>o.t==='planet'),n=ps.length;
   const radius=min(w*.222,h*.257);r=max(8,r);
   str+='<g data-sun="'+s+'"><g transform="rotate(-16 '+x+' '+y+')">';
   let rand=seed(s+'Overview');for(let i=0;i<n;i++){
    const a=r*1.65+(radius-r*1.65)*(i+1)/n,b=a*.537,t=rand()*2*PI;
    str+=orb(x,y,a,b,'fill="none" stroke="#92afca" stroke-opacity=".36" stroke-width=".85"')+globe(ps[i],x+cos(t)*a,y+sin(t)*b,min(7,max(2.4,r*.252*(i===1?1.4:1))));
   }
   str+='</g>'+sun(s,x,y,r);
   const y0=y+radius*.514+(small?8:13);
   str+=label(x,y0,s.toUpperCase(),small?14:min(22,w*.034),cl[0],'font-weight="700" letter-spacing="2.2" text-anchor="middle"');
   let count=missions.filter(t=>ChartData.jobs[t][3].includes(s)).length;
   const sub=list.length?'Точек: '+new Set(list.map(r=>r.loc||r.shop)).size:count?'Заданий: '+count:offers.length?'Нет предложений':'Открыть';
   str+=label(x,y0+(small?17:23),sub,small?11.8:13.6,list.length?'#ff8b55':count?'#9ae0ff':'#a2b3c6','font-weight="500" text-anchor="middle"');
   if(list.length){let mx=x+r*1.58,my=y-r*1.46;str+=circ(mx,my,small?7.2:9,'fill="#ff773e" stroke="#ffc99b" stroke-width="1"')+circ(mx,my,3,'fill="#251108"')}
   str+=orb(x,y+15,radius*.98,radius*.69+18,'fill="transparent"')+'</g>';
  }
  return str;
 }
 const scale=(w,h,z)=>min(w/1000,h/858)*z;
 function draw(w,h,s,v,offers,chosen){
  const k=scale(w,h,v.z),X=x=>w/2+(x-v.x)*k,Y=y=>h/2+(y-v.y)*k,small=w<440||h<390;
  const marked=new Set(offers.map(a=>a.loc));let str=defs,sc=clamp(Math.sqrt(k),.55,1.93),occupied=[],names=[],badges=[],front=[];
  const rand=seed('Belt'+s);
  for(let rad of s==='Nyx'?[307,470]:s==='Stanton'?[272]:[106,390]){
   let d='';for(let i=0;i<520;i++){const a=rand()*6.283,r=rad*(1+(rand()-.5)*.064);let x=X(r*cos(a)),y=Y(.83*r*sin(a));if(x>=0&&x<w&&y>=0&&y<h)d+='M'+f(x)+' '+f(y)+'l.6 .8'}
   str+=path(d,'stroke="#97afcb" stroke-width="'+f(sc*1.2)+'" opacity=".32"');
  }
  for(const p of region[s].filter(o=>o.t==='planet')){
   let R=hypot(p.x,p.y/.83)*k;str+=orb(X(0),Y(0),R,R*.83,'fill="none" stroke="#7ea5c6" stroke-opacity=".36"');
  }
  const sr=clamp(sc*23,10,57);str+=sun(s,X(0),Y(0),sr);
  const pos=[],markers=[];
  for(const p of region[s]){
   let x=X(p.x),y=Y(p.y),sel=chosen===p.id,mark=marked.has(p.id);
   if(p.t==='poi'&&v.z<3&&!sel)continue;
   if(x< -52||x>w+52||y< -52||y>h+52)continue;
   let r=p.r?clamp(p.r*sc,p.t==='moon'?2.9:7,51):0;
   if(p.t==='moon'&&v.z>=1.2){let o=bodies[p.parent],rad=hypot(x-X(o.x),(y-Y(o.y))/.81);str+=orb(X(o.x),Y(o.y),rad,rad*.81,'stroke="#7991b7" fill="none" stroke-width=".6" stroke-opacity=".21"')}
   pos.push({p,x,y,sel,mark,r,weight:sel?99:mark?70:p.t==='planet'?64:p.t==='moon'?34:p.t==='station'||p.t==='city'?30:p.t==='outpost'?19:9});
  }
  pos.sort((a,b)=>a.weight-b.weight);
  for(const d of pos){
   let {p,x,y,sel,mark,r}=d;if(r)str+=globe(p,x,y,r);
   let glyph='';if(mark&&r)glyph=circ(x,y,r+3.5,'fill="none" stroke="#ff884c" stroke-width="2"')+circ(x+r*.75,y-r*.75,3.8,'fill="#ff884c" stroke="#ffd8b9" stroke-width="1"');
   let rr=r||((mark||sel)?(small?6.1:7.2):p.t==='poi'?1.5:3.1);
   if((mark||sel)&&!r){
    const space=small?14:18;
    if(markers.some(m=>hypot(x-m[0],y-m[1])<space)){
     for(let i=0;i<26;i++){
      const radius=space*Math.ceil((i+1)/8),cx=x+cos(i*2.4)*radius,cy=y+sin(i*2.4)*radius;
      if(!markers.some(m=>hypot(cx-m[0],cy-m[1])<space)&&cx>0&&cx<w&&cy>0&&cy<h){str+=path('M'+x+' '+y+'L'+cx+' '+cy,'stroke="#da754a" opacity=".7"');x=cx;y=cy;break}
     }
    }
    markers.push([x,y]);
   }
   d.x=x;d.y=y;d.rr=rr;
   if(!r){
    if(mark||sel)glyph=circ(x,y,rr*2.1,'fill="#ff7c37" fill-opacity=".12"')+circ(x,y,rr,'fill="#ff763a" stroke="'+(sel?'white':'#ffc092')+'" stroke-width="1.25"')+circ(x,y,rr*.37,'fill="#151017"');
    else glyph=p.t==='station'?path('M'+x+' '+(y-4)+'l4 4 -4 4 -4 -4Z','fill="#91accc" stroke="#081427"'):circ(x,y,rr,'fill="#7d95ae"');
   }
   if(sel)glyph+=circ(x,y,rr+5,'fill="none" stroke="#fff1d2" stroke-width="1.5" stroke-dasharray="6 3"');
   (mark||sel?front:badges).push('<g data-pin="'+p.id+'"><title>'+esc(p.n)+'</title>'+glyph+circ(x,y,max(rr+2,9),'fill="transparent"')+'</g>');
   if(mark||r>6||sel)occupied.push([x-rr-3,y-rr-3,x+rr+3,y+rr+3]);
  }
  occupied.push([X(0)-sr,Y(0)-sr,X(0)+sr,Y(0)+sr]);
  for(let {p,x,y,sel,mark,r,rr} of pos.reverse()){
   if(!(sel||mark||p.t==='planet'||(p.t==='moon'&&v.z>=1.28)||(p.t==='station'&&v.z>=1.5)||(p.t==='city'&&v.z>=1.3)||(p.t==='outpost'&&v.z>=2.4)||v.z>=5.2))continue;
   const fs=(small?11.7:13.2)+(sel?1:p.t==='planet'?1.5:0),bold=sel||p.t==='planet'||mark;
   let name=p.n.replace(/^((?:MIC|ARC|CRU|HUR)-L\d) .+$/,'$1').replace(/^People's Service Station /,'Station ').replace(/ Gateway \(\w+\)/,' Gateway').replace(/ Station$/,'').replace(/Rod's Fuel 'N Supplies/,"Rod’s Fuel").replace(/PYAM-EXHANG-0-1/,'Executive Hangars');
   let tw=name.length*fs*(bold?.57:.535)+7,ty=fs+4;
   for(let [ox,oy] of [[rr+6,-ty/2],[-tw-rr-6,-ty/2],[-tw*.5,rr+5],[-tw*.5,-rr-ty-5],[rr+4,-ty-rr*.6],[-tw-rr-4,rr*.5],[rr+5,rr*.6],[-tw-rr,-ty-rr*.85]]){
    let a=x+ox,b=y+oy;
    if(a<1||a+tw>w-1||b<2||b+ty>h-1||occupied.some(([l,t,r,e])=>a+tw>l&&a<r&&b+ty>t&&b<e))continue;
    occupied.push([a-1,b-1,a+tw+1,b+ty+1]);
    names.push('<g data-pin="'+p.id+'">'+label(a+3,b+ty*.745,name,fs,sel?'white':mark?'#ffac80':p.t==='planet'?'#e7f2ff':'#a2b8cc','font-weight="'+(bold?'650':'450')+'"')+'</g>');break;
   }
  }
  return str+badges.join('')+front.join('')+names.reverse().join('');
 }
 host.StarChart={points,region,bodies,space,overview,draw,layout,scale,esc};
})(window);

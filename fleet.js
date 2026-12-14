/* Original demonstration airframes. Coordinates: -X nose, +Y dorsal, +Z starboard. */
(function(host){
'use strict';
const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]), mul=(a,n)=>a.map(v=>v*n);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>mul(a,1/(Math.hypot(...a)||1)), dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const avg=a=>mul(a.reduce(add,[0,0,0]),1/a.length);
const lerp=(a,b,n)=>a.map((v,i)=>v+(b[i]-v)*n);
const rgb=h=>[h>>16,(h>>8)&255,h&255];
const PI=Math.PI, sin=Math.sin, cos=Math.cos;
const M={black:0x151920,dark:0x2d343d,steel:0x596371,alloy:0x939ca4,light:0xd9dad4,edge:0xe4e5e3,coal:0x0b1118,glass:0x173453,ice:0xc5fcff,red:0xff361b,yellow:0xffb03f};
function mesh(){
 const pos=[],idx=[],faces=[],glows=[],atlas=[],cache=new Map();
 function vert(p){const k=p.join('/'); if(cache.has(k))return cache.get(k);const id=pos.length/3;pos.push(...p);cache.set(k,id);return id;}
 function tri(a,b,c,color,flag=0,uv=null,dir=null,tex=0){
  let n=cross(sub(b,a),sub(c,a));if(dot(n,n)<1e-14)return;
  n=unit(n);if(dir&&dot(n,dir)<0)n=mul(n,-1);
  const an=n.map(Math.abs),m=an.indexOf(Math.max(...an));
  const coords=uv||[a,b,c].map(([x,y,z])=>m===0?[z*.38+.3,y*.38+.71]:[x*.275+.26,(m===1?z:y)*.275+.51]);
  idx.push(vert(a),vert(b),vert(c));
  faces.push(...n,...(Array.isArray(color)?color:rgb(color)),flag,...coords.flat(),tex);
 }
 function poly(points,col,flag=0,dir=null){for(let i=2;i<points.length;i++)tri(points[0],points[i-1],points[i],col,flag,null,dir);}
 function complete(){
  return {p:new Float32Array(pos),i:new Uint32Array(idx),f:new Float32Array(faces),glows,atlas,home:[.64,.52,-.04],size:12.8};
 }
 return {tri,poly,complete,glows,atlas};
}
function build(id){
 const geo=mesh(), {poly,glows}=geo;
 const A=[0xff591e,0xffbb39,0xde2b23,0x297ccc][id], B=[0xc0c1ba,0x718094,0x414651,0xf2f5f3][id], C=[0x747c82,0x344259,0x242932,0xb0c3d6][id];
 const {black,dark,steel,alloy,light,edge,coal,glass,ice,red,yellow}=M;
 let seed=158+id*600;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const choose=a=>a[Math.floor(rnd()*a.length)];
 function join(r1,r2,paint,seg=0,flag=0){
  const n=r1.length,p0=avg([...r1,...r2]);
  for(let i=0;i<n;i++){
   let j=(i+1)%n,q=[r1[i],r1[j],r2[j],r2[i]];
   const color=typeof paint==='function'?paint(i,seg):paint;
   if(color!=null)poly(q,color,flag,sub(avg(q),p0));
  }
 }
 function edges(rings,paint,flag=0,sealed=true){
  for(let j=1;j<rings.length;j++)join(rings[j-1],rings[j],paint,j-1,flag);
  if(sealed){
   const end=rings.length-1, v=sub(avg(rings[end]),avg(rings[0])); 
   poly(rings[0],typeof paint==='function'?paint(0,0):paint,flag,mul(v,-1));
   poly(rings[end],typeof paint==='function'?paint(0,end-1):paint,flag,v);
  }
  return rings;
 }
 // Lofts use independent top, flank and belly sections.
 function loft(data,paint,flag=0,profile=0){
  const section=profile===1?[[-.48,1],[.48,1],[1,.27],[.98,-.23],[.5,-1],[-.5,-1],[-.98,-.23],[-1,.27]]:[[-.7,1],[.7,1],[1,.55],[1,-.54],[.63,-1],[-.63,-1],[-1,-.54],[-1,.55]];
  return edges(data.map(([x,y,w,h,z=0])=>section.map(([u,v])=>[x,y+v*h,z+u*w])),paint,flag);
 }
 function rod(a,b,r,paint,n=8,r2=r,flag=0){
  let d=unit(sub(b,a)),u=unit(cross(d,Math.abs(d[1])<.95?[0,1,0]:[1,0,0])),v=cross(d,u);
  const ring=(p,w)=>Array.from({length:n},(_,i)=>add(p,add(mul(u,cos(2*PI*i/n)*w),mul(v,sin(2*PI*i/n)*w))));
  edges([ring(a,r),ring(b,r2)],paint,flag);
 }
 function box(x,y,z,l,h,w,col,flag=0){
  let ring=X=>[[X,y-h/2,z-w/2],[X,y+h/2,z-w/2],[X,y+h/2,z+w/2],[X,y-h/2,z+w/2]];
  edges([ring(x-l/2),ring(x+l/2)],col,flag);
 }
 function slab(points,height,thick,paint,bev=.025,tilt=0,em=0){
  const ctr=avg(points.map(a=>[a[0],0,a[1]]));
  let ring=(h,b)=>points.map(([x,z])=>[x+(ctr[0]-x)*b,height+h+Math.abs(z)*tilt,z+(ctr[2]-z)*b]);
  const top=ring(thick/2,bev),mid=ring(thick*.19,0),bottom=ring(-thick*.5,bev*.8);
  join(bottom,mid,black);join(mid,top,paint===black?steel:C);
  poly(top,paint,em,[0,1,0]);poly(bottom,paint===B?C:dark,0,[0,-1,0]);
  return top;
 }
 function lamp(p,w,c){box(...p,w,.033,.039,c,2);glows.push({p,r:Math.max(.09,w*1.1),c:rgb(c)});}
 const mainPaint=(i,j)=>i===0?B:[3,4,5].includes(i)?dark:[2,6].includes(i)?(j%3===0?steel:dark):C;
 function cockpit(x0,L,w,base,peak){
  let params=[[0,.05,.01],[.1,.5,.26],[.26,.83,.66],[.46,.98,.91],[.63,1,1],[.79,.96,.96],[.91,.75,.72],[1,.45,.14]];
  const ring=([f,a,h],pad=0)=>Array.from({length:15},(_,j)=>{
   const t=(j/14-.5)*PI;
   return [x0+L*f+(1-cos(t))*.14,base+cos(t)*(h*peak+pad)+.11*f,(w*a+pad)*sin(t)];
  });
  const shell=params.map(k=>ring(k));
  edges(shell,glass,1);
  for(let i of [1,4,6,7]){
   let k=params[i],r1=ring(k,.022),r2=r1.map(p=>add(p,[i===4?.045:.08,0,0]));
   join(r1,r2,i===4?dark:black);
   join(r2,r2.map(p=>add(p,[.019,.005,0])),steel);
  }
  for(let s of [0,14])for(let i=1;i<shell.length;i++)rod(shell[i-1][s],shell[i][s],.047,black,5);
  for(let i=2;i<shell.length;i++)rod(shell[i-1][7],shell[i][7],.021,steel,5);
  // Raised fairing running aft of the canopy.
  loft([[x0+L*.85,base+.14,w*.85,peak*.61],[x0+L,base+.18,w*.84,peak*.55],[x0+L+.52,base+.1,w*.6,peak*.39],[x0+L+2,base-.03,w*.41,peak*.2]],(i,j)=>i===0?B:j===0?black:C);
 }
 function turbine(y,z,x,L,r,slim=false){
  const pt=(t,w,h=w)=>[x+L*t,y,w*r,h*r,z], left=(d)=>x+L*d;
  // intake, compressor, shroud, three-stage nozzle
  loft([pt(-.02,.64,.59),pt(.05,.96,.86),pt(.28,1,.95),pt(.63,.98,.88),pt(.82,.83,.8)],(i,j)=>j===0?black:[2,6].includes(i)?dark:j===2?C:B);
  const R=(f,ratio,cy=0)=>[left(f),y+cy,z];
  const tube=(a,b,width,width2,col,n=12,flag=0)=>rod(R(a),R(b),r*width,col,n,r*width2,flag);
  tube(-.035,.001,.57,.67,steel,8);tube(-.038,-.037,.51,.51,coal);
  tube(-.044,-.039,.26,.23,black);
  for(let i=-2;i<=2;i++)box(left(-.042),y+i*r*.142,z,.035,.025,r*(.9-.04*i*i),steel);
  for(let i=0;i<5;i++){
   const k=[.68,.74,.78,.85,.9][i];tube(k,k+.077,[.92,1,.94,.89,.82][i],[1,.96,.8,.82,.77][i],[black,steel,dark,black,C][i],12);
  }
  tube(.94,1.005,.84,.69,black);tube(1.005,1.01,.62,.56,0x59dfff,16,2);tube(1.01,1.013,.48,.41,0xeaffff,16,2);
  glows.push({p:[left(1.02),y,z],r:r*1.83,c:[48,167,255],engine:true});
  for(let j=0;j<12;j++){
   let t=PI*j/6,p=(f,d)=>[left(f),y+sin(t)*r*d,z+cos(t)*r*d];
   rod(p(.82,.95),p(.99,.74),r*.062,j%2?steel:alloy,5,r*.036);
   rod(p(.69,1),p(.79,1.015),r*.04,black,4);
  }
  const cap=loft([pt(.015,.68,.74),pt(.08,.84,.95),pt(.37,.84,1.04),pt(.5,.8,1.005),pt(.64,.85,.92)],(i,j)=>[3,4,5].includes(i)?dark:j===0?C:j===2?A:B);
  for(let j=0;j<4;j++)box(left(.23+j*.025),y+1.015*r,z,.063,.046,r*.76,black);
  for(let j=0;j<7;j++)box(left(.52+j*.019),y+r*(1.015-.011*j),z,.047,.061,r*1.04,j%2?steel:black);
  box(left(.15),y+.989*r,z,.4,.03,.127,dark);box(left(.12),y+1.012*r,z,.14,.026,.057,yellow,2);
  if(!slim)for(let s of [-1,1])rod([left(.32),y+.48*r,z+s*r*.94],[left(.66),y+.36*r,z+s*r*.95],.045,steel,7);
 }
 function fin(s,z,coords,base=0,cant=.42){
  let p=(a,b)=>[a[0],a[1]+base,s*(z+cant*a[1]+b)];
  const pt=coords.map(x=>p(x,.08)),back=coords.map(x=>p(x,-.08));
  edges([pt,back],(i,j)=>i===0?C:dark);
  poly(pt,B,0,[0,0,s]);poly(back,C,0,[0,0,-s]);
  const band=(a,b,clr,bias=.09)=>{
   const [q,w,e,r]=coords;
   const panel=[lerp(q,w,a),lerp(q,w,b),lerp(r,e,b),lerp(r,e,a)];
   poly(panel.map(x=>p(x,bias)),clr,0,[0,0,s]);
   poly(panel.map(x=>p(x,-bias)),clr,0,[0,0,-s]);
  };
  band(.03,.33,dark);band(.43,.46,steel);band(.61,.76,A);band(.79,.82,A);band(.92,1,black);
  lamp(p(coords[1],.01),.11,s>0?red:ice);
 }
 function wing(s,root,tip,x0,x1,x2,x3,elevation,tilt,style){
  // Separate leading edges, wing skins, control surfaces and inset markings.
  const w=(t,p)=>[x0+(x1-x0)*t+((x3-x0)*(1-t)+(x2-x1)*t)*p,(root+(tip-root)*t)*s];
  const panel=(a,b,c,d,h,t,paint,bev=.024)=>slab([w(a,c),w(b,c),w(b,d),w(a,d)],h,t,paint,bev,tilt);
  panel(0,1,0,1,elevation,.26,C);
  panel(.025,.99,.02,.13,elevation+.11,.12,black);
  panel(.025,.997,.025,.048,elevation+.181,.02,light);
  panel(0,.965,.13,.79,elevation+.123,.081,B);
  panel(.02,.98,.79,.97,elevation+.101,.091,steel);
  panel(.075,.84,.71,.768,elevation+.164,.02,dark);
  panel(.07,.17,.163,.7,elevation+.164,.021,C);
  panel(.21,.32,.14,.7,elevation+.171,.017,style===1?dark:C);
  panel(.32,.33,.2,.6,elevation+.173,.02,black);
  panel(.42,.46,.16,.68,elevation+.168,.013,A);
  panel(.47,.481,.16,.68,elevation+.168,.013,A);
  panel(.69,.82,.04,.965,elevation+.173,.024,A);
  panel(.83,.855,.011,.975,elevation+.173,.021,A);
  panel(.862,.965,.15,.78,elevation+.176,.023,style===2?black:C);
  panel(.92,.996,.81,.97,elevation+.165,.019,black);
  panel(.68,.81,.05,.97,elevation-.14,.03,A);
  for(let j=0;j<7;j++)panel(.195,.31,.23+j*.054,.259+j*.054,elevation+.192,.015,black);
  for(let j=0;j<4;j++)panel(.43+j*.085,.44+j*.085,.82,.974,elevation+.154,.02,black);
  for(let j=0;j<5;j++)panel(.91,.967,.2+j*.075,.23+j*.075,elevation+.207,.01,light);
  // Twin outlined flight markings.
  for(let j=0;j<2;j++){
   const t=.51+j*.072,clr=style===2?edge:dark;
   const patch=(u,v)=>{const [x,Z]=w(u,v);return [x,elevation+.2+tilt*Math.abs(Z),Z]};
   for(let [a,b,c,d] of [[t,t+.059,.28,.315],[t,t+.059,.57,.6],[t,t+.015,.315,.57],[t+.044,t+.059,.315,.57]].slice(0,j?4:3))
    poly([patch(a,c),patch(b,c),patch(b,d),patch(a,d)],clr,0,[0,1,0]);
  }
  const y=elevation+tilt*tip+.04, z=tip*s, L=x2-x1;
  loft([[x1-.42,y,.05,.06,z],[x1+.09,y,.17,.15,z],[x2-.03,y,.137,.14,z],[x2+.24,y,.043,.063,z]],(i,j)=>j===0?dark:j===1?C:black);
  lamp([x1+.07,y+.145,z],.18,s>0?red:ice);
  if(id!==3){
   // Navigation booms and wingtip fairings
   rod([x1-.38,y-.02,z],[x1-1.42,y-.02,z],.066,C,8,.032);
   rod([x1-1.18,y-.02,z],[x1-1.49,y-.02,z],.05,dark,6,.034);
   const pz=tip*.76*s,py=elevation+tilt*tip*.76-.18,px=w(.76,.33)[0];
   loft([[px-1.37,py,.08,.07,pz],[px-.9,py,.19,.15,pz],[px+.7,py,.18,.17,pz],[px+1.04,py,.08,.1,pz]],(i,j)=>j===0?dark:j===1?C:black);
   rod([px-1.23,py,pz],[px-1.81,py,pz],.052,dark,7,.034);
  }
 }
 function tech(x,y,z,l,w){
  box(x,y,z,l,.125,w,black);
  for(let i=0;i<14;i++){
   let len=.05+rnd()*.28;
   box(x-l*.4+rnd()*l*.78,y+.111,z+w*(rnd()-.5)*.8,len,.02+.12*rnd(),.06+rnd()*.11,choose([alloy,dark,steel,dark,black]));
  }
  rod([x-l*.48,y+.1,z-w*.36],[x+l*.48,y+.1,z-w*.36],.033,alloy,5);
  for(let j=0;j<6;j++)box(x+l*.31-.12*j,y+.17,z+.06,.056,.04,.18,steel);
 }
 const specs=[
  [[-6.55,-.33,.115,.084],[-6.23,-.28,.27,.15],[-5.48,-.197,.48,.236],[-4.45,-.08,.72,.37],[-3.61,.008,.88,.51],[-2.15,.025,1.06,.67],[-.56,.035,1.29,.77],[1.3,.02,1.43,.81],[3.59,-.02,1.11,.61],[4.35,.02,.84,.47]],
  [[-5.8,-.25,.25,.19],[-5.45,-.21,.57,.3],[-4.44,-.13,.77,.45],[-3.53,-.01,1.01,.58],[-2.39,.01,1.1,.73],[-1.21,.06,1.37,.78],[.74,0,1.8,.85],[3.1,-.06,1.48,.77],[4.32,.04,.97,.56]],
  [[-6.5,-.35,.07,.07],[-5.6,-.21,.53,.19],[-4.12,-.094,.84,.37],[-2.91,0,.99,.52],[-1,.045,1.3,.63],[.21,0,1.67,.66],[2.46,0,2.1,.57],[4.62,-.09,.55,.3]],
  [[-7.02,-.18,.09,.08],[-6.45,-.075,.56,.27],[-5.41,.03,.8,.45],[-4.15,.16,.975,.58],[-2.89,.16,1.09,.76],[-1,.19,1.28,.81],[.47,.17,1.44,.78],[2.05,.08,1.32,.72],[3.3,0,1.03,.6],[5.3,-.17,.46,.29]]
 ][id];
 const hull=loft(specs,mainPaint,0,id===3?0:1);
 const sideStripe=(i,j,u,v,col)=>{
  const a=hull[j][i],b=hull[j][i+1],c=hull[j+1][i+1],d=hull[j+1][i], sign=i===1||i===2?1:-1;
  const n=[0,.006,.009*sign];
  poly([lerp(a,b,u),lerp(a,b,v),lerp(d,c,v),lerp(d,c,u)].map(x=>add(x,n)),col,0,n);
 };
 for(let j=0;j<specs.length-1;j++){
  for(let i of [1,6]){
   const u=i===1?.37:.36,v=i===1?.64:.63;
   sideStripe(i,j,u,v,j===0?black:A);sideStripe(i,j,v+.05,v+.093,dark);
  }
 }
 // Nose armour, optical markers and ventral spine
 const X=specs[0][0];
 loft([[X-.061,-.307,.087,.067],[X+.065,-.29,.178,.118],[X+.2,-.26,.205,.117]],dark);
 loft([[-4.96,-.41,.18,.09],[-3.36,-.52,.53,.218],[-1.5,-.6,.6,.27],[1.54,-.54,.72,.39],[4,-.37,.35,.187]],(i,j)=>j===1?C:dark);
 if(id===0){
  cockpit(-4.69,3.98,.668,.393,1.005);
  turbine(.065,0,1.1,3.92,.816,true);
  tech(1.16,.858,0,1.3,.68);
 }else if(id===1){
  cockpit(-4.32,3.4,.829,.52,1.11);
  turbine(.055,0,1.22,4.35,1.08);
  rod([.77,.7,0],[.77,1.09,0],1.13,dark,16,.91);
  rod([.77,1.08,0],[.77,1.22,0],.89,C,16,.82);
  rod([.77,1.2,0],[.77,1.29,0],.64,A,16,.57);
  rod([.77,1.28,0],[.77,1.34,0],.49,black,16,.4);
 }else if(id===2){
  cockpit(-4.65,3.8,.742,.353,.869);tech(2.4,.568,0,1,.75);
 }else{
  cockpit(-5.46,4.79,.893,.623,1.05);loft([[-.8,.7,.75,.42],[.5,.76,1.03,.51],[2.4,.65,.64,.37],[4,.3,.49,.28]],B);
 }
 for(let s of [-1,1]){
  const flip=pts=>pts.map(([x,z])=>[x,s*z]);
  // Raised chines along the nose
  let chine=specs.slice(1,7).map(([x,y,w,h],j)=>[x,y-h*.07,w*(j===0?.08:.167),h*.29,w*.964*s]);
  loft(chine,(i,j)=>i===0?C:j===3?A:dark);
  for(let j of [1,3]){
   let [x,y,w,h,z]=chine[j];lamp([x+.065,y+.02,z+w*s],.119,j===1?ice:yellow);
  }
  if(id===0){
   wing(s,1.26,5.67,-1.92,3.01,4.22,3.68,-.06,-.047,0);
   slab(flip([[-3.66,.745],[-2.96,1.248],[-1.2,2.09],[-.42,2.3],[.31,.91]]),-.055,.328,C);
   slab(flip([[-3.17,.88],[-.3,1.665],[1.42,1.04],[-.14,.704]]),.092,.17,B);
   loft([[-2.55,.002,.081,.13,1.02*s],[-1.7,-.02,.36,.33,1.36*s],[.61,-.015,.605,.535,1.62*s],[2.3,0,.48,.47,1.66*s]],mainPaint);
   turbine(.084,s*1.665,-1.17,6.11,.728);
   tech(1.32,.712,s*.857,2.28,.533);
   fin(s,1.71,[[1.54,.42],[3.47,2.17],[4.157,2.18],[3.65,.35]],.07,.59);
   slab(flip([[1.77,1.89],[4.63,3.29],[5.095,3.22],[4.17,1.82]]),.065,.194,B,.045,-.061);
   slab(flip([[3.7,2.85],[4.188,3.092],[4.86,3.09],[4.7,2.87]]),.168,.052,A,.016,-.061);
  }else if(id===1){
   wing(s,1.25,5.88,-1.76,.858,2.604,2.872,.017,.007,1);
   slab(flip([[-3.66,.79],[-1.28,2.31],[2.01,2.18],[3.16,1.27]]),-.02,.71,C);
   turbine(-.015,s*1.863,-2.61,6.23,.767);
   loft([[-3.92,-.13,.075,.16,.99*s],[-2.63,-.112,.3,.287,1.43*s],[-.2,0,.493,.528,1.27*s],[2.6,.058,.335,.415,1.18*s]],mainPaint);
   fin(s,1.08,[[1.51,.34],[3.71,2.07],[4.51,2.18],[3.66,.14]],.04,.63);
   slab(flip([[1.81,1.03],[4.27,3.4],[4.58,2.64],[3.24,.76]]),.1,.224,B);
   tech(-.511,.69,.935*s,1.45,.42);
  }else if(id===2){
   wing(s,1.17,6.08,-3.69,2.267,2.956,4.27,-.23,.036,2);
   slab(flip([[-3.62,.76],[-2.87,1.28],[2.41,3.6],[4.73,2.74],[4.03,.71]]),.104,.35,C,.08);
   slab(flip([[-3.4,.885],[2.83,3.27],[2.32,2.12],[-.84,.77]]),.301,.071,B);
   turbine(.054,s*1.27,-.695,5.17,.623,true);
   fin(s,2.02,[[.68,.24],[3.64,1.49],[4.46,1.55],[3.522,.07]],0,1.13);
   slab(flip([[1.27,1.88],[3.19,3.879],[4.96,3.97],[4.21,2.04]]),-.015,.23,B);
   tech(.801,.62,.556*s,1.397,.426);
  }else{
   wing(s,1.07,4.917,-2.46,3.789,4.849,3.43,.123,-.115,3);
   slab(flip([[-4.08,.78],[-.83,1.741],[3.53,2.349],[1.968,.723]]),-.014,.564,B);
   turbine(.05,s*1.56,-.326,5.939,.735,true);
   fin(s,1.047,[[2.1,.29],[4.78,1.97],[5.38,1.99],[4.696,.13]],.084,.416);
   loft([[-3.991,0,.032,.069,.891*s],[-1.592,-.07,.407,.301,1.33*s],[2.452,-.04,.476,.417,1.4*s]],(i,j)=>j===0?A:B);
  }
  for(let i=0;i<7;i++)rod([-.4+i*.228,-.584,s*.749],[-.46+i*.228,-.47,s*1.063],.046,i%2?dark:alloy,5);
 }
 const data=geo.complete();
 data.size=[12.27,12.58,12.56,13.43][id];data.home=[[.622,.572,.164],[.732,.577,.161],[.49,.622,.143],[.556,.582,.158]][id];
 return data;
}
host.Fleet={build,mesh,unit,sub,add,mul,cross,avg,dot,lerp};
})(globalThis);


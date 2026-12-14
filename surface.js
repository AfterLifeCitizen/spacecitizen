/* A side-on walk with stance feet fixed to world space and two-bone leg IK. */
(function(host){
 const clamp=x=>Math.max(0,Math.min(1,x)), smooth=x=>(x=clamp(x),x*x*(3-2*x));
 const {sin,cos,PI}=Math;
 function suit(c,px,py,scale,dist,amount){
  const step=130, cycle=dist/step, phase=cycle*2*PI;
  const bob=-Math.cos(phase*2)*2.1*amount+6.85*(1-amount);
  const hip=py-(85+bob)*scale;
  c.save();c.translate(px,hip);c.scale(scale,scale);c.lineJoin='round';c.lineCap='round';
  function grad(x1,x2,stops){const g=c.createLinearGradient(x1,0,x2,0);stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g;}
  const white=grad(-15,16,['#263342','#627180','#b3b8b2','#ffe2ac']),gray=grad(-10,11,['#111724','#465463','#86939b','#cfac84']),ink='#151b25',joint='#222933',glow='#ffc282',orange='#b83425',lit='#faead2';
  function poly(d,fill,line=ink,w=1){const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(p)}}
  const line=(d,col=ink,w=1)=>poly(d,null,col,w);
  const el=(x,y,r,s,fill)=>{c.fillStyle=fill;c.beginPath();c.ellipse(x,y,r,s,0,0,PI*2);c.fill()};
  const rect=(x,y,w,h,fill,r=1.5)=>{c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);c.fillStyle=fill;c.fill()};
  function segment(x,y,X,Y,cb){c.save();c.translate(x,y);c.rotate(Math.atan2(y-Y,x-X)+PI/2);cb(Math.hypot(X-x,Y-y));c.restore()}
  function target(x,y,r){
   el(x,y,r,r,'#13161a');c.fillStyle='#ffe259';
   for(const a of [0,PI]){c.beginPath();c.moveTo(x,y);c.arc(x,y,r*.89,a,a+PI/2);c.fill()}
  }
  function leg(s){
   let u=(cycle+(s<0?.5:0))%1;
   let swing=clamp((u-.5)*2),rise=sin(swing*PI);
   const x=(s*11)*(1-amount)+(step*(.25-u+smooth(swing)))*amount;
   const y=(77+bob)-15*rise*amount;
   const kx=x*.5,ky=y*.5, h=Math.sqrt(Math.max(0,42.5**2-kx*kx-ky*ky)),d=Math.hypot(kx,ky);
   const X=kx+h*ky/d,Y=ky-h*kx/d;
   const near=s>0, col=near?white:gray;
   segment(0,0,X,Y,l=>{
    rect(-10,-5,20,l+7,ink,8);
    poly('M-10 2 L8 0 12 11 10 21 8 33 4 38-9 33-11 19 Z',col);
    rect(-10,8,17,5,near?orange:joint,1);
    rect(-9,15,12,12,gray,2);rect(-7,17,8,2,ink,.2);target(3,10,3.3);
    line('M-8 30L7 32M-7 33L6 35',joint,1.3);
   });
   segment(X,Y,x,y,l=>{
    rect(-8,-7,17,l+10,joint,7);el(1,1,10,9,ink);
    poly('M-6 10L7 8 10 14 8 31 5 35 -7 33 -10 19Z',col);
    poly('M0-8L9-7 13-1 10 7 3 8-2 2Z',gray);
    el(0,0,5,5,ink);el(0,0,3.2,3.2,'#61666b');
    rect(-7,16,15,4,ink);rect(-6,21,6,8,gray);target(2,22,3.1);line('M7 12L8 16 6 26',orange,1.5);
    for(let i=0;i<3;i++)rect(-7,32+i*3,14,1.5,'#4e5864');
   });
   c.save();c.translate(x,y);c.rotate((rise*.39-.19*sin(swing*PI*2))*amount);
   poly('M-8 -6 L5-6 9-1 16 1 Q20 3 19 8 L-9 8Z',joint);
   poly('M-7-6L4-6 11 0 17 2 17 4 4 3-7 0Z',col);
   rect(-9,6,29,3,ink);
   for(let i=0;i<6;i++)rect(-8+i*5,8,3,1.8,'#080c11',.5);
   c.restore();
  }
  function arm(s){
   const X=3,Y=-41;
   const a=-s*cos(phase)*.5*amount-.184, b=a*.75+.55+.13*sin(phase)*amount;
   const x=X+sin(a)*29,y=Y+cos(a)*29,xx=x+sin(b)*25,yy=y+cos(b)*25;
   segment(X,Y,x,y,()=>{
    rect(-7,-3,15,33,joint,6);
    poly('M-9-1Q-5-9 5-7L10-1 8 12-9 13Z',s>0?white:gray);
    rect(-8,10,16,4,orange,1);rect(-7,16,14,8,gray);target(0,3,4.2);line('M-7 0L-4 -5 5 -4',lit,.9);
    line('M-7 25h13M-7 28h13','#515d68',1.8);
   });
   segment(x,y,xx,yy,()=>{
    rect(-6,-1,13,30,ink,6);el(0,0,7,7,joint);
    poly('M-5 5L7 4 8 18 5 21-5 20-7 11Z',s>0?white:gray);
    rect(-7,12,10,5,'#303a43');rect(-5,12,4,2,'#9bdefb');
    target(2,9,2.7);rect(-6,21,12,3,orange);rect(-5,24,11,3,gray);
    poly('M-5 26 L4 26 7 34 3 39 -5 36 -6 33Z',joint);
    line('M-5 27L-4 34 0 37','#777e84',1.5);
    line('M6 30L7 35 5 37',ink,2.1);
   });
  }
  leg(-1);
  c.save();c.rotate(.066+amount*.049+sin(phase)*.016);
  arm(-1);
  // PLSS, pressure hoses, air tanks, fabric waist and rigid chest.
  rect(-31,-49,19,45,ink,5);rect(-32,-46,14,33,gray,4);
  rect(-32,-42,5,28,'#3f4952',1);rect(-31,-37,14,4,orange);
  for(let i=0;i<4;i++)rect(-29,-26+3*i,10,1.45,ink);
  line('M-22-48L-25-63',ink,2.1);
  line('M-26-8 Q-22 8-11-3 M-29-40Q-31-59-11-52',joint,4);
  line('M-26-8 Q-22 8-11-3','#838993',1.15);el(-27,-41,1.45,1.45,'#9fecff');
  poly('M-12 8L-16-4-15-26-17-40-8-52 10-53 18-40 20-30 14-14 16-2 8 6Z',joint);
  poly('M-13-42L-5-53 9-53Q20-46 20-31L13-24-9-23Z',white);
  poly('M14-41L20-39 21-30 16-28 13-33Z',gray);
  rect(15,-38,5,4,ink,.5);rect(17,-37,2,1.5,'#a5e8ff');
  rect(-15,-21,28,4,gray);rect(-15,-15,29,3,'#485260');
  rect(-16,-11,32,8,ink);rect(9,-10,5,6,gray);rect(-14,-10,10,11,gray);
  line('M17-44L21-33 16-22',glow,1.6);
  line('M0-47L13-41 12-36 17-28M-10-47L-5-49',orange,1.7);
  poly('M6-26L15-29 17-22 13-7 3-6 2-17Z',white,ink,1);target(11,-19,3.5);
  poly('M6-5L15-5 20 8 19 18 10 18Z',white,ink,.85);
  rect(13,11,4,1,joint,0);
  rect(-13,-57,29,7,ink,3);rect(-12,-55,27,3,gray);
  c.save();c.translate(2,-70);c.rotate(.018+.039*sin(phase)*amount);
  // Faceted visor, cheek pieces and test markings from the pilot's suit.
  const visor=grad(-15,19,['#7d8388','#d6d7d4','#f2e7d2','#908b80','#605951']);
  poly('M-16 -9 L-13 -15 -3 -17 12 -15 17 -8 19 2 14 13 6 16 -9 14 -16 7Z',ink);
  poly('M-15 -9L-12 -14 -3 -16 10 -14 15 -8 18 2 13 9 6 9 1 4 -8 11 -14 6Z',visor,ink,.8);
  poly('M-12 -14L-5 -16 10 -14 15 -9 7 -6 -11 -10Z','#343c4a',ink,.65);
  poly('M5 -5L16 -9 18 2 12 11 8 10 5 5Z','#8e8d87',ink,.55);
  line('M-12 -10L6 -6 15 -9 M5 -6L5 5','#ffe6c3',1.05);
  poly('M-14 3L-9 5 -4 11 4 9 7 12 5 16 -8 14 -15 7Z',gray);
  poly('M5 5L11 9 14 10 10 16 4 16 2 12Z',gray,ink,.8);
  line('M-9 3L-5 8M9 10L13 9','#b73327',1.2);
  target(-4,-12,2.4);target(-10,6,1.8);
  c.restore();c.restore();
  leg(1);
  c.save();c.rotate(.11);arm(1);c.restore();
  c.restore();
 }
 function draw(info){
  const {w,h,fx,man,x,y,size,land,u,ground,mobile,cam,base,shipId}=info;
  fx.clearRect(0,0,w,h);man.clearRect(0,0,w,h);if(land<.001)return {};
  function shadow(c,x,y,width,height,a){
   c.save();c.translate(x,y);c.scale(width,height);
   const g=c.createRadialGradient(0,0,.03,0,0,1);g.addColorStop(0,'rgba(3,5,8,'+a+')');g.addColorStop(1,'rgba(5,7,10,0)');
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  const lock=smooth((land-.57)/.41);
  shadow(fx,x-size*.055,ground,size*.475,size*.056,lock*.98);
  
  if(land>.69){
   const ext=smooth((land-.69)/.203);
   fx.save();fx.translate(x,y);fx.scale(size,size);
   for(let sign of [-1,1]){
    let ax=sign*.204,ay=base-.083,dx=sign*.245;
    fx.beginPath();fx.moveTo(ax,ay);fx.lineTo(dx,ay+.081*ext);fx.strokeStyle='#131720';fx.lineWidth=.014;fx.stroke();
    fx.beginPath();fx.moveTo(ax+.003,ay);fx.lineTo(dx+.005,ay+.081*ext);fx.strokeStyle='#918778';fx.lineWidth=.004;fx.stroke();
    fx.beginPath();fx.moveTo(ax-sign*.042,ay+.006);fx.lineTo(dx,ay+.065*ext);fx.strokeStyle='#343740';fx.lineWidth=.0065;fx.stroke();
    fx.fillStyle='#11151c';fx.fillRect(dx-.03,ay+.078*ext,.064,.009);
   }
   fx.restore();
   if(u<.19){
    const fog=smooth((land-.75)/.22)*(1-smooth(u/.195));
    for(let i=0;i<35;i++){
     let r=((i*391.7)%100)/100,off=sin(i*37.4)*size*(.15+.34*land);
     fx.fillStyle='rgba(192,148,114,'+(fog*.034)+')';
     fx.beginPath();fx.ellipse(x+off,ground-size*(.014+r*.022),size*(.03+r*.09),size*(.008+r*.016),0,0,PI*2);fx.fill();
    }
   }
  }
  const start=x+size*.095, ramp=smooth(u/.052),floor=y+size*(base-.061),rampEnd=start+size*.133;
  if(ramp>0){
   fx.beginPath();fx.moveTo(start,floor);fx.lineTo(start+size*.133*ramp,floor+(ground-floor)*ramp);
   fx.strokeStyle='#121821';fx.lineWidth=size*.013;fx.stroke();
   fx.beginPath();fx.moveTo(start,floor-size*.005);fx.lineTo(start+size*.133*ramp,floor+(ground-floor)*ramp-size*.005);
   fx.strokeStyle='#d5bc9b';fx.lineWidth=size*.002;fx.stroke();
   for(let i=0;i<10*ramp;i++){
    fx.fillStyle=i%2?'#a45923':'#ffdba5';fx.fillRect(start+size*.0133*i,floor+(ground-floor)*i/10,size*.006,size*.005);
   }
  }
  const progress=clamp((u-.048)/.952), run=smooth((u-.025)/.1),facing=smooth((u-.04)/.125);
  const bodyHeight=Math.min(h*.219,w*(mobile?.308:.15)),unit=bodyHeight/174;
  let startX=start+cam,goalX=(mobile?.925:.923)*w;
  const px=startX+(goalX-startX)*progress;
  const walked=px-startX+cam;
  const onRamp=clamp(walked/(.133*size));
  const py=ground-(1-onRamp)*size*.061;
  if(u>.028){
   const bodyScale=unit*(.57+.43*facing);
   const strength=smooth((u-.035)/.025)*smooth((1-u)/.023);
   man.save();man.globalAlpha=run;
   if(onRamp<1){
    const hClip=bodyScale*180*run;
    man.beginPath();man.rect(px-bodyScale*80,py-hClip,bodyScale*190,hClip+10);man.clip();
   }
   shadow(man,px-9*bodyScale,py,bodyScale*80,bodyScale*8,.98);
   const stride=65*unit;
   for(let i=2;i<walked/stride;i++){
    const dx=startX-cam+stride*i;
    if(dx<-15||dx>px-13||dx<rampEnd)continue;
    man.fillStyle='rgba(16,16,22,.55)';man.beginPath();
    man.ellipse(dx,ground+(i%2?3:-1),unit*9,unit*2.15,0,0,PI*2);man.fill();
   }
   suit(man,px,py,bodyScale,walked/unit,strength);man.restore();
  }
  return {px,py,bodyHeight};
 }
 host.Surface={draw,suit};
})(globalThis);

/* Compact depth-buffered triangle renderer. Runs even without GPU acceleration.
   Model turns are computed on the mesh. The orthographic pass is cached for descent. */
(function(host){
 const {sin,cos,min,max,round,abs,pow}=Math;
 let metal=null;
 function setTexture(src,w,h){metal={src,w,h}}
 let zbuf=new Float32Array(0),verts=new Float32Array(0),pix=new Uint8ClampedArray(0),edge=new Uint8Array(0);
 function render(g,size,angles,ortho=0,quality=true,surface=0){
  const N=size|0,n=N*N,p=g.p,F=g.f,indices=g.i;
  if(zbuf.length!==n){zbuf=new Float32Array(n);pix=new Uint8ClampedArray(n*4);edge=new Uint8Array(n);}
  if(verts.length<p.length)verts=new Float32Array(p.length);
  const out=pix, pts=verts, Z=zbuf;Z.fill(-999999);out.fill(0);
  const [yaw,pitch,roll]=angles;
  const a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch),e=cos(roll),f=sin(roll);
  const ux=e*a-f*d*b,uy=-f*c,uz=e*b+f*d*a;
  const vx=f*a+e*d*b,vy=e*c,vz=f*b-e*d*a;
  const wx=-c*b,wy=d,wz=c*a;
  const scale=N/(g.size*1.235),mid=N/2, zfactor=(1-ortho)*.026;
  let l=N,t=N,r=0,bt=0;
  for(let i=0;i<p.length;i+=3){
   const x=p[i],y=p[i+1],z=p[i+2];
   const D=wx*x+wy*y+wz*z, k=scale/(1-D*zfactor);
   const X=mid+(ux*x+uy*y+uz*z)*k, Y=mid-(vx*x+vy*y+vz*z)*k;
   pts[i]=X;pts[i+1]=Y;pts[i+2]=D*k;
   l=min(X,l);t=min(Y,t);r=max(X,r);bt=max(Y,bt);
  }
  const ox=mid-(r+l)*.5,oy=mid-(t+bt)*.5;
  for(let i=0;i<pts.length&&i<p.length;i+=3){pts[i]+=ox;pts[i+1]+=oy;}
  for(let j=0,h=0;j<indices.length;j+=3,h+=14){
   let i0=indices[j]*3,i1=indices[j+1]*3,i2=indices[j+2]*3, x0=pts[i0],y0=pts[i0+1],z0=pts[i0+2],
     x1=pts[i1],y1=pts[i1+1],x2=pts[i2],y2=pts[i2+1];
   const ax=x1-x0,bx=x2-x0,ay=y1-y0,by=y2-y0, area=ax*by-bx*ay;
   if(abs(area)<.01)continue;
   const xmin=max(0,Math.ceil(min(x0,x1,x2))), xmax=min(N-1,Math.floor(max(x0,x1,x2))),
   ymin=max(0,Math.ceil(min(y0,y1,y2))),ymax=min(N-1,Math.floor(max(y0,y1,y2)));
   if(ymin>ymax||xmin>xmax)continue;
   const nx=F[h],ny=F[h+1],nz=F[h+2];
   let X=nx*ux+ny*uy+nz*uz,Y=nx*vx+ny*vy+nz*vz,D=nx*wx+ny*wy+nz*wz;
   const typ=F[h+6];
   if(D<0&&typ>=3){X=-X;Y=-Y;D=-D;}
   const fres=pow(max(0,1-abs(D)),3.6), sun=max(0,.41*X+.827*Y-.386*D),
      soft=max(0,-.55*X+.68*Y+.48*D), hull=max(0,.74*X-.54*Y+.25*D);
   let R=F[h+3],G=F[h+4],B=F[h+5];
   if(typ===1){
    const cloud=Y*D*2-.61,shine=126*pow(max(0,1-abs(cloud)),8);
    const v=5+23*max(0,Y)+shine+fres*51;
    R=v*.36+shine*.45;G=v*.77+6;B=v*.96+13;
    if(abs(cloud)<.05){R+=45;G+=43;B+=42;}
   }else if(typ!==2){
    let hi=pow(max(0,X*.34+Y*.755+D*.565),34)*63+pow(max(0,-X*.67+Y*.626+D*.395),18)*28+fres*(.34+sun)*94;
    const strength=.21+sun*1.03+soft*.34+hull*.243+.28*ortho*max(0,D);
    R=R*strength*.97+hi*.89;
    G=G*(strength+soft*.017)+hi;
    B=B*(strength+.055+hull*.15)+hi*1.12;
    if(surface){R*=1-.16*surface;G*=1-.31*surface;B*=1-.41*surface;R+=surface*sun*57;G+=surface*sun*18;}
   }
   const tex=typ===0?metal:typ===4?g.atlas[F[h+13]]:null, texels=tex?.src,W=tex?.w||0,H=tex?.h||0;
   let u0=F[h+7],v0=F[h+8],u1=F[h+9]-u0,v1=F[h+10]-v0,u2=F[h+11]-u0,v2=F[h+12]-v0;
   let pX=by/area,pY=-bx/area,qX=-ay/area,qY=ax/area;
   const z1=pts[i1+2]-z0,z2=pts[i2+2]-z0;
   for(let y=ymin;y<=ymax;y++){
    let bb=(xmin-x0)*pX+(y-y0)*pY, cc=(xmin-x0)*qX+(y-y0)*qY;
    for(let x=xmin,k=y*N+x;x<=xmax;x++,k++,bb+=pX,cc+=qX){
     if(bb<-.00001||cc<-.00001||bb+cc>1.00001)continue;
     let depth=z0+z1*bb+z2*cc;
     if(depth<Z[k])continue;
     let rr=R,gg=G,bl=B;
     if(typ===1){const tint=1.35-(y/N-.37)*3.16+.26*bb+.11*cc; rr=rr*tint+5;gg=gg*tint;bl=bl*tint;}
     if(texels){
      let U=u0+bb*u1+cc*u2,V=v0+bb*v1+cc*v2;
      const q=(((V-Math.floor(V))*H|0)*W+((U-Math.floor(U))*W|0))*4;
      if(typ===4){if(texels[q+3]<102)continue;rr*=texels[q]/255;gg*=texels[q+1]/255;bl*=texels[q+2]/255;}
      else{
       let tm=texels[q]/171;
       tm=tm*(.85+.15*tm);
       rr*=tm;gg*=tm;bl*=tm;
      }
     }
     Z[k]=depth;
     const m=k*4;
     out[m]=rr;out[m+1]=gg;out[m+2]=bl;out[m+3]=255;
    }
   }
  }
  // Contact shadows at seams, edge catches, and a modest cast shadow.
  if(quality){
   const width=max(1,round(N/580)),sw=width*N,ds=max(2,round(N/195)),dsy=N*ds;
   const offsets=[sw,-sw,width,-width,dsy+ds,-dsy+ds,dsy-ds,-dsy-ds,3*dsy,-3*dsy,3*ds,-3*ds];
   for(let y=1;y<N-1;y++)for(let x=1,k=y*N+1;x<N-1;x++,k++){
    const z=Z[k];if(z===-999999)continue;
    let oc=0;
    for(let i=0;i<12;i++){
     let dz=Z[k+offsets[i]]-z;
     if(dz>(i<4?width*1.3:i<8?ds*1.44:ds*3.1))oc+=i<4?.071:i<8?.055:.039;
    }
    const a=Z[k-1],b=Z[k-N],c=Z[k+1],d=Z[k+N];
    const glint=((z-b>2.65&&z-d>-.52)||(z-c>2.65&&z-a>-.5))?((z-b>99||z-c>99)?.313:.125):0;
    const m=k*4,factor=max(.28,1-oc),shine=glint*min(250,48+out[m+1]*.83);
    out[m]=out[m]*factor+shine*.88;out[m+1]=out[m+1]*factor+shine;out[m+2]=out[m+2]*factor+shine*1.27;
   }
  }
  for(const light of g.glows){
   const [x,y,z]=light.p;
   let D=wx*x+wy*y+wz*z, k=scale/(1-D*zfactor);
   let X=mid+(ux*x+uy*y+uz*z)*k+ox,Y=mid-(vx*x+vy*y+vz*z)*k+oy;
   if(X<0||Y<0||X>=N||Y>=N)continue;
   let rr=light.r*k,blocked=Z[round(Y)*N+round(X)]-D*k;
   if(blocked>rr*1.23)continue;
   const gain=(light.engine?.45:1)*(1-surface*.76);
   for(let i=max(0,round(Y-rr));i<=min(N-1,Y+rr);i++)for(let j=max(0,round(X-rr*1.48));j<=min(N-1,X+rr*1.48);j++){
    let a=(j-X)/rr,b=(i-Y)/rr,ds=a*a+b*b;
    const alpha=min(.99,gain*(.027/(ds+.019)*max(0,1-ds)+.12*max(0,1-abs(b)*21-a*a*.47)));
    const o=(i*N+j)*4;
    if(alpha<.004)continue;
    const prev=out[o+3]/255;
    const next=prev+alpha*(1-prev);
    for(let ch=0;ch<3;ch++)out[o+ch]=(out[o+ch]*prev+light.c[ch]*alpha)/next;
    out[o+3]=next*255;
   }
  }
  return {rgba:out, w:N, h:N, bounds:[(l+ox)/N,(t+oy)/N,(r+ox)/N,(bt+oy)/N]};
 }
 function onCanvas(canvas,g,N,angles,ortho=0,quality=true,surface=0){
  let pic=render(g,N,angles,ortho,quality,surface);
  if(canvas.width!==N){canvas.width=N;canvas.height=N;}
  canvas.getContext('2d').putImageData(new ImageData(pic.rgba,N,N),0,0);
  return pic.bounds;
 }
 host.Raster={setTexture,render,onCanvas};
})(globalThis);


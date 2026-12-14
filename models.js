/* Local, user-selected geometry only. glTF 2.0 static scenes, binary glTF and OBJ/MTL. */
(function(host){
'use strict';
const maxTriangles=320000, decoder=new TextDecoder(), lower=p=>p.split(/[\\/]/).pop().toLowerCase();
function rgba(color){return color.map(v=>255*Math.pow(Math.max(0,Math.min(1,v)),1/2.2)).slice(0,3);}
function transform([x,y,z],axis){
 switch(axis){
  case '+x':return [-x,y,-z];case '-x':return [x,y,z];
  case '+z':return [-z,y,x];case '-z':return [z,y,-x];
  case '+y':return [-y,z,-x];case '-y':return [y,z,x];
 }
}
async function load(files,axis){
 const main=files.find(f=>/\.(glb|gltf|obj)$/i.test(f.name));
 if(!main)throw Error('Выбери модель в формате GLB, glTF или OBJ.');
 const map=new Map(files.map(f=>[lower(f.name),f]));
 async function read(p){
  if(/^data:/i.test(p)){
   const raw=atob(p.slice(p.indexOf(',')+1));return Uint8Array.from(raw,c=>c.charCodeAt(0)).buffer;
  }
  let f=map.get(lower(decodeURIComponent(p)));
  if(!f)throw Error('К модели нужен файл '+lower(decodeURIComponent(p))+'. Выбери их вместе.');
  return f.arrayBuffer();
 }
 const mesh=Fleet.mesh(),imgs=new Map();
 async function texture(name,request){
  if(imgs.has(name))return imgs.get(name);
  if(mesh.atlas.length>=24)throw Error('Слишком много текстур. Объедини их в атлас.');
  const photo=await createImageBitmap(new Blob([await request()]));
  const canvas=document.createElement('canvas'),s=Math.min(1,1536/Math.max(photo.width,photo.height));
  const w=canvas.width=Math.max(1,Math.round(photo.width*s)),h=canvas.height=Math.max(1,Math.round(photo.height*s)),c=canvas.getContext('2d');
  c.drawImage(photo,0,0,w,h);photo.close();
  const id=mesh.atlas.push({w,h,src:c.getImageData(0,0,w,h).data})-1;imgs.set(name,id);return id;
 }
 let count=0;
 function add(triangle,color,uv,tex){
  if(++count>maxTriangles)throw Error('Модель слишком сложная для просмотра. Подойдёт файл до 320 тысяч треугольников.');
  if(triangle.some(p=>!p||p.some(x=>!Number.isFinite(x))))throw Error('Не удалось прочитать координаты вершин.');
  mesh.tri(...triangle,color,uv&&tex>=0?4:3,uv,null,tex||0);
 }
 if(/\.obj$/i.test(main.name)){
  const materials=new Map();let mode=null,vt=[],v=[],current;
  for(let f of files.filter(f=>/\.mtl$/i.test(f.name))){
   for(let line of (await f.text()).split(/\r?\n/)){
    const [key,...vals]=line.trim().split(/\s+/);
    if(key==='newmtl'){mode={color:[225,225,222],id:-1};materials.set(vals.join(' '),mode)}
    if(mode&&key==='Kd')mode.color=rgba(vals.map(Number));
    if(mode&&key==='map_Kd'){const name=vals.join(' ');mode.id=await texture(name,()=>read(name));}
   }
  }
  for(const line of (await main.text()).split(/\r?\n/)){
   let [key,...vals]=line.trim().split(/\s+/);
   if(key==='usemtl')current=materials.get(vals.join(' '));
   if(key==='v')v.push(transform(vals.slice(0,3).map(Number),axis));
   if(key==='vt')vt.push([+vals[0],1-vals[1]]);
   if(key==='f'){
    let f=vals.map(k=>k.split('/').map(Number)),at=(n,a)=>a[n<0?n+a.length:n-1];
    for(let i=2;i<f.length;i++){
     let tri=[f[0],f[i-1],f[i]],u=tri.map(t=>at(t[1],vt));
     add(tri.map(t=>at(t[0],v)),current?.color||[184,191,202],u.every(Boolean)?u:null,current?.id??-1);
    }
   }
  }
 }else{
  let data=await main.arrayBuffer(), doc,bin;
  const header=new DataView(data);
  if(header.getUint32(0,true)===0x46546c67){
   for(let o=12;o+8<=data.byteLength;){
    const len=header.getUint32(o,true),type=header.getUint32(o+4,true);o+=8;
    if(type===0x4e4f534a)doc=JSON.parse(decoder.decode(data.slice(o,o+len)).replace(/\0+$/,''));
    if(type===0x004e4942)bin=data.slice(o,o+len);o+=len;
   }
  }else doc=JSON.parse(decoder.decode(data));
  if(!doc||!doc.asset?.version.startsWith('2.'))throw Error('Нужна модель glTF 2.0.');
  if(doc.extensionsRequired?.some(v=>/draco|meshopt|basisu/i.test(v)))throw Error('Для этой сцены нужен GLB без сжатия Draco, Meshopt и KTX2.');
  const buffers=await Promise.all(doc.buffers.map(v=>v.uri?read(v.uri):bin));
  const bytes=i=>{const b=doc.bufferViews[i],start=b.byteOffset||0;return buffers[b.buffer].slice(start,start+b.byteLength)};
  function access(i){
   const acc=doc.accessors[i],view=doc.bufferViews[acc.bufferView],data=new DataView(buffers[view.buffer]);
   const comps={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[acc.type];
   const [get,len,max]={5120:['getInt8',1,127],5121:['getUint8',1,255],5122:['getInt16',2,32767],5123:['getUint16',2,65535],5125:['getUint32',4,4294967295],5126:['getFloat32',4,1]}[acc.componentType];
   const offset=(view.byteOffset||0)+(acc.byteOffset||0),stride=view.byteStride||len*comps;
   const val=(n,k=0)=>data[get](offset+stride*n+k*len,true)/(acc.normalized?max:1);
   return {count:acc.count,val,vec:n=>Array.from({length:comps},(_,k)=>val(n,k))};
  }
  const visited=new Set();
  async function nodeWalk(id,parent){
   if(visited.has(id))return;visited.add(id);
   const node=doc.nodes[id],T=node.translation||[0,0,0],S=node.scale||[1,1,1],rot=node.rotation||[0,0,0,1],matrix=node.matrix;
   function toWorld(v){
    if(matrix)return parent([0,1,2].map(k=>matrix[12+k]+matrix[k]*v[0]+matrix[k+4]*v[1]+matrix[k+8]*v[2]));
    const V=v.map((n,i)=>n*S[i]),t=Fleet.mul(Fleet.cross(rot,V),2);
    return parent(Fleet.add(T,Fleet.add(V,Fleet.add(Fleet.mul(t,rot[3]),Fleet.cross(rot,t)))));
   }
   if(node.mesh!=null)for(const prim of doc.meshes[node.mesh].primitives){
    if((prim.mode??4)!==4)continue;
    const pos=access(prim.attributes.POSITION),index=prim.indices==null?null:access(prim.indices);
    const uv=prim.attributes.TEXCOORD_0==null?null:access(prim.attributes.TEXCOORD_0);
    const L=index?index.count:pos.count;
    if(L>maxTriangles*3||pos.count>maxTriangles*3)throw Error('Нужен файл до 320 тысяч треугольников.');
    const vertices=Array.from({length:pos.count},(_,i)=>transform(toWorld(pos.vec(i)),axis));
    const mat=doc.materials?.[prim.material]?.pbrMetallicRoughness,albedo=mat?.baseColorFactor;
    if(albedo?.[3]===0)continue;
    let tex=-1;
    if(uv&&mat?.baseColorTexture){
     const key=doc.textures[mat.baseColorTexture.index].source,img=doc.images[key];
     tex=await texture(key,()=>img.uri?read(img.uri):bytes(img.bufferView));
    }
    const color=albedo?rgba(albedo):tex>=0?[255,255,255]:[190,198,207];
    for(let i=0;i<L-2;i+=3){
     const f=[i,i+1,i+2].map(n=>index?index.val(n):n);
     add(f.map(j=>vertices[j]),color,uv?f.map(j=>uv.vec(j)):null,tex);
    }
   }
   for(let child of node.children||[])await nodeWalk(child,toWorld);
  }
  const roots=doc.scenes?.[doc.scene??0]?.nodes||doc.nodes.map((_,i)=>i);
  for(let id of roots)await nodeWalk(id,v=>v);
 }
 const data=mesh.complete(),pos=data.p;
 if(!data.i.length)throw Error('В файле нет видимой геометрии.');
 let low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<pos.length;i++){let k=i%3;low[k]=Math.min(low[k],pos[i]);high[k]=Math.max(high[k],pos[i]);}
 const scale=11/Math.max(...high.map((x,i)=>x-low[i]));
 for(let i=0;i<pos.length;i++){let k=i%3;pos[i]=(pos[i]-(low[k]+high[k])*.5)*scale;}
 data.name=main.name;data.home=[.55,.56,.14];data.size=12.4;
 return data;
}
function storage(mode,key,value){
 return new Promise((ok,fail)=>{
  const conn=indexedDB.open('afterlife-shipyard',1);
  conn.onupgradeneeded=()=>conn.result.createObjectStore('airframes');
  conn.onerror=()=>fail(conn.error);
  conn.onsuccess=()=>{
   const db=conn.result, tx=db.transaction('airframes',mode==='get'?'readonly':'readwrite'),os=tx.objectStore('airframes');
   const result=mode==='put'?os.put(value,key):os[mode](key);
   tx.oncomplete=()=>{ok(result.result);db.close()};tx.onabort=()=>{fail(tx.error);db.close()};
  }
 });
}
host.Models={load,storage};
})(globalThis);

/* Look up photos of the selected catalog entry, never substitute a different variant. */
(function(host){
 const known=host.PhotoIndex||{},pending=new Map(),saved=new Map(),dead=new Set();
 const clean=Market.compact,base='https://starcitizen.tools/';
 const imageURL=u=>typeof u==='string'&&/^https:\/\/(?:media\.starcitizen\.tools|starcitizen\.tools|cdn\.star-citizen\.wiki|robertsspaceindustries\.com|cdn-wiki-files\.citizenwiki\.cn|(?:[a-z0-9-]+\.)?uexcorp\.space)\//i.test(u);
 const key=it=>(it.k==='v'?'':'i:')+it.n;
 const map={ 'HM6 Ballista':'Ballista','HM6 Centurion':'Centurion','HM6 Spartan':'Spartan','Nova Tank':'Nova','Ursa':'Ursa Rover','Mercury Star Runner':'Mercury Star Runner','Ares Star Fighter Ion':'Ares Ion','Ares Star Fighter Inferno':'Ares Inferno','F8C Lightning':'F8C Lightning','F7A Hornet Mk II Executive':'F7A Hornet Mk II Executive','PYAM Supervisor Keycard':'PYAM Supervisor Keycard (Level 2)','PYAM Security Keycard':'PYAM Security Keycard (Level 1)' };
 function names(it){
  const n=it.n,possible=[n,map[n],it.extra?.alias,n.replaceAll('’',"'").replaceAll('“','"').replaceAll('”','"')];
  if(it.k==='v')possible.push(n.replace('Mk IV ',''),n.replace('Hercules Starlifter','Hercules'),n.replace('PYAM Exec Stealth','Executive').replace('PYAM Exec Military','Executive'));
  if(it.k==='cargo')possible.push(n.replace(/ \(1 SCU\)$/i,''),n+' (commodity)');
  if(it.k==='paint')possible.push(n.replace(/ Livery$/,' Paint'));
  if(n.includes('"'))possible.push(n.replaceAll('"',''),n.replaceAll('"',"'"));
  if(it.k.startsWith('c'))possible.push(n+' ('+({c10:'shield generator',c11:'power plant',c12:'cooler',c13:'quantum drive'}[it.k]||'component')+')');
  return Array.from(new Set(possible.filter(Boolean)));
 }
 function fileMatch(n,f){
  const title=clean(n),img=clean(f.replace(/^[^:]*:/,'').replace(/\.[^.]+$/,''));
  if(title.length<4||/(?:logo|placeholder|missing|disambiguation|commonslogo|silhouette|galleryicon|stub|noimage|placeholder|transparentpixel|nowiki|wikipedialogo|shopicon|bannericon)/.test(img))return false;
  return img.startsWith(title)||img.endsWith(title);
 }
 async function request(url,timeout=5600){
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),timeout);
  try{
   const r=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:ctrl.signal});
   if(!r.ok)throw Error();return await r.json();
  }finally{clearTimeout(timer)}
 }
 async function wiki(opts){
  const params=new URLSearchParams({action:'query',origin:'*',format:'json',formatversion:2,...opts});
  const result=await request(base+'api.php?'+params);return result.query||{};
 }
 function decodeImage(url,timeout=5300){
  return new Promise((ok,no)=>{
   if(!imageURL(url)||dead.has(url))return no(Error('image'));
   const img=new Image(),timer=setTimeout(()=>{img.onload=img.onerror=null;no(Error('timeout'))},timeout);
   img.referrerPolicy='no-referrer';
   img.onload=()=>{clearTimeout(timer);if(img.naturalWidth<50||img.naturalHeight<20)return no(Error());ok(url)};
   img.onerror=()=>{clearTimeout(timer);dead.add(url);no(Error('image'))};
   img.src=url;
  });
 }
 let uex;
 async function getUex(it){
  if(it.k!=='v')return [];
  uex??=request('https://api.uexcorp.uk/2.0/vehicles').then(r=>r.data||[]).catch(()=>[]);
  const list=await uex,valid=names(it).map(clean);
  const x=list.find(row=>valid.includes(clean(row.name))||valid.includes(clean(row.name_full)));
  return x&&imageURL(x.url_photo)?[x.url_photo]:[];
 }
 async function fromWiki(it){
  const terms=names(it);
  const res=await wiki({titles:terms.join('|'),redirects:1,prop:'pageimages',piprop:'thumbnail|original|name',pithumbsize:880,pilimit:12,pilicense:'any'});
  const pages=res.pages||[];
  const valid=pages.filter(p=>p.ns===0&&!p.missing&&terms.some(t=>clean(p.title)===clean(t)||res.redirects?.some(r=>clean(r.from)===clean(t)&&r.to===p.title&&(!r.tofragment||clean(r.tofragment)===clean(t)))));
  const urls=[];
  for(const p of valid){
   if(/(?:disambig|placeholder|no.image|missing|stub|silhouette|transparent.svg)/i.test(p.pageimage||''))continue;
   if(it.k!=='v'&&Market.entries.some(r=>r.k==='v'&&r.key===clean(p.title)))continue;
   if(imageURL(p.thumbnail?.source))urls.push(p.thumbnail.source);
   if(imageURL(p.original?.source)&&p.original?.width<=3100)urls.push(p.original.source);
  }
  return urls;
 }
 async function byFile(it){
  const terms=names(it);
  if(clean(it.n).length<4)return [];
  const query=await wiki({generator:'search',gsrnamespace:6,gsrsearch:'intitle:"'+it.n.replace(/["|]/g,' ')+'"',gsrlimit:7,prop:'imageinfo',iiprop:'url',iiurlwidth:880});
  return (query.pages||[]).filter(p=>terms.some(n=>fileMatch(n,p.title))).sort((a,b)=>a.title.length-b.title.length).map(p=>p.imageinfo?.[0]?.thumburl||p.imageinfo?.[0]?.url).filter(imageURL);
 }
 async function tryList(urls){
  for(const u of urls){try{return await decodeImage(u)}catch{}}
  throw Error('unavailable');
 }
 async function resolve(it){
  const id=key(it);
  if(known[id]?.length)try{return await tryList(known[id])}catch{}
  try{return await Promise.any([fromWiki(it).then(tryList),getUex(it).then(tryList)])}catch{}
  return await tryList(await byFile(it));
 }
 function get(it){
  const id=key(it);
  if(it.k==='v'&&Object.prototype.hasOwnProperty.call(galleryAssets,it.n))return Promise.resolve(galleryAssets[it.n]);
  if(/^Palatino (Helmet|Core|Arms|Legs) Mark I$/.test(it.n))return Promise.resolve(palatinoPic);
  if(saved.has(id))return Promise.resolve(saved.get(id));
  if(!pending.has(id)){
   const job=resolve(it).then(url=>{saved.set(id,url);return url}).finally(()=>pending.delete(id));
   pending.set(id,job);
  }
  return pending.get(id);
 }
 function zoom(url,name){
  const box=document.querySelector('#photoZoom');
  const img=box.querySelector('img');img.src=url;img.alt=name;
  const link=box.querySelector('a');
  const suit=url===palatinoPic,source=(url===galleryAssets[name]||name==='350R'&&url===galleryAssets['350r'])?known[name==='350R'?'350r':name]?.[0]||url:url;
  link.hidden=suit;
  if(!suit){link.href=source;link.textContent=name+' · '+new URL(source,location.href).hostname+' ↗'}
  else{img.alt='Комплект Palatino Mark I';link.removeAttribute('href')}
  box.showModal();
 }
 host.Photos={get,zoom,names,known};
})(window);

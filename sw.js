const C="yuuuuv-v5";
const SHELL=["./","index.html","manifest.json","icon-192.png","icon-512.png"].concat(Array.from({length:13},(_,i)=>"app"+(i+1)+".js"));
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>{e.waitUntil((async()=>{const k=await caches.keys();await Promise.all(k.filter(x=>x!=="yuuuuv-share").map(x=>caches.delete(x)));await self.registration.unregister()})())});
self.addEventListener("fetch",e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method==="POST"&&u.pathname.endsWith("/share-target")){
  e.respondWith((async()=>{
   try{const fd=await r.formData();const f=fd.get("media");if(f){const c=await caches.open("yuuuuv-share");await c.put("shared-file",new Response(f,{headers:{"Content-Type":f.type||"application/octet-stream"}}))}}catch(err){}
   return Response.redirect(new URL("./?shared=1",self.registration.scope).href,303);
  })());
  return;
 }
 if(r.method!=="GET")return;
 if(u.origin!==location.origin&&u.hostname!=="cdn.jsdelivr.net")return;
 e.respondWith(caches.open(C).then(async c=>{
  const hit=await c.match(r,{ignoreSearch:true});
  const net=fetch(r).then(res=>{if(res.ok||res.type==="opaque")c.put(r.url.split("?")[0],res.clone());return res}).catch(()=>hit);
  return hit||net;
 }));
});

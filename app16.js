/* JOIN FIX + FLIQ MANAGEMENT */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:".vw{position:absolute;left:6px;bottom:6px;color:#fff;font-size:12px;font-weight:700;text-shadow:0 1px 3px #000}.vm{position:absolute;left:4px;top:4px;background:#0006;color:#fff;border:0;border-radius:50%;width:28px;height:28px;display:flex;align-items:center;justify-content:center;z-index:2}"}));
/* 1. Make the creator-name lookup reliable everywhere */
(function(){
 const orig=sb.from.bind(sb);
 const hint=(t,s)=>["posts","fliqs","sparks","glows"].includes(t)?s.replace(/profiles\(/g,"profiles!owner("):(t==="comments"||t==="fliq_comments")?s.replace(/profiles\(/g,"profiles!user_id("):s;
 sb.from=function(t){
  const b=orig(t),sel0=b.select.bind(b);
  b.select=function(sel,opt){
   if(typeof sel!=="string"||!/profiles\(/.test(sel)||opt)return sel0(sel,opt);
   const calls=[];
   const run=s=>{let q=orig(t).select(s);for(const c of calls)q=q[c[0]](...c[1]);return q};
   const p=new Proxy({},{get(_,k){
    if(k==="then")return(res,rej)=>run(hint(t,sel)).then(async r=>{
     if(r&&r.error&&/embed|relationship|more than one/i.test(r.error.message||"")){
      const r2=await run("*");
      if(!r2.error&&r2.data){
       const arr=Array.isArray(r2.data)?r2.data:[r2.data],key=x=>x.owner||x.user_id,idl=[...new Set(arr.map(key).filter(Boolean))],pm={};
       if(idl.length){const pr=await orig("profiles").select("id,username,avatar_url,verified").in("id",idl);(pr.data||[]).forEach(x=>{pm[x.id]=x})}
       arr.forEach(x=>{x.profiles=pm[key(x)]||null});
      }
      return r2;
     }
     return r;
    }).then(res,rej);
    return(...a)=>{calls.push([k,a]);return p};
   }});
   return p;
  };
  return b;
 };
})();
/* 2. FLIQ thumbnails, views, edit, delete */
function makeThumb(f){
 return new Promise(res=>{
  const v=document.createElement("video"),u=URL.createObjectURL(f);v.muted=true;v.playsInline=true;v.preload="auto";
  const to=setTimeout(()=>res(null),5000);
  v.onloadeddata=()=>{try{v.currentTime=Math.min(.5,(v.duration||1)/2)}catch(e){}};
  v.onseeked=()=>{try{
   const c=document.createElement("canvas"),s=Math.min(1,720/Math.max(v.videoWidth,v.videoHeight));
   c.width=Math.round(v.videoWidth*s)||360;c.height=Math.round(v.videoHeight*s)||640;c.getContext("2d").drawImage(v,0,0,c.width,c.height);
   c.toBlob(b=>{clearTimeout(to);URL.revokeObjectURL(u);res(b?new File([b],"t.jpg",{type:"image/jpeg"}):null)},"image/jpeg",.8);
  }catch(e){res(null)}};
  v.onerror=()=>{clearTimeout(to);res(null)};
  v.src=u;
 });
}
saveFliq=async function(f,cap){
 const url=await upload(f);let thumb=null;
 try{const tf=await makeThumb(f);if(tf)thumb=await upload(tf)}catch(e){}
 const row={owner:me.id,video_url:url,caption:cap||""};if(thumb)row.thumb_url=thumb;
 let r=await sb.from("fliqs").insert(row);
 if(r.error&&row.thumb_url){delete row.thumb_url;r=await sb.from("fliqs").insert(row)}
 if(r.error)throw r.error;
 toast("FLIQ shared");tab="fliq";main();
};
function fliqStats(list){
 if(list._p)return list._p;
 const idl=list.map(x=>x.id);
 list._p=(async()=>{
  const r=await Promise.all([sb.from("fliq_views").select("fliq_id").in("fliq_id",idl),sb.from("fliq_likes").select("fliq_id").in("fliq_id",idl),sb.from("fliq_comments").select("fliq_id").in("fliq_id",idl)]);
  const st={};idl.forEach(i=>{st[i]={v:0,l:0,c:0}});
  (r[0].data||[]).forEach(x=>{if(st[x.fliq_id])st[x.fliq_id].v++});
  (r[1].data||[]).forEach(x=>{if(st[x.fliq_id])st[x.fliq_id].l++});
  (r[2].data||[]).forEach(x=>{if(st[x.fliq_id])st[x.fliq_id].c++});
  return st;
 })();
 return list._p;
}
vtile=function(f,list,i){
 list=list||[f];i=i||0;
 const media=f.thumb_url?h("img",{src:f.thumb_url,loading:"lazy"}):(()=>{const v=h("video",{src:f.video_url+"#t=0.5",preload:"metadata",playsinline:""});v.muted=true;return v})();
 const tile=h("div",{class:"tile vid",onclick:()=>openReels(list,i)},media,h("span",{class:"pl"},ic("fliq",18)));
 if(f.owner===me.id){
  const vw=h("span",{class:"vw"},"▶ …");
  tile.append(vw,h("button",{class:"vm",onclick:e=>{e.stopPropagation();manageFliq(f,list)}},ic("more",18)));
  fliqStats(list).then(st=>{vw.textContent="▶ "+fmt((st[f.id]||{v:0}).v)},()=>{vw.textContent=""});
 }
 return tile;
};
function manageFliq(f,list){
 const cap=h("input",{value:f.caption||"",placeholder:"Caption",maxlength:"200"});
 const stat=(n,l)=>h("div",{class:"st"},h("b",{},n),h("small",{},l));
 const sr=h("div",{class:"pst"},stat("…","views"),stat("…","likes"),stat("…","comments"));
 const bk=sheet(h("b",{class:"st1"},"FLIQ insights"),sr,h("h3",{},"Caption"),cap,
  h("button",{class:"btn",onclick:async()=>{const {error}=await sb.from("fliqs").update({caption:cap.value.trim()}).eq("id",f.id);if(error)return toast(error.message);f.caption=cap.value.trim();toast("Saved")}},"Save caption"),
  h("button",{class:"btn o",onclick:()=>{bk.remove();openReels(list,Math.max(0,list.indexOf(f)))}},"Watch"),
  h("button",{class:"btn o",style:"color:#ff3b30",onclick:async()=>{
   if(!confirm("Delete this FLIQ?"))return;
   const {error}=await sb.from("fliqs").delete().eq("id",f.id);if(error)return toast(error.message);
   bk.remove();const o=document.getElementById("rv");if(o){o.querySelectorAll("video").forEach(v=>v.pause());o.remove()}
   toast("Deleted");if(tab==="profile")profileView(me.id);else{tab="fliq";main()}
  }},"Delete FLIQ"));
 const one=list.length===1?list:[f];
 fliqStats(one).then(st=>{const s=st[f.id]||{v:0,l:0,c:0};sr.replaceChildren(stat(fmt(s.v),"views"),stat(fmt(s.l),"likes"),stat(fmt(s.c),"comments"))});
}
const _fliqItem=fliqItem;
fliqItem=function(f,lk,cm,H){
 const el=_fliqItem(f,lk,cm,H);
 const v=el.querySelector("video");if(v&&f.thumb_url)v.poster=f.thumb_url;
 const g=el.go;
 el.go=function(){g();if(f.owner!==me.id&&!el._v){el._v=1;setTimeout(()=>{sb.from("fliq_views").insert({fliq_id:f.id,user_id:me.id}).then(()=>{},()=>{})},1500)}};
 if(f.owner===me.id){
  const vb=h("div",{class:"rn",style:"margin:6px 0 0"},"…");
  sb.from("fliq_views").select("fliq_id",{count:"exact",head:true}).eq("fliq_id",f.id).then(r=>{vb.textContent=(r.count||0)+" views"},()=>{});
  const info=el.querySelector(".info"),side=el.querySelector(".side");
  if(info)info.append(vb);
  if(side)side.append(h("button",{class:"rb",onclick:()=>manageFliq(f,[f])},ic("more",30)));
 }
 return el;
};

/* app12.js - v7 upgrade layer. Loads after app11.js and replaces older functions. */
(function(){const s=document.createElement("style");s.textContent=`
#cmp{position:fixed;inset:0;z-index:50;background:var(--bg);display:flex;flex-direction:column;animation:up .22s}
.cmpb{flex:1;overflow:auto;padding:14px}
.cprev{aspect-ratio:4/5;background:var(--card);border-radius:16px;overflow:hidden;display:flex;align-items:center;justify-content:center;margin:12px 0}
.cprev img,.cprev video{width:100%;height:100%;object-fit:cover}
.cpick{display:flex;gap:8px}.cpick .btn{margin:0}
.fvx{flex:1;min-height:0;overflow-y:auto;scroll-snap-type:y mandatory;overscroll-behavior-y:contain;background:#000}
.fx{position:relative;scroll-snap-align:start;scroll-snap-stop:always;background:#000;color:#fff;overflow:hidden}
.fx video{width:100%;height:100%;object-fit:cover}
.frail{position:absolute;right:8px;bottom:60px;display:flex;flex-direction:column;align-items:center;gap:14px}
.frail button{background:none;border:0;color:#fff;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:12px;filter:drop-shadow(0 1px 3px #000a)}
.finfo{position:absolute;left:12px;right:78px;bottom:16px;text-shadow:0 1px 4px #000}
.fbar{position:absolute;left:0;bottom:0;height:3px;background:#fff;width:0}
.fpp{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:0;pointer-events:none;transition:opacity .15s;color:#fffa}
.fmute{position:absolute;top:10px;right:10px;background:#0006;border:0;color:#fff;border-radius:50%;width:36px;height:36px;display:flex;align-items:center;justify-content:center;z-index:2;font-size:16px}
.ffol{border:1px solid #fff;background:none;color:#fff;border-radius:8px;padding:3px 10px;font-size:13px;margin-left:8px}
`;document.head.append(s)})();

let fMuted=true;
async function withProf(rows,k="owner"){
 rows=rows||[];
 const ps=await profs([...new Set(rows.map(r=>r[k]))]),m={};
 ps.forEach(p=>{m[p.id]=p});
 rows.forEach(r=>{r.profiles=m[r[k]]||{username:"user"}});
 return rows;
}

/* FEED + SEARCH (no joins, errors shown) */
async function loadFeed(box){
 let q=sb.from("posts").select("*").order("created_at",{ascending:false}).limit(30);
 if(homeTab==="fol")q=q.in("owner",[...myFollowing,me.id]);
 const {data:ps,error}=await q;
 if(error){if(!ls.get("feed_"+homeTab))box.replaceChildren(h("div",{class:"empty"},"Could not load posts: "+error.message));return}
 await withProf(ps);
 const pid=ps.map(p=>p.id);let lk=[],cm=[];
 if(pid.length){const r=await Promise.all([sb.from("post_likes").select("post_id,user_id").in("post_id",pid),sb.from("comments").select("post_id").in("post_id",pid)]);lk=r[0].data||[];cm=r[1].data||[]}
 const d={ps,lk,cm};ls.set("feed_"+homeTab,d);
 if(document.body.contains(box))renderFeed(box,d);
}
async function loadExplore(ex){
 const r=await Promise.all([sb.from("posts").select("*").not("media_url","is",null).order("created_at",{ascending:false}).limit(30),sb.from("fliqs").select("*").order("created_at",{ascending:false}).limit(20)]);
 if(r[0].error)toast("Posts: "+r[0].error.message);
 const a=await withProf(r[0].data),b=await withProf(r[1].data);
 const items=[...a.map(x=>({k:"p",d:x,t:x.created_at})),...b.map(x=>({k:"v",d:x,t:x.created_at}))].sort((x,y)=>new Date(y.t)-new Date(x.t));
 ls.set("explore",items);
 if(document.body.contains(ex))drawExplore(ex,items);
}

/* COMPOSER: Post / Story / FLIQ / Spark in one screen */
function createMenu(k0){
 let kind=typeof k0==="string"?k0:"post",file=null,url=null,capv="";
 const root=h("div",{id:"cmp"});document.body.append(root);
 const setFile=f=>{file=f;url=URL.createObjectURL(f);draw()};
 const draw=()=>{
  const isF=kind==="fliq",acc=isF?"video/*":"image/*";
  const seg=h("div",{class:"seg"},...[["post","Post"],["story","Story"],["fliq","FLIQ"],["spark","Spark"]].map(([k,t])=>h("button",{class:kind===k?"on":"",onclick:()=>{if(k==="spark"){root.remove();return sparkCompose()}if(kind!==k){kind=k;file=null;url=null;draw()}}},t)));
  const prev=h("div",{class:"cprev"},url?(isF?h("video",{src:url,controls:"",playsinline:""}):h("img",{src:url})):h("div",{class:"ago"},"Add a "+(isF?"video":"photo")));
  const cap=h("textarea",{placeholder:kind==="story"?"Stories disappear after 24 hours":"Write a caption… use #tags and @names",maxlength:"500"});cap.value=capv;cap.oninput=()=>{capv=cap.value};
  const go=h("button",{class:"btn"},kind==="story"?"Add to story":"Share");
  go.onclick=async()=>{
   if(!file)return toast("Choose a "+(isF?"video":"photo")+" first");
   go.disabled=true;go.textContent="Uploading…";
   try{await ({post:savePost,story:saveStory,fliq:saveFliq})[kind](file,capv.trim());root.remove()}
   catch(e){toast(e.message);go.disabled=false;go.textContent="Share"}
  };
  root.replaceChildren(h("header",{},ib("close",()=>root.remove()),h("span",{},"New "+(kind==="fliq"?"FLIQ":kind))),
   h("div",{class:"cmpb"},seg,prev,
    h("div",{class:"cpick"},h("button",{class:"btn o",onclick:()=>pick(setFile,acc)},"Gallery"),h("button",{class:"btn o",onclick:()=>openCamera({mode:isF?"video":"photo",title:"Camera",cta:"Use this",done:async f=>setFile(f)})},"Camera")),
    kind==="story"?null:cap,go));
 };
 draw();
}

/* FLIQ: full-screen vertical player */
async function fliqView(){
 const box=h("div",{class:"fvx"},skel(1));
 show(tbar("FLIQ",ib("plus",()=>createMenu("fliq"))),box);
 const {data,error}=await sb.from("fliqs").select("*").order("created_at",{ascending:false}).limit(25);
 if(error)return box.replaceChildren(h("div",{class:"empty",style:"color:#fff"},"Could not load FLIQs: "+error.message));
 const rows=(await withProf(data)).filter(f=>!myBlocks.has(f.owner));
 box.replaceChildren();
 if(!rows.length)return box.append(h("div",{class:"empty"},"No FLIQs yet. Tap + to share the first one."));
 const ids=rows.map(f=>f.id);
 const r=await Promise.all([sb.from("fliq_likes").select("fliq_id,user_id").in("fliq_id",ids),sb.from("fliq_comments").select("fliq_id").in("fliq_id",ids)]);
 const io=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target.querySelector("video");if(!v)return;if(e.isIntersecting){v.muted=fMuted;v.play().catch(()=>{})}else{v.pause();v.currentTime=0}}),{root:box,threshold:.7});
 rows.forEach(f=>{const el=fliqItem(f,r[0].data||[],r[1].data||[]);box.append(el);io.observe(el)});
 const fit=()=>box.querySelectorAll(".fx").forEach(x=>{x.style.height=box.clientHeight+"px"});
 fit();requestAnimationFrame(fit);
}
function fliqItem(f,lk,cm){
 const pr=f.profiles||{username:"user"},mine=lk.filter(l=>l.fliq_id===f.id);
 let liked=mine.some(l=>l.user_id===me.id),n=mine.length,nc=cm.filter(c=>c.fliq_id===f.id).length;
 const v=h("video",{src:f.video_url,loop:"",playsinline:"",preload:"metadata"});v.muted=fMuted;
 const bar=h("div",{class:"fbar"}),pp=h("div",{class:"fpp"},ic("fliq",72,true));
 v.ontimeupdate=()=>{bar.style.width=(v.currentTime/(v.duration||1)*100)+"%"};
 const ln=h("small",{},String(n)),lb=h("button",{});
 const setL=()=>{lb.replaceChildren(ic("heart",32,liked),ln);lb.style.color=liked?"#ff3b5c":"#fff"};setL();
 const doLike=async()=>{liked=!liked;n+=liked?1:-1;ln.textContent=n;setL();if(liked)await sb.from("fliq_likes").insert({fliq_id:f.id,user_id:me.id});else await sb.from("fliq_likes").delete().eq("fliq_id",f.id).eq("user_id",me.id)};
 lb.onclick=doLike;
 const mute=h("button",{class:"fmute"},fMuted?"🔇":"🔊");
 mute.onclick=()=>{fMuted=!fMuted;document.querySelectorAll(".fx video").forEach(x=>{x.muted=fMuted});document.querySelectorAll(".fmute").forEach(b=>{b.textContent=fMuted?"🔇":"🔊"})};
 let lt=0,tt=null;
 const tap=()=>{const t=Date.now();
  if(t-lt<300){clearTimeout(tt);const b=h("div",{class:"burst"},ic("heart",100,true));el.append(b);setTimeout(()=>b.remove(),700);if(!liked)doLike()}
  else tt=setTimeout(()=>{if(v.paused){v.play();pp.style.opacity=0}else{v.pause();pp.style.opacity=1}},300);
  lt=t};
 v.onclick=tap;
 const cb=h("button",{onclick:()=>fliqComments(f.id,c=>{nc=c;cn.textContent=nc})},ic("chat",30)),cn=h("small",{},String(nc));cb.append(cn);
 const rail=h("div",{class:"frail"},h("div",{onclick:()=>profileView(pr.id,main)},av(pr,"mini")),lb,cb,h("button",{onclick:()=>fliqShare(f)},ic("send",30),h("small",{},"Share")));
 const fb=(pr.id!==me.id&&!myFollowing.has(pr.id))?h("button",{class:"ffol"},"Follow"):null;
 if(fb)fb.onclick=async()=>{await toggleFollow(pr,fb,"ffol");fb.remove()};
 const el=h("div",{class:"fx"},v,pp,mute,rail,bar,h("div",{class:"finfo"},h("div",{style:"display:flex;align-items:center"},h("b",{onclick:()=>profileView(pr.id,main)},"@"+pr.username),fb),h("div",{style:"margin-top:4px"},rich(f.caption||""))));
 return el;
}
function fliqComments(id,upd){
 const list=h("div",{class:"cl"},"Loading…"),inp=h("input",{placeholder:"Add a comment…"});
 const load=async()=>{const {data,error}=await sb.from("fliq_comments").select("*").eq("fliq_id",id).order("created_at");if(error){list.textContent="Comments need the v7 SQL: "+error.message;return}const rows=await withProf(data,"user_id");list.replaceChildren(...rows.map(c=>h("div",{class:"cm"},nameEl(c.profiles)," ",rich(c.body),h("small",{class:"ago"}," "+ago(c.created_at)))));if(!rows.length)list.textContent="No comments yet";upd&&upd(rows.length)};
 sheet(h("b",{},"Comments"),list,inp,h("button",{class:"btn",onclick:async()=>{const t=inp.value.trim();if(!t)return;inp.value="";const {error}=await sb.from("fliq_comments").insert({fliq_id:id,user_id:me.id,body:t});if(error)toast(error.message);load()}},"Post"));
 load();
}
function fliqShare(f){
 const r=(t,i,fn)=>h("div",{class:"sr",onclick:()=>{bk.remove();fn()}},ic(i,22),h("div",{class:"grow",style:"margin-left:12px"},t));
 const bk=sheet(h("b",{},"Share FLIQ"),
  r("Send in a message","send",()=>peoplePicker("Send to","Send",p=>sendMsg(p.id,{kind:"video",media_url:f.video_url,body:"FLIQ"}))),
  r("Copy video link","copy",()=>copyText(f.video_url)),
  navigator.share?r("Share to other apps","more",()=>navigator.share({title:"yuuuuv FLIQ",url:f.video_url}).catch(()=>{})):null);
                                      }
   

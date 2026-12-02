/* app10.js - advanced layer: chat v2, activity, stories v2, inbox search */
(function(){const s=document.createElement("style");s.textContent=`
.m{position:relative}.m.hr{margin-bottom:12px}
.mr:not(.me) .m.a{border-top-left-radius:5px}.mr:not(.me) .m.b{border-bottom-left-radius:5px}
.me .m.a{border-top-right-radius:5px}.me .m.b{border-bottom-right-radius:5px}
.rx{position:absolute;bottom:-12px;right:8px;background:var(--bg);color:var(--t);border:1px solid var(--l);border-radius:12px;padding:0 5px;font-size:13px}
.rq{border-left:3px solid var(--m);padding:2px 8px;font-size:12px;opacity:.85;margin-bottom:4px}
.rxr{display:flex;justify-content:space-around;font-size:30px;padding:6px 0}
.tmk{text-align:center;color:var(--m);font-size:11px;margin:8px 0 2px}
.ib.rec{color:#e11}
.sbars{position:absolute;top:10px;left:10px;right:10px;display:flex;gap:4px;z-index:2}
.sbar{flex:1;height:3px;background:#fff4;border-radius:2px;overflow:hidden}.sbar.dn{background:#fff}
.sbar.run::after{content:"";display:block;height:100%;background:#fff;animation:fl 5s linear forwards}
@keyframes fl{from{width:0}to{width:100%}}
.sz{position:absolute;top:60px;bottom:70px;width:40%;z-index:1}
`;document.head.append(s)})();

function hold(el,fn){let t;const s=()=>{t=setTimeout(fn,450)},c=()=>clearTimeout(t);
 el.addEventListener("touchstart",s,{passive:true});["touchend","touchmove","touchcancel","mouseup","mouseleave"].forEach(e=>el.addEventListener(e,c));
 el.addEventListener("mousedown",s);el.addEventListener("contextmenu",e=>{e.preventDefault();c();fn()})}

/* CHAT v2: reactions, replies, voice messages, grouped bubbles */
function chat(p){
 document.querySelectorAll(".bk").forEach(x=>x.remove());
 let ms=[],rt=null,rec=null,ch=[];
 const box=h("div",{class:"msgs"}),inp=h("input",{placeholder:"Message…"}),rq=h("div",{class:"row",style:"padding:4px 12px"});
 const txt=m=>({snap:"📷 Snap",image:"📷 Photo",video:"🎬 Video",audio:"🎤 Voice",post:"Post",spark:"Spark"}[m.kind]||m.body||"");
 const showR=()=>{rq.replaceChildren();if(rt)rq.append(h("small",{class:"g"},"Replying: "+txt(rt).slice(0,40)),btn("✕",()=>{rt=null;showR()}))};
 const menu=m=>{const mine=m.sender===me.id,bk=sheet(
  h("div",{class:"rxr"},...["❤️","😂","😮","😢","👍","🔥"].map(e=>h("span",{onclick:async()=>{bk.remove();const v=m.reaction===e?null:e;m.reaction=v;const {error}=await sb.from("messages").update({reaction:v}).eq("id",m.id);if(error)T(error.message);ld()}},e))),
  m.kind==="snap"?null:h("button",{class:"btn o",onclick:()=>{bk.remove();rt=m;showR();inp.focus()}},"Reply"),
  m.body&&(!m.kind||m.kind==="text")?h("button",{class:"btn o",onclick:()=>{bk.remove();navigator.clipboard&&navigator.clipboard.writeText(m.body);T("Copied")}},"Copy"):null,
  mine?h("button",{class:"btn o",onclick:async()=>{bk.remove();await sb.from("messages").delete().eq("id",m.id);ld()}},"Unsend"):null)};
 const body=m=>{
  if(m.kind==="snap"){const mine=m.sender===me.id;return mine?"📷 Snap "+(m.seen_at?"opened":"sent"):m.seen_at?"📷 Opened":h("b",{onclick:()=>{const o=h("div",{id:"ov",onclick:()=>{o.remove();ld()}},h("img",{src:m.media_url}),h("div",{style:"position:absolute;top:18px;left:14px;color:#fff"},"View once"));document.body.append(o);sb.from("messages").update({seen_at:new Date().toISOString()}).eq("id",m.id).then(()=>{})}},"📷 Tap to view (once)")}
  if(m.kind==="image")return h("img",{class:"mi",src:m.media_url,onclick:()=>{const o=h("div",{id:"ov",onclick:()=>o.remove()},h("img",{src:m.media_url}));document.body.append(o)}});
  if(m.kind==="video")return h("video",{class:"mi",src:m.media_url,controls:"",playsinline:""});
  if(m.kind==="audio")return h("audio",{src:m.media_url,controls:"",style:"max-width:220px"});
  if(m.kind==="post"||m.kind==="spark"){const c=h("div",{class:"pc"},h("div",{class:"mu"},"Loading…"));sb.from(m.kind==="post"?"posts":"sparks").select("*").eq("id",m.post_id).maybeSingle().then(async({data:x})=>{if(!x)return c.replaceChildren(h("div",{class:"mu"},"Unavailable"));await wp([x]);c.replaceChildren(h("div",{},nm(x.profiles)),x.media_url?h("img",{src:x.media_url}):null,h("div",{},(x.caption||x.body||"").slice(0,120)));c.onclick=()=>viewPost(x)});return c}
  return m.body};
 const ld=async()=>{
  const {data}=await sb.from("messages").select("*").or(`and(sender.eq.${me.id},receiver.eq.${p.id}),and(sender.eq.${p.id},receiver.eq.${me.id})`).order("created_at").limit(300);
  ms=data||[];box.replaceChildren();
  ms.forEach((m,i)=>{const mine=m.sender===me.id,pv=ms[i-1],nx=ms[i+1],md=["image","video","post","spark"].includes(m.kind),q=m.reply_to?ms.find(x=>x.id===m.reply_to):null;
   if(!pv||new Date(m.created_at)-new Date(pv.created_at)>36e5)box.append(h("div",{class:"tmk"},new Date(m.created_at).toLocaleString([],{hour:"2-digit",minute:"2-digit",day:"numeric",month:"short"})));
   const b=h("div",{class:"m"+(md?" md":"")+(pv&&pv.sender===m.sender?" a":"")+(nx&&nx.sender===m.sender?" b":"")+(m.reaction?" hr":"")},q?h("div",{class:"rq"},txt(q).slice(0,50)):null,body(m),m.reaction?h("span",{class:"rx"},m.reaction):null);
   hold(b,()=>menu(m));box.append(h("div",{class:"mr"+(mine?" me":"")},b))});
  const lm=[...ms].reverse().find(m=>m.sender===me.id);if(lm&&lm.seen_at&&lm.kind!=="snap")box.append(h("small",{style:"align-self:flex-end"},"Seen "+ago(lm.seen_at)));
  box.scrollTop=box.scrollHeight;
  if(ms.some(m=>m.receiver===me.id&&!m.seen_at&&m.kind!=="snap"))sb.from("messages").update({seen_at:new Date().toISOString()}).eq("receiver",me.id).eq("sender",p.id).is("seen_at",null).or("kind.is.null,kind.neq.snap").then(()=>{})};
 const go=async()=>{const x=inp.value.trim();if(!x)return;inp.value="";const r=rt;rt=null;showR();try{await send(p.id,Object.assign({body:x},r?{reply_to:r.id}:{}));ld()}catch(e){T(e.message)}};
 inp.onkeydown=e=>e.key==="Enter"&&go();
 const media=async(cap)=>{const f=await pick(cap?"image/*":"image/*,video/*",cap);if(!f)return;T("Sending…");try{const u=await up(f);await send(p.id,{kind:cap?"snap":f.type.startsWith("video")?"video":"image",media_url:u,body:cap?"snap":"media"});ld()}catch(e){T(e.message)}};
 const mic=btn("🎤",async()=>{
  if(rec){rec.stop();return}
  try{const st=await navigator.mediaDevices.getUserMedia({audio:true}),mt=["audio/webm","audio/mp4"].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t));
   rec=new MediaRecorder(st,mt?{mimeType:mt}:undefined);ch=[];rec.ondataavailable=e=>e.data.size&&ch.push(e.data);
   rec.onstop=async()=>{st.getTracks().forEach(t=>t.stop());mic.classList.remove("rec");const ty=(rec.mimeType||"audio/webm").split(";")[0];rec=null;try{const f=new File([new Blob(ch,{type:ty})],"v."+(ty.includes("mp4")?"m4a":"webm"),{type:ty});await send(p.id,{kind:"audio",media_url:await up(f),body:"Voice message"});ld()}catch(e){T(e.message)}};
   rec.start();mic.classList.add("rec");T("Recording… tap 🎤 again to send")}catch(e){T("Microphone not available")}});
 page(p.username,b=>{b.style.cssText="display:flex;flex-direction:column;overflow:hidden";b.append(box,rq,h("div",{id:"cb"},btn("📷",()=>media(1)),inp,mic,btn("🖼",()=>media(0)),h("button",{class:"sm",onclick:go},"Send")))},()=>inboxV(),h("span",{onclick:()=>profV(p.id)},av(p,"s")));
 ld();tm=setInterval(ld,3000)}

/* INBOX with search */
function inboxV(){page("Messages",async b=>{
 const q=h("input",{placeholder:"Search chats",style:"margin:10px 14px;width:calc(100% - 28px);border-radius:22px"}),l=h("div");b.append(q,l);l.append(h("div",{class:"empty"},"Loading…"));
 const {data}=await sb.from("messages").select("sender,receiver,body,kind,created_at,seen_at").or(`sender.eq.${me.id},receiver.eq.${me.id}`).order("created_at",{ascending:false}).limit(250);
 const last={},un={},order=[];(data||[]).forEach(m=>{const o=m.sender===me.id?m.receiver:m.sender;if(!last[o]){last[o]=m;order.push(o)}if(m.receiver===me.id&&!m.seen_at)un[o]=(un[o]||0)+1});
 const ps=(await pf(order)).filter(p=>!blk.has(p.id)),pv=m=>({snap:"📷 Snap",image:"📷 Photo",video:"🎬 Video",audio:"🎤 Voice message",post:"Sent a post",spark:"Sent a Spark"}[m.kind]||m.body||"");
 const rows=order.map(id=>ps.find(p=>p.id===id)).filter(Boolean);
 const draw=()=>{const s=q.value.trim().toLowerCase(),f=rows.filter(p=>!s||p.username.toLowerCase().includes(s));
  l.replaceChildren(...f.map(p=>h("div",{class:"row",onclick:()=>chat(p)},av(p),h("div",{class:"g"},h("div",{style:un[p.id]?"font-weight:800":""},nm(p)),h("small",{style:un[p.id]?"color:var(--t)":""},(last[p.id].sender===me.id?"You: ":"")+pv(last[p.id])+" · "+ago(last[p.id].created_at))),un[p.id]?h("span",{style:"min-width:20px;height:20px;border-radius:10px;background:var(--a);color:#fff;font-size:12px;display:flex;align-items:center;justify-content:center;padding:0 5px"},un[p.id]):null)));
  if(!f.length)l.append(h("div",{class:"empty"},rows.length?"No chats found":"No messages yet. Open a profile and tap Message."))};
 q.oninput=draw;draw()},()=>go_("home"),btn("✏️",()=>friends("New message",p=>{chat(p)})))}

/* ACTIVITY */
async function activityV(){page("Activity",async b=>{b.append(h("div",{class:"empty"},"Loading…"));
 const {data:mine}=await sb.from("posts").select("id,media_url").eq("owner",me.id).limit(100),ids=(mine||[]).map(x=>x.id),th={};(mine||[]).forEach(x=>th[x.id]=x.media_url);
 const none={data:[]};
 const r=await Promise.all([ids.length?sb.from("post_likes").select("post_id,user_id").in("post_id",ids).limit(40):none,ids.length?sb.from("comments").select("post_id,user_id,body,created_at").in("post_id",ids).order("created_at",{ascending:false}).limit(40):none,sb.from("follows").select("follower,created_at").eq("following",me.id).order("created_at",{ascending:false}).limit(40)]);
 const pm={};(await pf([...(r[0].data||[]).map(x=>x.user_id),...(r[1].data||[]).map(x=>x.user_id),...(r[2].data||[]).map(x=>x.follower)])).forEach(p=>pm[p.id]=p);
 const it=[...(r[2].data||[]).map(x=>({t:x.created_at,u:pm[x.follower],x:"started following you"})),...(r[1].data||[]).map(x=>({t:x.created_at,u:pm[x.user_id],x:"commented: "+x.body.slice(0,60),i:th[x.post_id]}))].sort((a,c)=>new Date(c.t)-new Date(a.t));
 (r[0].data||[]).forEach(x=>it.push({u:pm[x.user_id],x:"liked your post",i:th[x.post_id]}));
 const l=it.filter(i=>i.u&&i.u.id!==me.id&&!blk.has(i.u.id));
 b.replaceChildren(...(l.length?l.map(i=>h("div",{class:"row"},av(i.u),h("div",{class:"g",onclick:()=>profV(i.u.id)},nm(i.u)," "+i.x,i.t?h("small",{style:"display:block"},ago(i.t)):null),i.i?h("img",{src:i.i,style:"width:44px;height:44px;border-radius:6px;object-fit:cover"}):null)):[h("div",{class:"empty"},"No activity yet. Likes, comments and new followers show up here.")]))},()=>go_("home"))}
const _homeV=homeV;
homeV=function(){_homeV();const hd=document.querySelector("header");if(hd)hd.append(btn("♥",activityV))};

/* STORIES v2: progress bars, tap to skip, reply */
function story(a,i){let t;const g=a[i],close=()=>{clearTimeout(t);o.remove()},nx=n=>{close();if(n>=0&&n<a.length)story(a,n)};
 const ri=h("input",{placeholder:"Reply to "+g.profiles.username+"…",style:"margin:0;background:#0007;color:#fff;border-color:#fff4;border-radius:22px"});
 ri.onkeydown=async e=>{if(e.key==="Enter"&&ri.value.trim()){try{await send(g.owner,{body:"Replied to your story: "+ri.value.trim()});ri.value="";T("Reply sent")}catch(x){T(x.message)}}};
 const o=h("div",{id:"ov"},h("img",{src:g.media_url,style:"width:100%;height:100%;object-fit:contain"}),h("div",{class:"sbars"},...a.map((_,k)=>h("div",{class:"sbar"+(k<i?" dn":k===i?" run":"")}))),
  h("div",{style:"position:absolute;top:22px;left:14px;color:#fff;display:flex;align-items:center;gap:8px;z-index:2"},av(g.profiles,"s"),h("b",{},g.profiles.username),h("span",{style:"opacity:.7"},ago(g.created_at))),
  h("button",{class:"ib",style:"position:absolute;top:16px;right:8px;color:#fff;z-index:3",onclick:close},"✕"),
  h("div",{class:"sz",style:"left:0",onclick:()=>nx(i-1)}),h("div",{class:"sz",style:"right:0",onclick:()=>nx(i+1)}),
  g.owner!==me.id?h("div",{style:"position:absolute;left:12px;right:12px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:3"},ri):null);
 document.body.append(o);t=setTimeout(()=>nx(i+1),5000)}
    

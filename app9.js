/* CHAT SCREEN */
const fmtT=ms=>{const s=Math.floor(ms/1000);return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
const onlyEmoji=t=>/^(?:\p{Extended_Pictographic}\uFE0F?){1,3}$/u.test((t||"").trim());
async function chatView(p){
 leave();
 let msgs=[],replyTo=null,typing=false,typingT=null,online=false,lastType=0,vr=null;
 const key="dm:"+[me.id,p.id].sort().join(":");
 const box=h("div",{id:"msgs"}),t=h("input",{placeholder:"Message…"}),rbar=h("div",{class:"rbar"}),sub=h("small",{class:"csub"},"");
 const emo=h("div",{id:"emo"},...EMO.map(e=>h("span",{onclick:()=>{t.value+=e;upd()}},e)));
 const setSub=()=>{sub.textContent=typing?"typing…":(online?"Active now":"")};
 const showReply=()=>{rbar.replaceChildren();if(replyTo)rbar.append(h("div",{class:"ago"},"Replying to "+(replyTo.sender===me.id?"yourself":p.username)+": "+pvText(replyTo).slice(0,40)),ib("close",()=>{replyTo=null;showReply()},18))};
 const send=async()=>{const x=t.value.trim();if(!x)return;t.value="";upd();const rt=replyTo;replyTo=null;showReply();try{await sendMsg(p.id,{body:x,reply_to:rt?rt.id:null})}catch(e){toast(e.message)}};
 const camBtn=h("button",{class:"camb",onclick:()=>openCamera({modes:["photo"],title:"Snap to "+p.username,cta:"Send snap",done:async f=>{const url=await upload(f);await sendMsg(p.id,{kind:"snap",media_url:url,body:"snap",expires_at:new Date(Date.now()+864e5).toISOString()})}})},ic("camera",20));
 const imgBtn=ib("image",()=>pick(async f=>{try{toast("Sending…");const url=await upload(f);await sendMsg(p.id,{kind:"image",media_url:url,body:"Photo"})}catch(e){toast(e.message)}}),22);
 const smBtn=ib("smile",()=>{emo.style.display=emo.style.display==="flex"?"none":"flex"},22);
 const micBtn=ib("mic",()=>startVoice(),22);
 const sendBtn=h("button",{class:"sendb",onclick:send},"Send");
 const pill=h("div",{class:"pill"},t,micBtn,imgBtn,smBtn,sendBtn);
 const rt2=h("b",{class:"rt2"},"0:00"),recbar=h("div",{class:"recbar",style:"display:none"},h("span",{class:"recdot"}),rt2,h("div",{class:"grow"}),ib("close",()=>{if(vr){vr.send=false;vr.mr.stop()}},22),h("button",{class:"camb",onclick:()=>{if(vr)vr.mr.stop()}},ic("up",20)));
 const upd=()=>{const has=t.value.trim().length>0;sendBtn.style.display=has?"":"none";[imgBtn,smBtn,micBtn].forEach(b=>{b.style.display=has?"none":""})};
 async function startVoice(){
  try{
   const s=await navigator.mediaDevices.getUserMedia({audio:true}),mr=new MediaRecorder(s),parts=[];
   vr={mr,send:true,t0:Date.now()};
   mr.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
   mr.onstop=async()=>{
    s.getTracks().forEach(x=>x.stop());clearInterval(vr.iv);recbar.style.display="none";pill.style.display="";
    const ok=vr.send;vr=null;if(!ok)return;
    const ty=(mr.mimeType||"audio/webm").split(";")[0],f=new File([new Blob(parts,{type:ty})],"voice."+(ty.includes("mp4")?"m4a":"webm"),{type:ty});
    try{toast("Sending voice message…");const url=await upload(f);await sendMsg(p.id,{kind:"audio",media_url:url,body:"Voice message"})}catch(e){toast(e.message)}
   };
   mr.start();pill.style.display="none";recbar.style.display="flex";hap(12);
   vr.iv=setInterval(()=>{rt2.textContent=fmtT(Date.now()-vr.t0)},300);
  }catch(e){toast("Microphone is not available")}
 }
 t.oninput=()=>{upd();if(Date.now()-lastType>2000){lastType=Date.now();try{ch.send({type:"broadcast",event:"typing",payload:{}})}catch(e){}}};
 t.onkeydown=e=>{if(e.key==="Enter")send()};
 const title=h("div",{class:"grow ctitle",onclick:()=>profileView(p.id,()=>chatView(p))},av(p,"mini"),h("div",{},nameEl(p),sub));
 app.replaceChildren(h("div",{id:"v"},h("header",{},ib("back",()=>{tab="chats";main()}),title,ib("palette",chatTheme)),box,rbar,emo,h("div",{id:"bar"},camBtn,pill,recbar)));
 upd();
 const [a,b]=[me.id,p.id].sort();
 sb.from("streaks").select("count").eq("a",a).eq("b",b).maybeSingle().then(({data})=>{if(data&&data.count>0)title.append(h("b",{},"🔥 "+data.count))});
 const openShared=async(m,d)=>{
  const id=m.post_id||(d&&d.id);
  if(m.kind==="post"){const {data}=await sb.from("posts").select(SQ).eq("id",id).maybeSingle();if(data)viewPost(data);else toast("This post is no longer available")}
  else if(m.kind==="fliq"){const {data}=await sb.from("fliqs").select(SQ).eq("id",id).maybeSingle();if(data)viewVideo(data);else toast("This FLIQ is no longer available")}
  else sparkThread(id,()=>chatView(p));
 };
 const shareCard=m=>{
  let d=null;try{d=JSON.parse(m.body)}catch(e){}
  const c=h("div",{class:"pcard",onclick:()=>openShared(m,d)});
  c.append(h("div",{class:"ph"},ic(m.kind==="fliq"?"fliq":m.kind==="spark"?"bolt":"grid",18),h("b",{},"@"+((d&&d.u)||"yuuuuv")),h("small",{class:"ago"},m.kind==="post"?"Post":m.kind==="fliq"?"FLIQ":"Spark")));
  if(d&&d.img)c.append(h("img",{src:d.img,loading:"lazy"}));
  if(d&&d.v){const v=h("video",{src:d.v+"#t=0.5",preload:"metadata",playsinline:""});v.muted=true;c.append(v)}
  c.append(h("div",{class:"pt2"},(d&&d.cap)||"Tap to open"));
  return c;
 };
 const bubble=(m,mine,f,l)=>{
  const q=m.reply_to?msgs.find(x=>x.id===m.reply_to):null;
  let inner,media=false,big=false;
  if(m.kind==="snap")inner=mine?h("span",{},m.seen_at?"📷 Snap opened":"📷 Snap sent"):(m.seen_at?h("span",{class:"opened"},"📷 Opened"):h("b",{},"📷 Tap to view snap"));
  else if(m.kind==="image"){media=true;inner=h("img",{class:"mimg",src:m.media_url,loading:"lazy"});inner.onclick=()=>{const o=h("div",{id:"ov"},h("img",{src:m.media_url}),h("button",{class:"ovx",onclick:()=>o.remove()},ic("close")));document.body.append(o)}}
  else if(m.kind==="video"){media=true;inner=h("video",{class:"mimg",src:m.media_url,controls:"",playsinline:"",preload:"metadata"})}
  else if(m.kind==="audio"){media=true;inner=h("audio",{class:"aud",src:m.media_url,controls:"",preload:"metadata"})}
  else if(m.kind==="post"||m.kind==="spark"||m.kind==="fliq"){media=true;inner=shareCard(m)}
  else if(onlyEmoji(m.body)){big=true;inner=h("span",{class:"bigemo"},m.body)}
  else inner=rich(m.body);
  const el=h("div",{class:"m"+(mine?" me":"")+(f?" f":"")+(l?" l":"")+(media?" media":"")+(big?" big":"")},q?h("div",{class:"rq"},pvText(q).slice(0,50)):null,inner,m.reaction?h("span",{class:"rx"},m.reaction):null);
  if(m.kind==="snap"&&!mine&&!m.seen_at)el.onclick=()=>openSnap(m,draw);
  let lt=0;
  el.addEventListener("click",()=>{const n=Date.now();if(n-lt<300&&m.kind!=="snap"){m.reaction=m.reaction==="❤️"?null:"❤️";hap(10);draw();sb.from("messages").update({reaction:m.reaction}).eq("id",m.id)}lt=n});
  let x0=null,y0=null,dx=0;
  el.addEventListener("touchstart",e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY;dx=0},{passive:true});
  el.addEventListener("touchmove",e=>{if(x0==null)return;dx=e.touches[0].clientX-x0;if(Math.abs(e.touches[0].clientY-y0)>25){x0=null;el.style.transform="";return}if(dx>0)el.style.transform="translateX("+Math.min(dx,70)+"px)"},{passive:true});
  el.addEventListener("touchend",()=>{el.style.transform="";if(x0!=null&&dx>60&&m.kind!=="snap"){replyTo=m;showReply();hap(10);t.focus()}x0=null},{passive:true});
  hold(el,()=>msgMenu(m,mine));
  return el;
 };
 const draw=()=>{
  box.replaceChildren();
  const list=msgs.filter(m=>!(m.expires_at&&new Date(m.expires_at)<new Date()));
  list.forEach((m,i)=>{
   const pv=list[i-1],nx=list[i+1],mine=m.sender===me.id;
   if(!pv||new Date(m.created_at)-new Date(pv.created_at)>36e5)box.append(h("div",{class:"tm"},new Date(m.created_at).toLocaleString([],{hour:"2-digit",minute:"2-digit",day:"numeric",month:"short"})));
   const f=!pv||pv.sender!==m.sender,l=!nx||nx.sender!==m.sender;
   box.append(h("div",{class:"mr"+(mine?" me":"")},mine?null:(l?av(p,"mini"):h("div",{class:"avs"})),bubble(m,mine,f,l)));
  });
  const lm=[...list].reverse().find(m=>m.sender===me.id);
  if(lm&&lm.seen_at&&lm.kind!=="snap")box.append(h("div",{class:"seen"},"Seen "+ago(lm.seen_at)));
  box.scrollTop=box.scrollHeight;
 };
 const msgMenu=(m,mine)=>{
  const bk=sheet(
   h("div",{class:"rxrow"},...["❤️","😂","😮","😢","👍","🔥"].map(e=>h("span",{onclick:async()=>{bk.remove();const nv=m.reaction===e?null:e;m.reaction=nv;draw();await sb.from("messages").update({reaction:nv}).eq("id",m.id)}},e))),
   m.kind==="snap"?null:h("div",{class:"sr",onclick:()=>{bk.remove();replyTo=m;showReply();t.focus()}},ic("reply",20),h("div",{class:"grow",style:"margin-left:12px"},"Reply")),
   (m.kind==="text"||!m.kind)&&m.body?h("div",{class:"sr",onclick:()=>{bk.remove();copyText(m.body)}},ic("copy",20),h("div",{class:"grow",style:"margin-left:12px"},"Copy")):null,
   mine?h("div",{class:"sr",onclick:async()=>{bk.remove();msgs=msgs.filter(x=>x.id!==m.id);draw();await sb.from("messages").delete().eq("id",m.id)}},ic("trash",20),h("div",{class:"grow",style:"margin-left:12px"},"Unsend")):null);
 };
 const load=async()=>{
  const {data}=await sb.from("messages").select("*").or(`and(sender.eq.${me.id},receiver.eq.${p.id}),and(sender.eq.${p.id},receiver.eq.${me.id})`).order("created_at").limit(300);
  msgs=data||[];typing=false;setSub();
  msgs.filter(m=>m.expires_at&&new Date(m.expires_at)<new Date()&&m.sender===me.id).forEach(m=>sb.from("messages").delete().eq("id",m.id));
  draw();
  if(localStorage.getItem("noreceipt")!=="1"&&msgs.some(m=>m.receiver===me.id&&!m.seen_at&&m.kind!=="snap"))sb.from("messages").update({seen_at:new Date().toISOString()}).eq("receiver",me.id).eq("sender",p.id).is("seen_at",null).neq("kind","snap");
 };
 const ch=sb.channel(key,{config:{broadcast:{self:false},presence:{key:me.id}}});
 chan=ch;
 ch.on("postgres_changes",{event:"*",schema:"public",table:"messages"},load)
  .on("broadcast",{event:"typing"},()=>{typing=true;setSub();clearTimeout(typingT);typingT=setTimeout(()=>{typing=false;setSub()},3000)})
  .on("presence",{event:"sync"},()=>{const st=ch.presenceState();online=!!st[p.id];setSub()})
  .subscribe(s=>{if(s==="SUBSCRIBED"&&localStorage.getItem("noactive")!=="1")ch.track({at:Date.now()})});
 tmr=setInterval(load,25000);load();
    }

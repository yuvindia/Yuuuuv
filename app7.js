/* CHAT SCREEN */
async function chatView(p){
 leave();
 let msgs=[],replyTo=null;
 const box=h("div",{id:"msgs"}),t=h("input",{placeholder:"Message…"}),rbar=h("div",{class:"rbar"});
 const emo=h("div",{id:"emo"},...EMO.map(e=>h("span",{onclick:()=>{t.value+=e;upd()}},e)));
 const showReply=()=>{rbar.replaceChildren();if(replyTo)rbar.append(h("div",{class:"ago"},"Replying to "+(replyTo.sender===me.id?"yourself":p.username)+": "+pvText(replyTo).slice(0,40)),ib("close",()=>{replyTo=null;showReply()},18))};
 const send=async()=>{const x=t.value.trim();if(!x)return;t.value="";upd();const rt=replyTo;replyTo=null;showReply();try{await sendMsg(p.id,{body:x,reply_to:rt?rt.id:null})}catch(e){toast(e.message)}};
 const camBtn=h("button",{class:"camb",onclick:()=>openCamera({mode:"photo",title:"Snap to "+p.username,cta:"Send snap",done:async f=>{const url=await upload(f);await sendMsg(p.id,{kind:"snap",media_url:url,body:"snap",expires_at:new Date(Date.now()+864e5).toISOString()})}})},ic("camera",20));
 const imgBtn=ib("image",()=>pick(async f=>{try{toast("Sending…");const url=await upload(f);await sendMsg(p.id,{kind:"image",media_url:url,body:"Photo"})}catch(e){toast(e.message)}}),22);
 const smBtn=ib("smile",()=>{emo.style.display=emo.style.display==="flex"?"none":"flex"},22);
 const sendBtn=h("button",{class:"sendb",onclick:send},"Send");
 const upd=()=>{const has=t.value.trim().length>0;sendBtn.style.display=has?"":"none";imgBtn.style.display=has?"none":"";smBtn.style.display=has?"none":""};
 t.oninput=upd;t.onkeydown=e=>{if(e.key==="Enter")send()};
 const title=h("div",{class:"grow ctitle",onclick:()=>profileView(p.id,()=>chatView(p))},av(p,"mini"),nameEl(p));
 app.replaceChildren(h("div",{id:"v"},h("header",{},ib("back",()=>{tab="chats";main()}),title,ib("palette",chatTheme)),box,rbar,emo,h("div",{id:"bar"},camBtn,h("div",{class:"pill"},t,imgBtn,smBtn,sendBtn))));
 upd();
 const [a,b]=[me.id,p.id].sort();
 sb.from("streaks").select("count").eq("a",a).eq("b",b).maybeSingle().then(({data})=>{if(data&&data.count>0)title.append(h("b",{},"🔥 "+data.count))});
 const postPreview=m=>{
  const c=h("div",{class:"pcard"},h("div",{class:"ago"},"Loading…"));
  if(m.kind==="post")sb.from("posts").select(SQ).eq("id",m.post_id).maybeSingle().then(r=>{const x=r.data;if(!x)return c.replaceChildren(h("div",{class:"ago"},"Post unavailable"));c.replaceChildren(h("div",{class:"ph"},av(x.profiles,"mini"),nameEl(x.profiles||{})),x.media_url?h("img",{src:x.media_url,loading:"lazy"}):null,h("div",{class:"pt2"},x.caption||""));c.onclick=()=>viewPost(x)});
  else sb.from("sparks").select(SQ).eq("id",m.post_id).maybeSingle().then(r=>{const x=r.data;if(!x)return c.replaceChildren(h("div",{class:"ago"},"Spark unavailable"));c.replaceChildren(h("div",{class:"ph"},av(x.profiles,"mini"),nameEl(x.profiles||{})),h("div",{class:"pt2"},x.body||""));c.onclick=()=>sparkThread(x.id,()=>chatView(p))});
  return c;
 };
 const bubble=(m,mine,f,l)=>{
  const q=m.reply_to?msgs.find(x=>x.id===m.reply_to):null;
  let inner;
  if(m.kind==="snap")inner=mine?h("span",{},m.seen_at?"📷 Snap opened":"📷 Snap sent"):(m.seen_at?h("span",{class:"opened"},"📷 Opened"):h("b",{},"📷 Tap to view snap"));
  else if(m.kind==="image"){inner=h("img",{class:"mimg",src:m.media_url,loading:"lazy"})}
  else if(m.kind==="video")inner=h("video",{class:"mimg",src:m.media_url,controls:"",playsinline:"",preload:"metadata"});
  else if(m.kind==="post"||m.kind==="spark")inner=postPreview(m);
  else inner=rich(m.body);
  const el=h("div",{class:"m"+(mine?" me":"")+(f?" f":"")+(l?" l":"")+((m.kind==="image"||m.kind==="video"||m.kind==="post"||m.kind==="spark")?" media":"")},q?h("div",{class:"rq"},pvText(q).slice(0,50)):null,inner,m.reaction?h("span",{class:"rx"},m.reaction):null);
  if(m.kind==="snap"&&!mine&&!m.seen_at)el.onclick=()=>openSnap(m,draw);
  if(m.kind==="image")inner.onclick=()=>{const o=h("div",{id:"ov"},h("img",{src:m.media_url}),h("button",{class:"ovx",onclick:()=>o.remove()},ic("close")));document.body.append(o)};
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
  msgs=data||[];
  msgs.filter(m=>m.expires_at&&new Date(m.expires_at)<new Date()&&m.sender===me.id).forEach(m=>sb.from("messages").delete().eq("id",m.id));
  draw();
  if(msgs.some(m=>m.receiver===me.id&&!m.seen_at&&m.kind!=="snap"))sb.from("messages").update({seen_at:new Date().toISOString()}).eq("receiver",me.id).eq("sender",p.id).is("seen_at",null).neq("kind","snap");
 };
 chan=sb.channel("m"+Date.now()).on("postgres_changes",{event:"*",schema:"public",table:"messages"},load).subscribe();
 tmr=setInterval(load,20000);load();
}

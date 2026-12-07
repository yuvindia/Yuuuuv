/* CHAT DETAILS (tap the name in a chat) */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:".cih{display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 0 16px}.cin{font-size:21px;margin-top:6px}.cacts{display:flex;justify-content:center;gap:12px;margin-bottom:6px}.cia{background:var(--card);color:var(--tx);border:0;border-radius:14px;padding:12px 6px;width:92px;display:flex;flex-direction:column;align-items:center;gap:6px;font-size:12px}"}));
const _chatView=chatView;
chatView=function(p){const r=_chatView(p);const t=document.querySelector("#app .ctitle");if(t)t.onclick=()=>chatInfo(p);return r};
async function chatInfo(p){
 const back=()=>chatView(p);
 const box=h("div",{class:"scr pad"},skel(1));
 show(btop("Details",back),box);
 const pr=[me.id,p.id].sort();
 const pair=`and(sender.eq.${me.id},receiver.eq.${p.id}),and(sender.eq.${p.id},receiver.eq.${me.id})`;
 const [sr,md]=await Promise.all([sb.from("streaks").select("count").eq("a",pr[0]).eq("b",pr[1]).maybeSingle(),sb.from("messages").select("id,kind,media_url").in("kind",["image","video"]).or(pair).order("created_at",{ascending:false}).limit(60)]);
 const streak=sr.data&&sr.data.count>0?sr.data.count:0;
 const blocked=myBlocks.has(p.id);
 const act=(i,t,fn)=>h("button",{class:"cia",onclick:fn},ic(i,22),h("span",{},t));
 const keep=h("select",{onchange:async e=>{prof.keep_ms=+e.target.value;ls.set("prof_"+me.id,prof);await sb.from("profiles").update({keep_ms:prof.keep_ms}).eq("id",me.id);toast("Saved")}},...Object.entries(KEEP).map(([v,t])=>{const o=h("option",{value:v},t);if(String(prof.keep_ms||0)===v)o.selected=true;return o}));
 const media=(md.data||[]).filter(m=>m.media_url);
 const open=m=>{
  const o=m.kind==="video"?h("div",{id:"ov"},h("video",{src:m.media_url,controls:"",autoplay:"",playsinline:""}),h("button",{class:"ovx",onclick:()=>{o.querySelectorAll("video").forEach(v=>v.pause());o.remove()}},ic("close"))):h("div",{id:"ov"},h("img",{src:m.media_url}),h("button",{class:"ovx",onclick:()=>o.remove()},ic("close")));
  document.body.append(o);
 };
 box.replaceChildren(
  h("div",{class:"cih"},av(p,"xl"),h("div",{class:"cin"},nameEl(p)),h("div",{class:"ago"},"@"+p.username),p.bio?h("div",{class:"ago",style:"margin-top:4px;text-align:center"},p.bio):null,streak?h("div",{style:"margin-top:8px"},"🔥 "+streak+" day streak"):null),
  h("div",{class:"cacts"},act("user","Profile",()=>profileView(p.id,()=>chatInfo(p))),act("palette","Theme",chatTheme),act("shield",blocked?"Unblock":"Block",async()=>{await toggleBlock(p);chatInfo(p)})),
  h("h3",{},"Chat settings"),
  h("div",{class:"grp"},srow("palette","Theme","Message colour",chatTheme),tgl("Read receipts","noreceipt",true)),
  h("h3",{},"Disappearing messages"),keep,h("div",{class:"ago"},"Messages you send are deleted after this time."),
  h("h3",{},"Photos and videos"),
  media.length?h("div",{class:"xg"},...media.map(m=>h("div",{class:"tile",onclick:()=>open(m)},m.kind==="video"?h("video",{src:m.media_url+"#t=0.5",preload:"metadata",playsinline:""}):h("img",{src:m.media_url,loading:"lazy"})))):h("div",{class:"ago"},"No photos or videos shared yet."),
  h("h3",{},"More"),
  h("div",{class:"grp"},srow("trash","Delete my messages","Removes the messages you sent in this chat",async()=>{if(!confirm("Delete all messages you sent to @"+p.username+"?"))return;await sb.from("messages").delete().eq("sender",me.id).eq("receiver",p.id);toast("Deleted");chatInfo(p)}),srow("shield",blocked?"Unblock @"+p.username:"Block @"+p.username,"",async()=>{await toggleBlock(p);chatInfo(p)})));
}

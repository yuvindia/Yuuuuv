/* CHATS */
const pvText=m=>m.kind==="snap"?(m.seen_at?"Opened":"📷 Snap"):m.kind==="image"?"📷 Photo":m.kind==="video"?"🎬 Video":m.kind==="post"?"Sent a post":m.kind==="spark"?"Sent a Spark":(m.body||"");
function newChat(){peoplePicker("New message","Chat",async p=>{document.querySelectorAll(".bk").forEach(e=>e.remove());chatView(p)})}
async function chatsView(){
 const l=h("div",{class:"pad"},skel(4)),q=h("input",{placeholder:"Search",class:"sq"});
 const sc=h("div",{class:"scr"},h("div",{class:"sqw"},q),l);
 show(btop("Messages",()=>{tab="home";main()},ib("plus",newChat)),sc);
 let rows=[];
 const draw=()=>{
  const s=q.value.trim().toLowerCase();
  const list=rows.filter(r=>!s||r.p.username.toLowerCase().includes(s));
  l.replaceChildren(...list.map(r=>h("div",{class:"row",onclick:()=>chatView(r.p)},av(r.p),
   h("div",{class:"grow"},h("span",{class:r.un?"unr":""},nameEl(r.p)),h("small",{class:r.un?"unr":""},(r.m&&r.m.sender===me.id?"You: ":"")+(r.m?pvText(r.m):"Say hi 👋")+(r.m?" · "+ago(r.m.created_at):""))),
   r.st>0?h("b",{},"🔥"+r.st):null,r.un?h("span",{class:"ud2"}):null)));
  if(!list.length)l.append(h("div",{class:"empty"},rows.length?"No chats found":"No messages yet. Open someone's profile and tap Message."));
 };
 const load=async()=>{
  const r=await Promise.all([sb.from("messages").select("sender,receiver,body,kind,created_at,expires_at,seen_at").or(`sender.eq.${me.id},receiver.eq.${me.id}`).order("created_at",{ascending:false}).limit(200),friendsOf(me.id),sb.from("streaks").select("*")]);
  const last={},un={},order=[];
  (r[0].data||[]).forEach(m=>{
   if(m.expires_at&&new Date(m.expires_at)<new Date())return;
   const o=m.sender===me.id?m.receiver:m.sender;
   if(!last[o]){last[o]=m;order.push(o)}
   if(m.receiver===me.id&&!m.seen_at)un[o]=true;
  });
  r[1].forEach(f=>{if(!order.includes(f))order.push(f)});
  const ps=(await profs(order)).filter(p=>!myBlocks.has(p.id));
  rows=order.map(id=>{const p=ps.find(x=>x.id===id);if(!p)return null;const pr=[me.id,id].sort(),s=(r[2].data||[]).find(x=>x.a===pr[0]&&x.b===pr[1]);return{p,m:last[id],un:!!un[id],st:s?s.count:0}}).filter(Boolean);
  draw();
 };
 q.oninput=draw;load();pull(sc,load);
}
function chatTheme(){
 const dots=h("div",{class:"dots"});
 const draw=()=>{const cur=localStorage.getItem("chatc")||"mono";dots.replaceChildren(...CHC.map(c=>h("div",{class:"dot"+(cur===c?" on":""),style:"background:"+CHV[c],onclick:()=>{localStorage.setItem("chatc",c);applyTheme();draw()}})))};draw();
 sheet(h("b",{},"Chat theme"),h("small",{class:"ago"},"Choose your message colour"),dots,h("div",{class:"mr me"},h("div",{class:"m me f l"},"This is how your messages look")));
}
function openSnap(m,done){
 const o=h("div",{id:"ov"},h("img",{src:m.media_url}),h("div",{class:"ovt"},"View once"));
 const close=()=>{o.remove();done()};
 o.onclick=close;document.body.append(o);
 m.seen_at=new Date().toISOString();
 sb.from("messages").update({seen_at:m.seen_at}).eq("id",m.id);
 setTimeout(()=>o.isConnected&&close(),10000);
}

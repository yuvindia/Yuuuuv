/* BLUE TICKS: bigger, and they still work if the database update was not run yet */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:".tk{margin:0 6px 4px 0!important}.tk svg{stroke-width:2.4}"}));
watchTicks=function(p){
 const box=document.getElementById("msgs");if(!box)return;
 if(box._mo)box._mo.disconnect();
 let busy=false,again=false,states=[];
 const paint=()=>{[...box.querySelectorAll(".mr.me")].forEach((r,i)=>{
  const st=states[i]||"sent";let t=r.querySelector(".tk");
  if(!t){t=h("span",{class:"tk"});r.insertBefore(t,r.firstChild)}
  if(t.dataset.s!==st){t.dataset.s=st;t.className="tk "+st;t.replaceChildren(ic(st==="sent"?"tick":"ticks",st==="sent"?17:21))}
 })};
 const q=cols=>sb.from("messages").select(cols).eq("sender",me.id).eq("receiver",p.id).order("created_at");
 const apply=async()=>{
  if(busy){again=true;return}busy=true;
  try{
   let r=await q("id,seen_at,delivered_at,expires_at,created_at");
   if(r.error)r=await q("id,seen_at,expires_at,created_at");
   if(!r.error)states=(r.data||[]).filter(m=>!(m.expires_at&&new Date(m.expires_at)<new Date())).map(m=>m.seen_at?"seen":m.delivered_at?"del":"sent");
  }catch(e){}
  paint();busy=false;if(again){again=false;apply()}
 };
 const mo=new MutationObserver(()=>{paint();clearTimeout(box._tt);box._tt=setTimeout(apply,250)});
 mo.observe(box,{childList:true});box._mo=mo;paint();apply();
};
/* BLUE TICK next to the username at the top of a verified profile */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:"header .vb{width:18px;height:18px;font-size:12px;margin-left:6px;align-self:center}"}));
const _profileView=profileView;
profileView=async function(uid,back){
 const r=await _profileView(uid,back);
 try{
  const t=document.querySelector("#app header .logo,#app header .ttl");
  if(t&&/^@/.test(t.textContent)&&document.querySelector("#v .pinfo .vb")&&!t.querySelector(".vb"))t.append(h("span",{class:"vb"},"✓"));
 }catch(e){}
 return r;
};

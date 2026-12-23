/* HIGHLIGHTS */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:".hlrow{display:flex;gap:14px;overflow-x:auto;padding:4px 14px 12px;scrollbar-width:none}.hlt{flex:none;width:66px;text-align:center;font-size:12px}.hlt .hc{width:62px;height:62px;border-radius:50%;border:2px solid var(--line);padding:2px;margin:0 auto 4px;overflow:hidden;display:flex;align-items:center;justify-content:center;background:var(--card)}.hlt .hc img,.hlt .hc video{width:100%;height:100%;border-radius:50%;object-fit:cover}.hlt small{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.arg{display:grid;grid-template-columns:repeat(3,1fr);gap:2px}.at{position:relative;aspect-ratio:9/16;background:var(--card);overflow:hidden}.at img,.at video{width:100%;height:100%;object-fit:cover}.at.sel{outline:3px solid var(--ac);outline-offset:-3px}.at.sel::after{content:\"✓\";position:absolute;top:6px;right:6px;width:24px;height:24px;border-radius:50%;background:var(--ac);color:#fff;display:flex;align-items:center;justify-content:center;font-size:14px}.at small{position:absolute;left:6px;bottom:6px;color:#fff;font-size:11px;text-shadow:0 1px 3px #000}"}));
const hmedia=u=>isVid(u)?h("video",{src:u+"#t=0.5",preload:"metadata",playsinline:""}):h("img",{src:u,loading:"lazy"});
async function loadHL(uid){const r=await sb.from("highlights").select("id,title,cover_url").eq("owner",uid).order("created_at");return r.error?[]:(r.data||[])}
function drawHL(row,uid,own,list){
 row.replaceChildren();
 if(own)row.append(h("div",{class:"hlt",onclick:()=>newHighlight()},h("div",{class:"hc"},ic("plus",26)),h("small",{},"New")));
 list.forEach(x=>{
  const el=h("div",{class:"hlt"},h("div",{class:"hc"},x.cover_url?hmedia(x.cover_url):ic("fliq",24)),h("small",{},x.title||"Highlights"));
  let t=null,long=false;
  el.onpointerdown=()=>{long=false;if(own)t=setTimeout(()=>{long=true;manageHL(x)},550)};
  el.onpointerup=el.onpointerleave=el.onpointercancel=()=>clearTimeout(t);
  el.onclick=()=>{if(!long)openHL(x,uid)};
  row.append(el);
 });
}
async function openHL(hl,uid){
 const it=await sb.from("highlight_items").select("media_url,created_at").eq("highlight_id",hl.id).order("id");
 const pr=(await profs([uid]))[0]||{username:"user"};
 const arr=(it.data||[]).map(x=>({media_url:x.media_url,created_at:x.created_at,profiles:pr}));
 if(!arr.length)return toast("This highlight is empty");
 viewStories(arr,0);
}
/* pick stories from your archive (or upload from the gallery) */
async function archivePicker(title,onNext){
 const picked=[],grid=h("div",{class:"arg"}),box=h("div",{class:"scr"},grid);
 const next=h("button",{class:"sm"},"Next");
 show(btop(title,()=>profileView(me.id,main),next),box);
 const tile=(u,d)=>{const t=h("div",{class:"at"},hmedia(u),d?h("small",{},new Date(d).toLocaleDateString([],{day:"numeric",month:"short"})):null);t.onclick=()=>{const i=picked.findIndex(x=>x.media_url===u);if(i>=0){picked.splice(i,1);t.classList.remove("sel")}else{picked.push({media_url:u,created_at:d||new Date().toISOString()});t.classList.add("sel")}};return t};
 grid.append(h("div",{class:"at",style:"display:flex;align-items:center;justify-content:center",onclick:()=>pick(async f=>{try{toast("Uploading…");const u=await upload(f);const t=tile(u);grid.insertBefore(t,grid.children[1]||null);t.click()}catch(e){toast(e.message)}},"image/*,video/*")},h("div",{style:"text-align:center;font-size:12px"},ic("plus",26),h("div",{},"From gallery"))));
 const r=await sb.rpc("my_archive");
 if(r.error)toast(/function|exist|schema/i.test(r.error.message)?"Run the new SQL in Supabase first":r.error.message);
 (r.data||[]).forEach(g=>{if(g.media_url)grid.append(tile(g.media_url,g.created_at))});
 next.onclick=()=>{if(!picked.length)return toast("Pick at least one story");onNext(picked)};
}
function newHighlight(){
 archivePicker("New highlight",items=>{
  const nm=h("input",{value:"Highlights",maxlength:"20",placeholder:"Highlight name"});
  const bk=sheet(h("b",{class:"st1"},"Name your highlight"),nm,h("button",{class:"btn",onclick:async()=>{
   try{
    const r=await sb.from("highlights").insert({owner:me.id,title:nm.value.trim()||"Highlights",cover_url:items[0].media_url}).select("id").single();
    if(r.error)throw r.error;
    const e=await sb.from("highlight_items").insert(items.map(x=>({highlight_id:r.data.id,media_url:x.media_url})));
    if(e.error)throw e.error;
    bk.remove();toast("Highlight added");profileView(me.id,main);
   }catch(e){toast(/relation|exist|schema|policy/i.test(e.message)?"Run the new SQL in Supabase first":e.message)}
  }},"Add to profile"));
 });
}
function manageHL(x){
 const bk=sheet(h("b",{class:"st1"},x.title||"Highlight"),
  h("div",{class:"sr",onclick:async()=>{bk.remove();const t=prompt("Highlight name",x.title||"");if(t==null)return;await sb.from("highlights").update({title:t.trim()||"Highlights"}).eq("id",x.id);profileView(me.id,main)}},ic("pen",20),h("div",{class:"grow",style:"margin-left:12px"},"Rename")),
  h("div",{class:"sr",onclick:()=>{bk.remove();archivePicker("Add to "+(x.title||"highlight"),async items=>{const e=await sb.from("highlight_items").insert(items.map(i=>({highlight_id:x.id,media_url:i.media_url})));toast(e.error?e.error.message:"Added");profileView(me.id,main)})}},ic("plus",20),h("div",{class:"grow",style:"margin-left:12px"},"Add stories")),
  h("div",{class:"sr",style:"color:#ff3b30",onclick:async()=>{if(!confirm("Remove this highlight?"))return;bk.remove();await sb.from("highlights").delete().eq("id",x.id);profileView(me.id,main)}},ic("trash",20),h("div",{class:"grow",style:"margin-left:12px"},"Remove highlight")));
}
const _pvH=profileView;
profileView=async function(uid,back){
 const r=await _pvH(uid,back);
 try{
  const body=document.querySelector("#v .scr"),btns=body&&body.querySelector(".pbtns");
  if(body&&btns&&!body.querySelector(".hlrow")){
   const own=uid===me.id,list=await loadHL(uid);
   if(own||list.length){const row=h("div",{class:"hlrow"});btns.after(row);drawHL(row,uid,own,list)}
  }
 }catch(e){}
 return r;
};

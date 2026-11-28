/* SEARCH / EXPLORE */
function vtile(f){
 const v=h("video",{src:f.video_url+"#t=0.5",preload:"metadata",playsinline:""});v.muted=true;
 return h("div",{class:"tile vid",onclick:()=>viewVideo(f)},v,h("span",{class:"pl"},ic("fliq",18)));
}
function viewVideo(f){
 const pr=f.profiles||{username:"user"};
 const v=h("video",{src:f.video_url,controls:"",autoplay:"",playsinline:"",loop:""});
 const o=h("div",{id:"ov"},v,h("div",{class:"ovt"},"@"+pr.username+(f.caption?" · "+f.caption:"")),h("button",{class:"ovx",onclick:()=>{v.pause();o.remove()}},"✕"));
 document.body.append(o);
}
function drawExplore(ex,items){
 ex.replaceChildren();
 if(!items.length){ex.append(h("div",{class:"empty"},"Nothing to explore yet. Be the first to post!"));return}
 ex.append(h("div",{class:"xg"},...items.map(it=>it.k==="p"?h("div",{class:"tile",onclick:()=>viewPost(it.d)},h("img",{src:it.d.media_url,loading:"lazy",decoding:"async"})):vtile(it.d))));
}
async function loadExplore(ex){
 const r=await Promise.all([sb.from("posts").select("*,profiles(id,username,avatar_url,verified)").not("media_url","is",null).order("created_at",{ascending:false}).limit(30),sb.from("fliqs").select("*,profiles(id,username,avatar_url,verified)").order("created_at",{ascending:false}).limit(20)]);
 const items=[...(r[0].data||[]).map(x=>({k:"p",d:x,t:x.created_at})),...(r[1].data||[]).map(x=>({k:"v",d:x,t:x.created_at}))].sort((a,b)=>new Date(b.t)-new Date(a.t));
 ls.set("explore",items);
 if(document.body.contains(ex))drawExplore(ex,items);
}
function searchView(){
 const q=h("input",{placeholder:"Search",class:"sq"}),res=h("div",{class:"pad"}),ex=h("div",{});
 show(tbar("Search"),h("div",{class:"scr"},h("div",{class:"sqw"},q),res,ex));
 const c=ls.get("explore");
 if(c)drawExplore(ex,c);else ex.append(skel(2));
 loadExplore(ex);
 q.oninput=async()=>{
  const s=q.value.trim().toLowerCase().replace(/[^a-z0-9_]/g,"");
  if(!s){res.replaceChildren();ex.style.display="";return}
  ex.style.display="none";
  const {data}=await sb.from("profiles").select("id,username,bio,avatar_url,verified").neq("id",me.id).ilike("username","%"+s+"%").order("verified",{ascending:false}).limit(20);
  res.replaceChildren(...(data||[]).map(p=>personRow(p,main)));
  if(!data||!data.length)res.append(h("div",{class:"empty"},"No accounts found"));
 };
}

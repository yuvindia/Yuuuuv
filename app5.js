/* SPARKS */
let sparkTab=ls.get("stab","for");
const sparkErr=e=>/does not exist|schema cache|relation|permission denied/i.test((e&&e.message)||"")?"Sparks are not set up yet. Run the SQL repair script in Supabase.":((e&&e.message)||"Error");
function sparkView(){
 const box=h("div",{id:"sf"},skel(3));
 const tabs=h("div",{class:"tabs"},...[["for","For you"],["fol","Following"]].map(([k,t])=>h("div",{class:"tb"+(sparkTab===k?" on":""),onclick:()=>{sparkTab=k;ls.set("stab",k);sparkView()}},t)));
 const comp=h("div",{class:"scomp",onclick:()=>sparkCompose()},av(prof,"mini"),h("div",{class:"grow ago"},"What's new?"),h("button",{class:"sm"},"Post"));
 const sc=h("div",{class:"scr"},comp,tabs,box);
 show(tbar("Sparks",ib("plus",()=>sparkCompose())),sc);
 const load=async()=>{
  let q=sb.from("sparks").select(SQ).is("parent_id",null).order("created_at",{ascending:false}).limit(40);
  if(sparkTab==="fol")q=q.in("owner",[...myFollowing,me.id]);
  const {data,error}=await q;
  if(error){box.replaceChildren(h("div",{class:"empty"},sparkErr(error)));return}
  const els=await sparkEls(data||[]);
  box.replaceChildren(...(els.length?els:[h("div",{class:"empty"},sparkTab==="fol"?"Follow people to see their Sparks.":"No Sparks yet. Tap + to post the first one.")]));
 };
 spin(sc,true);load().then(()=>spin(sc,false),()=>spin(sc,false));pull(sc,load);
}
async function sparkEls(rows){
 const oids=[...new Set(rows.filter(r=>r.repost_of).map(r=>r.repost_of))];
 const om={};
 if(oids.length){const {data}=await sb.from("sparks").select(SQ).in("id",oids);(data||[]).forEach(x=>{om[x.id]=x})}
 const items=rows.map(r=>r.repost_of?{s:om[r.repost_of],by:r.profiles}:{s:r}).filter(i=>i.s&&!myBlocks.has(i.s.owner));
 const idl=[...new Set(items.map(i=>i.s.id))];
 if(!idl.length)return[];
 const q=await Promise.all([sb.from("spark_likes").select("spark_id,user_id").in("spark_id",idl),sb.from("sparks").select("parent_id").in("parent_id",idl),sb.from("sparks").select("repost_of,owner").in("repost_of",idl)]);
 const d={lk:q[0].data||[],rp:q[1].data||[],rs:q[2].data||[]};
 return items.map(i=>sparkCard(i,d));
}
function sparkCard(it,d,big){
 const s=it.s,pr=s.profiles||{username:"user"};
 let liked=d.lk.some(l=>l.spark_id===s.id&&l.user_id===me.id),nl=d.lk.filter(l=>l.spark_id===s.id).length;
 let rep=d.rs.some(r=>r.repost_of===s.id&&r.owner===me.id),nr=d.rs.filter(r=>r.repost_of===s.id).length;
 const nc=d.rp.filter(r=>r.parent_id===s.id).length;
 const lc=h("span",{},nl?String(nl):""),rc=h("span",{},nr?String(nr):"");
 const lb=h("button",{class:"sa-b"}),rb=h("button",{class:"sa-b"});
 const setL=()=>{lb.replaceChildren(ic("heart",20,liked),lc);lb.className="sa-b"+(liked?" on":"")},setR=()=>{rb.replaceChildren(ic("repost",20),rc);rb.className="sa-b"+(rep?" on":"")};setL();setR();
 lb.onclick=async()=>{liked=!liked;nl+=liked?1:-1;lc.textContent=nl?String(nl):"";setL();if(liked)await sb.from("spark_likes").insert({spark_id:s.id,user_id:me.id});else await sb.from("spark_likes").delete().eq("spark_id",s.id).eq("user_id",me.id)};
 rb.onclick=async()=>{
  if(rep){rep=false;nr--;await sb.from("sparks").delete().eq("owner",me.id).eq("repost_of",s.id)}
  else{rep=true;nr++;const {error}=await sb.from("sparks").insert({owner:me.id,repost_of:s.id});if(error){rep=false;nr--;toast(error.message)}else toast("Resparked")}
  rc.textContent=nr?String(nr):"";setR();
 };
 const body=h("div",{class:"sbody"+(big?" big":""),onclick:big?null:()=>sparkThread(s.id,main)},rich(s.body));
 const el=h("div",{class:"sp"},av(pr,"mini"),h("div",{class:"grow"},
  it.by?h("div",{class:"rpb"},ic("repost",14)," "+(it.by.username)+" resparked"):null,
  h("div",{class:"top",style:"padding:0"},h("div",{class:"grow",onclick:()=>profileView(pr.id,main)},nameEl(pr),h("small",{class:"ago"}," · "+ago(s.created_at))),
   s.owner===me.id?h("button",{class:"ib",onclick:async()=>{if(confirm("Delete this Spark?")){await sb.from("sparks").delete().eq("id",s.id);el.remove()}}},ic("trash",18)):null),
  body,
  h("div",{class:"sa"},h("button",{class:"sa-b",onclick:()=>sparkCompose(s.id)},ic("chat",20),h("span",{},nc?String(nc):"")),rb,lb,h("button",{class:"sa-b",onclick:()=>shareSheet("spark",s)},ic("send",20)))));
 return el;
}
function sparkCompose(parent){
 const ta=h("textarea",{placeholder:parent?"Write your reply":"What's new?",maxlength:"280"}),cnt=h("small",{class:"ago"},"280");
 ta.oninput=()=>{cnt.textContent=String(280-ta.value.length)};
 const go=h("button",{class:"sm"},parent?"Reply":"Post");
 const bk=sheet(h("div",{class:"shd"},h("button",{class:"ib",onclick:()=>bk.remove()},"Cancel"),h("b",{},parent?"Reply":"New Spark"),go),h("div",{class:"row"},av(prof,"mini"),h("b",{},prof.username)),ta,cnt);
 setTimeout(()=>ta.focus(),150);
 go.onclick=async()=>{
  const t=ta.value.trim();if(!t)return toast("Write something first");
  go.disabled=true;go.textContent="Posting…";
  const {error}=await sb.from("sparks").insert({owner:me.id,body:t,parent_id:parent||null});
  if(error){toast(sparkErr(error));go.disabled=false;go.textContent="Post";return}
  bk.remove();hap(12);toast(parent?"Reply sent":"Spark posted");if(parent)sparkThread(parent,main);else{tab="spark";main()}
 };
}
async function sparkThread(id,back){
 const box=h("div",{class:"scr"},skel(2));
 show(btop("Spark",back||main),box);
 const {data:s}=await sb.from("sparks").select(SQ).eq("id",id).maybeSingle();
 if(!s){box.replaceChildren(h("div",{class:"empty"},"This Spark is not available"));return}
 const {data:rp}=await sb.from("sparks").select(SQ).eq("parent_id",id).order("created_at");
 const all=[s,...(rp||[])],idl=all.map(x=>x.id);
 const q=await Promise.all([sb.from("spark_likes").select("spark_id,user_id").in("spark_id",idl),sb.from("sparks").select("parent_id").in("parent_id",idl),sb.from("sparks").select("repost_of,owner").in("repost_of",idl)]);
 const d={lk:q[0].data||[],rp:q[1].data||[],rs:q[2].data||[]};
 box.replaceChildren(sparkCard({s},d,true),h("h3",{style:"padding:0 14px"},"Replies"),...((rp||[]).filter(r=>!myBlocks.has(r.owner)).map(r=>sparkCard({s:r},d))),(rp&&rp.length)?null:h("div",{class:"empty"},"No replies yet. Be the first!"));
}

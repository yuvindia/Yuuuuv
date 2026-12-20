/* ACTIVITY (Instagram style), FOLLOW REQUESTS, PROFESSIONAL DASHBOARD */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:".dgrid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.dcard{background:var(--card);border-radius:16px;padding:16px}.dcard b{display:block;font-size:26px}.dcard small{color:var(--mut)}.arow{display:flex;align-items:center;gap:12px;padding:10px 14px}.arow .grow{font-size:14px;line-height:1.35}.arow .grow small{display:inline;white-space:normal;color:var(--mut)}.stack{position:relative;width:46px;height:46px;flex:none}.stack .av{position:absolute;width:32px;height:32px;font-size:13px;border:2px solid var(--bg)}"}));
const tryQ=async(a,b)=>{const r=await a();return(r.error&&b)?b():r};
const bucketOf=(t,seen)=>{if(!t)return"Earlier";const d=new Date(t),age=Date.now()-d;if(d>seen)return"New";if(age<864e5)return"Today";if(age<6048e5)return"This week";if(age<2592e6)return"This month";return"Earlier"};
const nameList=(u,pm)=>{const n=u.map(i=>(pm[i]||{}).username||"someone"),rest=n.length-2;return n.length<=2?n.join(" and "):n.slice(0,2).join(", ")+" and "+rest+" other"+(rest>1?"s":"")};
activityView=async function(){
 const seen=new Date(+localStorage.getItem("act_seen")||0),box=h("div",{class:"scr"},skel(3));
 show(btop("Activity",()=>{tab="home";main()}),box);
 const own=async t=>(await sb.from(t).select("*").eq("owner",me.id).limit(100)).data||[];
 const [posts,fliqs,sparks]=await Promise.all([own("posts"),own("fliqs"),own("sparks")]);
 const pid=posts.map(p=>p.id),fid=fliqs.map(p=>p.id),sid=sparks.map(p=>p.id);
 const L=(t,col,ids,c1,c2)=>ids.length?tryQ(()=>sb.from(t).select(c1).in(col,ids),()=>sb.from(t).select(c2).in(col,ids)).then(r=>r.data||[]):Promise.resolve([]);
 const [pl,pc,fl,fc,sl,sr,fo,pend]=await Promise.all([
  L("post_likes","post_id",pid,"post_id,user_id,created_at","post_id,user_id"),
  L("comments","post_id",pid,"post_id,user_id,body,created_at","post_id,user_id,body"),
  L("fliq_likes","fliq_id",fid,"fliq_id,user_id,created_at","fliq_id,user_id"),
  L("fliq_comments","fliq_id",fid,"fliq_id,user_id,body,created_at","fliq_id,user_id,body"),
  L("spark_likes","spark_id",sid,"spark_id,user_id,created_at","spark_id,user_id"),
  L("sparks","parent_id",sid,"id,owner,body,created_at,parent_id","id,owner,body,parent_id"),
  sb.from("follows").select("follower,created_at").eq("following",me.id).order("created_at",{ascending:false}).limit(60).then(r=>r.data||[]),
  rawFrom("follows").select("follower,created_at").eq("following",me.id).eq("status","pending").then(r=>r.data||[])
 ]);
 const byP=Object.fromEntries(posts.map(p=>[p.id,p])),byF=Object.fromEntries(fliqs.map(p=>[p.id,p])),byS=Object.fromEntries(sparks.map(p=>[p.id,p]));
 const grp=(rows,key)=>{const m={};rows.forEach(r=>{(m[r[key]]=m[r[key]]||[]).push(r)});return Object.entries(m).map(([k,a])=>{a.sort((x,y)=>new Date(y.created_at||0)-new Date(x.created_at||0));return{id:+k,u:[...new Set(a.map(x=>x.user_id))],t:a[0].created_at}})};
 const ev=[];
 grp(pl,"post_id").forEach(g=>byP[g.id]&&ev.push({u:g.u,t:g.t,txt:"liked your post.",th:byP[g.id].media_url,open:()=>openPostViewer([Object.assign({profiles:prof},byP[g.id])],0)}));
 pc.forEach(c=>byP[c.post_id]&&ev.push({u:[c.user_id],t:c.created_at,txt:"commented: "+(c.body||"").slice(0,70),th:byP[c.post_id].media_url,open:()=>openPostViewer([Object.assign({profiles:prof},byP[c.post_id])],0)}));
 grp(fl,"fliq_id").forEach(g=>byF[g.id]&&ev.push({u:g.u,t:g.t,txt:"liked your FLIQ.",th:byF[g.id].thumb_url,vid:1,open:()=>openReels([Object.assign({profiles:prof},byF[g.id])],0)}));
 fc.forEach(c=>byF[c.fliq_id]&&ev.push({u:[c.user_id],t:c.created_at,txt:"commented on your FLIQ: "+(c.body||"").slice(0,60),th:byF[c.fliq_id].thumb_url,vid:1,open:()=>openReels([Object.assign({profiles:prof},byF[c.fliq_id])],0)}));
 grp(sl,"spark_id").forEach(g=>byS[g.id]&&ev.push({u:g.u,t:g.t,txt:"liked your Spark: "+(byS[g.id].body||"").slice(0,40)}));
 sr.forEach(s=>ev.push({u:[s.owner],t:s.created_at,txt:"replied: "+(s.body||"").slice(0,70),open:()=>sparkThread(s.parent_id,activityView)}));
 fo.forEach(f=>ev.push({u:[f.follower],t:f.created_at,txt:"started following you.",follow:f.follower}));
 const ids=[...new Set([...ev.flatMap(e=>e.u),...pend.map(x=>x.follower)])].filter(i=>i&&i!==me.id),pm={};
 (await profs(ids)).forEach(p=>{pm[p.id]=p});
 const list=ev.filter(e=>e.u.some(i=>pm[i])&&!e.u.every(i=>myBlocks.has(i))).sort((a,b)=>new Date(b.t||0)-new Date(a.t||0));
 const rowEl=e=>{
  const p=pm[e.u[0]],btn=e.follow?h("button",{class:"sm"+(myFollowing.has(e.follow)?" o":"")},myFollowing.has(e.follow)?"Following":"Follow back"):null;
  if(btn)btn.onclick=ev2=>{ev2.stopPropagation();toggleFollow(pm[e.follow],btn,"sm")};
  const tail=btn||(e.th?h("img",{class:"athumb",src:e.th}):e.vid?h("span",{class:"athumb av",style:"width:44px;height:44px;border-radius:6px"},ic("fliq",20)):null);
  return h("div",{class:"arow",onclick:()=>e.open?e.open():profileView(e.u[0],()=>activityView())},av(p,"mini"),h("div",{class:"grow"},h("b",{},nameList(e.u,pm))," "+e.txt+" ",h("small",{},ago(e.t))),tail);
 };
 const out=[];
 if(pend.length){const f=pend.slice(0,2).map(x=>pm[x.follower]).filter(Boolean);out.push(h("div",{class:"arow",onclick:()=>requestsPage(activityView)},h("div",{class:"stack"},...f.map((p,i)=>{const a=av(p,"mini");a.style.left=(i*14)+"px";a.style.top=(i*10)+"px";return a})),h("div",{class:"grow"},h("b",{},"Follow requests"),h("br"),h("small",{},(f[0]?f[0].username:"")+(pend.length>1?" + "+(pend.length-1)+" others":""))),ic("chev",18)))}
 ["New","Today","This week","This month","Earlier"].forEach(b=>{const rows=list.filter(e=>bucketOf(e.t,seen)===b);if(rows.length)out.push(h("h3",{style:"padding:0 14px"},b),...rows.map(rowEl))});
 box.replaceChildren(...(out.length?out:[h("div",{class:"empty"},"No activity yet. Likes, comments, new followers and follow requests show up here.")]));
 localStorage.setItem("act_seen",String(Date.now()));
 document.querySelectorAll("#v>header .ud").forEach(x=>x.remove());
};

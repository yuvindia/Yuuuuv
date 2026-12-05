/* SETTINGS PAGES */
async function savedPage(){
 const box=h("div",{class:"scr"},skel(2));
 show(btop("Saved",settingsView),box);
 const l=[...mySaves];
 if(!l.length){box.replaceChildren(h("div",{class:"empty"},"Nothing saved yet. Tap the bookmark on a post."));return}
 const {data}=await sb.from("posts").select(SQ).in("id",l);
 const sv=(data||[]).filter(x=>x.media_url);box.replaceChildren(h("div",{class:"xg"},...sv.map((x,k)=>h("div",{class:"tile",onclick:()=>openPostViewer(sv,k)},h("img",{src:x.media_url,loading:"lazy"})))));
}
async function blockedPage(){
 const box=h("div",{class:"pad"},skel(2));
 show(btop("Blocked accounts",settingsView),box);
 const ps=await profs([...myBlocks]);
 box.replaceChildren(...ps.map(p=>{const b=h("button",{class:"sm o"},"Unblock");b.onclick=async()=>{await sb.from("blocks").delete().eq("blocker",me.id).eq("blocked",p.id);myBlocks.delete(p.id);b.textContent="Unblocked";b.disabled=true};return h("div",{class:"row"},av(p),h("div",{class:"grow"},nameEl(p)),b)}));
 if(!ps.length)box.append(h("div",{class:"empty"},"You have not blocked anyone."));
}
async function activityView(){
 const box=h("div",{class:"scr pad"},skel(3));
 show(btop("Activity",()=>{tab="home";main()}),box);
 const {data:mine}=await sb.from("posts").select("id,media_url").eq("owner",me.id).limit(100);
 const pid=(mine||[]).map(x=>x.id),thumb={};(mine||[]).forEach(x=>{thumb[x.id]=x.media_url});
 const r=await Promise.all([pid.length?sb.from("post_likes").select("post_id,user_id").in("post_id",pid).limit(40):Promise.resolve({data:[]}),pid.length?sb.from("comments").select("post_id,user_id,body,created_at").in("post_id",pid).order("created_at",{ascending:false}).limit(40):Promise.resolve({data:[]}),sb.from("follows").select("follower,created_at").eq("following",me.id).order("created_at",{ascending:false}).limit(40)]);
 const uids=new Set();(r[0].data||[]).forEach(x=>uids.add(x.user_id));(r[1].data||[]).forEach(x=>uids.add(x.user_id));(r[2].data||[]).forEach(x=>uids.add(x.follower));
 const ps=await profs([...uids]),pm={};ps.forEach(p=>{pm[p.id]=p});
 const items=[];
 (r[2].data||[]).forEach(x=>items.push({t:x.created_at,u:pm[x.follower],txt:"started following you"}));
 (r[1].data||[]).forEach(x=>items.push({t:x.created_at,u:pm[x.user_id],txt:"commented: "+x.body.slice(0,60),img:thumb[x.post_id]}));
 items.sort((a,b)=>new Date(b.t)-new Date(a.t));
 (r[0].data||[]).forEach(x=>items.push({u:pm[x.user_id],txt:"liked your post",img:thumb[x.post_id]}));
 const els=items.filter(i=>i.u&&!myBlocks.has(i.u.id)).map(i=>h("div",{class:"row"},av(i.u),h("div",{class:"grow"},h("span",{},nameEl(i.u)," "+i.txt),i.t?h("small",{},ago(i.t)):null),i.img?h("img",{class:"athumb",src:i.img}):null));
 box.replaceChildren(...(els.length?els:[h("div",{class:"empty"},"No activity yet. Likes, comments and new followers show up here.")]));
}
async function verifyPage(){
 sub("Request verification",skel(1));
 const {data:rq}=await sb.from("verification_requests").select("*").eq("user_id",me.id).maybeSingle();
 const feats=h("div",{},...["Verified badge next to your name everywhere","Shown first when people search","Stands out in comments, messages and FLIQ","Helps people trust it is really you"].map(t=>h("div",{class:"sr"},"✓  "+t)));
 if(prof.verified)return sub("Verified",h("div",{class:"empty"},"Your account is verified ✓"),h("h3",{},"Your verified features"),feats);
 if(rq)return sub("Request verification",h("div",{class:"empty"},"Your request is "+rq.status+"."),h("div",{class:"ago"},"Category: "+rq.category),h("h3",{},"Verified features"),feats);
 const nm=h("input",{placeholder:"Full name"}),cat=h("select",{},...["Creator","Business","Public figure","Other"].map(c=>h("option",{value:c},c))),why=h("textarea",{placeholder:"Why should your account be verified? Add links if you have them."});
 sub("Request verification",h("h3",{},"Verified features"),feats,h("h3",{},"Your request"),nm,cat,why,h("button",{class:"btn",onclick:async()=>{
  if(!nm.value.trim())return toast("Enter your full name");
  const {error}=await sb.from("verification_requests").insert({user_id:me.id,full_name:nm.value.trim(),category:cat.value,reason:why.value.trim()});
  if(error)return toast(error.code==="23505"?"You already requested":error.message);
  toast("Request sent");verifyPage();
 }},"Submit request"));
}

async function diagPage(){
 const box=h("div",{class:"scr pad"},h("div",{class:"ago"},"Checking…"));
 show(btop("Diagnostics",settingsView),box);
 const T=["profiles","follows","posts","post_likes","comments","glows","fliqs","fliq_likes","fliq_comments","sparks","spark_likes","messages","streaks","saves","blocks","verification_requests"];
 const rows=[];
 for(const n of T){
  const r=await sb.from(n).select("*",{count:"exact",head:true});
  rows.push(h("div",{class:"sr"},h("div",{class:"grow"},n,r.error?h("small",{},r.error.message):null),h("b",{},r.error?"✗ missing":"✓ ok")));
 }
 const cols=await sb.from("messages").select("reply_to,reaction,seen_at,post_id").limit(1);
 rows.push(h("div",{class:"sr"},h("div",{class:"grow"},"messages columns",cols.error?h("small",{},cols.error.message):null),h("b",{},cols.error?"✗ missing":"✓ ok")));
 const bad=rows.filter(r=>r.textContent.includes("✗")).length;
 box.replaceChildren(h("div",{class:"empty"},bad?bad+" item(s) missing. Run the SQL repair script in Supabase, then check again.":"Everything is set up correctly ✓"),h("div",{class:"grp"},...rows));
}

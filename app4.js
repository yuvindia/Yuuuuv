/* HOME */
let homeTab=ls.get("htab","for");
async function fetchFeed(kind){
 const mk=sel=>{let q=sb.from("posts").select(sel).order("created_at",{ascending:false}).limit(30);if(kind==="fol")q=q.in("owner",[...myFollowing,me.id]);return q};
 let {data:ps,error}=await mk(SQ);
 if(error){
  const r2=await mk("*");if(r2.error)throw r2.error;ps=r2.data||[];
  const pm={};(await profs([...new Set(ps.map(p=>p.owner))])).forEach(x=>{pm[x.id]=x});ps.forEach(p=>{p.profiles=pm[p.owner]||null});
 }
 ps=ps||[];
 const pid=ps.map(p=>p.id);let lk=[],cm=[];
 if(pid.length){const r=await Promise.all([sb.from("post_likes").select("post_id,user_id").in("post_id",pid),sb.from("comments").select("post_id").in("post_id",pid)]);lk=r[0].data||[];cm=r[1].data||[]}
 const d={ps,lk,cm};ls.set("feed_"+kind,d);return d;
}
function homeView(){
 const fd=h("div",{id:"fd"}),st=h("div",{class:"stories"});
 const dm=h("button",{class:"ib rel",onclick:()=>{tab="chats";main()}},ic("send"));
 const tabs=h("div",{class:"tabs"},...[["for","For you"],["fol","Following"]].map(([k,t])=>h("div",{class:"tb"+(homeTab===k?" on":""),onclick:()=>{homeTab=k;ls.set("htab",k);homeView()}},t)));
 const sc=h("div",{class:"scr"},st,tabs,fd);
 show(tbar("yuuuuv",ib("plus",createMenu),ib("heart",activityView),dm),sc);
 const c=ls.get("feed_"+homeTab);
 if(c)renderFeed(fd,c);else fd.append(skel(3));
 const load=()=>Promise.all([loadStories(st),loadFeed(fd)]);
 spin(sc,true);load().then(()=>spin(sc,false),()=>spin(sc,false));pull(sc,load);
 sb.from("messages").select("id",{count:"exact",head:true}).eq("receiver",me.id).is("seen_at",null).then(r=>{if(r.count>0)dm.append(h("span",{class:"ud"}))});
}
async function suggest(box){
 const {data}=await sb.from("profiles").select("id,username,bio,avatar_url,verified").neq("id",me.id).order("verified",{ascending:false}).limit(12);
 const l=(data||[]).filter(p=>!myFollowing.has(p.id)&&!myBlocks.has(p.id)).slice(0,8);
 if(l.length)box.append(h("h3",{style:"padding:0 14px"},"Suggested for you"),h("div",{style:"padding:0 14px"},...l.map(p=>personRow(p,main))));
}
function renderFeed(box,d){
 box.replaceChildren();
 const ps=d.ps.filter(p=>!myBlocks.has(p.owner));
 if(!ps.length){box.append(h("div",{class:"empty"},homeTab==="fol"?"Follow people to see their posts here.":"No posts yet. Tap + to share a photo."));suggest(box);return}
 ps.forEach(p=>{try{box.append(card(p,d.lk,d.cm))}catch(e){}});
}
async function loadFeed(box){
 let d;
 try{d=await fetchFeed(homeTab)}
 catch(e){
  if(!ls.get("feed_"+homeTab))box.replaceChildren(h("div",{class:"empty"},"Could not load the feed.",h("br"),h("small",{class:"ago"},(e&&e.message)||String(e)),h("br"),h("br"),h("button",{class:"sm",onclick:()=>{box.replaceChildren(skel(2));loadFeed(box)}},"Try again")));
  return;
 }
 if(document.body.contains(box))renderFeed(box,d);
}
function viewStories(arr,i=0){
 const g=arr[i],pr=g.profiles||{username:"user"},vid=isVid(g.media_url);
 let t=null;
 const go=n=>{clearTimeout(t);o.remove();if(n>=0&&n<arr.length)viewStories(arr,n)};
 const bars=h("div",{class:"sbars"},...arr.map((x,k)=>h("div",{class:"sbar"+(k<i?" done":k===i&&!vid?" run":"")})));
 const media=vid?h("video",{src:g.media_url,autoplay:"",playsinline:""}):h("img",{src:g.media_url});
 const o=h("div",{id:"ov"},media,bars,h("div",{class:"ovt"},av(pr,"mini"),h("b",{},pr.username),h("span",{class:"ago"}," "+ago(g.created_at))),h("button",{class:"ovx",onclick:()=>go(-1)},ic("close")),
  h("div",{class:"tl",onclick:()=>go(i-1)}),h("div",{class:"tr",onclick:()=>go(i+1)}));
 document.body.append(o);
 if(vid)media.onended=()=>go(i+1);else t=setTimeout(()=>go(i+1),5000);
}
async function loadStories(st){
 const {data}=await sb.from("glows").select(SQ).order("created_at");
 const by={};(data||[]).forEach(g=>{if(!myBlocks.has(g.owner))(by[g.owner]=by[g.owner]||[]).push(g)});
 st.replaceChildren(h("div",{class:"sb add",onclick:()=>openCamera({modes:["photo","video"],title:"New story",cta:"Add to story",done:saveStory})},h("div",{class:"av"},ic("plus",26)),"Your story"));
 Object.keys(by).sort((a,b)=>a===me.id?-1:b===me.id?1:0).forEach(o=>{const pr=by[o][0].profiles||{username:"user"};st.append(h("div",{class:"sb",onclick:()=>viewStories(by[o])},av(pr),pr.username))});
}
function card(p,lk,cm){
 const pr=p.profiles||{username:"user"},mine=lk.filter(l=>l.post_id===p.id);
 let liked=mine.some(l=>l.user_id===me.id),n=mine.length,el,saved=mySaves.has(p.id);
 const cc=cm.filter(c=>c.post_id===p.id).length;
 const ln=h("span",{class:"cnt"},n?String(n):""),lb=h("button",{class:"ib"}),sv=h("button",{class:"ib push"});
 const setL=()=>{lb.replaceChildren(ic("heart",26,liked));lb.className="ib"+(liked?" liked":"")},setS=()=>sv.replaceChildren(ic("mark",24,saved));setL();setS();
 const doLike=async()=>{liked=!liked;hap(10);n+=liked?1:-1;ln.textContent=n?String(n):"";setL();if(liked)await sb.from("post_likes").insert({post_id:p.id,user_id:me.id});else await sb.from("post_likes").delete().eq("post_id",p.id).eq("user_id",me.id)};
 lb.onclick=doLike;
 sv.onclick=async()=>{saved=!saved;setS();if(saved){mySaves.add(p.id);await sb.from("saves").insert({user_id:me.id,post_id:p.id});toast("Saved")}else{mySaves.delete(p.id);await sb.from("saves").delete().eq("user_id",me.id).eq("post_id",p.id)}};
 const acts=h("div",{class:"acts"},lb,ln,ib("chat",()=>openComments(p.id,"post")),h("span",{class:"cnt"},cc?String(cc):""),ib("send",()=>shareSheet("post",p),23),sv);
 const name=h("div",{class:"grow",onclick:()=>profileView(pr.id,main)},nameEl(pr),h("small",{class:"ago"}," · "+ago(p.created_at)));
 const more=p.owner===me.id?h("button",{class:"ib",onclick:async()=>{if(confirm("Delete this post?")){await sb.from("posts").delete().eq("id",p.id);el.remove()}}},ic("more")):null;
 if(!p.media_url){
  el=h("div",{class:"th"},h("div",{class:"thl"},av(pr,"mini"),h("div",{class:"line"})),h("div",{class:"thr"},h("div",{class:"top"},name,more),h("div",{class:"txt"},rich(p.caption)),acts));
  return el;
 }
 let lt=0;
 const img=h("img",{class:"pic",src:p.media_url,loading:"lazy",decoding:"async"}),pw=h("div",{class:"pw"},img);img.style.opacity="0";img.style.transition="opacity .35s";img.onload=img.onerror=()=>{img.style.opacity="1"};
 img.onclick=()=>{const t=Date.now();if(t-lt<320){const b=h("div",{class:"burst"},ic("heart",96,true));pw.append(b);setTimeout(()=>b.remove(),700);if(!liked)doLike()}lt=t};
 el=h("div",{class:"card"},h("div",{class:"top"},av(pr,"mini"),name,more),pw,acts,p.caption?h("div",{class:"cap"},nameEl(pr)," ",rich(p.caption)):null);
 return el;
}
async function viewPost(x){openPostViewer([x],0)}
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:"#pv,#rv{position:fixed;inset:0;z-index:40;background:var(--bg);display:flex;flex-direction:column}#rv{background:#000}.pvbox{flex:1;overflow:auto;overscroll-behavior:contain;position:relative}.bk{z-index:70!important}"}));
async function openPostViewer(list,i){
 const idl=list.map(x=>x.id);
 const r=await Promise.all([sb.from("post_likes").select("post_id,user_id").in("post_id",idl),sb.from("comments").select("post_id").in("post_id",idl)]);
 const lk=r[0].data||[],cm=r[1].data||[];
 const box=h("div",{class:"pvbox"});
 list.forEach(p=>{try{box.append(card(p,lk,cm))}catch(e){}});
 const o=h("div",{id:"pv"},h("header",{},ib("back",()=>o.remove()),h("span",{class:"ttl"},"Posts")),box);
 document.body.append(o);
 setTimeout(()=>{const t=box.children[i];if(t)box.scrollTop=t.offsetTop},60);
}

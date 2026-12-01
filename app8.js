/* SEARCH / EXPLORE + PROFILE */
function vtile(f){
 const v=h("video",{src:f.video_url+"#t=0.5",preload:"metadata",playsinline:""});v.muted=true;
 return h("div",{class:"tile vid",onclick:()=>viewVideo(f)},v,h("span",{class:"pl"},ic("fliq",18)));
}
function viewVideo(f){
 const pr=f.profiles||{username:"user"};
 const v=h("video",{src:f.video_url,controls:"",autoplay:"",playsinline:"",loop:""});
 const o=h("div",{id:"ov"},v,h("div",{class:"ovt"},h("b",{},"@"+pr.username),h("span",{class:"ago"},f.caption?" · "+f.caption:"")),h("button",{class:"ovx",onclick:()=>{v.pause();o.remove()}},ic("close")));
 document.body.append(o);
}
function drawExplore(ex,items){
 ex.replaceChildren();
 const l=items.filter(it=>!myBlocks.has(it.d.owner));
 if(!l.length){ex.append(h("div",{class:"empty"},"Nothing to explore yet. Be the first to post!"));return}
 ex.append(h("div",{class:"xg"},...l.map(it=>it.k==="p"?h("div",{class:"tile",onclick:()=>viewPost(it.d)},h("img",{src:it.d.media_url,loading:"lazy",decoding:"async"})):vtile(it.d))));
}
async function loadExplore(ex){
 const r=await Promise.all([sb.from("posts").select("*").not("media_url","is",null).order("created_at",{ascending:false}).limit(30),sb.from("fliqs").select("*").order("created_at",{ascending:false}).limit(20)]);
 if(r[0].error)toast("Posts: "+r[0].error.message);
 const a=await withProf(r[0].data),b=await withProf(r[1].data);
 const items=[...a.map(x=>({k:"p",d:x,t:x.created_at})),...b.map(x=>({k:"v",d:x,t:x.created_at}))].sort((x,y)=>new Date(y.t)-new Date(x.t));
 ls.set("explore",items);
 if(document.body.contains(ex))drawExplore(ex,items);
}
function searchView(){
 const q=h("input",{placeholder:"Search accounts",class:"sq"}),res=h("div",{class:"pad"}),ex=h("div",{});
 const sc=h("div",{class:"scr"},h("div",{class:"sqw"},q),res,ex);
 show(tbar("Search"),sc);
 const c=ls.get("explore");
 if(c)drawExplore(ex,c);else ex.append(skel(2));
 loadExplore(ex);pull(sc,()=>loadExplore(ex));
 q.oninput=async()=>{
  const s=q.value.trim().toLowerCase().replace(/[^a-z0-9_]/g,"");
  if(!s){res.replaceChildren();ex.style.display="";return}
  ex.style.display="none";
  const {data}=await sb.from("profiles").select("id,username,bio,avatar_url,verified").neq("id",me.id).ilike("username","%"+s+"%").order("verified",{ascending:false}).limit(20);
  const l=(data||[]).filter(p=>!myBlocks.has(p.id));
  res.replaceChildren(...l.map(p=>personRow(p,main)));
  if(!l.length)res.append(h("div",{class:"empty"},"No accounts found"));
 };
}
async function toggleFollow(p,btn,cls){
 if(myFollowing.has(p.id)){await sb.from("follows").delete().eq("follower",me.id).eq("following",p.id);myFollowing.delete(p.id)}
 else{const {error}=await sb.from("follows").insert({follower:me.id,following:p.id});if(!error)myFollowing.add(p.id)}
 ls.set("fol_"+me.id,[...myFollowing]);
 btn.textContent=myFollowing.has(p.id)?"Following":"Follow";btn.className=cls+(myFollowing.has(p.id)?" o":"");
}
function personRow(p,back){
 const btn=h("button",{class:"sm"+(myFollowing.has(p.id)?" o":"")},myFollowing.has(p.id)?"Following":"Follow");btn.onclick=()=>toggleFollow(p,btn,"sm");
 return h("div",{class:"row"},av(p),h("div",{class:"grow",onclick:()=>profileView(p.id,back)},nameEl(p),p.bio?h("small",{},p.bio):null),p.id===me.id?null:btn);
}
async function toggleBlock(p){
 if(myBlocks.has(p.id)){await sb.from("blocks").delete().eq("blocker",me.id).eq("blocked",p.id);myBlocks.delete(p.id);toast("Unblocked")}
 else{if(!confirm("Block @"+p.username+"?"))return;const {error}=await sb.from("blocks").insert({blocker:me.id,blocked:p.id});if(error)return toast(error.message);myBlocks.add(p.id);toast("Blocked")}
}
let ptab="grid";
async function profileView(uid,back){
 const own=uid===me.id;
 show(own?tbar("@"+prof.username,ib("plus",createMenu),ib("menu",settingsView)):btop("Profile",back),h("div",{class:"scr"},skel(2)));
 const {data:p}=await sb.from("profiles").select("*").eq("id",uid).single();
 if(!p)return show(btop("Profile",back),h("div",{class:"empty"},"Profile not found"));
 const cnt=async(c,v)=>{const {count}=await sb.from("follows").select("*",{count:"exact",head:true}).eq(c,v);return count||0};
 const r=await Promise.all([cnt("follower",uid),cnt("following",uid),sb.from("posts").select("*").eq("owner",uid).order("created_at",{ascending:false}),followingOf(uid),friendsOf(uid),friendsOf(me.id),sb.from("fliqs").select("*").eq("owner",uid).order("created_at",{ascending:false})]);
 const fg=r[0],fw=r[1],posts=r[2].data||[],fl=r[3],theirFr=r[4],myFr=r[5],fq=r[6].data||[];
 posts.forEach(x=>{x.profiles=p});fq.forEach(x=>{x.profiles=p});
 const toProfile=()=>profileView(uid,back);
 const demo=p.demo_followers!=null;
 const stat=(n,l,fn)=>h("div",{class:"st",onclick:fn},h("b",{},n),h("small",{},l));
 const stats=h("div",{class:"pst"},stat(String(posts.length+fq.length),"posts"),stat(demo?fmt(p.demo_followers):String(fw),demo?"followers (demo)":"followers",()=>own?followersOf(uid).then(l=>listView("Followers",l,toProfile)):toast("Followers list is private")),stat(String(fg),"following",()=>listView("Following",fl,toProfile)));
 const body=h("div",{class:"scr"},h("div",{class:"ptop"},av(p,"xl"),stats),h("div",{class:"pinfo"},nameEl(p),p.bio?h("div",{class:"pbio"},rich(p.bio)):null));
 const link=location.origin+location.pathname+"#user="+uid;
 if(own){
  body.append(h("div",{class:"pbtns"},h("button",{class:"btn o",onclick:editProfile},"Edit profile"),h("button",{class:"btn o",onclick:()=>copyText(link)},"Share profile")));
 }else{
  const fb=h("button",{class:"btn"+(myFollowing.has(uid)?" o":"")},myFollowing.has(uid)?"Following":"Follow");fb.onclick=()=>toggleFollow(p,fb,"btn");
  const row=h("div",{class:"pbtns"},fb,h("button",{class:"btn o",onclick:()=>chatView(p)},"Message"),h("button",{class:"btn o sq1",onclick:()=>{const bk=sheet(h("div",{class:"sr",onclick:()=>{bk.remove();toggleBlock(p)}},ic("shield",20),h("div",{class:"grow",style:"margin-left:12px"},myBlocks.has(uid)?"Unblock":"Block")),h("div",{class:"sr",onclick:()=>{bk.remove();copyText(link)}},ic("copy",20),h("div",{class:"grow",style:"margin-left:12px"},"Copy profile link")))}},ic("more",20)));
  body.append(row);
  const common=myFr.filter(x=>theirFr.includes(x));
  profs(common).then(cp=>body.insertBefore(h("div",{class:"pinfo ago"},cp.length?"Mutual friends: "+cp.map(x=>x.username).join(", "):"No mutual friends"),row));
 }
 const cont=h("div",{}),tabEls=[];
 const draw=()=>{
  tabEls.forEach(([k,e])=>{e.className="pt"+(ptab===k?" on":"")});
  cont.replaceChildren();
  const media=posts.filter(x=>x.media_url);
  if(ptab==="grid")cont.append(media.length?h("div",{class:"grid"},...media.map(x=>h("img",{src:x.media_url,loading:"lazy",onclick:()=>viewPost(x)}))):h("div",{class:"empty"},"No posts yet"));
  else if(ptab==="fq")cont.append(fq.length?h("div",{class:"xg"},...fq.map(x=>vtile(x))):h("div",{class:"empty"},"No FLIQs yet"));
  else{
   cont.append(skel(1));
   sb.from("sparks").select(SQ).eq("owner",uid).is("parent_id",null).order("created_at",{ascending:false}).limit(30).then(async rs=>{const els=await sparkEls(rs.data||[]);if(ptab!=="txt")return;cont.replaceChildren(...(els.length?els:[h("div",{class:"empty"},"No Sparks yet")]))});
  }
 };
 const pt=h("div",{class:"ptabs"},...[["grid","grid"],["fq","fliq"],["txt","bolt"]].map(([k,i])=>{const e=h("div",{class:"pt",onclick:()=>{ptab=k;draw()}},ic(i,22));tabEls.push([k,e]);return e}));
 body.append(pt,cont);draw();
 show(own?tbar("@"+p.username,ib("plus",createMenu),ib("menu",settingsView)):btop("@"+p.username,back),body);
 pull(body,()=>profileView(uid,back));
}

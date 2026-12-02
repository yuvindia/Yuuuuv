/* CREATE + SHARE */
async function saveStory(f){const url=await upload(f);const {error}=await sb.from("glows").insert({owner:me.id,media_url:url});if(error)throw error;toast("Story added");tab="home";main()}
async function savePost(f,cap){const url=await upload(f);const {error}=await sb.from("posts").insert({owner:me.id,media_url:url,caption:cap||""});if(error)throw error;toast("Posted");tab="home";main()}
async function saveFliq(f,cap){const url=await upload(f);const {error}=await sb.from("fliqs").insert({owner:me.id,video_url:url,caption:cap||""});if(error)throw error;toast("FLIQ shared");tab="fliq";main()}
function createMenu(){
 const r=(t,s,i,fn)=>h("div",{class:"sr",onclick:()=>{bk.remove();fn()}},ic(i,22),h("div",{class:"grow",style:"margin-left:12px"},t,h("small",{},s)),ic("chev",18));
 const bk=sheet(h("b",{class:"st1"},"Create"),
  r("Post","Photo with a caption","grid",()=>openCamera({modes:["photo"],title:"New post",caption:true,cta:"Share",done:savePost})),
  r("Story","Photo or video, 24 hours","image",()=>openCamera({modes:["photo","video"],title:"New story",cta:"Add to story",done:saveStory})),
  r("FLIQ","Short vertical video","fliq",()=>openCamera({modes:["video"],title:"New FLIQ",caption:true,cta:"Share",done:saveFliq})),
  r("Spark","Short text update","bolt",()=>sparkCompose()),
  h("small",{class:"ago"},"Tip: the gallery button inside the camera lets you upload from your phone."));
}
async function peoplePicker(title,btnText,onPick){
 const list=h("div",{class:"cl"},"Loading…"),bk=sheet(h("b",{class:"st1"},title),list);
 const idsAll=[...new Set([...myFollowing,...await friendsOf(me.id)])].filter(x=>!myBlocks.has(x));
 const ps=await profs(idsAll);
 list.replaceChildren(...ps.map(p=>{const b=h("button",{class:"sm"},btnText);b.onclick=async()=>{b.disabled=true;try{await onPick(p);b.textContent="Sent";b.className="sm o"}catch(e){toast(e.message);b.disabled=false}};return h("div",{class:"row"},av(p),h("div",{class:"grow"},nameEl(p)),b)}));
 if(!ps.length)list.textContent="Follow people first to share with them.";
 return bk;
}
function sharePayload(kind,item){
 const u=(item.profiles&&item.profiles.username)||"";
 if(kind==="post")return{t:"post",id:item.id,img:item.media_url||null,cap:(item.caption||"").slice(0,140),u};
 if(kind==="fliq")return{t:"fliq",id:item.id,v:item.video_url,cap:(item.caption||"").slice(0,140),u};
 return{t:"spark",id:item.id,cap:(item.body||"").slice(0,240),u};
}
function shareSheet(kind,item){
 const url=location.origin+location.pathname+"#"+kind+"="+item.id;
 const r=(t,i,fn)=>h("div",{class:"sr",onclick:()=>{bk.remove();fn()}},ic(i,22),h("div",{class:"grow",style:"margin-left:12px"},t));
 const bk=sheet(h("b",{class:"st1"},"Share"),
  r("Send in a message","send",()=>peoplePicker("Send to","Send",p=>sendMsg(p.id,{kind:kind,post_id:item.id,body:JSON.stringify(sharePayload(kind,item))}))),
  r("Copy link","copy",()=>copyText(url)),
  navigator.share?r("Share to other apps","more",()=>navigator.share({title:"yuuuuv",url}).catch(()=>{})):null);
}
async function sendMsg(to,extra){
 const k=+(prof.keep_ms||0);
 const row=Object.assign({sender:me.id,receiver:to,expires_at:k?new Date(Date.now()+k).toISOString():null},extra);
 const {error}=await sb.from("messages").insert(row);if(error)throw error;
}
async function openComments(id,kind){
 const T=kind==="fliq"?{t:"fliq_comments",c:"fliq_id"}:{t:"comments",c:"post_id"};
 const list=h("div",{class:"cl"},"Loading…"),inp=h("input",{placeholder:"Add a comment…"});
 const load=async()=>{
  const {data,error}=await sb.from(T.t).select("*,profiles(id,username,avatar_url,verified)").eq(T.c,id).order("created_at");
  if(error){list.textContent="Comments are not set up yet. Run the SQL repair script.";return}
  list.replaceChildren(...(data||[]).map(c=>h("div",{class:"cmt"},av(c.profiles,"mini"),h("div",{class:"grow"},h("div",{},nameEl(c.profiles||{})," ",h("small",{class:"ago"},ago(c.created_at))),h("div",{},rich(c.body))))));
  if(!data||!data.length)list.textContent="No comments yet. Start the conversation.";
 };
 sheet(h("b",{class:"st1"},"Comments"),list,inp,h("button",{class:"btn",onclick:async()=>{const t=inp.value.trim();if(!t)return;inp.value="";const row={user_id:me.id,body:t};row[T.c]=id;const {error}=await sb.from(T.t).insert(row);if(error)toast(error.message);load()}},"Post"));
 load();
}

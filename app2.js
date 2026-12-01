let me=null,prof=null,tab="home",chan=null,tmr=null,recovering=false,myFollowing=new Set(),myBlocks=new Set(),mySaves=new Set();
const leave=()=>{if(chan){sb.removeChannel(chan);chan=null}clearInterval(tmr)};
const badge=p=>p&&p.verified?h("span",{class:"vb"},"✓"):null;
const nameEl=p=>h("b",{},p.username||"user",badge(p));
const rich=t=>{const s=h("span",{});String(t||"").split(/([#@]\w+)/g).forEach(p=>{if(/^[#@]\w+$/.test(p))s.append(h("b",{class:"hl"},p));else if(p)s.append(p)});return s};
function av(p,cls){const d=h("div",{class:"av"+(cls?" "+cls:"")});if(p&&p.avatar_url)d.append(h("img",{src:p.avatar_url,loading:"lazy",decoding:"async"}));else d.textContent=((p&&p.username)||"?")[0].toUpperCase();return d}
function pick(cb,accept="image/*"){const i=h("input",{type:"file",accept});i.onchange=()=>i.files[0]&&cb(i.files[0]);i.click()}
function compress(f){
 if(!f.type.startsWith("image/")||f.type==="image/gif"||f.size<250000)return Promise.resolve(f);
 return new Promise(res=>{const i=new Image(),u=URL.createObjectURL(f);i.onload=()=>{const s=Math.min(1,1280/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);c.getContext("2d").drawImage(i,0,0,c.width,c.height);c.toBlob(b=>{URL.revokeObjectURL(u);res(b?new File([b],"p.jpg",{type:"image/jpeg"}):f)},"image/jpeg",.82)};i.onerror=()=>res(f);i.src=u});
}
async function upload(f){f=await compress(f);const ext=(f.name.split(".").pop()||"bin").toLowerCase().slice(0,5);const path=`${me.id}/${Date.now()}_${Math.random().toString(36).slice(2,7)}.${ext}`;const {error}=await sb.storage.from("media").upload(path,f,{contentType:f.type});if(error)throw error;return sb.storage.from("media").getPublicUrl(path).data.publicUrl}
const toast=t=>{const d=h("div",{class:"toast"},t);document.body.append(d);setTimeout(()=>d.remove(),2400)};
function sheet(...k){const bk=h("div",{class:"bk",onclick:e=>{if(e.target===bk)bk.remove()}},h("div",{class:"sheet"},...k));document.body.append(bk);return bk}
const skel=n=>h("div",{},...Array.from({length:n},()=>h("div",{class:"sk"})));
const lg=t=>h("span",{class:"logo"},...[...t].map((c,i)=>h("span",{class:"lg",style:"--i:"+i},c)));
const tbar=(t,...r)=>h("header",{},lg(t),...r);
const btop=(t,back,...r)=>h("header",{},ib("back",back||main),h("span",{class:"ttl"},t),...r);
function pull(sc,fn){
 let y0=null,dy=0,busy=false;
 const L=()=>document.querySelector("header .logo,header .ttl");
 sc.addEventListener("touchstart",e=>{y0=(sc.scrollTop<=0&&!busy)?e.touches[0].clientY:null;dy=0},{passive:true});
 sc.addEventListener("touchmove",e=>{if(y0==null)return;dy=e.touches[0].clientY-y0;const l=L();if(l)l.style.transform=dy>0?"scale("+(1+Math.min(dy,120)/350)+")":""},{passive:true});
 sc.addEventListener("touchend",async()=>{
  const l=L();if(l)l.style.transform="";
  if(y0!=null&&dy>80&&!busy){busy=true;const hd=document.querySelector("header");if(hd)hd.classList.add("loading");try{await fn()}catch(e){}if(hd)hd.classList.remove("loading");busy=false}
  y0=null;dy=0;
 });
}
function hold(el,fn){
 let t=null,fired=false;
 const go=()=>{clearTimeout(t);t=setTimeout(()=>{t=null;fired=true;fn()},450)},stop=()=>{clearTimeout(t);t=null};
 el.addEventListener("touchstart",go,{passive:true});el.addEventListener("touchend",stop);el.addEventListener("touchmove",stop,{passive:true});el.addEventListener("touchcancel",stop);
 el.addEventListener("mousedown",go);el.addEventListener("mouseup",stop);el.addEventListener("mouseleave",stop);
 el.addEventListener("contextmenu",e=>{e.preventDefault();stop();fired=true;fn()});
 el.addEventListener("click",e=>{if(fired){e.stopImmediatePropagation();e.preventDefault();fired=false}},true);
}
const ids=async(col,other,val)=>{const {data}=await sb.from("follows").select(other).eq(col,val);return(data||[]).map(r=>r[other])};
const followingOf=u=>ids("follower","following",u),followersOf=u=>ids("following","follower",u);
async function friendsOf(u){const [a,b]=await Promise.all([followingOf(u),followersOf(u)]);return a.filter(x=>b.includes(x))}
async function profs(l){if(!l.length)return[];const {data}=await sb.from("profiles").select("id,username,bio,avatar_url,verified").in("id",l);return data||[]}
const loadFollowing=async()=>{myFollowing=new Set(await followingOf(me.id))};
const loadBlocks=async()=>{const {data}=await sb.from("blocks").select("blocked").eq("blocker",me.id);myBlocks=new Set((data||[]).map(r=>r.blocked))};
const loadSaves=async()=>{const {data}=await sb.from("saves").select("post_id").eq("user_id",me.id);mySaves=new Set((data||[]).map(r=>r.post_id))};
function copyText(t){if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(()=>toast("Copied")).catch(()=>prompt("Copy this",t));else prompt("Copy this",t)}

/* CREATE + SHARE */
async function saveStory(f){const url=await upload(f);const {error}=await sb.from("glows").insert({owner:me.id,media_url:url});if(error)throw error;toast("Story added");tab="home";main()}
async function savePost(f,cap){const url=await upload(f);const {error}=await sb.from("posts").insert({owner:me.id,media_url:url,caption:cap||""});if(error)throw error;toast("Posted");tab="home";main()}
async function saveFliq(f,cap){const url=await upload(f);const {error}=await sb.from("fliqs").insert({owner:me.id,video_url:url,caption:cap||""});if(error)throw error;toast("FLIQ shared");tab="fliq";main()}
function createMenu(){
 const r=(t,s,i,fn)=>h("div",{class:"sr",onclick:()=>{bk.remove();fn()}},ic(i,22),h("div",{class:"grow",style:"margin-left:12px"},t,h("small",{},s)),ic("chev",18));
 const bk=sheet(h("b",{},"Create"),
  r("Post","Photo with a caption","grid",()=>openCamera({mode:"photo",title:"New post",caption:true,cta:"Share",done:savePost})),
  r("Story","Disappears after 24 hours","image",()=>openCamera({mode:"photo",title:"New story",cta:"Add to story",done:saveStory})),
  r("FLIQ","Short video","fliq",()=>openCamera({mode:"video",title:"New FLIQ",caption:true,cta:"Share",done:saveFliq})),
  r("Spark","Short text update","bolt",()=>sparkCompose()));
}
async function peoplePicker(title,btnText,onPick){
 const list=h("div",{class:"cl"},"Loading…"),bk=sheet(h("b",{},title),list);
 const idsAll=[...new Set([...myFollowing,...await friendsOf(me.id)])].filter(x=>!myBlocks.has(x));
 const ps=await profs(idsAll);
 list.replaceChildren(...ps.map(p=>{const b=h("button",{class:"sm"},btnText);b.onclick=async()=>{b.disabled=true;try{await onPick(p);b.textContent="Sent"}catch(e){toast(e.message);b.disabled=false}};return h("div",{class:"row"},av(p),h("div",{class:"grow"},nameEl(p)),b)}));
 if(!ps.length)list.textContent="Follow people first to share with them.";
 return bk;
}
function shareSheet(kind,item){
 const url=location.origin+location.pathname+"#"+kind+"="+item.id;
 const r=(t,i,fn)=>h("div",{class:"sr",onclick:()=>{bk.remove();fn()}},ic(i,22),h("div",{class:"grow",style:"margin-left:12px"},t));
 const bk=sheet(h("b",{},"Share"),
  r("Send in a message","send",()=>peoplePicker("Send to","Send",p=>sendMsg(p.id,{kind:kind,post_id:item.id,body:(item.caption||item.body||"").slice(0,80)}))),
  r("Copy link","copy",()=>copyText(url)),
  navigator.share?r("Share to other apps","more",()=>navigator.share({title:"yuuuuv",url}).catch(()=>{})):null);
}
async function sendMsg(to,extra){
 const k=+(prof.keep_ms||0);
 const row=Object.assign({sender:me.id,receiver:to,expires_at:k?new Date(Date.now()+k).toISOString():null},extra);
 const {error}=await sb.from("messages").insert(row);if(error)throw error;
}
async function withProf(rows){
 rows=rows||[];
 const ps=await profs([...new Set(rows.map(r=>r.owner))]),m={};
 ps.forEach(p=>{m[p.id]=p});
 rows.forEach(r=>{r.profiles=m[r.owner]||{username:"user"}});
 return rows;
}

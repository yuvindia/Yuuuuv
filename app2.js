let me=null,prof=null,tab="home",chan=null,tmr=null,recovering=false,myFollowing=new Set(),myBlocks=new Set(),mySaves=new Set();
const SQ="*,profiles(id,username,avatar_url,verified)";
const leave=()=>{if(chan){sb.removeChannel(chan);chan=null}clearInterval(tmr)};
const hap=n=>{try{if(navigator.vibrate)navigator.vibrate(n||8)}catch(e){}};
const isVid=u=>/\.(webm|mp4|mov|m4v)(\?|$)/i.test(u||"");
const badge=p=>p&&p.verified?h("span",{class:"vb"},"✓"):null;
const nameEl=p=>h("b",{},p.username||"user",badge(p));
const rich=t=>{const s=h("span",{});String(t||"").split(/([#@]\w+)/g).forEach(p=>{if(/^[#@]\w+$/.test(p))s.append(h("b",{class:"hl"},p));else if(p)s.append(p)});return s};
function av(p,cls){const d=h("div",{class:"av"+(cls?" "+cls:"")});if(p&&p.avatar_url)d.append(h("img",{src:p.avatar_url,loading:"lazy",decoding:"async"}));else d.textContent=((p&&p.username)||"?")[0].toUpperCase();return d}
function pick(cb,accept="image/*",cap){const i=h("input",{type:"file",accept});if(cap)i.setAttribute("capture","environment");i.onchange=()=>i.files[0]&&cb(i.files[0]);i.click()}
function compress(f){
 if(!f.type.startsWith("image/")||f.type==="image/gif"||f.size<250000)return Promise.resolve(f);
 return new Promise(res=>{const i=new Image(),u=URL.createObjectURL(f);i.onload=()=>{const s=Math.min(1,1280/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);c.getContext("2d").drawImage(i,0,0,c.width,c.height);c.toBlob(b=>{URL.revokeObjectURL(u);res(b?new File([b],"p.jpg",{type:"image/jpeg"}):f)},"image/jpeg",.82)};i.onerror=()=>res(f);i.src=u});
}
async function upload(f){f=await compress(f);const ext=(f.name.split(".").pop()||"bin").toLowerCase().slice(0,5);const path=`${me.id}/${Date.now()}_${Math.random().toString(36).slice(2,7)}.${ext}`;const {error}=await sb.storage.from("media").upload(path,f,{contentType:f.type});if(error)throw error;return sb.storage.from("media").getPublicUrl(path).data.publicUrl}
const toast=t=>{const d=h("div",{class:"toast"},t);document.body.append(d);setTimeout(()=>d.remove(),2600)};
function sheet(...k){const bk=h("div",{class:"bk",onclick:e=>{if(e.target===bk)bk.remove()}},h("div",{class:"sheet"},h("div",{class:"grab"}),...k));document.body.append(bk);return bk}
const skel=n=>h("div",{},...Array.from({length:n},()=>h("div",{class:"sk"})));
const lg=t=>h("span",{class:"logo"},...[...t].map((c,i)=>h("span",{class:"lg",style:"--i:"+i},c)));
const tbar=(t,...r)=>h("header",{},lg(t),...r);
const btop=(t,back,...r)=>h("header",{},ib("back",back||main),h("span",{class:"ttl"},t),...r);
function ptrEl(sc){let p=sc.querySelector(".ptr");if(!p){p=h("div",{class:"ptr"},h("span",{class:"pg"},"y"));sc.insertBefore(p,sc.firstChild)}return p}
function spin(sc,on){const p=ptrEl(sc),g=p.firstChild;p.style.transition="height .25s ease";p.style.height=on?"52px":"0px";g.style.opacity=on?"1":"0";g.className=on?"pg spin":"pg"}
function pull(sc,fn){
 const p=ptrEl(sc),g=p.firstChild;let y0=null,dy=0,busy=false;
 const set=(px,sp)=>{p.style.height=px+"px";g.style.opacity=String(Math.min(1,px/36));g.style.transform=sp?"":"rotate("+(px*5)+"deg) scale("+(.55+Math.min(px,80)/160)+")";g.className=sp?"pg spin":"pg"};
 sc.addEventListener("touchstart",e=>{y0=(sc.scrollTop<=0&&!busy)?e.touches[0].clientY:null;dy=0;p.style.transition="none"},{passive:true});
 sc.addEventListener("touchmove",e=>{if(y0==null)return;dy=e.touches[0].clientY-y0;if(dy>0)set(Math.min(dy*.55,92),false)},{passive:true});
 sc.addEventListener("touchend",async()=>{
  if(y0==null)return;
  p.style.transition="height .28s ease";
  const go=dy*.55>=58&&!busy;y0=null;dy=0;
  if(go){busy=true;hap(12);set(54,true);try{await fn()}catch(e){}set(0,false);busy=false}else set(0,false);
 },{passive:true});
}
function hold(el,fn){
 let t=null,fired=false;
 const go=()=>{clearTimeout(t);t=setTimeout(()=>{t=null;fired=true;hap(15);fn()},450)},stop=()=>{clearTimeout(t);t=null};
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

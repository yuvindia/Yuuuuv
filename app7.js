/* FLIQ (full-screen vertical videos) */
let gMute=false;
function fliqView(){
 const box=h("div",{class:"reels"}),wrap=h("div",{class:"rwrap"},box,h("div",{class:"rtop"},h("b",{class:"rt"},"FLIQ"),ib("camera",()=>openCamera({modes:["video"],title:"New FLIQ",caption:true,cta:"Share",done:saveFliq}))));
 show(wrap);
 box.append(h("div",{class:"empty",style:"color:#fff"},"Loading…"));
 (async()=>{
  const {data,error}=await sb.from("fliqs").select(SQ).order("created_at",{ascending:false}).limit(30);
  box.replaceChildren();
  if(error){box.append(h("div",{class:"empty"},"Could not load FLIQ: "+error.message));return}
  const rows=(data||[]).filter(f=>!myBlocks.has(f.owner));
  if(!rows.length){box.append(h("div",{class:"empty"},"No FLIQs yet. Tap the camera to record the first one."));return}
  const idl=rows.map(f=>f.id);
  const r=await Promise.all([sb.from("fliq_likes").select("fliq_id,user_id").in("fliq_id",idl),sb.from("fliq_comments").select("fliq_id").in("fliq_id",idl)]);
  const H=wrap.clientHeight||window.innerHeight-60;
  const io=new IntersectionObserver(es=>es.forEach(e=>{const it=e.target;if(e.isIntersecting&&e.intersectionRatio>=.6){if(it.go)it.go()}else if(it.stop)it.stop()}),{root:box,threshold:[0,.6]});
  rows.forEach(f=>{const it=fliqItem(f,r[0].data||[],r[1].data||[],H);box.append(it);io.observe(it)});
 })();
}
function fliqItem(f,lk,cm,H){
 const pr=f.profiles||{username:"user"};
 const mine=lk.filter(l=>l.fliq_id===f.id);let liked=mine.some(l=>l.user_id===me.id),n=mine.length;
 const nc=cm.filter(c=>c.fliq_id===f.id).length;
 const ln=h("div",{class:"rn"},n?String(n):"Like"),lb=h("button",{class:"rb"});
 const setL=()=>{lb.replaceChildren(ic("heart",34,liked))};setL();
 const doLike=async()=>{liked=!liked;hap(10);n+=liked?1:-1;ln.textContent=n?String(n):"Like";setL();if(liked)await sb.from("fliq_likes").insert({fliq_id:f.id,user_id:me.id});else await sb.from("fliq_likes").delete().eq("fliq_id",f.id).eq("user_id",me.id)};
 lb.onclick=doLike;
 const vid=h("video",{src:f.video_url,loop:"",playsinline:"",preload:"auto"});vid.muted=gMute;
 const bar=h("div",{class:"rbar2"},h("i",{})),pi=h("div",{class:"rplay"},ic("play",56,true));
 const mu=h("button",{class:"ib rmu"});const setM=()=>mu.replaceChildren(ic(gMute?"mute":"vol",22));setM();
 mu.onclick=()=>{gMute=!gMute;document.querySelectorAll(".reel video").forEach(x=>{x.muted=gMute});document.querySelectorAll(".rmu").forEach(b=>{b.replaceChildren(ic(gMute?"mute":"vol",22))})};
 const el=h("div",{class:"reel",style:"height:"+H+"px"});
 el.go=()=>{vid.muted=gMute;const p=vid.play();if(p&&p.catch)p.catch(()=>{vid.muted=true;gMute=true;vid.play().catch(()=>{})})};
 el.stop=()=>{vid.pause();try{vid.currentTime=0}catch(e){}};
 vid.ontimeupdate=()=>{if(vid.duration)bar.firstChild.style.width=(vid.currentTime/vid.duration*100)+"%"};
 let lt=0,st=null;
 vid.onclick=()=>{
  const t=Date.now();
  if(t-lt<300){clearTimeout(st);const b=h("div",{class:"burst"},ic("heart",110,true));el.append(b);setTimeout(()=>b.remove(),700);if(!liked)doLike()}
  else st=setTimeout(()=>{if(vid.paused){vid.play().catch(()=>{});pi.style.opacity="0"}else{vid.pause();pi.style.opacity="1"}},300);
  lt=t;
 };
 const fb=h("button",{class:"rfol"+(myFollowing.has(pr.id)||pr.id===me.id?" hid":"")},"Follow");
 fb.onclick=async()=>{await toggleFollow(pr,fb,"rfol");fb.className="rfol hid"};
 el.append(vid,pi,h("div",{class:"side"},
  h("div",{class:"ravw",onclick:()=>goProf(pr.id)},av(pr)),
  lb,ln,h("button",{class:"rb",onclick:()=>openComments(f.id,"fliq")},ic("chat",32)),h("div",{class:"rn"},nc?String(nc):"Chat"),
  h("button",{class:"rb",onclick:()=>shareSheet("fliq",f)},ic("send",30)),h("div",{class:"rn"},"Share"),mu),
  h("div",{class:"info"},h("div",{style:"display:flex;align-items:center;gap:8px"},h("b",{onclick:()=>goProf(pr.id)},"@"+pr.username),badge(pr),fb),h("div",{class:"rcap"},rich(f.caption||""))),bar);
 return el;
}

function goProf(id){const o=document.getElementById("rv");if(o){o.querySelectorAll("video").forEach(v=>v.pause());o.remove()}profileView(id,()=>{tab="fliq";main()})}
async function openReels(list,start){
 const idl=list.map(f=>f.id);
 const r=await Promise.all([sb.from("fliq_likes").select("fliq_id,user_id").in("fliq_id",idl),sb.from("fliq_comments").select("fliq_id").in("fliq_id",idl)]);
 const H=window.innerHeight,box=h("div",{class:"reels"});
 const close=()=>{o.querySelectorAll("video").forEach(v=>v.pause());o.remove()};
 const back=h("button",{class:"ovx",onclick:close},ic("back"));back.style.left="12px";back.style.right="auto";
 const o=h("div",{id:"rv"},box,back);
 document.body.append(o);
 const io=new IntersectionObserver(es=>es.forEach(e=>{const it=e.target;if(e.isIntersecting&&e.intersectionRatio>=.6){if(it.go)it.go()}else if(it.stop)it.stop()}),{root:box,threshold:[0,.6]});
 list.forEach(f=>{const it=fliqItem(f,r[0].data||[],r[1].data||[],H);box.append(it);io.observe(it)});
 setTimeout(()=>{box.scrollTop=start*H},60);
}

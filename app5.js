/* FLIQ + CAMERA */
async function fliqView(){
 const box=h("div",{class:"reels"},skel(1));
 show(tbar("FLIQ",ib("plus",()=>openCamera({mode:"video",title:"New FLIQ",caption:true,cta:"Share",done:saveFliq}))),box);
 const {data}=await sb.from("fliqs").select("*,profiles(id,username,avatar_url,verified)").order("created_at",{ascending:false}).limit(20);
 box.replaceChildren();
 const rows=(data||[]).filter(f=>!myBlocks.has(f.owner));
 if(!rows.length){box.append(h("div",{class:"empty"},"No FLIQs yet. Tap + to record the first one."));return}
 const {data:lk}=await sb.from("fliq_likes").select("fliq_id,user_id").in("fliq_id",rows.map(f=>f.id));
 const io=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target.querySelector("video");if(!v)return;if(e.isIntersecting)v.play().catch(()=>{});else v.pause()}),{threshold:.7});
 rows.forEach(f=>{const r=fliqItem(f,lk||[]);box.append(r);io.observe(r)});
}
function fliqItem(f,lk){
 const mine=lk.filter(l=>l.fliq_id===f.id);let liked=mine.some(l=>l.user_id===me.id),n=mine.length;
 const ln=h("div",{},String(n)),lb=h("button",{class:"rb"});
 const setL=()=>lb.replaceChildren(ic("heart",32,liked));setL();
 lb.onclick=async()=>{liked=!liked;n+=liked?1:-1;ln.textContent=n;setL();if(liked)await sb.from("fliq_likes").insert({fliq_id:f.id,user_id:me.id});else await sb.from("fliq_likes").delete().eq("fliq_id",f.id).eq("user_id",me.id)};
 const vid=h("video",{src:f.video_url,loop:"",playsinline:"",preload:"metadata"});vid.muted=true;vid.onclick=()=>{vid.muted=!vid.muted};
 const pr=f.profiles||{username:"user"};
 return h("div",{class:"reel"},vid,h("div",{class:"side"},lb,ln),h("div",{class:"info"},h("div",{style:"display:flex;align-items:center;gap:8px",onclick:()=>profileView(pr.id,main)},av(pr,"mini"),nameEl(pr)),h("div",{},f.caption||""),h("small",{style:"opacity:.7"},"Tap video for sound")));
}
function openCamera(o){
 let stream=null,face="environment",rec=null,chunks=[],timer=null,t0=0;
 const v=h("video",{autoplay:"",playsinline:""});v.muted=true;
 const hint=h("div",{class:"camhint"},o.mode==="video"?"Tap to start recording":"Tap to take a photo");
 const shut=h("button",{class:"shut"});
 const root=h("div",{id:"cam"},v,h("div",{class:"camtop"},h("button",{class:"ib",onclick:close},ic("close")),h("span",{},o.title||""),h("button",{class:"ib",onclick:flip},ic("flip"))),hint,
  h("div",{class:"cambar"},h("button",{class:"ib",onclick:()=>pick(f=>preview(f),o.mode==="video"?"video/*":"image/*")},ic("image",30)),shut,h("span",{style:"width:44px"})));
 document.body.append(root);
 function nativeCam(){const i=h("input",{type:"file",accept:o.mode==="video"?"video/*":"image/*",capture:face});i.onchange=()=>i.files[0]&&preview(i.files[0]);i.click()}
 async function start(){
  stop();
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){hint.textContent="Tap the button to open your phone camera";return}
  try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:face},audio:o.mode==="video"});v.srcObject=stream;v.play().catch(()=>{})}
  catch(e){try{stream=await navigator.mediaDevices.getUserMedia({video:true});v.srcObject=stream;v.play().catch(()=>{})}catch(e2){stream=null;hint.textContent="Live camera blocked. Tap the button to use your phone camera"}}
 }
 function stop(){if(stream)stream.getTracks().forEach(t=>t.stop());stream=null}
 function close(){stop();clearInterval(timer);root.remove()}
 function flip(){face=face==="user"?"environment":"user";if(stream)start()}
 shut.onclick=()=>{if(!stream)return nativeCam();if(o.mode==="video")toggleRec();else snap()};
 function snap(){const c=document.createElement("canvas");c.width=v.videoWidth||720;c.height=v.videoHeight||1280;c.getContext("2d").drawImage(v,0,0,c.width,c.height);c.toBlob(b=>{if(b)preview(new File([b],"cam.jpg",{type:"image/jpeg"}))},"image/jpeg",.9)}
 function toggleRec(){
  if(rec&&rec.state==="recording"){rec.stop();return}
  if(!window.MediaRecorder)return nativeCam();
  chunks=[];
  const mt=["video/webm;codecs=vp8,opus","video/webm","video/mp4"].find(t=>MediaRecorder.isTypeSupported(t));
  rec=new MediaRecorder(stream,mt?{mimeType:mt}:undefined);
  rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  rec.onstop=()=>{clearInterval(timer);shut.classList.remove("rec");const ty=(rec.mimeType||"video/webm").split(";")[0];preview(new File([new Blob(chunks,{type:ty})],"cam."+(ty.includes("mp4")?"mp4":"webm"),{type:ty}))};
  rec.start();shut.classList.add("rec");t0=Date.now();
  timer=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);hint.textContent="Recording "+s+"s (tap to stop)";if(s>=60)rec.stop()},500);
 }
 function preview(f){
  stop();
  const url=URL.createObjectURL(f),isV=f.type.startsWith("video/");
  const media=isV?h("video",{src:url,controls:"",playsinline:"",autoplay:"",loop:""}):h("img",{src:url});
  const cap=o.caption?h("input",{placeholder:"Write a caption…",class:"capin"}):null;
  const go=h("button",{class:"btn"},o.cta||"Send");
  root.replaceChildren(media,h("button",{class:"ib camx",onclick:close},ic("close")),h("div",{class:"prev"},cap,h("div",{class:"pbt"},h("button",{class:"btn o",onclick:()=>{root.remove();openCamera(o)}},"Retake"),go)));
  go.onclick=async()=>{go.disabled=true;go.textContent="Uploading…";try{await o.done(f,cap?cap.value.trim():"");close()}catch(e){toast(e.message);go.disabled=false;go.textContent=o.cta||"Send"}};
 }
 start();
}
function sharedFile(f){
 const isV=f.type.startsWith("video/");
 const r=(t,s,i,fn)=>h("div",{class:"sr",onclick:()=>{bk.remove();fn()}},ic(i,22),h("div",{class:"grow",style:"margin-left:12px"},t,h("small",{},s)),ic("chev",18));
 const bk=sheet(h("b",{},"Share to yuuuuv"),
  isV?r("FLIQ","Post as a FLIQ video","fliq",()=>saveFliq(f,prompt("Caption (optional)")||"").catch(e=>toast(e.message))):r("Post","Share as a photo post","grid",()=>savePost(f,prompt("Caption (optional)")||"").catch(e=>toast(e.message))),
  isV?null:r("Story","Add to your story","image",()=>saveStory(f).catch(e=>toast(e.message))),
  r("Send in a message","Choose a friend","send",()=>peoplePicker("Send to","Send",async p=>{const url=await upload(f);await sendMsg(p.id,{kind:isV?"video":"image",media_url:url,body:isV?"Video":"Photo"})})));
}

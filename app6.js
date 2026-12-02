/* CAMERA */
function openCamera(o){
 const modes=o.modes||[o.mode||"photo"],canVid=modes.includes("video");
 let mode=modes[0],stream=null,aud=null,face="environment",rec=null,chunks=[],timer=null,t0=0,torch=false,holdT=null,held=false,recording=false,closed=false;
 const v=h("video",{autoplay:"",playsinline:""});v.muted=true;
 const hint=h("div",{class:"camhint"},"Opening camera…");
 const shut=h("button",{class:"shut"}),fl=h("button",{class:"ib",style:"display:none",onclick:flash},ic("bolt")),mb=h("div",{class:"cmodes"});
 const root=h("div",{id:"cam"},v,h("div",{class:"camtop"},h("button",{class:"ib",onclick:close},ic("close")),h("b",{},o.title||""),h("div",{class:"cr"},fl,h("button",{class:"ib",onclick:flip},ic("flip")))),hint,
  h("div",{class:"cambar"},h("button",{class:"ib",onclick:gallery},ic("image",30)),shut,h("span",{style:"width:44px"})),mb);
 document.body.append(root);
 const drawModes=()=>{mb.replaceChildren(...(modes.length>1?modes.map(m=>h("button",{class:m===mode?"on":"",onclick:()=>{if(recording)return;mode=m;drawModes();hint.textContent=mode==="video"?"Tap to record":(canVid?"Tap for photo, hold for video":"Tap to take a photo")}},m==="photo"?"PHOTO":"VIDEO")):[]));hint.textContent=mode==="video"?"Tap to record":(canVid?"Tap for photo, hold for video":"Tap to take a photo")};
 drawModes();
 function gallery(){pick(f=>preview(f),mode==="video"?"video/*":(canVid?"image/*,video/*":"image/*"))}
 function nocam(){
  hint.textContent="";
  const fb=h("div",{class:"camfb"},h("div",{},"Camera is not available. Allow camera access, or use one of these:"),
   h("button",{class:"btn",onclick:()=>pick(f=>preview(f),mode==="video"?"video/*":"image/*",true)},"Use phone camera app"),
   h("button",{class:"btn o",onclick:gallery},"Choose from gallery"));
  root.append(fb);
 }
 async function start(){
  stopStream();
  try{
   stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:face},width:{ideal:1280},height:{ideal:720}},audio:false});
   if(closed){stopStream();return}
   v.srcObject=stream;v.style.transform=face==="user"?"scaleX(-1)":"none";v.play().catch(()=>{});
   const tr=stream.getVideoTracks()[0],caps=(tr&&tr.getCapabilities)?tr.getCapabilities():{};
   fl.style.display=caps.torch?"":"none";drawModes();
  }catch(e){nocam()}
 }
 function stopStream(){if(stream)stream.getTracks().forEach(t=>t.stop());stream=null}
 function close(){closed=true;stopStream();if(aud)aud.getTracks().forEach(t=>t.stop());clearInterval(timer);root.remove()}
 function flip(){face=face==="user"?"environment":"user";torch=false;start()}
 function flash(){const tr=stream&&stream.getVideoTracks()[0];if(!tr)return;torch=!torch;tr.applyConstraints({advanced:[{torch}]}).catch(()=>{torch=false})}
 function snap(){
  if(!stream||!v.videoWidth)return toast("Camera not ready yet");
  const c=document.createElement("canvas");c.width=v.videoWidth;c.height=v.videoHeight;c.getContext("2d").drawImage(v,0,0,c.width,c.height);hap(10);
  c.toBlob(b=>{if(b)preview(new File([b],"cam.jpg",{type:"image/jpeg"}))},"image/jpeg",.9);
 }
 async function startRec(){
  if(!stream||!window.MediaRecorder)return toast("Recording is not supported here");
  let tracks=[...stream.getVideoTracks()];
  try{aud=await navigator.mediaDevices.getUserMedia({audio:true});tracks=tracks.concat(aud.getAudioTracks())}catch(e){}
  const mt=["video/webm;codecs=vp8,opus","video/webm","video/mp4"].find(t=>window.MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t));
  chunks=[];rec=new MediaRecorder(new MediaStream(tracks),mt?{mimeType:mt,videoBitsPerSecond:2500000}:undefined);
  rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  rec.onstop=()=>{clearInterval(timer);recording=false;shut.classList.remove("rec");if(aud){aud.getTracks().forEach(t=>t.stop());aud=null}const ty=(mt||"video/webm").split(";")[0];preview(new File([new Blob(chunks,{type:ty})],ty.includes("mp4")?"cam.mp4":"cam.webm",{type:ty}))};
  rec.start();recording=true;shut.classList.add("rec");t0=Date.now();hap(15);
  timer=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);hint.textContent="Recording "+s+"s";if(s>=60)stopRec()},400);
 }
 function stopRec(){if(rec&&rec.state==="recording")rec.stop()}
 shut.onpointerdown=()=>{if(mode==="photo"&&canVid){held=false;holdT=setTimeout(()=>{held=true;startRec()},380)}};
 shut.onpointerup=()=>{
  if(mode==="video"){recording?stopRec():startRec();return}
  clearTimeout(holdT);
  if(held){held=false;stopRec()}else snap();
 };
 shut.onpointercancel=()=>clearTimeout(holdT);
 function preview(f){
  stopStream();clearInterval(timer);
  const url=URL.createObjectURL(f),isV=f.type.startsWith("video/");
  const media=isV?h("video",{src:url,controls:"",playsinline:"",autoplay:"",loop:""}):h("img",{src:url});
  const cap=o.caption?h("input",{placeholder:"Write a caption…",class:"capin"}):null;
  const go=h("button",{class:"btn"},o.cta||"Send");
  root.replaceChildren(media,h("button",{class:"ib camx",onclick:close},ic("close")),h("div",{class:"prev"},cap,h("div",{class:"pbt"},h("button",{class:"btn o",onclick:()=>{root.remove();closed=true;openCamera(o)}},"Retake"),go)));
  go.onclick=async()=>{go.disabled=true;go.textContent="Uploading…";try{await o.done(f,cap?cap.value.trim():"");close()}catch(e){toast(e.message);go.disabled=false;go.textContent=o.cta||"Send"}};
 }
 start();
}
function sharedFile(f){
 const isV=f.type.startsWith("video/");
 const r=(t,s,i,fn)=>h("div",{class:"sr",onclick:()=>{bk.remove();fn()}},ic(i,22),h("div",{class:"grow",style:"margin-left:12px"},t,h("small",{},s)),ic("chev",18));
 const bk=sheet(h("b",{class:"st1"},"Share to yuuuuv"),
  isV?r("FLIQ","Post as a FLIQ video","fliq",()=>saveFliq(f,prompt("Caption (optional)")||"").catch(e=>toast(e.message))):r("Post","Share as a photo post","grid",()=>savePost(f,prompt("Caption (optional)")||"").catch(e=>toast(e.message))),
  r("Story","Add to your story","image",()=>saveStory(f).catch(e=>toast(e.message))),
  r("Send in a message","Choose a friend","send",()=>peoplePicker("Send to","Send",async p=>{const url=await upload(f);await sendMsg(p.id,{kind:isV?"video":"image",media_url:url,body:isV?"Video":"Photo"})})));
}

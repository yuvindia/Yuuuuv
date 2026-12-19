/* IN-APP CAMERA WITH LIVE FILTERS */
const fsleep=ms=>new Promise(r=>setTimeout(r,ms));
function openCamera(o){
 const modes=o.modes||[o.mode||"photo"],canVid=modes.includes("video"),CW=576,CH=1024;
 let mode=modes[0],face=ls.get("cface","user"),stream=null,aud=null,cur=FBY.normal,zoom=1,flash=false,timer=0,grid=false,closed=false,paused=false,raf=0,last=0,rec=null,chunks=[],recording=false,held=false,holdT=null,t0=0,tick=null,busy=false,hasTorch=false;
 const v=h("video",{autoplay:"",playsinline:""});v.muted=true;
 const cv=h("canvas",{class:"fc-cv"});cv.width=CW;cv.height=CH;const cx=cv.getContext("2d",{alpha:false});
 const hint=h("div",{class:"fc-hint"},"Opening camera…"),shut=h("button",{class:"fc-sh"}),gridEl=h("div",{class:"fc-grid"}),mb=h("div",{class:"fc-modes"});
 const fb=h("button",{class:"fc-b",onclick:toggleFlash},ic("boltoff",20)),tb=h("button",{class:"fc-b",onclick:cycleTimer},ic("timer",20)),gb=h("button",{class:"fc-b",onclick:()=>{grid=!grid;gridEl.style.display=grid?"block":"none";gb.classList.toggle("on",grid)}},ic("grid3",20)),zb=h("button",{class:"fc-b",onclick:()=>{zoom=zoom>=3?1:zoom+1;zb.textContent=zoom+"×";zb.classList.toggle("on",zoom>1)}},"1×"),flb=h("button",{class:"fc-b",onclick:flip},ic("flip",20));
 const strip=filterStrip({src:()=>v,cur:()=>cur,pick:f=>{cur=f}});
 const gal=h("button",{class:"fc-b",style:"width:46px;height:46px",onclick:gallery},ic("image",24));
 const root=h("div",{id:"cam"},v,cv,gridEl,h("div",{class:"fc-top"},h("button",{class:"fc-b",onclick:close},ic("close",22)),h("div",{class:"fc-grp"},fb,tb,gb,zb,flb)),
  h("div",{class:"fc-bot"},hint,strip.el,h("div",{class:"fc-bar"},gal,shut,h("span",{style:"width:46px"})),mb));
 root._close=close;document.body.append(root);
 /* pinch to zoom */
 const ptr=new Map();let pd=0;
 cv.onpointerdown=e=>{ptr.set(e.pointerId,e);if(ptr.size===2){const [a,b]=[...ptr.values()];pd=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}};
 cv.onpointermove=e=>{if(!ptr.has(e.pointerId))return;ptr.set(e.pointerId,e);if(ptr.size===2){const [a,b]=[...ptr.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(pd){zoom=Math.min(4,Math.max(1,zoom*d/pd));zb.textContent=zoom.toFixed(1)+"×";zb.classList.toggle("on",zoom>1.05)}pd=d}};
 cv.onpointerup=cv.onpointercancel=e=>{ptr.delete(e.pointerId);pd=0};
 const modeHint=()=>{hint.textContent=mode==="video"?"Tap to record":(canVid?"Tap for photo, hold for video":"Tap to take a photo")};
 const drawModes=()=>{mb.replaceChildren(...(modes.length>1?modes.map(m=>h("button",{class:m===mode?"on":"",onclick:()=>{if(recording)return;mode=m;drawModes()}},m==="photo"?"PHOTO":"VIDEO")):[]));modeHint()};
 function loop(t){
  if(closed)return;raf=requestAnimationFrame(loop);
  if(paused||t-last<33||v.readyState<2)return;last=t;fdraw(cx,v,CW,CH,cur,1,zoom);
 }
 async function start(){
  stopStream();
  try{
   stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:face},width:{ideal:1280},height:{ideal:720}},audio:false});
   if(closed){stopStream();return}
   v.srcObject=stream;cv.style.transform=face==="user"?"scaleX(-1)":"none";v.play().catch(()=>{});
   const tr=stream.getVideoTracks()[0],caps=(tr&&tr.getCapabilities)?tr.getCapabilities():{};hasTorch=!!caps.torch;
   fb.style.display=(hasTorch||face==="user")?"":"none";
   if(flash&&hasTorch)tr.applyConstraints({advanced:[{torch:true}]}).catch(()=>{});
   drawModes();
   v.onloadeddata=()=>{strip.draw();if(!localStorage.getItem("fasked"))setTimeout(()=>askStyle(()=>strip.draw()),500)};
   cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);
  }catch(e){nocam()}
 }
 function stopStream(){if(stream)stream.getTracks().forEach(t=>t.stop());stream=null}
 function close(){closed=true;cancelAnimationFrame(raf);stopStream();if(aud)aud.getTracks().forEach(t=>t.stop());clearInterval(tick);root.remove()}
 function flip(){face=face==="user"?"environment":"user";ls.set("cface",face);zoom=1;zb.textContent="1×";zb.classList.remove("on");start()}
 function toggleFlash(){
  flash=!flash;fb.classList.toggle("on",flash);fb.replaceChildren(ic(flash?"bolt":"boltoff",20));
  const tr=stream&&stream.getVideoTracks()[0];if(tr&&hasTorch)tr.applyConstraints({advanced:[{torch:flash}]}).catch(()=>{});
 }
 function cycleTimer(){timer=timer===0?3:timer===3?10:0;tb.classList.toggle("on",timer>0);tb.replaceChildren(timer?String(timer):ic("timer",20))}
 async function countdown(n){for(let i=n;i>0;i--){const d=h("div",{class:"fc-cd"},String(i));root.append(d);hap(8);await fsleep(1000);d.remove()}}
 function edit(f,meta){
  if(typeof openEditor!=="function"){o.done(f,"").then(close).catch(e=>toast(e.message));return}
  paused=true;openEditor(f,o,meta,{resume:()=>{paused=false},close});
 }
 async function shoot(){
  if(!stream||!v.videoWidth)return toast("Camera not ready yet");
  if(busy)return;busy=true;
  try{
   if(timer)await countdown(timer);
   const sf=flash&&face==="user";if(sf){root.append(h("div",{class:"fc-sf"}));await fsleep(350)}
   const rc=document.createElement("canvas");rc.width=v.videoWidth;rc.height=v.videoHeight;rc.getContext("2d").drawImage(v,0,0);hap(12);
   const e=root.querySelector(".fc-sf");if(e)e.remove();
   const blob=await new Promise(r=>rc.toBlob(r,"image/jpeg",.92));
   if(blob)edit(new File([blob],"cam.jpg",{type:"image/jpeg"}),{filter:cur.id,zoom});
  }finally{busy=false}
 }
 async function startRec(){
  if(!stream||!window.MediaRecorder)return toast("Recording is not supported here");
  const cs=cv.captureStream(30);let tracks=[...cs.getVideoTracks()];
  try{aud=await navigator.mediaDevices.getUserMedia({audio:true});tracks=tracks.concat(aud.getAudioTracks())}catch(e){}
  const mt=["video/webm;codecs=vp8,opus","video/webm","video/mp4"].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t));
  chunks=[];rec=new MediaRecorder(new MediaStream(tracks),mt?{mimeType:mt,videoBitsPerSecond:3000000}:undefined);
  rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  rec.onstop=()=>{
   clearInterval(tick);recording=false;shut.classList.remove("rec");if(aud){aud.getTracks().forEach(t=>t.stop());aud=null}
   const ty=(mt||"video/webm").split(";")[0],f=new File([new Blob(chunks,{type:ty})],ty.includes("mp4")?"cam.mp4":"cam.webm",{type:ty});
   modeHint();edit(f,{video:true,filter:cur.id});
  };
  rec.start();recording=true;shut.classList.add("rec");t0=Date.now();hap(15);
  if(flash&&face==="user")root.append(h("div",{class:"fc-sf"}));
  tick=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);hint.textContent="Recording "+s+"s";if(s>=60)stopRec()},400);
 }
 function stopRec(){if(rec&&rec.state==="recording")rec.stop();const e=root.querySelector(".fc-sf");if(e)e.remove()}
 shut.onpointerdown=()=>{if(mode==="photo"&&canVid){held=false;holdT=setTimeout(()=>{held=true;startRec()},380)}};
 shut.onpointerup=async()=>{
  if(mode==="video"){if(recording)stopRec();else{if(timer)await countdown(timer);startRec()}return}
  clearTimeout(holdT);
  if(held){held=false;stopRec()}else shoot();
 };
 shut.onpointercancel=()=>clearTimeout(holdT);
 function gallery(){pick(f=>{if(f.type.startsWith("video/"))edit(f,{video:true,filter:"normal"});else edit(f,{filter:cur.id})},mode==="video"?"video/*":(canVid?"image/*,video/*":"image/*"))}
 function nocam(){
  hint.textContent="";
  root.append(h("div",{class:"fc-nocam"},h("div",{},"Camera is not available. Allow camera access, or use one of these:"),
   h("button",{class:"btn",onclick:()=>pick(f=>edit(f,{video:f.type.startsWith("video/"),filter:"normal"}),mode==="video"?"video/*":"image/*",true)},"Use phone camera app"),
   h("button",{class:"btn o",onclick:gallery},"Choose from gallery")));
 }
 drawModes();start();
}

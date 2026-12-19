/* EDITOR SCREEN */
function openEditor(file,o,meta,cam){
 meta=meta||{};
 const isVid=meta.video||(file.type||"").startsWith("video/");
 const root=h("div",{id:"cam",class:"fed"});
 const retake=()=>{root.remove();cam&&cam.resume&&cam.resume()},finish=()=>{root.remove();cam&&cam.close&&cam.close()};
 root._close=retake;
 const cap=o.caption?h("input",{class:"fe-cap",placeholder:"Write a caption…"}):null;
 const go=h("button",{class:"fe-go"},o.cta||"Send");
 const topL=h("button",{class:"fc-b",onclick:retake},ic("back",22));
 if(isVid){
  const vid=h("video",{class:"fe-vid",src:URL.createObjectURL(file),autoplay:"",loop:"",playsinline:"",controls:""});
  root.append(h("div",{class:"fe-stage"},vid),h("div",{class:"fe-top"},topL),h("div",{class:"fe-bot"},cap,h("div",{class:"fe-row2"},h("button",{class:"fe-sec",onclick:retake},"Retake"),go)));
  go.onclick=async()=>{go.disabled=true;go.textContent="Uploading…";try{await o.done(file,cap?cap.value.trim():"");FP.bump(meta.filter);finish()}catch(e){toast(e.message||"Failed");go.disabled=false;go.textContent=o.cta||"Send"}};
  document.body.append(root);return;
 }
 const img=new Image();img.onload=build;img.src=URL.createObjectURL(file);
 function build(){
  const fromCam=meta.zoom!==undefined,iw=img.naturalWidth,ih=img.naturalHeight,k=Math.min(1,1920/Math.max(iw,ih));
  const W=fromCam?1080:Math.round(iw*k),H=fromCam?1920:Math.round(ih*k);
  let flt=FBY[meta.filter]||FBY.normal,st=1,els=[],strokes=[],stroke=null,mode="move",sel=null,penC="#ff3b30",music=null,exporting=false;
  const cv=h("canvas",{class:"fe-cv"});cv.width=W;cv.height=H;const cx=cv.getContext("2d");
  const base=document.createElement("canvas");base.width=W;base.height=H;
  const rebase=()=>{fdraw(base.getContext("2d"),img,W,H,flt,st,meta.zoom||1);render()};
  function render(){
   cx.drawImage(base,0,0);cx.lineCap="round";cx.lineJoin="round";
   strokes.forEach(s=>{cx.strokeStyle=s.c;cx.lineWidth=s.w;cx.beginPath();s.p.forEach((p,i)=>i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));if(s.p.length===1)cx.lineTo(s.p[0][0]+.1,s.p[0][1]);cx.stroke()});
   els.forEach(e=>drawEl(cx,e));
   if(!exporting&&sel&&sel.w){cx.save();cx.translate(sel.x,sel.y);cx.rotate(sel.r);cx.scale(sel.s,sel.s);cx.strokeStyle="#fff";cx.lineWidth=3/sel.s;cx.setLineDash([12,10]);cx.strokeRect(-sel.w/2-8,-sel.h/2-8,sel.w+16,sel.h+16);cx.restore()}
  }
  const E={W,H,music:/story/i.test((o.cta||"")+(o.title||"")),add:e=>{Object.assign(e,{x:W/2,y:H/2,s:1,r:0});els.push(e);sel=e;render()},setMusic:f=>{music=f}};
  const strip=filterStrip({src:()=>img,cur:()=>flt,pick:f=>{flt=f;strBox.style.display=f.id==="normal"?"none":"";rebase()}});
  const str=h("input",{type:"range",class:"fe-str",min:"10",max:"100",value:"100",oninput:()=>{st=str.value/100;rebase()}}),strBox=h("div",{style:"display:none"},str);
  const trash=h("div",{class:"fe-trash"},ic("trash",24)),pen=h("div",{class:"fe-draw"});
  const drawBar=()=>{pen.replaceChildren(h("div",{class:"fe-colors"},...FCOLS.map(c=>{const i=h("i",{class:c===penC?"on":"",onclick:()=>{penC=c;drawBar()}});i.style.background=c;return i})),h("button",{class:"fc-chip",onclick:()=>{strokes.pop();render()}},"Undo"),h("button",{class:"fc-chip on",onclick:()=>{mode="move";pen.style.display="none"}},"Done"))};
  const tb=(i,fn)=>h("button",{class:"fc-b",onclick:fn},ic(i,22));
  const save=h("button",{class:"fe-sec",onclick:async()=>{try{const f=await exportMedia();const a=h("a",{href:URL.createObjectURL(f),download:f.name});document.body.append(a);a.click();a.remove();toast("Saved")}catch(e){toast("Could not save")}}},ic("down",18));
  root.append(h("div",{class:"fe-stage"},cv),h("div",{class:"fe-top"},topL,h("div",{class:"fe-tools"},tb("text",()=>textModal(null,t=>E.add(Object.assign({t:"text"},t)))),tb("smile",()=>stickerSheet(E)),tb("pen",()=>{mode="draw";sel=null;drawBar();pen.style.display="flex";render()}))),pen,trash,
   h("div",{class:"fe-bot"},strip.el,strBox,cap,h("div",{class:"fe-row2"},save,go)));
  document.body.append(root);rebase();strip.draw();
  /* touch: move, pinch (scale + rotate), draw, drag to bin */
  const pts=new Map();let drag=null,pin=null;
  const toC=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
  const inBin=e=>{const r=trash.getBoundingClientRect();return e.clientY>r.top-30&&Math.abs(e.clientX-(r.left+r.width/2))<90};
  cv.onpointerdown=e=>{
   cv.setPointerCapture(e.pointerId);const p=toC(e);pts.set(e.pointerId,p);
   if(mode==="draw"){stroke={c:penC,w:16,p:[p]};strokes.push(stroke);render();return}
   if(pts.size===1){sel=null;for(let i=els.length-1;i>=0;i--)if(hitEl(els[i],p[0],p[1])){sel=els[i];break}
    if(sel){els.splice(els.indexOf(sel),1);els.push(sel);drag={dx:sel.x-p[0],dy:sel.y-p[1],moved:false}}render()}
   else if(pts.size===2&&sel){pin=null}
  };
  cv.onpointermove=e=>{
   if(!pts.has(e.pointerId))return;const p=toC(e);pts.set(e.pointerId,p);
   if(mode==="draw"&&stroke){stroke.p.push(p);render();return}
   if(pts.size===2&&sel){const [a,b]=[...pts.values()],d=Math.hypot(b[0]-a[0],b[1]-a[1]),an=Math.atan2(b[1]-a[1],b[0]-a[0]);if(!pin)pin={d,an,s:sel.s,r:sel.r};sel.s=Math.min(6,Math.max(.3,pin.s*d/pin.d));sel.r=pin.r+(an-pin.an);render();return}
   if(drag&&sel&&pts.size===1){sel.x=p[0]+drag.dx;sel.y=p[1]+drag.dy;if(!drag.moved){drag.moved=true;trash.style.display="flex"}trash.classList.toggle("hot",inBin(e));render()}
  };
  cv.onpointerup=cv.onpointercancel=e=>{
   pts.delete(e.pointerId);pin=null;if(stroke){stroke=null;return}
   if(drag&&sel&&pts.size===0){
    if(drag.moved&&inBin(e)){els.splice(els.indexOf(sel),1);sel=null}
    else if(!drag.moved&&sel.t==="text"){const s0=sel;textModal(s0,t=>{Object.assign(s0,t);render()})}
    drag=null;trash.style.display="none";trash.classList.remove("hot");render();
   }
  };
  /* export */
  async function toVideo(){
   const ac=new Audio(URL.createObjectURL(music));await ac.play();
   const as=ac.captureStream?ac.captureStream():ac.mozCaptureStream(),rc=document.createElement("canvas"),sc=Math.min(1,720/W);rc.width=Math.round(W*sc)&~1;rc.height=Math.round(H*sc)&~1;
   const rx=rc.getContext("2d"),draw=()=>rx.drawImage(cv,0,0,rc.width,rc.height);draw();await fsleep(200);
   const tracks=[...rc.captureStream(30).getVideoTracks(),...as.getAudioTracks()];
   const mt=["video/webm;codecs=vp8,opus","video/webm"].find(t=>MediaRecorder.isTypeSupported(t)),ch=[],rec=new MediaRecorder(new MediaStream(tracks),mt?{mimeType:mt,videoBitsPerSecond:2500000}:undefined);
   rec.ondataavailable=e=>{if(e.data.size)ch.push(e.data)};const stopped=new Promise(r=>{rec.onstop=r});
   const secs=Math.min(15,Math.max(4,isFinite(ac.duration)&&ac.duration?ac.duration:10)),t0=Date.now();rec.start();
   const iv=setInterval(()=>{draw();go.textContent="Adding music… "+Math.max(0,Math.ceil(secs-(Date.now()-t0)/1000))+"s"},33);
   await fsleep(secs*1000);clearInterval(iv);rec.stop();ac.pause();await stopped;
   return new File([new Blob(ch,{type:"video/webm"})],"story.webm",{type:"video/webm"});
  }
  async function exportMedia(){
   sel=null;exporting=true;render();
   try{
    if(!fromCam&&flt.id==="normal"&&!els.length&&!strokes.length&&!music)return file;
    if(music)return await toVideo();
    const b=await new Promise(r=>cv.toBlob(r,"image/jpeg",.9));return new File([b],"edit.jpg",{type:"image/jpeg"});
   }finally{exporting=false;render()}
  }
  go.onclick=async()=>{go.disabled=true;go.textContent="Preparing…";try{const f=await exportMedia();go.textContent="Uploading…";await o.done(f,cap?cap.value.trim():"");FP.bump(flt.id);finish()}catch(e){toast(e.message||"Failed");go.disabled=false;go.textContent=o.cta||"Send"}};
 }
}

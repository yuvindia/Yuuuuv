/* CALLS (voice + video) AND READ TICKS */
IC.phone='<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>';
IC.video='<rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10l5-3v10l-5-3z"/>';
IC.micoff='<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M3 3l18 18"/>';
IC.videooff='<rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10l5-3v10l-5-3zM3 3l18 18"/>';
IC.tick='<path d="M4 12l5 5L20 7"/>';
IC.ticks='<path d="M1 12l5 5L15 7M9 15l2 2L22 7"/>';
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:"#call{position:fixed;inset:0;z-index:80;background:#101014;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center}.crv{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#000;transition:opacity .3s}.clv{display:none;position:absolute;top:calc(14px + env(safe-area-inset-top));right:14px;width:96px;height:140px;object-fit:cover;border-radius:14px;background:#222;z-index:3;border:2px solid #fff3}#call.vid .clv{display:block}.cav{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}.cav .av{width:128px;height:128px;font-size:52px;background:#2c2c2e;color:#fff}#call.hasv .cav .av{display:none}#call.hasv .cav{position:absolute;top:calc(18px + env(safe-area-inset-top));left:14px;align-items:flex-start;text-align:left;text-shadow:0 1px 4px #000}.cnm{font-size:24px;font-weight:700}.cst{font-size:15px;opacity:.8}.cbar{position:absolute;bottom:calc(36px + env(safe-area-inset-bottom));left:0;right:0;display:flex;justify-content:center;gap:22px;z-index:3}.cbw{display:flex;flex-direction:column;align-items:center;gap:6px}.cbw small{font-size:12px;opacity:.8}.cbt{width:62px;height:62px;border-radius:50%;border:0;background:#ffffff26;color:#fff;display:flex;align-items:center;justify-content:center}.cbt.on{background:#fff;color:#000}.cbt.red{background:#ff3b30}.cbt.red svg{transform:rotate(135deg)}.cbt.green{background:#34c759}.tk{align-self:flex-end;margin:0 4px 6px 0;color:var(--mut);display:inline-flex}.tk.sent{opacity:.7}.tk.seen{color:#34b7f1}.seen{display:none}"}));
const TURN=[];/* optional: add a TURN server here for calls on strict mobile networks */
const ICE=[{urls:"stun:stun.l.google.com:19302"},{urls:"stun:stun1.l.google.com:19302"}].concat(TURN);
let CALL=null,inboxCh=null,inboxFor=null,delCh=null,delFor=null,ringT=null,actx=null;
const cuid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36);
const getMedia=(video,face)=>navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:video?{facingMode:face||"user",width:{ideal:640},height:{ideal:480}}:false});
function ring(on){
 clearInterval(ringT);ringT=null;if(!on)return;
 const go=()=>{hap([400,200,400]);try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=480;g.gain.value=.15;o.connect(g);g.connect(actx.destination);o.start();setTimeout(()=>o.stop(),350)}catch(e){}};
 go();ringT=setInterval(go,2000);
}
function flushIce(c){(c.pend||[]).splice(0).forEach(x=>{c.pc.addIceCandidate(x).catch(()=>{})})}
function setupPC(c){
 const pc=new RTCPeerConnection({iceServers:ICE});c.pc=pc;c.pend=c.pend||[];
 c.stream.getTracks().forEach(t=>pc.addTrack(t,c.stream));
 pc.onicecandidate=e=>{if(e.candidate)c.ch.send({type:"broadcast",event:"ice",payload:{c:e.candidate}})};
 pc.ontrack=e=>{c.rv.srcObject=e.streams[0];if(e.track.kind==="video"){c.rv.style.opacity="1";c.ui.classList.add("hasv")}};
 pc.onconnectionstatechange=()=>{
  const s=pc.connectionState;
  if(s==="connected"&&!c.t0){c.t0=Date.now();clearTimeout(c.to);hap(15);c.st.textContent="0:00";c.tm=setInterval(()=>{c.st.textContent=fmtT(Date.now()-c.t0)},1000)}
  else if(s==="failed"){toast("Call failed. Try Wi-Fi, or add a TURN server.");endCall(true)}
  else if(s==="disconnected")c.st.textContent="Reconnecting…";
 };
}
function bindCh(c){
 c.ch.on("broadcast",{event:"accept"},async()=>{if(c.role!=="caller"||c.pc)return;clearTimeout(c.to);c.st.textContent="Connecting…";setupPC(c);const o=await c.pc.createOffer();await c.pc.setLocalDescription(o);c.ch.send({type:"broadcast",event:"offer",payload:{d:o}})})
  .on("broadcast",{event:"offer"},async m=>{if(c.role!=="callee"||!c.stream)return;setupPC(c);await c.pc.setRemoteDescription(m.payload.d);flushIce(c);const a=await c.pc.createAnswer();await c.pc.setLocalDescription(a);c.ch.send({type:"broadcast",event:"answer",payload:{d:a}})})
  .on("broadcast",{event:"answer"},async m=>{if(c.pc){await c.pc.setRemoteDescription(m.payload.d);flushIce(c)}})
  .on("broadcast",{event:"ice"},m=>{c.pend=c.pend||[];if(c.pc&&c.pc.remoteDescription)c.pc.addIceCandidate(m.payload.c).catch(()=>{});else c.pend.push(m.payload.c)})
  .on("broadcast",{event:"decline"},()=>{toast(c.p.username+(c.role==="caller"?" declined the call":" cancelled"));endCall(false,"declined")})
  .on("broadcast",{event:"end"},()=>endCall(false));
}
function activeBar(c){
 const bt=(i,cls,fn,label)=>{const b=h("button",{class:"cbt "+(cls||""),onclick:()=>fn(b)},ic(i,26));return h("div",{class:"cbw"},b,h("small",{},label))};
 const mute=bt("mic","",b=>{const t=c.stream&&c.stream.getAudioTracks();if(!t)return;const off=t[0]&&t[0].enabled;t.forEach(x=>{x.enabled=!off});b.className="cbt"+(off?" on":"");b.replaceChildren(ic(off?"micoff":"mic",26))},"Mute");
 const items=[mute];
 if(c.video){
  items.push(bt("video","",b=>{const t=c.stream&&c.stream.getVideoTracks();if(!t)return;const off=t[0]&&t[0].enabled;t.forEach(x=>{x.enabled=!off});b.className="cbt"+(off?" on":"");b.replaceChildren(ic(off?"videooff":"video",26))},"Camera"));
  items.push(bt("flip","",()=>flipCam(c),"Flip"));
 }
 items.push(bt("phone","red",()=>endCall(true),"End"));
 c.bar.replaceChildren(...items);
}
async function flipCam(c){
 c.face=c.face==="user"?"environment":"user";
 try{
  const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:c.face},audio:false}),nt=s.getVideoTracks()[0];
  const snd=c.pc&&c.pc.getSenders().find(x=>x.track&&x.track.kind==="video");if(snd)await snd.replaceTrack(nt);
  c.stream.getVideoTracks().forEach(t=>{t.stop();c.stream.removeTrack(t)});c.stream.addTrack(nt);c.lv.srcObject=c.stream;c.lv.style.transform=c.face==="user"?"scaleX(-1)":"none";
 }catch(e){toast("Cannot switch camera")}
}
function buildUI(c){
 c.rv=h("video",{class:"crv",autoplay:"",playsinline:""});c.rv.style.opacity="0";
 c.lv=h("video",{class:"clv",autoplay:"",playsinline:""});c.lv.muted=true;c.lv.style.transform="scaleX(-1)";
 c.st=h("div",{class:"cst"},c.role==="caller"?"Calling…":"Incoming "+(c.video?"video":"voice")+" call");
 c.bar=h("div",{class:"cbar"});
 c.ui=h("div",{id:"call"},c.rv,c.lv,h("div",{class:"cav"},av(c.p,"xl"),h("div",{class:"cnm"},c.p.username),c.st),c.bar);
 document.body.append(c.ui);
 if(c.stream){c.lv.srcObject=c.stream;if(c.video)c.ui.classList.add("vid")}
 if(c.role==="callee"&&!c.stream){
  const bt=(cls,fn,label)=>h("div",{class:"cbw"},h("button",{class:"cbt "+cls,onclick:fn},ic("phone",26)),h("small",{},label));
  c.bar.replaceChildren(bt("red",()=>{try{c.ch.send({type:"broadcast",event:"decline",payload:{}})}catch(e){}ring(false);setTimeout(()=>endCall(false,"declined"),150)},"Decline"),bt("green",()=>acceptCall(c),"Accept"));
 }else activeBar(c);
}
async function acceptCall(c){
 ring(false);
 try{c.stream=await getMedia(c.video)}catch(e){toast("Allow microphone"+(c.video?" and camera":"")+" access to answer");try{c.ch.send({type:"broadcast",event:"decline",payload:{}})}catch(x){}return endCall(false)}
 clearTimeout(c.to);c.lv.srcObject=c.stream;if(c.video)c.ui.classList.add("vid");c.st.textContent="Connecting…";activeBar(c);
 c.ch.send({type:"broadcast",event:"accept",payload:{}});
}
async function startCall(p,video){
 if(CALL)return toast("You are already in a call");
 if(!window.RTCPeerConnection||!navigator.mediaDevices)return toast("Calls are not supported on this device");
 let stream;try{stream=await getMedia(video)}catch(e){return toast("Allow microphone"+(video?" and camera":"")+" access to call")}
 const c=CALL={id:cuid(),p,video,role:"caller",stream,face:"user",t0:0,logged:false,done:false};
 buildUI(c);
 c.ch=sb.channel("call:"+c.id,{config:{broadcast:{self:false}}});bindCh(c);
 c.ch.subscribe(s=>{
  if(s!=="SUBSCRIBED"||c.sent)return;c.sent=1;
  const inv=sb.channel("inbox:"+p.id,{config:{broadcast:{self:false}}});c.inv=inv;
  inv.subscribe(s2=>{if(s2==="SUBSCRIBED")inv.send({type:"broadcast",event:"invite",payload:{callId:c.id,video,from:{id:me.id,username:prof.username,avatar_url:prof.avatar_url||null,verified:!!prof.verified}}})});
  c.to=setTimeout(()=>{if(!c.t0){toast("No answer");endCall(true,"missed")}},45000);
 });
}
function incoming(pl){
 if(!pl||!pl.from||!pl.callId||myBlocks.has(pl.from.id))return;
 const ch=sb.channel("call:"+pl.callId,{config:{broadcast:{self:false}}});
 if(CALL){ch.subscribe(s=>{if(s==="SUBSCRIBED"){ch.send({type:"broadcast",event:"decline",payload:{busy:1}});setTimeout(()=>sb.removeChannel(ch),600)}});return}
 const c=CALL={id:pl.callId,p:pl.from,video:!!pl.video,role:"callee",ch,face:"user",t0:0,logged:true,done:false};
 buildUI(c);bindCh(c);ch.subscribe();ring(true);
 c.to=setTimeout(()=>{if(!c.t0&&CALL===c)endCall(false)},45000);
}
function endCall(send,reason){
 const c=CALL;if(!c||c.done)return;c.done=true;CALL=null;
 try{if(send)c.ch.send({type:"broadcast",event:"end",payload:{}})}catch(e){}
 clearTimeout(c.to);clearInterval(c.tm);ring(false);
 try{if(c.pc)c.pc.close()}catch(e){}
 try{if(c.stream)c.stream.getTracks().forEach(t=>t.stop())}catch(e){}
 setTimeout(()=>{try{sb.removeChannel(c.ch);if(c.inv)sb.removeChannel(c.inv)}catch(e){}},500);
 if(c.ui)c.ui.remove();
 if(c.role==="caller"&&!c.logged){
  c.logged=true;const secs=c.t0?Math.round((Date.now()-c.t0)/1000):0,k=c.video?"video":"voice";
  const body=reason==="declined"?"📞 "+k[0].toUpperCase()+k.slice(1)+" call declined":secs?(c.video?"📹 ":"📞 ")+k[0].toUpperCase()+k.slice(1)+" call · "+fmtT(secs*1000):"📞 Missed "+k+" call";
  sendMsg(c.p.id,{body}).catch(()=>{});
 }
}
/* listen for incoming calls and mark messages as delivered */
setInterval(()=>{
 if(!me)return;
 if(inboxFor!==me.id){
  if(inboxCh)sb.removeChannel(inboxCh);
  inboxFor=me.id;
  inboxCh=sb.channel("inbox:"+me.id,{config:{broadcast:{self:false}}}).on("broadcast",{event:"invite"},m=>incoming(m.payload)).subscribe();
 }
 if(delFor!==me.id){
  delFor=me.id;
  sb.from("messages").update({delivered_at:new Date().toISOString()}).eq("receiver",me.id).is("delivered_at",null).then(()=>{},()=>{});
  delCh=sb.channel("deliv:"+me.id).on("postgres_changes",{event:"INSERT",schema:"public",table:"messages",filter:"receiver=eq."+me.id},m=>{if(m.new&&m.new.id)sb.from("messages").update({delivered_at:new Date().toISOString()}).eq("id",m.new.id).then(()=>{},()=>{})}).subscribe();
 }
},1500);
/* call buttons + blue ticks inside a chat */
const _chatView2=chatView;
chatView=function(p){
 const r=_chatView2(p);
 const hd=document.querySelector("#app header");
 if(hd&&hd.lastElementChild){hd.insertBefore(ib("phone",()=>startCall(p,false),22),hd.lastElementChild);hd.insertBefore(ib("video",()=>startCall(p,true),24),hd.lastElementChild)}
 setTimeout(()=>watchTicks(p),0);
 return r;
};
function watchTicks(p){
 const box=document.getElementById("msgs");if(!box)return;
 if(box._mo)box._mo.disconnect();
 let busy=false,again=false,states=[];
 const paint=()=>{[...box.querySelectorAll(".mr.me")].forEach((r,i)=>{const st=states[i];if(!st)return;let t=r.querySelector(".tk");if(!t){t=h("span",{class:"tk"});r.insertBefore(t,r.firstChild)}if(t.dataset.s!==st){t.dataset.s=st;t.className="tk "+st;t.replaceChildren(ic(st==="sent"?"tick":"ticks",st==="sent"?15:18))}})};
 const apply=async()=>{
  if(busy){again=true;return}busy=true;
  try{
   const {data}=await sb.from("messages").select("id,seen_at,delivered_at,expires_at,created_at").eq("sender",me.id).eq("receiver",p.id).order("created_at");
   states=(data||[]).filter(m=>!(m.expires_at&&new Date(m.expires_at)<new Date())).map(m=>m.seen_at?"seen":m.delivered_at?"del":"sent");
   paint();
  }catch(e){}
  busy=false;if(again){again=false;apply()}
 };
 const mo=new MutationObserver(()=>{paint();clearTimeout(box._tt);box._tt=setTimeout(apply,250)});
 mo.observe(box,{childList:true});box._mo=mo;apply();
    }

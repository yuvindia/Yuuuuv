/* EDITOR: filters, text, drawing, stickers, export */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.fed{position:fixed;inset:0;z-index:62;background:#000;color:#fff;overflow:hidden}
.fe-stage{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#000}
.fe-cv,.fe-vid{max-width:100%;max-height:100%;touch-action:none}
.fe-top{position:absolute;top:0;left:0;right:0;z-index:5;display:flex;justify-content:space-between;align-items:flex-start;padding:calc(10px + env(safe-area-inset-top)) 10px 10px;background:linear-gradient(#0008,transparent)}
.fe-tools{display:flex;gap:8px}
.fe-bot{position:absolute;left:0;right:0;bottom:0;z-index:5;padding:8px 12px calc(12px + env(safe-area-inset-bottom));background:linear-gradient(transparent,#000c 25%);display:flex;flex-direction:column;gap:8px}
.fe-cap{background:#0007;color:#fff;border:0;border-radius:22px;padding:11px 16px;font-size:15px;width:100%;margin:0}
.fe-row2{display:flex;gap:8px;align-items:center}
.fe-go{flex:1;border:0;border-radius:24px;background:#fff;color:#000;font-weight:700;font-size:16px;padding:13px}
.fe-go:disabled{opacity:.6}
.fe-sec{border:0;border-radius:24px;background:#fff3;color:#fff;font-weight:600;padding:13px 16px;font-size:14px;display:inline-flex;align-items:center;gap:6px}
.fe-str{width:100%;accent-color:#fff;margin:0;padding:0;height:22px;background:none}
.fe-trash{position:absolute;bottom:calc(170px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:56px;height:56px;border-radius:50%;background:#0009;display:none;align-items:center;justify-content:center;z-index:6;color:#fff;transition:.15s}
.fe-trash.hot{background:#ff3b30;transform:translateX(-50%) scale(1.25)}
.fe-draw{position:absolute;top:calc(62px + env(safe-area-inset-top));left:0;right:0;z-index:6;display:none;align-items:center;justify-content:center;gap:10px;padding:0 12px}
.fe-colors{display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center}
.fe-colors i{width:26px;height:26px;border-radius:50%;border:2px solid #fff6;display:inline-block}
.fe-colors i.on{border-color:#fff;transform:scale(1.25)}
.fe-bk{position:fixed;inset:0;z-index:92;background:#0008;display:flex;align-items:flex-end}
.fe-sheet{background:#1c1c1e;color:#fff;width:100%;max-width:560px;margin:auto;border-radius:22px 22px 0 0;max-height:72vh;display:flex;flex-direction:column;padding:8px 14px calc(16px + env(safe-area-inset-bottom))}
.fe-grab{width:38px;height:5px;border-radius:3px;background:#555;margin:4px auto 10px;flex:none}
.fe-tabs{display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;scrollbar-width:none;flex:none}
.fe-sb{overflow:auto;display:flex;flex-direction:column;gap:10px;padding-top:4px}
.fe-eg{display:grid;grid-template-columns:repeat(7,1fr);gap:2px}
.fe-eg button{background:none;border:0;font-size:30px;padding:6px 0}
.fe-in{background:#2c2c2e;color:#fff;border:0;border-radius:12px;padding:12px;font-size:16px;width:100%;margin:0}
.fe-btn{background:#0a84ff;color:#fff;border:0;border-radius:12px;padding:12px;font-size:15px;font-weight:600}
.fe-btn.o{background:#2c2c2e}
.fe-chips{display:flex;flex-wrap:wrap;gap:8px}
.fe-tm{position:absolute;inset:0;z-index:93;background:#000d;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:20px}
.fe-ta{background:none;border:0;color:#fff;font-size:34px;font-weight:800;text-align:center;width:100%;min-height:120px;resize:none;outline:none;margin:0;padding:0}
`}));
const FCOLS=["#ffffff","#000000","#ff3b30","#ffcc00","#34c759","#0a84ff","#ff2d95","#af52de"];
const flum=c=>{const n=parseInt(c.slice(1),16);return(.299*(n>>16)+.587*((n>>8)&255)+.114*(n&255))/255};
function frr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function drawEl(c,e){
 c.save();c.translate(e.x,e.y);c.rotate(e.r);c.scale(e.s,e.s);c.textAlign="center";c.textBaseline="middle";
 if(e.t==="emoji"){c.font="130px sans-serif";c.fillText(e.ch,0,0);e.w=150;e.h=150}
 else if(e.t==="text"){
  c.font="800 64px sans-serif";const L=e.txt.split("\n"),lh=80,bg=e.st===1,w=Math.max(...L.map(l=>c.measureText(l).width))+(bg?56:0),hh=L.length*lh+(bg?24:0);e.w=w;e.h=hh;
  if(bg){c.fillStyle=e.c;frr(c,-w/2,-hh/2,w,hh,28);c.fill();c.fillStyle=flum(e.c)>.6?"#000":"#fff"}else c.fillStyle=e.c;
  if(e.st===0){c.shadowColor="#0009";c.shadowBlur=14}
  L.forEach((l,i)=>{const y=(i-(L.length-1)/2)*lh;if(e.st===2){c.lineWidth=10;c.strokeStyle="#000";c.lineJoin="round";c.strokeText(l,0,y)}c.fillText(l,0,y)});
 }else{
  c.font="800 54px sans-serif";const tw=c.measureText(e.txt).width,pad=40,ex=e.icon?64:0,w=tw+pad*2+ex,hh=104;e.w=w;e.h=hh;
  c.fillStyle=e.bg;frr(c,-w/2,-hh/2,w,hh,hh/2);c.fill();
  c.fillStyle=e.fg;c.fillText(e.txt,ex/2,3);if(e.icon){c.font="54px sans-serif";c.fillText(e.icon,-w/2+pad+14,3)}
 }
 c.restore();
}
const hitEl=(e,x,y)=>{const dx=x-e.x,dy=y-e.y,k=Math.cos(-e.r),s=Math.sin(-e.r),lx=(dx*k-dy*s)/e.s,ly=(dx*s+dy*k)/e.s;return Math.abs(lx)<=(e.w||100)/2&&Math.abs(ly)<=(e.h||100)/2};
function textModal(init,cb){
 let col=init?init.c:"#ffffff",stl=init?init.st:0;
 const ta=h("textarea",{class:"fe-ta",placeholder:"Type something…"});ta.value=init?init.txt:"";
 const cols=h("div",{class:"fe-colors"}),stb=h("div",{class:"fe-chips"});
 const paint=()=>{cols.replaceChildren(...FCOLS.map(c=>{const i=h("i",{class:c===col?"on":"",onclick:()=>{col=c;paint()}});i.style.background=c;return i}));stb.replaceChildren(...["Plain","Box","Outline"].map((t,k)=>h("button",{class:"fc-chip"+(k===stl?" on":""),onclick:()=>{stl=k;paint()}},t)));ta.style.color=col};
 const m=h("div",{class:"fe-tm"},ta,cols,stb,h("div",{class:"fe-row2",style:"width:100%;max-width:340px"},h("button",{class:"fe-sec",onclick:()=>m.remove()},"Cancel"),h("button",{class:"fe-go",onclick:()=>{const t=ta.value.trim();m.remove();if(t)cb({txt:t,c:col,st:stl})}},"Done")));
 paint();document.body.append(m);setTimeout(()=>ta.focus(),80);
}

/* FILTER ENGINE */
const noiseC=(()=>{const c=document.createElement("canvas");c.width=c.height=160;const x=c.getContext("2d"),d=x.createImageData(160,160);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);return c})();
const scanC=(()=>{const c=document.createElement("canvas");c.width=4;c.height=4;const x=c.getContext("2d");x.fillStyle="#000";x.fillRect(0,0,4,1);return c})();
const fA=document.createElement("canvas"),fB=document.createElement("canvas");
const fsz=(c,W,H)=>{if(c.width!==W||c.height!==H){c.width=W;c.height=H}return c.getContext("2d")};
let fgT=0,fgB=[];
function flayer(c,W,H,L,st){
 const k=L[0];
 if(k==="tint"){c.globalCompositeOperation=L[2];c.globalAlpha=Math.min(1,L[3]*st);c.fillStyle=L[1];c.fillRect(0,0,W,H)}
 else if(k==="grad"){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,L[1]);g.addColorStop(1,L[2]);c.globalCompositeOperation=L[4];c.globalAlpha=Math.min(1,L[3]*st);c.fillStyle=g;c.fillRect(0,0,W,H)}
 else if(k==="vig"){const g=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.75);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,0,"+L[1]+")");c.globalAlpha=st;c.fillStyle=g;c.fillRect(0,0,W,H)}
 else if(k==="grain"){c.globalCompositeOperation="overlay";c.globalAlpha=Math.min(1,L[1]*st*1.6);c.fillStyle=c.createPattern(noiseC,"repeat");c.save();c.translate(Math.random()*160|0,Math.random()*160|0);c.fillRect(-160,-160,W+320,H+320);c.restore()}
 else if(k==="scan"){c.globalAlpha=L[1]*st;c.fillStyle=c.createPattern(scanC,"repeat");c.fillRect(0,0,W,H)}
 else if(k==="soft"||k==="glow"){if(FX.ok){c.filter="blur("+Math.round(L[1]*W/576)+"px)"+(k==="glow"?" brightness(1.25)":"");if(k==="glow")c.globalCompositeOperation="screen";c.globalAlpha=Math.min(1,L[2]*st);c.drawImage(c.canvas,0,0);c.filter="none"}}
 else if(k==="leak"){const g=c.createRadialGradient(W,0,0,W,0,Math.max(W,H)*.85);g.addColorStop(0,L[1]);g.addColorStop(1,"rgba(0,0,0,0)");c.globalCompositeOperation="screen";c.globalAlpha=L[2]*st;c.fillStyle=g;c.fillRect(0,0,W,H)}
 else if(k==="rgb"){
  const a=fsz(fA,W,H),b=fsz(fB,W,H),px=L[1]*W/576;a.globalCompositeOperation="source-over";a.drawImage(c.canvas,0,0);
  c.globalCompositeOperation="source-over";c.globalAlpha=1;c.fillStyle="#000";c.fillRect(0,0,W,H);
  [["#ff0000",-px],["#00ff00",0],["#0000ff",px]].forEach(([col,o])=>{b.globalCompositeOperation="source-over";b.drawImage(fA,0,0);b.globalCompositeOperation="multiply";b.fillStyle=col;b.fillRect(0,0,W,H);c.globalCompositeOperation="lighter";c.drawImage(fB,o,0)});
 }
 else if(k==="pix"){const n=Math.round(L[1]*W/576),t=fsz(fA,Math.ceil(W/n),Math.ceil(H/n));t.drawImage(c.canvas,0,0,fA.width,fA.height);c.imageSmoothingEnabled=false;c.drawImage(fA,0,0,fA.width,fA.height,0,0,W,H);c.imageSmoothingEnabled=true}
 else if(k==="mir"){c.save();c.translate(W,0);c.scale(-1,1);c.drawImage(c.canvas,0,0,W/2,H,0,0,W/2,H);c.restore()}
 else if(k==="glitch"){const n=performance.now();if(n-fgT>180){fgT=n;fgB=Array.from({length:1+(Math.random()*3|0)},()=>({y:Math.random()*H|0,h:(20+Math.random()*90)*H/1024|0,o:(Math.random()-.5)*60*W/576|0}))}fgB.forEach(b=>c.drawImage(c.canvas,0,b.y,W,b.h,b.o,b.y,W,b.h))}
 c.globalCompositeOperation="source-over";c.globalAlpha=1;
}
/* draw any image/video/canvas into ctx with a filter. st=strength 0..1, zoom>=1 */
function fdraw(c,src,W,H,f,st,zoom){
 const sw=src.videoWidth||src.naturalWidth||src.width,sh=src.videoHeight||src.naturalHeight||src.height;if(!sw||!sh)return;
 st=st==null?1:st;zoom=zoom||1;
 const sc=Math.max(W/sw,H/sh)*zoom,dw=sw*sc,dh=sh*sc,dx=(W-dw)/2,dy=(H-dh)/2;
 c.save();c.globalAlpha=1;c.globalCompositeOperation="source-over";c.filter="none";
 if(f.id==="normal"||st<1||!FX.ok)c.drawImage(src,dx,dy,dw,dh);
 if(f.id!=="normal"){
  c.globalAlpha=st;if(FX.ok&&f.css)c.filter=f.css;c.drawImage(src,dx,dy,dw,dh);c.filter="none";c.globalAlpha=1;
  for(const L of f.L)flayer(c,W,H,L,st);
 }
 c.restore();
}

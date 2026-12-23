/* QR CODE + SHARE PROFILE + SCAN */
Object.assign(IC,{flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',scan:'<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 12h10"/>'});
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:".qrbg{margin:12px;border-radius:26px;padding:26px 20px;text-align:center;color:#fff;display:flex;flex-direction:column;align-items:center;gap:14px}.qrcard{background:#fff;border-radius:22px;padding:16px}.qrcard canvas{display:block;width:240px;height:240px}.qrname{font-size:22px;font-weight:800}"}));
/* ---- tiny QR encoder (byte mode, error correction M, versions 1-6) ---- */
const QRV=[null,[10,[[1,16]]],[16,[[1,28]]],[26,[[1,44]]],[18,[[2,32]]],[24,[[2,43]]],[16,[[4,27]]]],QRA=[null,[],[6,18],[6,22],[6,26],[6,30],[6,34]];
function qrMatrix(text){
 const bytes=[...new TextEncoder().encode(text)];let v=1;
 const cap=n=>QRV[n][1].reduce((a,b)=>a+b[0]*b[1],0);
 while(v<=6&&bytes.length>cap(v)-2)v++;
 if(v>6)throw new Error("Link too long for a QR code");
 const size=17+4*v,[ecN,groups]=QRV[v],total=cap(v);
 const bits=[];const put=(val,n)=>{for(let i=n-1;i>=0;i--)bits.push((val>>>i)&1)};
 put(4,4);put(bytes.length,8);bytes.forEach(b=>put(b,8));
 for(let i=0;i<4&&bits.length<total*8;i++)bits.push(0);
 while(bits.length%8)bits.push(0);
 const data=[];for(let i=0;i<bits.length;i+=8){let x=0;for(let j=0;j<8;j++)x=(x<<1)|bits[i+j];data.push(x)}
 for(let p=0xEC;data.length<total;p^=0xEC^0x11)data.push(p);
 const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x}return z};
 const div=new Array(ecN).fill(0);div[ecN-1]=1;let root=1;
 for(let i=0;i<ecN;i++){for(let j=0;j<ecN;j++){div[j]=mul(div[j],root);if(j+1<ecN)div[j]^=div[j+1]}root=mul(root,2)}
 const ecc=d=>{const r=new Array(ecN).fill(0);for(const b of d){const f=b^r.shift();r.push(0);for(let i=0;i<ecN;i++)r[i]^=mul(div[i],f)}return r};
 const blocks=[];let o=0;groups.forEach(([n,len])=>{for(let i=0;i<n;i++){blocks.push(data.slice(o,o+len));o+=len}});
 const eccs=blocks.map(ecc),all=[],maxL=Math.max(...blocks.map(b=>b.length));
 for(let i=0;i<maxL;i++)blocks.forEach(b=>{if(i<b.length)all.push(b[i])});
 for(let i=0;i<ecN;i++)eccs.forEach(e=>all.push(e[i]));
 const M=Array.from({length:size},()=>new Array(size).fill(false)),F=Array.from({length:size},()=>new Array(size).fill(false));
 const setF=(x,y,d)=>{M[y][x]=d;F[y][x]=true};
 for(let i=0;i<size;i++){setF(6,i,i%2===0);setF(i,6,i%2===0)}
 const finder=(cx,cy)=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const x=cx+dx,y=cy+dy;if(x<0||y<0||x>=size||y>=size)continue;const d=Math.max(Math.abs(dx),Math.abs(dy));setF(x,y,d!==2&&d!==4)}};
 finder(3,3);finder(size-4,3);finder(3,size-4);
 const ap=QRA[v];for(const cy of ap)for(const cx of ap){if((cx===6&&cy===6)||(cx===6&&cy===ap[ap.length-1])||(cx===ap[ap.length-1]&&cy===6))continue;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)setF(cx+dx,cy+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}
 const fmt=mask=>{
  const d=(0<<3)|mask;let r=d;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const b=((d<<10)|r)^0x5412,g=i=>((b>>>i)&1)!==0;
  for(let i=0;i<=5;i++)setF(8,i,g(i));setF(8,7,g(6));setF(8,8,g(7));setF(7,8,g(8));for(let i=9;i<15;i++)setF(14-i,8,g(i));
  for(let i=0;i<8;i++)setF(size-1-i,8,g(i));for(let i=8;i<15;i++)setF(8,size-15+i,g(i));setF(8,size-8,true);
 };
 fmt(0);
 let i=0;
 for(let right=size-1;right>=1;right-=2){if(right===6)right=5;for(let vert=0;vert<size;vert++)for(let j=0;j<2;j++){const x=right-j,up=((right+1)&2)===0,y=up?size-1-vert:vert;if(!F[y][x]&&i<all.length*8){M[y][x]=((all[i>>>3]>>>(7-(i&7)))&1)!==0;i++}}}
 const masks=[(x,y)=>(x+y)%2===0,(x,y)=>y%2===0,(x,y)=>x%3===0,(x,y)=>(x+y)%3===0,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2===0,(x,y)=>x*y%2+x*y%3===0,(x,y)=>(x*y%2+x*y%3)%2===0,(x,y)=>((x+y)%2+x*y%3)%2===0];
 const pen=m=>{let s=0,dark=0;
  for(let a=0;a<size;a++)for(const horiz of[true,false]){let run=1,prev=null;for(let b=0;b<size;b++){const c=horiz?m[a][b]:m[b][a];if(c)dark++;if(c===prev){run++;if(run===5)s+=3;else if(run>5)s++}else{run=1;prev=c}}}
  for(let y=0;y<size-1;y++)for(let x=0;x<size-1;x++){const c=m[y][x];if(c===m[y][x+1]&&c===m[y+1][x]&&c===m[y+1][x+1])s+=3}
  const t=size*size;s+=(Math.ceil(Math.abs(dark*20-t*10)/t)-1)*10;return s};
 let best=null,bm=0,bs=1e9;
 for(let k=0;k<8;k++){
  const C=M.map(r=>r.slice());for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(!F[y][x]&&masks[k](x,y))C[y][x]=!C[y][x];
  const save=M.map(r=>r.slice());for(let y=0;y<size;y++)M[y]=C[y];fmt(k);const sc=pen(M);
  if(sc<bs){bs=sc;bm=k;best=M.map(r=>r.slice())}
  for(let y=0;y<size;y++)M[y]=save[y];
 }
 return best;
}
function drawQR(cv,m,scale,fg,bg){
 const q=4,n=m.length,s=(n+q*2)*scale;cv.width=cv.height=s;const c=cv.getContext("2d");
 c.fillStyle=bg;c.fillRect(0,0,s,s);c.fillStyle=fg;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(m[y][x])c.fillRect((x+q)*scale,(y+q)*scale,scale,scale);
}
const profileLink=id=>location.origin+location.pathname+"#user="+id;
function qrPage(back){
 const link=profileLink(me.id),G=[["#833ab4","#fd1d1d"],["#1a73e8","#34a853"],["#ff7e5f","#feb47b"],["#0f2027","#2c5364"],["#ff0099","#493240"],["#11998e","#38ef7d"]];
 let ci=ls.get("qrc",0)%G.length;
 const cv=h("canvas",{});drawQR(cv,qrMatrix(link),10,"#000","#fff");
 const bg=h("div",{class:"qrbg",onclick:e=>{if(e.target.closest("button"))return;ci=(ci+1)%G.length;ls.set("qrc",ci);paint()}},av(prof,"xl"),h("div",{class:"qrname"},"@"+prof.username),h("div",{class:"qrcard"},cv),h("div",{style:"opacity:.85;font-size:13px"},"Tap the background to change colour"));
 const paint=()=>{bg.style.background="linear-gradient(160deg,"+G[ci][0]+","+G[ci][1]+")"};paint();
 const share=()=>{if(navigator.share)navigator.share({title:"@"+prof.username+" on yuuuuv",text:"Follow me on yuuuuv",url:link}).catch(()=>{});else copyText(link)};
 const save=()=>{const out=document.createElement("canvas");out.width=out.height=720;const c=out.getContext("2d"),g=c.createLinearGradient(0,0,720,720);g.addColorStop(0,G[ci][0]);g.addColorStop(1,G[ci][1]);c.fillStyle=g;c.fillRect(0,0,720,720);const t=document.createElement("canvas");drawQR(t,qrMatrix(link),10,"#000","#fff");c.fillStyle="#fff";c.fillRect(150,120,420,420);c.drawImage(t,160,130,400,400);c.fillStyle="#fff";c.font="800 44px sans-serif";c.textAlign="center";c.fillText("@"+prof.username,360,625);out.toBlob(b=>{const a=h("a",{href:URL.createObjectURL(b),download:prof.username+"-qr.png"});document.body.append(a);a.click();a.remove();toast("Saved")})};
 show(btop("QR code",back||(()=>profileView(me.id,main))),h("div",{class:"scr pad"},bg,
  h("button",{class:"btn",onclick:share},"Share profile"),h("button",{class:"btn o",onclick:()=>copyText(link)},"Copy link"),h("button",{class:"btn o",onclick:save},"Save QR picture"),h("button",{class:"btn o",onclick:()=>scanPage()},"Scan a QR code")));
}
async function scanPage(){
 if(!("BarcodeDetector" in window))return toast("Scanning is not supported in this app on your phone. Use your phone's camera app to scan.");
 const det=new BarcodeDetector({formats:["qr_code"]});
 const open=txt=>{const m=/#user=([0-9a-f-]{36})/i.exec(txt||"");if(m){bk.remove();stop();profileView(m[1],main);return true}return false};
 let stream=null,tm=null;const stop=()=>{clearInterval(tm);if(stream)stream.getTracks().forEach(t=>t.stop())};
 const v=h("video",{autoplay:"",playsinline:"",style:"width:100%;height:100%;object-fit:cover"});v.muted=true;
 const bk=h("div",{class:"bk",style:"background:#000;align-items:center;justify-content:center"},v,h("div",{style:"position:absolute;top:calc(14px + env(safe-area-inset-top));left:14px;right:14px;color:#fff;text-align:center;font-weight:700"},"Point at a yuuuuv QR code"),
  h("button",{class:"btn o",style:"position:absolute;bottom:calc(24px + env(safe-area-inset-bottom));left:20px;right:20px;width:auto;background:#fff3;color:#fff",onclick:()=>pick(async f=>{try{const r=await det.detect(await createImageBitmap(f));if(!(r[0]&&open(r[0].rawValue)))toast("No yuuuuv QR code found")}catch(e){toast("Could not read that picture")}},"image/*")},"Choose a picture"));
 bk._close=()=>{stop();bk.remove()};document.body.append(bk);
 try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}});v.srcObject=stream;await v.play();tm=setInterval(async()=>{try{const r=await det.detect(v);if(r[0])open(r[0].rawValue)}catch(e){}},400)}catch(e){toast("Allow camera access, or choose a picture")}
}

/* FILTER PREFERENCES + FILTER BAR + CAMERA STYLES */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
#cam{position:fixed;inset:0;z-index:60;background:#000;color:#fff;overflow:hidden}
#cam>video{position:absolute;inset:auto;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none}
.fc-cv{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#000;touch-action:none}
.fc-top{position:absolute;top:0;left:0;right:0;z-index:5;display:flex;align-items:center;justify-content:space-between;padding:calc(10px + env(safe-area-inset-top)) 10px 10px;background:linear-gradient(#0008,transparent)}
.fc-grp{display:flex;gap:8px}
.fc-b{background:#0006;border:0;color:#fff;width:40px;height:40px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex:none}
.fc-b.on{background:#fff;color:#000}
.fc-grid{position:absolute;inset:0;pointer-events:none;z-index:2;display:none;background:linear-gradient(90deg,transparent 33.2%,#fff6 33.3%,transparent 33.5%,transparent 66.5%,#fff6 66.6%,transparent 66.8%),linear-gradient(transparent 33.2%,#fff6 33.3%,transparent 33.5%,transparent 66.5%,#fff6 66.6%,transparent 66.8%)}
.fc-bot{position:absolute;left:0;right:0;bottom:0;z-index:5;padding-bottom:calc(10px + env(safe-area-inset-bottom));background:linear-gradient(transparent,#000b 35%)}
.fc-bar{display:flex;align-items:center;justify-content:space-around;padding:6px 20px 2px}
.fc-sh{width:74px;height:74px;border-radius:50%;border:5px solid #fff;background:transparent;position:relative;touch-action:none;flex:none}
.fc-sh::after{content:"";position:absolute;inset:5px;border-radius:50%;background:#fff;transition:.2s}
.fc-sh.rec::after{background:#ff3b30;border-radius:10px;inset:20px}
.fc-hint{text-align:center;font-size:13px;padding:2px 0 0;text-shadow:0 1px 3px #000;min-height:18px}
.fc-modes{display:flex;justify-content:center;gap:22px;padding:4px 0 0}
.fc-modes button{background:none;border:0;color:#fff9;font-weight:700;font-size:13px;letter-spacing:1px}
.fc-modes button.on{color:#fff}
.fc-cd{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:120px;font-weight:800;z-index:6;text-shadow:0 2px 24px #000;pointer-events:none}
.fc-sf{position:absolute;inset:0;border:56px solid #fff;z-index:4;pointer-events:none}
.fc-nocam{position:absolute;left:20px;right:20px;top:26%;z-index:7;display:flex;flex-direction:column;gap:10px;background:#000c;padding:18px;border-radius:18px;text-align:center}
`}));
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.fc-strip{width:100%}
.fc-chips{display:flex;gap:6px;overflow-x:auto;padding:2px 12px 0;scrollbar-width:none}
.fc-chip{flex:none;background:#0007;color:#fff;border:0;border-radius:14px;padding:6px 12px;font-size:12px;font-weight:600;white-space:nowrap;display:inline-flex;align-items:center;gap:4px}
.fc-chip.on{background:#fff;color:#000}
.fc-row{display:flex;gap:10px;overflow-x:auto;padding:8px 12px 4px;scrollbar-width:none;scroll-snap-type:x proximity}
.fc-it{flex:none;width:64px;text-align:center;font-size:10px;color:#fff;opacity:.85;scroll-snap-align:center}
.fc-th{width:58px;height:58px;border-radius:50%;border:2px solid #fff5;display:block;margin:0 auto 3px;transition:transform .15s}
.fc-it.on{opacity:1}.fc-it.on .fc-th{border-color:#fff;transform:scale(1.15)}
.fc-modal{position:fixed;inset:0;z-index:95;background:#000a;display:flex;align-items:center;justify-content:center;padding:24px}
.fc-card{background:var(--bg,#111);color:var(--tx,#fff);border-radius:20px;padding:20px;width:100%;max-width:340px;display:flex;flex-direction:column;gap:10px;text-align:center}
.fc-card .btn{margin:0}
`}));
const FP={
 gender:()=>localStorage.getItem("fgender")||"",
 setGender:g=>localStorage.setItem("fgender",g),
 fav:()=>ls.get("ffav",[]),
 isFav:id=>FP.fav().includes(id),
 toggleFav:id=>{const a=FP.fav(),i=a.indexOf(id);if(i>=0)a.splice(i,1);else a.push(id);ls.set("ffav",a);return i<0},
 use:()=>ls.get("fuse",{}),
 bump:id=>{if(!id||id==="normal")return;const u=FP.use();u[id]=(u[id]||0)+1;ls.set("fuse",u)}
};
function filterList(cat){
 const g=FP.gender(),fav=FP.fav(),use=FP.use(),rest=FILTERS.filter(f=>f.id!=="normal"),N=FBY.normal;
 if(cat==="fav")return [N].concat(fav.map(i=>FBY[i]).filter(Boolean));
 if(cat==="m")return [N].concat(rest.filter(f=>f.g==="m"));
 if(cat==="f")return [N].concat(rest.filter(f=>f.g==="f"));
 if(cat==="fun")return [N].concat(rest.filter(f=>f.g==="u"));
 if(cat==="all")return FILTERS.slice();
 const score=f=>(fav.includes(f.id)?1000:0)+(use[f.id]||0)*10+((g==="m"||g==="f")&&f.g===g?5:0)+(f.g==="u"?1:0);
 return [N].concat(rest.slice().sort((a,b)=>score(b)-score(a)));
}
function askStyle(done){
 const set=g=>{FP.setGender(g);localStorage.setItem("fasked","1");m.remove();done&&done()};
 const m=h("div",{class:"fc-modal"},h("div",{class:"fc-card"},h("b",{style:"font-size:18px"},"Which filter style first?"),h("div",{style:"opacity:.7;font-size:14px"},"We will show these first. You can use every filter and switch any time."),
  h("button",{class:"btn",onclick:()=>set("m")},"♂ Male styles"),h("button",{class:"btn",onclick:()=>set("f")},"♀ Female styles"),h("button",{class:"btn o",onclick:()=>set("x")},"✨ Mix of both")));
 document.body.append(m);
}
/* opts: src() -> element used for thumbnails, cur() -> current filter, pick(f) */
function filterStrip(opts){
 let cat=ls.get("fcat","foryou");
 const chips=h("div",{class:"fc-chips"}),row=h("div",{class:"fc-row"}),el=h("div",{class:"fc-strip"},chips,row);
 const cats=[["foryou","For you"],["fav","★ Favourites"],["m","♂ Male"],["f","♀ Female"],["fun","Fun"],["all","All"]];
 const mark=()=>{[...row.children].forEach(it=>it.classList.toggle("on",!!it._f&&it._f.id===opts.cur().id));const on=row.querySelector(".on");if(on&&on.scrollIntoView)on.scrollIntoView({inline:"center",block:"nearest",behavior:"smooth"})};
 const favBtn=h("button",{class:"fc-chip",onclick:()=>{const f=opts.cur();if(f.id==="normal")return toast("Pick a filter first");const on=FP.toggleFav(f.id);toast(on?"Added to favourites":"Removed from favourites");draw()}});
 function draw(){
  chips.replaceChildren(...cats.map(([k,t])=>h("button",{class:"fc-chip"+(k===cat?" on":""),onclick:()=>{cat=k;ls.set("fcat",k);draw()}},t)),favBtn);
  favBtn.replaceChildren(ic("heart",14,FP.isFav(opts.cur().id)),FP.isFav(opts.cur().id)?"Saved":"Save");
  const list=filterList(cat),s=opts.src();row.replaceChildren();
  if(cat==="fav"&&list.length===1)row.append(h("div",{style:"color:#fff;font-size:13px;padding:14px 4px;opacity:.8"},"No favourites yet. Pick a filter and tap Save."));
  list.forEach(f=>{
   const c=document.createElement("canvas");c.width=c.height=96;c.className="fc-th";
   try{if(s)fdraw(c.getContext("2d"),s,96,96,f,1,1)}catch(e){}
   const it=h("div",{class:"fc-it",onclick:()=>{hap(6);opts.pick(f);mark();favBtn.replaceChildren(ic("heart",14,FP.isFav(f.id)),FP.isFav(f.id)?"Saved":"Save")}},c,h("small",{},f.n));
   it._f=f;row.append(it);
  });
  mark();
 }
 return{el,draw,mark};
}

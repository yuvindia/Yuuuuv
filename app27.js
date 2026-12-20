/* INSTAGRAM-STYLE FLOATING BAR, SLIDING PAGES, HOME MENU AND FAVORITES */
IC.chevd='<path d="M6 9l6 6 6-6"/>';
if(!IC.star)IC.star='<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>';
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
#app>nav{position:fixed;left:12px;right:12px;bottom:calc(10px + env(safe-area-inset-bottom));max-width:536px;margin:0 auto;z-index:30;padding:6px;gap:2px;border:.5px solid var(--line);border-radius:34px;background:var(--card);background:color-mix(in srgb,var(--card) 80%,transparent);-webkit-backdrop-filter:blur(26px) saturate(180%);backdrop-filter:blur(26px) saturate(180%);box-shadow:0 10px 34px #0007;transition:transform .34s cubic-bezier(.2,.8,.2,1),opacity .25s}
#app>nav.hid{transform:translateY(135%);opacity:0;pointer-events:none}
#app>nav button{border-radius:28px;padding:11px 0;transition:background .25s,transform .15s}
#app>nav button.on{background:var(--line)}
.navav{width:30px;height:30px;font-size:13px}
#app>nav button.on .navav{box-shadow:0 0 0 2px var(--tx)}
#v .scr{padding-bottom:calc(100px + env(safe-area-inset-bottom))!important}
#v>header{position:relative;z-index:3;transition:margin-top .3s cubic-bezier(.2,.8,.2,1),opacity .2s}
#v>header.hid{opacity:0}
.rwrap .reel .side{bottom:128px!important}
.rwrap .reel .info{bottom:100px!important}
.rwrap .rbar2{bottom:84px!important}
.hhd{gap:0}
.hdw{flex:1;display:flex;justify-content:center}
.hdt{background:none;border:0;color:var(--tx);display:inline-flex;align-items:center;gap:4px;padding:4px 8px}
.bk.hm{background:#0000;align-items:flex-start;justify-content:center}
.hmc{margin-top:calc(56px + env(safe-area-inset-top));width:252px;background:var(--card);border:.5px solid var(--line);border-radius:26px;padding:8px;box-shadow:0 16px 48px #000a;animation:hmI .22s cubic-bezier(.2,.9,.3,1.1) both}
@keyframes hmI{from{opacity:0;transform:translateY(-8px) scale(.96)}to{opacity:1;transform:none}}
.hmi{display:flex;align-items:center;gap:14px;padding:15px 14px;font-size:17px;font-weight:600;border-radius:18px;background:none;border:0;color:var(--tx);width:100%;text-align:left}
.hmi.on{background:var(--line)}
`}));
(function(){
 const BACK='path[d="M15 5l-7 7 7 7"]',ORDER=["home","fliq","spark","search","profile"];
 let hidden=false;
 const nav=()=>document.querySelector("#app>nav");
 /* 1. floating bar: your photo as the last icon */
 const rc=Element.prototype.replaceChildren;
 Element.prototype.replaceChildren=function(...a){
  rc.apply(this,a);
  try{
   if(this.id==="app"){hidden=false;const n=this.querySelector(":scope>nav");if(n&&n.lastElementChild){const x=av(prof,"mini");x.classList.add("navav");n.lastElementChild.replaceChildren(x)}}
   else if(this.id==="v"&&hidden){hidden=false;const n=nav();if(n)n.classList.remove("hid")}
  }catch(e){}
 };
 /* 2. bars slide away when you scroll down, come back when you scroll up */
 const setHidden=v=>{
  if(v===hidden)return;hidden=v;
  const n=nav(),hd=document.querySelector("#v>header");
  if(n)n.classList.toggle("hid",v);
  if(hd&&!hd.querySelector(BACK)){hd.style.marginTop=v?"-"+hd.offsetHeight+"px":"0";hd.classList.toggle("hid",v)}
 };
 document.addEventListener("scroll",e=>{
  const t=e.target;if(!t||!t.classList||!t.classList.contains("scr"))return;
  const y=t.scrollTop,d=y-(t._ly||0);t._ly=y;
  if(y<40)setHidden(false);else if(d>12)setHidden(true);else if(d<-12)setHidden(false);
 },true);
 /* 3. swipe left or right to slide between pages */
 let sx=0,sy=0,st=0,ok=false;
 const go=(k,dir)=>{tab=k;main();const v=document.getElementById("v");if(v){v.className="";void v.offsetWidth;v.className=dir>0?"pgn":"pgb"}};
 document.addEventListener("touchstart",e=>{
  const t=e.touches[0];sx=t.clientX;sy=t.clientY;st=Date.now();
  ok=e.touches.length===1&&!!nav()&&!document.querySelector(".bk,#ov,#cam,#pv,#rv,#call,.fe-bk,.fc-modal")&&!document.querySelector("#app header "+BACK)&&!e.target.closest(".stories,.fc-row,.fc-chips,input,textarea,.sheet");
 },{passive:true});
 document.addEventListener("touchend",e=>{
  if(!ok)return;ok=false;
  const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;
  if(Math.abs(dx)<90||Math.abs(dy)>Math.abs(dx)*.5||Date.now()-st>600)return;
  const i=ORDER.indexOf(tab);if(i<0)return;
  const n=dx<0?i+1:i-1;if(n<0||n>=ORDER.length)return;
  go(ORDER[n],dx<0?1:-1);
 },{passive:true});
 /* 4. home: "yuuuuv v" menu with For you / Following / Favorites */
 const HMT=[["for","For you","home"],["fol","Following","user"],["fav","Favorites","star"]];
 homeView=function(){
  if(!HMT.some(x=>x[0]===homeTab))homeTab="for";
  const fd=h("div",{id:"fd"}),stories=h("div",{class:"stories"});
  const dm=h("button",{class:"ib rel",onclick:()=>{tab="chats";main()}},ic("send"));
  const openMenu=()=>{
   const bk=h("div",{class:"bk hm",onclick:e=>{if(e.target===bk)bk.remove()}},h("div",{class:"hmc"},...HMT.map(([k,t,i])=>h("button",{class:"hmi"+(homeTab===k?" on":""),onclick:()=>{homeTab=k;ls.set("htab",k);bk.remove();homeView()}},ic(i,24),t))));
   document.body.append(bk);
  };
  const title=h("button",{class:"hdt",onclick:openMenu},lg("yuuuuv"),ic("chevd",18));
  const sc=h("div",{class:"scr"},stories,fd);
  show(h("header",{class:"hhd"},ib("plus",createMenu),h("div",{class:"hdw"},title),ib("heart",activityView),dm),sc);
  const c=ls.get("feed_"+homeTab);
  if(c)renderFeed(fd,c);else fd.append(skel(3));
  const load=()=>Promise.all([loadStories(stories),loadFeed(fd)]);
  spin(sc,true);load().then(()=>spin(sc,false),()=>spin(sc,false));pull(sc,load);
  sb.from("messages").select("id",{count:"exact",head:true}).eq("receiver",me.id).is("seen_at",null).then(r=>{if(r.count>0)dm.append(h("span",{class:"ud"}))});
 };
 const _ff=fetchFeed;
 fetchFeed=async function(kind){
  if(kind!=="fav")return _ff(kind);
  const favs=ls.get("favacc",[]);let d={ps:[],lk:[],cm:[]};
  if(favs.length){
   const r0=await sb.from("posts").select(SQ).in("owner",favs).order("created_at",{ascending:false}).limit(30);
   if(r0.error)throw r0.error;
   const ps=r0.data||[],pid=ps.map(p=>p.id);let lk=[],cm=[];
   if(pid.length){const r=await Promise.all([sb.from("post_likes").select("post_id,user_id").in("post_id",pid),sb.from("comments").select("post_id").in("post_id",pid)]);lk=r[0].data||[];cm=r[1].data||[]}
   d={ps,lk,cm};
  }
  ls.set("feed_fav",d);return d;
 };
 const _rf=renderFeed;
 renderFeed=function(box,d){
  _rf(box,d);
  if(homeTab==="fav"&&!(d.ps||[]).filter(p=>!myBlocks.has(p.owner)).length)box.replaceChildren(h("div",{class:"empty"},"No favourites yet. Open a profile and tap the star to add it here."));
 };
 /* 5. star button on other people's profiles */
 const _pv=profileView;
 profileView=async function(uid,back){
  const r=await _pv(uid,back);
  try{
   const hd=document.querySelector("#app header");
   if(uid!==me.id&&hd&&!hd.querySelector(".favb")){
    const b=h("button",{class:"ib favb"}),paint=()=>b.replaceChildren(ic("star",22,ls.get("favacc",[]).includes(uid)));
    b.onclick=()=>{const a=ls.get("favacc",[]),i=a.indexOf(uid);if(i>=0){a.splice(i,1);toast("Removed from favourites")}else{a.push(uid);toast("Added to favourites")}ls.set("favacc",a);ls.set("feed_fav",null);paint()};
    paint();hd.append(b);
   }
  }catch(e){}
  return r;
 };
})();

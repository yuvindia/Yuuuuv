/* REPORT, POST / PROFILE / FLIQ MENUS, SWIPE BETWEEN PROFILE TABS */
const REASONS=["It's spam","Nudity or sexual activity","Hate speech or symbols","Violence or dangerous organizations","Bullying or harassment","False information","Scam or fraud","Suicide or self-injury","Selling or promoting restricted items","Intellectual property violation","Something else"];
const _pcache={};
async function getProf(uid){const c=_pcache[uid];if(c&&Date.now()-c.t<30000)return c.p;const r=await sb.from("profiles").select("*").eq("id",uid).maybeSingle();_pcache[uid]={t:Date.now(),p:r.data};return r.data}
function reportSheet(kind,id,ownerId,uname){
 let bk;
 const reasons=()=>{if(bk)bk.remove();bk=sheet(h("b",{class:"st1"},"Report"),h("div",{class:"ago"},"Why are you reporting this?"),...REASONS.map(r=>h("div",{class:"sr",onclick:()=>details(r)},h("div",{class:"grow"},r),ic("chev",18))))};
 const details=r=>{bk.remove();const ta=h("textarea",{placeholder:"Add details (optional)",maxlength:"500"});bk=sheet(h("b",{class:"st1"},r),ta,h("button",{class:"btn",onclick:async()=>{
  const {error}=await sb.from("reports").insert({kind,target_id:String(id),target_owner:ownerId||null,reason:r,details:ta.value.trim()||null});
  bk.remove();
  if(error&&error.code!=="23505")return toast(/relation|exist|schema/i.test(error.message)?"Run the new SQL in Supabase first":error.message);
  done(!!error);
 }},"Submit report"))};
 const done=dup=>{bk=sheet(h("b",{class:"st1"},dup?"You already reported this":"Thanks for letting us know"),h("div",{class:"ago"},"Your report is private. We will review it."),ownerId&&ownerId!==me.id&&!myBlocks.has(ownerId)?h("button",{class:"btn o",onclick:async()=>{bk.remove();await toggleBlock({id:ownerId,username:uname||"user"})}},"Block @"+(uname||"user")):null,h("button",{class:"btn",onclick:()=>bk.remove()},"Close"))};
 reasons();
}
const mrow=(icon,text,fn,color)=>h("div",{class:"sr",style:color?"color:"+color:"",onclick:fn},ic(icon,20),h("div",{class:"grow",style:"margin-left:12px"},text));
const favToggle=(uid,bk)=>{const a=ls.get("favacc",[]),i=a.indexOf(uid);if(i>=0)a.splice(i,1);else a.push(uid);ls.set("favacc",a);ls.set("feed_fav",null);toast(i>=0?"Removed from favorites":"Added to favorites");bk.remove()};
function postMenu(p){
 const pr=p.profiles||{username:"user"},link=location.origin+location.pathname+"#post="+p.id,isF=ls.get("favacc",[]).includes(p.owner);
 const bk=sheet(h("b",{class:"st1"},"Post options"),
  mrow("flag","Report",()=>{bk.remove();reportSheet("post",p.id,p.owner,pr.username)},"#ff3b30"),
  mrow("shield","Block @"+pr.username,()=>{bk.remove();toggleBlock({id:p.owner,username:pr.username})}),
  mrow("copy","Copy link",()=>{bk.remove();copyText(link)}),
  mrow("star",isF?"Remove from favorites":"Add to favorites",()=>favToggle(p.owner,bk)),
  mrow("send","Share to chat",()=>{bk.remove();shareSheet("post",p)}));
}
function fliqMenu(f){
 const pr=f.profiles||{username:"user"},link=location.origin+location.pathname+"#fliq="+f.id;
 const bk=sheet(h("b",{class:"st1"},"FLIQ options"),
  mrow("flag","Report",()=>{bk.remove();reportSheet("fliq",f.id,f.owner,pr.username)},"#ff3b30"),
  mrow("shield","Block @"+pr.username,()=>{bk.remove();toggleBlock({id:f.owner,username:pr.username})}),
  mrow("copy","Copy link",()=>{bk.remove();copyText(link)}));
}
function profileMenu(p){
 const link=profileLink(p.id),isF=ls.get("favacc",[]).includes(p.id);
 const bk=sheet(h("b",{class:"st1"},"@"+p.username),
  mrow("flag","Report",()=>{bk.remove();reportSheet("profile",p.id,p.id,p.username)},"#ff3b30"),
  mrow("shield",myBlocks.has(p.id)?"Unblock":"Block",()=>{bk.remove();toggleBlock(p)}),
  mrow("star",isF?"Remove from favorites":"Add to favorites",()=>favToggle(p.id,bk)),
  mrow("copy","Copy profile link",()=>{bk.remove();copyText(link)}),
  mrow("send","Share this profile",()=>{bk.remove();navigator.share?navigator.share({title:"@"+p.username+" on yuuuuv",url:link}).catch(()=>{}):copyText(link)}));
}
/* three-dot button on other people's posts and FLIQs */
const _cardR=card;
card=function(p,lk,cm){
 const el=_cardR(p,lk,cm);
 try{if(p.owner!==me.id){const top=el.querySelector(".top");if(top&&!top.querySelector(".pmore"))top.append(h("button",{class:"ib pmore",onclick:()=>postMenu(p)},ic("more",20)))}}catch(e){}
 return el;
};
const _fliqItemR=fliqItem;
fliqItem=function(f,lk,cm,H){
 const el=_fliqItemR(f,lk,cm,H);
 try{if(f.owner!==me.id){const side=el.querySelector(".side");if(side)side.append(h("button",{class:"rb",onclick:()=>fliqMenu(f)},ic("more",30)))}}catch(e){}
 return el;
};
/* profile: menu button, Share profile -> QR page */
const _pvR=profileView;
profileView=async function(uid,back){
 const r=await _pvR(uid,back);
 try{
  const body=document.querySelector("#v .scr");if(!body)return r;
  if(uid!==me.id){const mb=body.querySelector(".pbtns .sq1");if(mb){const p=await getProf(uid);if(p)mb.onclick=()=>profileMenu(p)}}
  else{const sb2=[...body.querySelectorAll(".pbtns button")].find(b=>b.textContent==="Share profile");if(sb2)sb2.onclick=()=>qrPage()}
  const tabs=body.querySelector(".ptabs");if(tabs){tabs.classList.add("pswipe");if(tabs.nextElementSibling)tabs.nextElementSibling.classList.add("pswipe")}
 }catch(e){}
 return r;
};
/* swipe left/right on a profile to move between Posts, FLIQs and Sparks */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:"@keyframes swL{from{opacity:.2;transform:translateX(40px)}to{opacity:1;transform:none}}@keyframes swR{from{opacity:.2;transform:translateX(-40px)}to{opacity:1;transform:none}}"}));
(function(){
 const _cl=Element.prototype.closest,SEL=".stories,.fc-row,.fc-chips,input,textarea,.sheet";
 Element.prototype.closest=function(s){return _cl.call(this,s===SEL?s+",.pswipe":s)};
 let sx=0,sy=0,st=0,on=false;
 document.addEventListener("touchstart",e=>{const t=e.touches[0];sx=t.clientX;sy=t.clientY;st=Date.now();on=e.touches.length===1&&!!_cl.call(e.target,".pswipe")&&!document.querySelector(".bk,#ov,#cam,#pv,#rv,#call")},{passive:true});
 document.addEventListener("touchend",e=>{
  if(!on)return;on=false;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;
  if(Math.abs(dx)<70||Math.abs(dy)>Math.abs(dx)*.6||Date.now()-st>700)return;
  const tabs=[...document.querySelectorAll(".ptabs .pt")],i=tabs.findIndex(x=>x.classList.contains("on")),n=dx<0?i+1:i-1;
  if(i<0||n<0||n>=tabs.length)return;
  tabs[n].click();const c=document.querySelector(".ptabs").nextElementSibling;
  if(c){c.style.animation="none";void c.offsetWidth;c.style.animation=(dx<0?"swL":"swR")+" .3s cubic-bezier(.2,.8,.2,1) both"}
 },{passive:true});
})();

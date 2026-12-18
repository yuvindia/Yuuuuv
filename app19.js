/* SOFT MOTION + RELIABLE PHONE BACK BUTTON */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:"html,.scr{scroll-behavior:smooth}#v.pgf>*{animation:pgF .28s cubic-bezier(.2,.8,.2,1) both}#v.pgn>*{animation:pgN .32s cubic-bezier(.2,.8,.2,1) both}#v.pgb>*{animation:pgB .32s cubic-bezier(.2,.8,.2,1) both}@keyframes pgF{from{opacity:0;transform:translateY(10px) scale(.992)}to{opacity:1;transform:none}}@keyframes pgN{from{opacity:0;transform:translateX(30px)}to{opacity:1;transform:none}}@keyframes pgB{from{opacity:0;transform:translateX(-30px)}to{opacity:1;transform:none}}.ib.liked svg{animation:lkp .38s cubic-bezier(.3,1.6,.5,1)}@keyframes lkp{0%{transform:scale(.6)}60%{transform:scale(1.3)}100%{transform:scale(1)}}.row:active,.sr:active{background:var(--card)}.tile,.btn,.sm,.cia{transition:transform .15s cubic-bezier(.3,1.5,.5,1)}.tile:active{transform:scale(.97)}"}));
(function(){
 const BACK='path[d="M15 5l-7 7 7 7"]',rc=Element.prototype.replaceChildren;
 const anim=v=>{
  const hasBack=!!v.querySelector("header button "+BACK);
  const cls=window.__back?"pgb":hasBack?"pgn":"pgf";window.__back=0;
  v.classList.remove("pgf","pgn","pgb");void v.offsetWidth;v.classList.add(cls);
 };
 Element.prototype.replaceChildren=function(...a){
  rc.apply(this,a);
  try{if(this.id==="v")anim(this);else if(this.id==="app"){const v=this.querySelector("#v");if(v)anim(v)}}catch(e){}
 };
 document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("button");if(b&&b.querySelector(BACK)){window.__back=1;setTimeout(()=>{window.__back=0},700)}},true);
})();
/* Chrome skips history entries that were not created by a tap, so create many of them during taps */
(function(){
 const ps=history.pushState.bind(history);
 history.pushState=function(s,t,u){if(s&&s.app===2)return;return ps(s,t,u)};
 let buf=0,seq=0;
 const fill=()=>{if(buf>=6)return;try{for(let i=0;i<14;i++)ps({app:3,i:++seq},"");buf+=14}catch(e){}};
 ["pointerup","touchend","click"].forEach(ev=>document.addEventListener(ev,fill,true));
 window.addEventListener("popstate",()=>{buf=Math.max(0,buf-1)});
})();

/* PHONE BACK BUTTON + CIRCLE LOADER */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:".pg{font-size:0!important;width:26px;height:26px;border:3px solid var(--line);border-top-color:var(--tx);border-radius:50%;display:inline-block;letter-spacing:0}.pg.spin{animation:spinr .8s linear infinite}.sk{display:none}.sk:first-child{display:block;width:30px;height:30px;margin:44px auto;border-radius:50%;border:3px solid var(--line);border-top-color:var(--tx);background:none;animation:spinr .8s linear infinite}"}));
viewStories=function viewStories(arr,i=0){
 const g=arr[i],pr=g.profiles||{username:"user"},vid=isVid(g.media_url);
 let t=null;
 const go=n=>{clearTimeout(t);o.remove();if(n>=0&&n<arr.length)viewStories(arr,n)};
 const bars=h("div",{class:"sbars"},...arr.map((x,k)=>h("div",{class:"sbar"+(k<i?" done":k===i&&!vid?" run":"")})));
 const media=vid?h("video",{src:g.media_url,autoplay:"",playsinline:""}):h("img",{src:g.media_url});
 const o=h("div",{id:"ov"},media,bars,h("div",{class:"ovt"},av(pr,"mini"),h("b",{},pr.username),h("span",{class:"ago"}," "+ago(g.created_at))),h("button",{class:"ovx",onclick:()=>go(-1)},ic("close")),
  h("div",{class:"tl",onclick:()=>go(i-1)}),h("div",{class:"tr",onclick:()=>go(i+1)}));
 o._close=()=>{clearTimeout(t);o.remove()};
 document.body.append(o);
 if(vid)media.onended=()=>go(i+1);else t=setTimeout(()=>go(i+1),5000);
};
(function(){
 const BACK="M15 5l-7 7 7 7",S={app:2};
 try{history.replaceState({app:1},"");history.pushState(S,"")}catch(e){}
 const keep=()=>{try{history.pushState(S,"")}catch(e){}};
 let last=0;
 window.addEventListener("popstate",()=>{
  const ovs=[...document.querySelectorAll(".bk,#ov,#cam,#pv,#rv")],ov=ovs[ovs.length-1];
  if(ov){
   ov.querySelectorAll("video").forEach(v=>{try{v.pause();if(v.srcObject)v.srcObject.getTracks().forEach(t=>t.stop())}catch(e){}});
   if(ov._close)ov._close();else ov.remove();
   keep();return;
  }
  const bb=[...document.querySelectorAll("#app header button")].find(b=>b.querySelector('path[d="'+BACK+'"]'));
  if(bb){keep();bb.click();return}
  if(me&&tab!=="home"){keep();tab="home";main();return}
  const n=Date.now();
  if(n-last<2200){history.back();return}
  last=n;keep();toast("Press back again to exit");
 });
})();

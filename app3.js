/* COMPOSER */
function composer(k0){let kind=typeof k0==="string"?k0:"post",file=null,url=null,cv="";const r=h("div",{class:"cmp"});document.body.append(r);
 const set=f=>{if(!f)return;file=f;url=URL.createObjectURL(f);d()};
 const d=()=>{const F=kind==="fliq",acc=F?"video/*":"image/*";
  const seg=h("div",{class:"seg"},...[["post","Post"],["story","Story"],["fliq","FLIQ"],["spark","Spark"]].map(([k,t])=>h("button",{class:kind===k?"on":"",onclick:()=>{if(k==="spark"){r.remove();return sparkNew()}kind=k;file=url=null;d()}},t)));
  const c=h("textarea",{placeholder:"Write a caption… #tags @names",maxlength:"500"});c.value=cv;c.oninput=()=>cv=c.value;
  const go=h("button",{class:"btn"},"Share");go.onclick=async()=>{if(!file)return T("Choose a "+(F?"video":"photo")+" first");go.disabled=true;go.textContent="Uploading…";
   try{const u=await up(file),t=cv.trim();const q=kind==="post"?sb.from("posts").insert({owner:me.id,media_url:u,caption:t}):kind==="story"?sb.from("glows").insert({owner:me.id,media_url:u}):sb.from("fliqs").insert({owner:me.id,video_url:u,caption:t});const {error}=await q;if(error)throw error;r.remove();T("Shared");go_(kind==="fliq"?"fliq":"home")}catch(e){T(e.message);go.disabled=false;go.textContent="Share"}};
  r.replaceChildren(h("header",{},btn("✕",()=>r.remove()),h("span",{class:"ttl"},"New "+kind)),h("div",{class:"pad scr"},seg,h("div",{class:"prev"},url?(F?h("video",{src:url,controls:"",playsinline:""}):h("img",{src:url})):h("span",{class:"mu"},"Add a "+(F?"video":"photo"))),h("div",{class:"pr"},h("button",{class:"btn o",onclick:async()=>set(await pick(acc))},"🖼 Gallery"),h("button",{class:"btn o",onclick:async()=>set(await pick(acc,1))},"📷 Camera")),h("div",{style:"height:10px"}),kind==="story"?null:c,go))};d()}

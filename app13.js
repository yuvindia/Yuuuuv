/* AUTH + MAIN + START */
sb.auth.onAuthStateChange((e,s)=>{
 if(e==="PASSWORD_RECOVERY"){recovering=true;return recoverView()}
 if(recovering)return;
 if(!s){me=null;return authView()}
 if(me&&me.id===s.user.id)return;
 me=s.user;
 setTimeout(async()=>{
  try{
   const cp=ls.get("prof_"+me.id);
   if(cp){
    prof=cp;myFollowing=new Set(ls.get("fol_"+me.id,[]));main();boot();
    loadProf().then(()=>ls.set("prof_"+me.id,prof)).catch(()=>{});
    loadFollowing().then(()=>ls.set("fol_"+me.id,[...myFollowing])).catch(()=>{});
    loadBlocks();loadSaves();return;
   }
   await loadProf();ls.set("prof_"+me.id,prof);
   await loadFollowing();ls.set("fol_"+me.id,[...myFollowing]);
   loadBlocks();loadSaves();main();boot();
  }catch(err){authView("Could not load: "+(err.message||err))}
 },0);
});
async function loadProf(){
 let {data,error}=await sb.from("profiles").select("*").eq("id",me.id).maybeSingle();
 if(error)throw error;
 if(!data){const name=localStorage.getItem("pending")||("user"+Math.random().toString(36).slice(2,7));const r=await sb.from("profiles").insert({id:me.id,username:name}).select().single();if(r.error)throw r.error;data=r.data}
 prof=data;
}
function recoverView(){
 const p=h("input",{type:"password",placeholder:"New password (6+ characters)"});
 app.replaceChildren(tbar("New password"),h("div",{class:"pad"},p,h("button",{class:"btn",onclick:async()=>{const {error}=await sb.auth.updateUser({password:p.value});if(error)return toast(error.message);location.href=location.pathname}},"Save password")));
}
function authView(msg=""){
 leave();
 const u=h("input",{placeholder:"Username (new accounts)"}),e=h("input",{type:"email",placeholder:"Email"}),p=h("input",{type:"password",placeholder:"Password (6+ characters)"});
 app.replaceChildren(h("div",{class:"pad auth"},h("div",{class:"biglogo"},"yuuuuv"),h("div",{class:"tag"},"Chat, stories, FLIQ and Sparks with your friends"),u,e,p,h("div",{class:"err"},msg),
  h("button",{class:"btn",onclick:async()=>{const {error}=await sb.auth.signInWithPassword({email:e.value.trim(),password:p.value});if(error)authView(error.message)}},"Log in"),
  h("button",{class:"btn o",onclick:async()=>{
   const name=u.value.trim().toLowerCase().replace(/[^a-z0-9_]/g,"");
   if(name.length<3)return authView("Username needs 3+ letters/numbers");
   const {data:t}=await sb.from("profiles").select("id").eq("username",name);
   if(t&&t.length)return authView("Username taken");
   localStorage.setItem("pending",name);
   const {data,error}=await sb.auth.signUp({email:e.value.trim(),password:p.value});
   if(error)return authView(error.message);
   if(!data.session)authView("Check your email to confirm, then log in.");
  }},"Create account"),
  h("button",{class:"link",onclick:async()=>{if(!e.value.trim())return authView("Type your email first");const {error}=await sb.auth.resetPasswordForEmail(e.value.trim(),{redirectTo:location.origin+location.pathname});authView(error?error.message:"Reset link sent. Check your email.")}},"Forgot password?")));
}
function main(){
 leave();
 const tabs=[["home","home"],["fliq","fliq"],["spark","bolt"],["search","search"],["profile","user"]];
 app.replaceChildren(h("div",{id:"v"}),h("nav",{},...tabs.map(([k,i])=>h("button",{class:tab===k?"on":"",onclick:()=>{tab=k;main()}},ic(i,tab===k?27:26)))));
 ({home:homeView,fliq:fliqView,spark:sparkView,chats:chatsView,search:searchView,profile:()=>profileView(me.id)})[tab]();
}
const show=(...n)=>$("#v").replaceChildren(...n);
async function prefetch(){try{await Promise.all([fetchFeed("for"),fetchFeed("fol"),loadExplore(h("div",{}))])}catch(e){}}
async function boot(){
 setTimeout(prefetch,1500);
 try{
  const hs=location.hash;let m;
  if(hs){
   if((m=hs.match(/^#post=(\d+)/))){const {data}=await sb.from("posts").select(SQ).eq("id",+m[1]).maybeSingle();if(data)viewPost(data)}
   else if((m=hs.match(/^#fliq=(\d+)/))){const {data}=await sb.from("fliqs").select(SQ).eq("id",+m[1]).maybeSingle();if(data)viewVideo(data)}
   else if((m=hs.match(/^#spark=(\d+)/)))sparkThread(+m[1],main);
   else if((m=hs.match(/^#user=([\w-]+)/)))profileView(m[1],main);
   history.replaceState(null,"",location.pathname+location.search);
  }
  if(/[?&]shared=1/.test(location.search)){
   history.replaceState(null,"",location.pathname);
   const c=await caches.open("yuuuuv-share"),r=await c.match("shared-file");
   if(r){const b=await r.blob();await c.delete("shared-file");sharedFile(new File([b],"shared."+(b.type.startsWith("video")?"webm":"jpg"),{type:b.type}))}
  }
 }catch(e){}
}
window.addEventListener("unhandledrejection",e=>{const m=(e.reason&&e.reason.message)||String(e.reason);toast("Error: "+m)});
window.addEventListener("error",e=>{if(e.message)toast("Error: "+e.message)});

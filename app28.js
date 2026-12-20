/* MULTIPLE ACCOUNTS + SIGN UP WITH NAME */
if(!IC.check)IC.check='<path d="M4 12l5 5L20 7"/>';
if(!IC.chevd)IC.chevd='<path d="M6 9l6 6 6-6"/>';
const ACC={
 get:()=>ls.get("accts",{}),
 set:a=>ls.set("accts",a),
 save(s){if(!s||!s.user)return;const a=ACC.get(),o=a[s.user.id]||{};a[s.user.id]=Object.assign(o,{id:s.user.id,rt:s.refresh_token,at:s.access_token,email:s.user.email});ACC.set(a)},
 meta(){if(!me||!prof||prof.id!==me.id)return;const a=ACC.get();if(!a[me.id])return;Object.assign(a[me.id],{u:prof.username,n:prof.name||"",av:prof.avatar_url||""});ACC.set(a)},
 list:()=>Object.values(ACC.get()),
 remove(id){const a=ACC.get();delete a[id];ACC.set(a)}
};
sb.auth.onAuthStateChange((e,s)=>{if(s)ACC.save(s)});
sb.auth.getSession().then(r=>ACC.save(r.data&&r.data.session)).catch(()=>{});
setInterval(()=>ACC.meta(),3000);
const SBURL="https://ogevzxqoypsroxsqiwhp.supabase.co",SBKEY="sb_publishable_YndHPg3FUb5_fsL2wX_yWw_FI3fUpxf";
async function switchAcc(id){
 const a=ACC.get()[id];if(!a||(me&&me.id===id))return;
 toast("Switching…");
 const {error}=await sb.auth.setSession({access_token:a.at,refresh_token:a.rt});
 if(error){ACC.remove(id);toast("Please log in again");return addAccountView()}
 location.reload();
}
const _signOut=sb.auth.signOut.bind(sb.auth);
sb.auth.signOut=async function(o){
 if(o&&o.scope)return _signOut(o);
 const id=me&&me.id;if(id)ACC.remove(id);
 const next=ACC.list()[0];
 await _signOut();
 if(next)setTimeout(()=>switchAcc(next.id),80);
};
const _loadProf=loadProf;
loadProf=async function(){
 await _loadProf();
 const pn=localStorage.getItem("pending_name");
 if(pn&&!prof.name){const r=await sb.from("profiles").update({name:pn}).eq("id",me.id);if(!r.error)prof.name=pn}
 localStorage.removeItem("pending_name");
};
function accountsSheet(){
 const rows=ACC.list().map(a=>{
  const cur=me&&a.id===me.id,p={username:a.u||"account",avatar_url:a.av||""};
  return h("div",{class:"sr",onclick:()=>{if(!cur){bk.remove();switchAcc(a.id)}}},av(p,"mini"),h("div",{class:"grow",style:"margin-left:12px"},h("b",{},a.u||a.email||"Account"),a.n?h("small",{},a.n):null),cur?ic("check",20):null);
 });
 const bk=sheet(h("b",{class:"st1"},"Accounts"),...rows,h("div",{class:"sr",onclick:()=>{bk.remove();addAccountView()}},h("span",{class:"av mini"},ic("plus",18)),h("div",{class:"grow",style:"margin-left:12px"},"Add account")));
}
function addAccountView(){
 const nm=h("input",{placeholder:"Full name (new accounts only)"}),u=h("input",{placeholder:"Username (new accounts only)"}),e=h("input",{type:"email",placeholder:"Email"}),p=h("input",{type:"password",placeholder:"Password (6+ characters)"}),err=h("div",{class:"err"});
 const tmp=()=>supabase.createClient(SBURL,SBKEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
 const done=async(c,s)=>{
  const r=await c.from("profiles").select("username,name,avatar_url").eq("id",s.user.id).maybeSingle(),d=r.data||{};
  ACC.save(s);const a=ACC.get();Object.assign(a[s.user.id],{u:d.username||localStorage.getItem("pending")||"",n:d.name||"",av:d.avatar_url||""});ACC.set(a);
  switchAcc(s.user.id);
 };
 sub("Add account",h("div",{class:"ago",style:"margin-bottom:10px"},"Log in to another account. You can switch between your accounts any time."),e,p,err,
  h("button",{class:"btn",onclick:async()=>{const c=tmp(),{data,error}=await c.auth.signInWithPassword({email:e.value.trim(),password:p.value});if(error)return err.textContent=error.message;await done(c,data.session)}},"Log in"),
  h("h3",{},"Or create a new account"),nm,u,
  h("button",{class:"btn o",onclick:async()=>{
   const name=u.value.trim().toLowerCase().replace(/[^a-z0-9_]/g,"");
   if(name.length<3)return err.textContent="Username needs 3+ letters or numbers";
   const c=tmp(),t=await c.from("profiles").select("id").eq("username",name);
   if(t.data&&t.data.length)return err.textContent="Username taken";
   localStorage.setItem("pending",name);if(nm.value.trim())localStorage.setItem("pending_name",nm.value.trim());
   const {data,error}=await c.auth.signUp({email:e.value.trim(),password:p.value});
   if(error)return err.textContent=error.message;
   if(!data.session)return err.textContent="Check your email to confirm, then log in here.";
   await done(c,data.session);
  }},"Create account"));
}
authView=function(msg=""){
 leave();
 const nm=h("input",{placeholder:"Full name (new accounts)"}),u=h("input",{placeholder:"Username (new accounts)"}),e=h("input",{type:"email",placeholder:"Email"}),p=h("input",{type:"password",placeholder:"Password (6+ characters)"});
 const saved=ACC.list().map(a=>h("button",{class:"btn o",onclick:()=>switchAcc(a.id)},"Continue as @"+(a.u||a.email||"account")));
 app.replaceChildren(h("div",{class:"pad auth"},h("div",{class:"biglogo"},"yuuuuv"),h("div",{class:"tag"},"Chat, stories, FLIQ and Sparks with your friends"),...saved,saved.length?h("div",{class:"tag"},"or use another account"):null,nm,u,e,p,h("div",{class:"err"},msg),
  h("button",{class:"btn",onclick:async()=>{const {error}=await sb.auth.signInWithPassword({email:e.value.trim(),password:p.value});if(error)authView(error.message)}},"Log in"),
  h("button",{class:"btn o",onclick:async()=>{
   const name=u.value.trim().toLowerCase().replace(/[^a-z0-9_]/g,"");
   if(name.length<3)return authView("Username needs 3+ letters/numbers");
   const {data:t}=await sb.from("profiles").select("id").eq("username",name);
   if(t&&t.length)return authView("Username taken");
   localStorage.setItem("pending",name);if(nm.value.trim())localStorage.setItem("pending_name",nm.value.trim());
   const {data,error}=await sb.auth.signUp({email:e.value.trim(),password:p.value});
   if(error)return authView(error.message);
   if(!data.session)authView("Check your email to confirm, then log in.");
  }},"Create account"),
  h("button",{class:"link",onclick:async()=>{if(!e.value.trim())return authView("Type your email first");const {error}=await sb.auth.resetPasswordForEmail(e.value.trim(),{redirectTo:location.origin+location.pathname});authView(error?error.message:"Reset link sent. Check your email.")}},"Forgot password?")));
};
/* tap your username at the top of your profile to switch accounts */
const _pvA=profileView;
profileView=async function(uid,back){
 const r=await _pvA(uid,back);
 try{if(uid===me.id){const l=document.querySelector("#app header .logo");if(l&&!l.querySelector(".chevd")){const c=ic("chevd",16);c.classList.add("chevd");l.append(c);l.style.alignItems="center";l.style.gap="4px";l.onclick=accountsSheet}}}catch(e){}
 return r;
};

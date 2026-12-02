/* SETTINGS (Instagram style) */
async function listView(title,list,back){
 const box=h("div",{class:"pad"},skel(3));
 show(btop(title,back),box);
 const ps=await profs(list);
 box.replaceChildren(...ps.map(p=>personRow(p,()=>listView(title,list,back))));
 if(!ps.length)box.append(h("div",{class:"empty"},"Nobody yet"));
}
const sub=(title,...k)=>show(btop(title,settingsView),h("div",{class:"scr pad"},...k));
const srow=(i,t,s,fn)=>h("div",{class:"sr",onclick:fn},i?ic(i,22):null,h("div",{class:"grow",style:i?"margin-left:14px":""},t,s?h("small",{},s):null),fn?ic("chev",18):null);
function settingsView(){
 const q=h("input",{placeholder:"Search",class:"sq"});
 const G=(t,...rows)=>({t,rows});
 const groups=[
  G("Your account",srow("user","Edit profile","Photo, username and bio",editProfile),srow("lock","Password and security","Change your password",passPage),srow("badge","Request verification",prof.verified?"Your account is verified":"Get a verified badge",verifyPage)),
  G("How you use yuuuuv",srow("mark","Saved","Posts you saved",savedPage),srow("heart","Activity","Likes, comments and new followers",activityView)),
  G("Who can see your content",srow("shield","Blocked accounts","People you blocked",blockedPage)),
  G("How others can interact with you",srow("send","Messages and activity","Read receipts, activity status, disappearing messages",msgPage)),
  G("Your app and media",srow("moon","Accessibility and display","Dark mode",accessPage)),
  G("More info and support",srow("info","Help","Get help, run diagnostics",helpPage),srow("info","About","Version 7",aboutPage)),
  G("Login",srow("close","Log out","",()=>sb.auth.signOut()),srow("trash","Delete account","Permanently delete your data",deletePage))
 ];
 const wraps=groups.map(g=>({el:h("div",{},h("h3",{},g.t),h("div",{class:"grp"},...g.rows)),g}));
 const card=h("div",{class:"acct",onclick:editProfile},av(prof,"mini"),h("div",{class:"grow"},h("b",{},"@"+prof.username),h("small",{},"Personal details, password and security")),ic("chev",18));
 q.oninput=()=>{const s=q.value.trim().toLowerCase();wraps.forEach(w=>{let any=false;w.g.rows.forEach(r=>{const ok=!s||r.textContent.toLowerCase().includes(s);r.style.display=ok?"":"none";if(ok)any=true});w.el.style.display=any?"":"none"})};
 show(btop("",()=>{tab="profile";main()}),h("div",{class:"scr pad"},h("div",{class:"lt"},"Settings"),q,card,...wraps.map(w=>w.el)));
}
function editProfile(){
 const un=h("input",{value:prof.username||"",placeholder:"Username"}),bio=h("input",{maxlength:"100",placeholder:"Bio",value:prof.bio||""});
 sub("Edit profile",h("div",{style:"text-align:center;margin:10px 0"},av(prof,"xl")),
  h("button",{class:"btn o",onclick:()=>pick(async f=>{try{toast("Uploading…");const url=await upload(f);const {error}=await sb.from("profiles").update({avatar_url:url}).eq("id",me.id);if(error)throw error;prof.avatar_url=url;ls.set("prof_"+me.id,prof);editProfile()}catch(e){toast(e.message)}})},"Change photo"),
  h("h3",{},"Username"),un,h("h3",{},"Bio"),bio,
  h("button",{class:"btn",onclick:async()=>{
   const name=un.value.trim().toLowerCase().replace(/[^a-z0-9_]/g,"");
   if(name.length<3)return toast("Username needs 3+ letters or numbers");
   const {error}=await sb.from("profiles").update({username:name,bio:bio.value.trim()}).eq("id",me.id);
   if(error)return toast(error.code==="23505"?"Username taken":error.message);
   prof.username=name;prof.bio=bio.value.trim();ls.set("prof_"+me.id,prof);toast("Saved");settingsView();
  }},"Save"));
}
function passPage(){
 const a=h("input",{type:"password",placeholder:"New password"}),b=h("input",{type:"password",placeholder:"Confirm new password"});
 sub("Password and security",a,b,h("button",{class:"btn",onclick:async()=>{
  if(a.value.length<6)return toast("Password needs 6+ characters");
  if(a.value!==b.value)return toast("Passwords do not match");
  const {error}=await sb.auth.updateUser({password:a.value});
  if(error)return toast(error.message);
  toast("Password changed");settingsView();
 }},"Change password"));
}
function tgl(label,key,inv){
 const on=()=>inv?localStorage.getItem(key)!=="1":localStorage.getItem(key)==="1";
 const sw=h("div",{class:"sw"+(on()?" on":"")},h("i",{}));
 const row=h("div",{class:"sr",onclick:()=>{const nv=!on();localStorage.setItem(key,inv?(nv?"0":"1"):(nv?"1":"0"));sw.className="sw"+(on()?" on":"")}},h("div",{class:"grow"},label),sw);
 return row;
}
function msgPage(){
 const keep=h("select",{onchange:async e=>{prof.keep_ms=+e.target.value;ls.set("prof_"+me.id,prof);await sb.from("profiles").update({keep_ms:prof.keep_ms}).eq("id",me.id);toast("Saved")}},...Object.entries(KEEP).map(([v,t])=>{const o=h("option",{value:v},t);if(String(prof.keep_ms||0)===v)o.selected=true;return o}));
 sub("Messages and activity",h("h3",{},"Privacy"),h("div",{class:"grp"},tgl("Show activity status","noactive",true),tgl("Read receipts","noreceipt",true)),h("h3",{},"Disappearing messages"),keep,h("div",{class:"ago"},"Messages you send are deleted after this time. Change your chat colour inside any chat."));
}
function accessPage(){
 const theme=localStorage.getItem("theme")||"system";
 sub("Accessibility",h("h3",{},"Dark mode"),h("div",{class:"seg"},...[["light","Off"],["dark","On"],["system","System"]].map(([k,t])=>h("button",{class:theme===k?"on":"",onclick:()=>{localStorage.setItem("theme",k);applyTheme();accessPage()}},t))));
}
function helpPage(){
 sub("Help",h("div",{class:"grp"},srow("info","Run diagnostics","Check that everything is set up",diagPage),srow("info","Report a problem","Message @yuvindia on yuuuuv")),h("div",{class:"grp"},srow("info","Community guidelines","Be kind. No spam, hate or harassment."),srow("info","Verification","Request it from Settings, then wait for review")));
}
function aboutPage(){
 sub("About",srow("info","yuuuuv","Version 7"),srow("user","Made by","yuvindia"),srow("bolt","Features","Posts, stories, FLIQ, Sparks, messages and streaks"));
}
function deletePage(){
 sub("Delete account",h("div",{class:"ago",style:"margin-bottom:14px"},"This permanently deletes your profile, posts, messages and followers. It cannot be undone."),
  h("button",{class:"btn",onclick:async()=>{
   if(!confirm("Delete your account permanently?"))return;
   const {error}=await sb.rpc("delete_me");
   if(error)return toast(error.message);
   await sb.auth.signOut();
  }},"Delete my account"));
}

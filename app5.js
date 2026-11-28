/* SETTINGS (Instagram style) */
async function listView(title,list,back){
 const box=h("div",{class:"pad"},skel(3));
 show(btop(title,back),box);
 const ps=await profs(list);
 box.replaceChildren(...ps.map(p=>personRow(p,()=>listView(title,list,back))));
 if(!ps.length)box.append(h("div",{class:"empty"},"Nobody yet"));
}
const sub=(title,...k)=>show(btop(title,settingsView),h("div",{class:"scr pad"},...k));
const srow=(t,s,fn)=>h("div",{class:"sr",onclick:fn},h("div",{class:"grow"},t,s?h("small",{},s):null),fn?ic("chev",20):null);
function settingsView(){
 show(btop("Settings and activity",()=>{tab="profile";main()}),h("div",{class:"scr pad"},
  h("h3",{},"Your account"),srow("Edit profile","Photo, username and bio",editProfile),srow("Password and security","Change your password",passPage),
  h("h3",{},"Verification"),srow("Request verification",prof.verified?"Verified":"Get a verified badge",verifyPage),
  h("h3",{},"How others can interact with you"),srow("Messages","Disappearing messages",msgPage),
  h("h3",{},"Your app and media"),srow("Appearance","Dark, light or system",themePage),srow("Chat colour","Message bubble colour",colorPage),
  h("h3",{},"More info and support"),srow("About yuuuuv","Version 5",aboutPage),
  h("h3",{},"Login"),srow("Log out","",()=>sb.auth.signOut()),srow("Delete account","Permanently delete your data",deletePage)));
}
function editProfile(){
 const un=h("input",{value:prof.username||"",placeholder:"Username"}),bio=h("input",{maxlength:"100",placeholder:"Bio",value:prof.bio||""});
 sub("Edit profile",h("div",{style:"text-align:center;margin:10px 0"},av(prof,"xl")),
  h("button",{class:"btn o",onclick:()=>pick(async f=>{try{toast("Uploading…");const url=await upload(f);const {error}=await sb.from("profiles").update({avatar_url:url}).eq("id",me.id);if(error)throw error;prof.avatar_url=url;editProfile()}catch(e){toast(e.message)}})},"Change photo"),
  h("h3",{},"Username"),un,h("h3",{},"Bio"),bio,
  h("button",{class:"btn",onclick:async()=>{
   const name=un.value.trim().toLowerCase().replace(/[^a-z0-9_]/g,"");
   if(name.length<3)return toast("Username needs 3+ letters or numbers");
   const {error}=await sb.from("profiles").update({username:name,bio:bio.value.trim()}).eq("id",me.id);
   if(error)return toast(error.code==="23505"?"Username taken":error.message);
   prof.username=name;prof.bio=bio.value.trim();toast("Saved");settingsView();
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
function msgPage(){
 const keep=h("select",{onchange:async e=>{prof.keep_ms=+e.target.value;await sb.from("profiles").update({keep_ms:prof.keep_ms}).eq("id",me.id);toast("Saved")}},...Object.entries(KEEP).map(([v,t])=>{const o=h("option",{value:v},t);if(String(prof.keep_ms||0)===v)o.selected=true;return o}));
 sub("Messages",h("h3",{},"Disappearing messages"),keep,h("div",{class:"ago"},"Messages you send are deleted after this time."));
}
function themePage(){
 const theme=localStorage.getItem("theme")||"dark";
 sub("Appearance",h("div",{class:"seg"},...[["dark","Dark"],["light","Light"],["system","System"]].map(([k,t])=>h("button",{class:theme===k?"on":"",onclick:()=>{localStorage.setItem("theme",k);applyTheme();themePage()}},t))));
}
function colorPage(){
 const cc=localStorage.getItem("chatc")||"mono";
 sub("Chat colour",h("div",{class:"dots"},...CHC.map(c=>h("div",{class:"dot"+(cc===c?" on":""),style:"background:"+CHV[c],onclick:()=>{localStorage.setItem("chatc",c);applyTheme();colorPage()}}))),
  h("div",{id:"msgs",style:"padding:16px 0"},h("div",{class:"m"},"Hey! How are you?"),h("div",{class:"m me"},"All good, you?")));
}
function aboutPage(){
 sub("About yuuuuv",srow("yuuuuv","Version 5"),srow("Made by","yuvindia"),srow("Features","Posts, stories, FLIQ reels, messages and streaks"));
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
async function verifyPage(){
 sub("Request verification",skel(1));
 const {data:rq}=await sb.from("verification_requests").select("*").eq("user_id",me.id).maybeSingle();
 const feats=h("div",{},...["Verified badge next to your name everywhere","Shown first when people search","Stands out in comments, messages and FLIQ","Helps people trust it is really you"].map(t=>h("div",{class:"sr"},"✓  "+t)));
 if(prof.verified)return sub("Verified",h("div",{class:"empty"},"Your account is verified ✓"),h("h3",{},"Your verified features"),feats);
 if(rq)return sub("Request verification",h("div",{class:"empty"},"Your request is "+rq.status+"."),h("div",{class:"ago"},"Category: "+rq.category),h("h3",{},"Verified features"),feats);
 const nm=h("input",{placeholder:"Full name"}),cat=h("select",{},...["Creator","Business","Public figure","Other"].map(c=>h("option",{value:c},c))),why=h("textarea",{placeholder:"Why should your account be verified? Add links if you have them."});
 sub("Request verification",h("h3",{},"Verified features"),feats,h("h3",{},"Your request"),nm,cat,why,h("button",{class:"btn",onclick:async()=>{
  if(!nm.value.trim())return toast("Enter your full name");
  const {error}=await sb.from("verification_requests").insert({user_id:me.id,full_name:nm.value.trim(),category:cat.value,reason:why.value.trim()});
  if(error)return toast(error.code==="23505"?"You already requested":error.message);
  toast("Request sent");verifyPage();
 }},"Submit request"));
}

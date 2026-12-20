/* SETTINGS (Instagram layout): privacy, account type, favorites */
settingsView=function(){
 const q=h("input",{placeholder:"Search",class:"sq"}),G=(t,...rows)=>({t,rows:rows.filter(Boolean)});
 const pro=prof.account_type&&prof.account_type!=="personal",T={personal:"Personal",creator:"Creator",business:"Business"}[prof.account_type||"personal"];
 const accts=ACC.list().length;
 const groups=[
  G("Your account",srow("user","Edit profile","Name, username, bio and links",editProfile),srow("badge","Account type and tools",T+" account",accountTypePage),pro?srow("heart","Professional dashboard","Followers, likes, comments and views",dashPage):null,srow("lock","Password and security","Change your password",passPage),srow("badge","Request verification",prof.verified?"Your account is verified":"Get a verified badge",verifyPage)),
  G("How you use yuuuuv",srow("mark","Saved","Posts you saved",savedPage),srow("heart","Activity","Likes, comments, follows and requests",()=>activityView()),srow("star","Favorites","Accounts you added to Favorites",favPage)),
  G("Who can see your content",srow("lock","Account privacy",prof.is_private?"Private":"Public",privacyPage),srow("user","Follow requests","Approve people who want to follow you",()=>requestsPage()),srow("shield","Blocked accounts","People you blocked",blockedPage)),
  G("How others can interact with you",srow("send","Messages and activity","Read receipts, activity status, disappearing messages",msgPage)),
  G("Your app and media",srow("moon","Accessibility and display","Dark mode",accessPage)),
  G("More info and support",srow("info","Help","Get help, run diagnostics",helpPage),srow("info","About","",aboutPage)),
  G("Login",srow("plus","Add account","Log in to another account",addAccountView),accts>1?srow("user","Switch account",accts+" accounts on this device",accountsSheet):null,srow("close","Log out","@"+prof.username,()=>sb.auth.signOut()),srow("trash","Delete account","Permanently delete your data",deletePage))
 ];
 const wraps=groups.map(g=>({el:h("div",{},h("h3",{},g.t),h("div",{class:"grp"},...g.rows)),g}));
 const card=h("div",{class:"acct",onclick:editProfile},av(prof,"mini"),h("div",{class:"grow"},h("b",{},prof.name||("@"+prof.username)),h("small",{},"@"+prof.username+" · "+T+" account")),ic("chev",18));
 q.oninput=()=>{const s=q.value.trim().toLowerCase();wraps.forEach(w=>{let any=false;w.g.rows.forEach(r=>{const ok=!s||r.textContent.toLowerCase().includes(s);r.style.display=ok?"":"none";if(ok)any=true});w.el.style.display=any?"":"none"})};
 show(btop("",()=>{tab="profile";main()}),h("div",{class:"scr pad"},h("div",{class:"lt"},"Settings"),q,card,...wraps.map(w=>w.el)));
};
const xerr=e=>/column|schema|policy|permission/i.test(e.message||"")?"Run the new SQL in Supabase first":(e.message||"Failed");
function privacyPage(){
 const sw=h("div",{class:"sw"+(prof.is_private?" on":"")},h("i",{}));
 const row=h("div",{class:"sr",onclick:async()=>{
  const nv=!prof.is_private;
  if(nv&&!confirm("Make your account private? Only people you approve can see your posts, FLIQs and Sparks."))return;
  const {error}=await sb.from("profiles").update({is_private:nv}).eq("id",me.id);
  if(error)return toast(xerr(error));
  prof.is_private=nv;ls.set("prof_"+me.id,prof);sw.className="sw"+(nv?" on":"");toast(nv?"Your account is now private":"Your account is now public");
 }},h("div",{class:"grow"},"Private account"),sw);
 sub("Account privacy",h("div",{class:"grp"},row),
  h("div",{class:"ago",style:"padding:12px 4px;line-height:1.5"},"When your account is public, anyone on yuuuuv can see your posts, FLIQs and Sparks."),
  h("div",{class:"ago",style:"padding:0 4px 12px;line-height:1.5"},"When it is private, only followers you approve can see them. People who follow you now will stay. New followers must send a request, and you approve them in Activity."));
}
function accountTypePage(){
 const cur=prof.account_type||"personal";
 const O=[["personal","Personal","For friends and family."],["creator","Creator","For public figures, artists and influencers. Adds a category and a dashboard."],["business","Business","For brands and shops. Adds a category, a Contact button and a dashboard."]];
 sub("Account type and tools",h("div",{class:"grp"},...O.map(([k,t,d])=>h("div",{class:"sr",onclick:async()=>{
  if(k===cur)return;
  const {error}=await sb.from("profiles").update({account_type:k}).eq("id",me.id);
  if(error)return toast(xerr(error));
  prof.account_type=k;ls.set("prof_"+me.id,prof);toast("Switched to "+t+" account");k==="personal"?settingsView():editProfile();
 }},h("div",{class:"grow"},h("b",{},t),h("small",{style:"white-space:normal"},d)),cur===k?ic("check",20):null))),
  h("div",{class:"ago",style:"padding:12px 4px"},"You can switch back to Personal at any time."));
}
async function favPage(){
 const box=h("div",{class:"pad"},skel(2));show(btop("Favorites",settingsView),box);
 const ps=await profs(ls.get("favacc",[]));
 box.replaceChildren(...ps.map(p=>{const b=h("button",{class:"sm o"},"Remove");b.onclick=()=>{ls.set("favacc",ls.get("favacc",[]).filter(x=>x!==p.id));ls.set("feed_fav",null);b.textContent="Removed";b.disabled=true};return h("div",{class:"row"},av(p),h("div",{class:"grow",onclick:()=>profileView(p.id,favPage)},nameEl(p)),b)}));
 if(!ps.length)box.append(h("div",{class:"empty"},"No favourites yet. Tap the star on a profile to add one."));
}

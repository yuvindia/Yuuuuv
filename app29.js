/* NAME, ACCOUNT TYPES, PRIVATE ACCOUNTS: data layer, profile page, follow requests, edit profile */
const rawFrom=sb.from.bind(sb);
const XCOLS="name,is_private,account_type,category,website,contact_email,contact_phone";
const CATS=["Creator","Artist","Blogger","Business","Brand","Education","Entertainment","Fashion","Fitness","Food","Gamer","Health","Musician","Photographer","Public figure","Shop","Tech","Travel","Writer"];
const xbad={profiles:false,follows:false};
(function(){
 sb.from=function(t){
  const b=rawFrom(t);if(t!=="profiles"&&t!=="follows")return b;
  const sel0=b.select.bind(b);
  b.select=function(sel,opt){
   if(xbad[t])return sel0(sel,opt);
   const calls=[];
   const plain=()=>{let q=rawFrom(t).select(sel,opt);for(const c of calls)q=q[c[0]](...c[1]);return q};
   const ext=()=>{
    let s=sel;if(t==="profiles"){if(typeof sel!=="string"||sel==="*"||!/username/.test(sel)||/\bname\b/.test(sel)||opt)return plain();s=sel+","+XCOLS}
    let q=rawFrom(t).select(s,opt);for(const c of calls)q=q[c[0]](...c[1]);
    return t==="follows"?q.eq("status","accepted"):q;
   };
   const p=new Proxy({},{get(_,k){
    if(k==="then")return(res,rej)=>ext().then(r=>{
     if(r&&r.error&&/column|schema cache|does not exist/i.test(r.error.message||"")){xbad[t]=true;return plain()}
     return r;
    }).then(res,rej);
    return(...a)=>{calls.push([k,a]);return p};
   }});
   return p;
  };
  return b;
 };
})();
const hostOf=u=>{try{return new URL(/^https?:/.test(u)?u:"https://"+u).hostname.replace(/^www\./,"")}catch(e){return u}};
/* follow requests for private accounts */
const _toggleFollow=toggleFollow;
toggleFollow=async function(p,btn,cls){
 if(btn.textContent==="Requested"){await rawFrom("follows").delete().eq("follower",me.id).eq("following",p.id);btn.textContent="Follow";btn.className=cls;return}
 const was=myFollowing.has(p.id);
 await _toggleFollow(p,btn,cls);
 if(!was){
  const r=await rawFrom("follows").select("status").eq("follower",me.id).eq("following",p.id).maybeSingle();
  if(r.data&&r.data.status==="pending"){myFollowing.delete(p.id);ls.set("fol_"+me.id,[...myFollowing]);btn.textContent="Requested";btn.className=cls+" o";toast("Follow request sent")}
 }
};
/* profile page: name, category, link, contact, private lock, requested state */
const _pvB=profileView;
profileView=async function(uid,back){
 const r=await _pvB(uid,back);
 try{
  const q=await sb.from("profiles").select("*").eq("id",uid).maybeSingle(),p=q.data;if(!p)return r;
  const body=document.querySelector("#v .scr"),info=body&&body.querySelector(".pinfo");if(!info||info.dataset.x)return r;info.dataset.x=1;
  const own=uid===me.id,pro=p.account_type&&p.account_type!=="personal";
  if(p.name&&info.firstElementChild)info.firstElementChild.replaceWith(nameEl(Object.assign({},p,{username:p.name})));
  if(pro&&p.category)info.insertBefore(h("div",{class:"ago"},p.category),info.children[1]||null);
  if(p.website)info.append(h("div",{},h("a",{href:/^https?:/.test(p.website)?p.website:"https://"+p.website,target:"_blank",class:"hl"},hostOf(p.website))));
  const btns=body.querySelector(".pbtns");
  if(btns&&own&&pro)btns.append(h("button",{class:"btn o",onclick:()=>dashPage()},"Dashboard"));
  if(btns&&!own&&pro&&(p.contact_email||p.contact_phone||p.website))btns.append(h("button",{class:"btn o",onclick:()=>{const bk=sheet(h("b",{class:"st1"},"Contact "+(p.name||p.username)),p.contact_email?h("div",{class:"sr",onclick:()=>{location.href="mailto:"+p.contact_email}},ic("send",20),h("div",{class:"grow",style:"margin-left:12px"},"Email",h("small",{},p.contact_email))):null,p.contact_phone?h("div",{class:"sr",onclick:()=>{location.href="tel:"+p.contact_phone}},ic("phone",20),h("div",{class:"grow",style:"margin-left:12px"},"Call",h("small",{},p.contact_phone))):null,p.website?h("div",{class:"sr",onclick:()=>{window.open(/^https?:/.test(p.website)?p.website:"https://"+p.website,"_blank")}},ic("pin",20),h("div",{class:"grow",style:"margin-left:12px"},"Website",h("small",{},hostOf(p.website)))):null)}},"Contact"));
  if(!own&&p.is_private&&!myFollowing.has(uid)){
   const fb=btns&&btns.firstElementChild;
   const pr=await rawFrom("follows").select("status").eq("follower",me.id).eq("following",uid).maybeSingle();
   if(fb&&pr.data&&pr.data.status==="pending"){fb.textContent="Requested";fb.className="btn o"}
   const tabs=body.querySelector(".ptabs");if(tabs){const c=tabs.nextElementSibling;tabs.style.display="none";if(c)c.replaceChildren(h("div",{class:"empty"},ic("lock",34),h("div",{style:"font-weight:700;margin:10px 0 4px;color:var(--tx)"},"This account is private"),"Follow this account to see their photos and videos."))}
  }
 }catch(e){}
 return r;
};
/* edit profile: name, username, bio, website, professional details */
editProfile=function(){
 const nm=h("input",{value:prof.name||"",placeholder:"Name",maxlength:"50"}),un=h("input",{value:prof.username||"",placeholder:"Username"}),bio=h("input",{maxlength:"150",placeholder:"Bio",value:prof.bio||""}),web=h("input",{placeholder:"Website",value:prof.website||"",inputmode:"url"});
 const pro=prof.account_type&&prof.account_type!=="personal";
 const cat=h("select",{},h("option",{value:""},"Choose a category"),...CATS.map(c=>{const o=h("option",{value:c},c);if(prof.category===c)o.selected=true;return o}));
 const em=h("input",{value:prof.contact_email||"",placeholder:"Public email",inputmode:"email"}),ph=h("input",{value:prof.contact_phone||"",placeholder:"Public phone",inputmode:"tel"});
 sub("Edit profile",h("div",{style:"text-align:center;margin:10px 0"},av(prof,"xl")),
  h("button",{class:"btn o",onclick:()=>pick(async f=>{try{toast("Uploading…");const url=await upload(f);const {error}=await sb.from("profiles").update({avatar_url:url}).eq("id",me.id);if(error)throw error;prof.avatar_url=url;ls.set("prof_"+me.id,prof);editProfile()}catch(e){toast(e.message)}})},"Change photo"),
  h("h3",{},"Name"),nm,h("h3",{},"Username"),un,h("h3",{},"Bio"),bio,h("h3",{},"Website"),web,
  ...(pro?[h("h3",{},"Category"),cat,h("h3",{},"Public contact"),em,ph]:[]),
  h("button",{class:"btn",onclick:async()=>{
   const name=un.value.trim().toLowerCase().replace(/[^a-z0-9_]/g,"");
   if(name.length<3)return toast("Username needs 3+ letters or numbers");
   const row={username:name,bio:bio.value.trim(),name:nm.value.trim(),website:web.value.trim()};
   if(pro)Object.assign(row,{category:cat.value||null,contact_email:em.value.trim()||null,contact_phone:ph.value.trim()||null});
   const {error}=await sb.from("profiles").update(row).eq("id",me.id);
   if(error)return toast(error.code==="23505"?"Username taken":/column|schema/i.test(error.message)?"Run the new SQL in Supabase first":error.message);
   Object.assign(prof,row);ls.set("prof_"+me.id,prof);toast("Saved");settingsView();
  }},"Save"));
};

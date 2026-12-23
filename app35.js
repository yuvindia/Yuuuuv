/* EDIT PROFILE (Instagram layout): name, username, pronouns, bio, links, gender, contact options */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:".fld{border:1px solid var(--line);border-radius:16px;padding:10px 14px;margin-bottom:12px;position:relative}.fld>label{display:block;font-size:13px;color:var(--mut);margin-bottom:2px}.fld input,.fld textarea,.fld select{background:none;border:0;padding:2px 0;margin:0;font-size:17px;border-radius:0;min-height:0;width:100%}.fld textarea{min-height:64px}.fld .cnt2{position:absolute;right:12px;bottom:8px;font-size:12px;color:var(--mut)}.prow{display:flex;align-items:center;justify-content:space-between;padding:15px 2px;font-size:17px}.prow span{color:var(--mut);display:flex;align-items:center;gap:6px;font-size:16px}.pblue{color:var(--ac);padding:14px 2px;font-size:17px;display:block}.phd{font-size:17px;font-weight:700;padding:14px 2px 2px}"}));
let EP=null;
const fld=(label,el,extra)=>h("div",{class:"fld"},h("label",{},label),el,extra||null);
const GEN=["Male","Female","Custom","Prefer not to say"];
function epInit(){EP={name:prof.name||"",username:prof.username||"",pronouns:prof.pronouns||"",bio:prof.bio||"",links:(Array.isArray(prof.links)&&prof.links.length?prof.links.map(l=>({title:l.title||"",url:l.url||""})):(prof.website?[{title:"",url:prof.website}]:[])).slice(0,5),gender:localStorage.getItem("gender")||"",category:prof.category||"",email:prof.contact_email||"",phone:prof.contact_phone||"",show:prof.show_contact!==false}}
editProfile=function(keep){
 if(!EP||keep!==true)epInit();
 const pro=prof.account_type&&prof.account_type!=="personal";
 const nm=h("input",{value:EP.name,maxlength:"50"}),un=h("input",{value:EP.username}),pr=h("input",{value:EP.pronouns,maxlength:"30"}),bio=h("textarea",{maxlength:"150"}),gd=h("select",{},...["",...GEN].map(g=>{const o=h("option",{value:g},g||"Choose");if(EP.gender===g)o.selected=true;return o}));
 bio.value=EP.bio;const cnt=h("span",{class:"cnt2"},EP.bio.length+"/150");bio.oninput=()=>{cnt.textContent=bio.value.length+"/150"};
 const grab=()=>{EP.name=nm.value;EP.username=un.value;EP.pronouns=pr.value;EP.bio=bio.value;EP.gender=gd.value};
 const go=fn=>()=>{grab();fn()};
 const prow=(t,v,fn)=>h("div",{class:"prow",onclick:go(fn)},t,h("span",{},v,ic("chev",18)));
 const save=h("button",{class:"sm"},"Done");
 save.onclick=async()=>{
  grab();
  const uname=EP.username.trim().toLowerCase().replace(/[^a-z0-9_]/g,"");
  if(uname.length<3)return toast("Username needs 3+ letters or numbers");
  const links=EP.links.filter(l=>l.url.trim()).map(l=>({title:l.title.trim(),url:l.url.trim()}));
  const row={username:uname,name:EP.name.trim(),pronouns:EP.pronouns.trim(),bio:EP.bio.trim(),links,website:links[0]?links[0].url:"",category:EP.category||null,contact_email:EP.email.trim()||null,contact_phone:EP.phone.trim()||null,show_contact:EP.show};
  const {error}=await sb.from("profiles").update(row).eq("id",me.id);
  if(error)return toast(error.code==="23505"?"Username taken":/column|schema/i.test(error.message)?"Run the new SQL in Supabase first":error.message);
  Object.assign(prof,row);ls.set("prof_"+me.id,prof);delete _pcache[me.id];
  localStorage.setItem("gender",EP.gender);if(EP.gender)localStorage.setItem("fgender",EP.gender==="Male"?"m":EP.gender==="Female"?"f":"x");
  toast("Saved");tab="profile";main();
 };
 show(btop("Edit profile",()=>{tab="profile";main()},save),h("div",{class:"scr pad"},
  h("div",{style:"text-align:center;margin:8px 0 14px"},av(prof,"xl"),h("a",{class:"pblue",style:"text-align:center",onclick:()=>pick(async f=>{try{toast("Uploading…");const url=await upload(f);const {error}=await sb.from("profiles").update({avatar_url:url}).eq("id",me.id);if(error)throw error;prof.avatar_url=url;ls.set("prof_"+me.id,prof);grab();editProfile(true)}catch(e){toast(e.message)}})},"Edit picture")),
  fld("Name",nm),fld("Username",un),fld("Pronouns",pr),fld("Bio",bio,cnt),
  prow("Links",EP.links.length?String(EP.links.length):"Add",linksPage),
  fld("Gender",gd,h("div",{class:"ago",style:"font-size:12px;margin-top:4px"},"Not shown on your profile. Saved on this phone to show you filters first.")),
  h("div",{class:"phd"},"Profile information"),
  pro?prow("Category",EP.category||"Add category",categoryPage):null,
  prow("Contact options",EP.email||EP.phone?"Added":"",contactPage),
  prow("Profile display",EP.show?"Contacts shown":"Contacts hidden",displayPage),
  h("a",{class:"pblue",onclick:go(infoPage)},"Personal information settings"),
  h("a",{class:"pblue",onclick:go(verifyPage)},"Show that your profile is verified")));
};
function linksPage(){
 const box=h("div",{class:"scr pad"}),back=()=>editProfile(true);
 const draw=()=>{box.replaceChildren(h("div",{class:"ago",style:"padding:0 2px 10px"},"Add up to 5 links. Your first link shows on your profile."),...EP.links.map((l,i)=>{
  const t=h("input",{placeholder:"Title (optional)",value:l.title||""}),u=h("input",{placeholder:"https://…",value:l.url||"",inputmode:"url"});
  t.oninput=()=>{l.title=t.value};u.oninput=()=>{l.url=u.value};
  return h("div",{class:"fld"},h("label",{},"Link "+(i+1)),t,u,h("a",{class:"pblue",style:"color:#ff3b30;padding:6px 0 0",onclick:()=>{EP.links.splice(i,1);draw()}},"Remove"))}),
  EP.links.length<5?h("button",{class:"btn o",onclick:()=>{EP.links.push({title:"",url:""});draw()}},"Add link"):null)};
 draw();show(btop("Links",back),box);
}
function categoryPage(){
 show(btop("Category",()=>editProfile(true)),h("div",{class:"scr pad"},h("div",{class:"grp"},...CATS.map(c=>h("div",{class:"sr",onclick:()=>{EP.category=c;editProfile(true)}},h("div",{class:"grow"},c),EP.category===c?ic("check",20):null)))));
}
function contactPage(){
 const em=h("input",{type:"email",value:EP.email,placeholder:"name@example.com"}),ph=h("input",{value:EP.phone,inputmode:"tel",placeholder:"+91…"});
 em.oninput=()=>{EP.email=em.value};ph.oninput=()=>{EP.phone=ph.value};
 show(btop("Contact options",()=>editProfile(true)),h("div",{class:"scr pad"},fld("Public email",em),fld("Public phone",ph),h("div",{class:"ago",style:"padding:6px 2px"},"These appear as a Contact button on Creator and Business profiles.")));
}
function displayPage(){
 const sw=h("div",{class:"sw"+(EP.show?" on":"")},h("i",{}));
 show(btop("Profile display",()=>editProfile(true)),h("div",{class:"scr pad"},h("div",{class:"grp"},h("div",{class:"sr",onclick:()=>{EP.show=!EP.show;sw.className="sw"+(EP.show?" on":"")}},h("div",{class:"grow"},"Display contact info",h("small",{},"Show your email and phone as a Contact button")),sw))));
}
function infoPage(){
 show(btop("Personal information",()=>editProfile(true)),h("div",{class:"scr pad"},h("div",{class:"ago",style:"padding:0 2px 10px"},"This information is private. It is not shown on your profile."),fld("Email",h("input",{value:(me&&me.email)||"",readOnly:true})),h("div",{class:"grp"},h("div",{class:"sr",onclick:()=>passPage()},h("div",{class:"grow"},"Password and security"),ic("chev",18)))));
}
/* profile page: pronouns, links, hide contact if turned off */
const _pvE=profileView;
profileView=async function(uid,back){
 const r=await _pvE(uid,back);
 try{
  const p=await getProf(uid),body=document.querySelector("#v .scr"),info=body&&body.querySelector(".pinfo");
  if(!p||!info||info.dataset.e)return r;info.dataset.e=1;
  if(p.pronouns&&info.firstElementChild)info.firstElementChild.append(h("span",{class:"ago",style:"margin-left:6px;font-weight:400"},p.pronouns));
  const links=Array.isArray(p.links)?p.links.filter(l=>l&&l.url):[];
  if(links.length){
   const old=info.querySelector("a.hl");if(old&&old.parentElement&&old.parentElement!==info)old.parentElement.remove();
   const href=u=>/^https?:/.test(u)?u:"https://"+u,first=links[0];
   info.append(h("div",{},h("a",{class:"hl",href:href(first.url),target:"_blank"},first.title||hostOf(first.url)),links.length>1?h("span",{class:"hl",style:"margin-left:6px",onclick:()=>sheet(h("b",{class:"st1"},"Links"),...links.map(l=>h("div",{class:"sr",onclick:()=>window.open(href(l.url),"_blank")},ic("pin",20),h("div",{class:"grow",style:"margin-left:12px"},l.title||hostOf(l.url),h("small",{},hostOf(l.url))))))},"and "+(links.length-1)+" more"):null));
  }
  if(p.show_contact===false)[...body.querySelectorAll(".pbtns button")].filter(b=>b.textContent==="Contact").forEach(b=>b.remove());
 }catch(e){}
 return r;
};

const sb=supabase.createClient("https://ogevzxqoypsroxsqiwhp.supabase.co","sb_publishable_YndHPg3FUb5_fsL2wX_yWw_FI3fUpxf"),app=document.getElementById("app");
const h=(t,a={},...k)=>{const e=document.createElement(t);for(const x in a){if(x==="class")e.className=a[x];else if(x==="value")e.value=a[x];else if(x.startsWith("on"))e[x]=a[x];else e.setAttribute(x,a[x])}k.flat().forEach(c=>{if(c!=null&&c!==false)e.append(c.nodeType?c:document.createTextNode(c))});return e};
let me,prof,tab="home",fol=new Set(),blk=new Set(),V,tm,muted=true,htab="for";
const T=m=>{const d=h("div",{class:"toast"},m);document.body.append(d);setTimeout(()=>d.remove(),2500)};
const ago=d=>{const s=(Date.now()-new Date(d))/1e3;return s<60?"now":s<3600?~~(s/60)+"m":s<86400?~~(s/3600)+"h":~~(s/86400)+"d"};
const sheet=(...k)=>{const b=h("div",{class:"bk",onclick:e=>e.target===b&&b.remove()},h("div",{class:"sh"},...k));document.body.append(b);return b};
const btn=(t,f)=>h("button",{class:"ib",onclick:f},t);
const av=(p,c="")=>{const d=h("div",{class:"av "+c});if(p&&p.avatar_url)d.append(h("img",{src:p.avatar_url,loading:"lazy"}));else d.textContent=((p&&p.username)||"?")[0].toUpperCase();return d};
const nm=p=>h("b",{},p.username||"user",p.verified?h("span",{class:"vb"},"✓"):null);
const rich=t=>{const s=h("span");String(t||"").split(/([#@]\w+)/g).forEach(x=>{if(/^[#@]\w+$/.test(x))s.append(h("b",{},x));else if(x)s.append(x)});return s};
const pick=(acc,cap)=>new Promise(r=>{const i=h("input",{type:"file",accept:acc});if(cap)i.setAttribute("capture","environment");i.onchange=()=>r(i.files[0]);i.click()});
async function up(f){
 if(f.type.startsWith("image/")&&f.size>3e5)f=await new Promise(r=>{const i=new Image();i.onload=()=>{const s=Math.min(1,1280/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=i.width*s;c.height=i.height*s;c.getContext("2d").drawImage(i,0,0,c.width,c.height);c.toBlob(b=>r(b?new File([b],"p.jpg",{type:"image/jpeg"}):f),"image/jpeg",.82)};i.onerror=()=>r(f);i.src=URL.createObjectURL(f)});
 const e=(f.name.split(".").pop()||"bin").slice(0,5).toLowerCase(),p=`${me.id}/${Date.now()}_${Math.random().toString(36).slice(2,6)}.${e}`;
 const {error}=await sb.storage.from("media").upload(p,f,{contentType:f.type});if(error)throw error;
 return sb.storage.from("media").getPublicUrl(p).data.publicUrl}
const pf=async ids=>{ids=[...new Set(ids)];if(!ids.length)return[];const {data}=await sb.from("profiles").select("id,username,bio,avatar_url,verified").in("id",ids);return data||[]};
async function wp(rows,k="owner"){rows=rows||[];const m={};(await pf(rows.map(r=>r[k]))).forEach(p=>m[p.id]=p);rows.forEach(r=>r.profiles=m[r[k]]||{username:"user"});return rows}
const send=async(to,x)=>{const {error}=await sb.from("messages").insert({sender:me.id,receiver:to,...x});if(error)throw error};
function page(title,build,back,right){clearInterval(tm);const b=h("div",{class:"scr"});V.replaceChildren(h("header",{},back?btn("←",back):null,h("span",{class:"ttl"},title),right||""),b);build(b);return b}
async function friends(title,fn){const l=h("div",{},"Loading…");sheet(h("b",{},title),l);const ps=await pf([...fol]);l.replaceChildren(...ps.map(p=>{const b=h("button",{class:"sm"},"Send");b.onclick=async()=>{b.disabled=true;try{await fn(p);b.textContent="Sent"}catch(e){T(e.message);b.disabled=false}};return h("div",{class:"row",style:"padding:6px 0"},av(p),h("div",{class:"g"},nm(p)),b)}));if(!ps.length)l.textContent="Follow people first."}
function shareTo(kind,it){const bk=sheet(h("b",{},"Share"),h("button",{class:"btn o",onclick:()=>{bk.remove();friends("Send to",p=>send(p.id,{kind,post_id:it.id,body:(it.caption||it.body||"").slice(0,80)}))}},"Send in a message"),h("button",{class:"btn o",onclick:()=>{bk.remove();navigator.clipboard&&navigator.clipboard.writeText(location.origin+location.pathname+"#"+kind+"="+it.id);T("Link copied")}},"Copy link"))}
function comments(tbl,col,id){const l=h("div",{style:"max-height:42dvh;overflow:auto"}),i=h("input",{placeholder:"Add a comment…"});
 const ld=async()=>{const {data}=await sb.from(tbl).select("*").eq(col,id).order("created_at");const r=await wp(data,"user_id");l.replaceChildren(...r.map(c=>h("div",{style:"padding:5px 0"},nm(c.profiles)," ",rich(c.body))));if(!r.length)l.textContent="No comments yet"};
 sheet(h("b",{},"Comments"),l,i,h("button",{class:"btn",onclick:async()=>{const t=i.value.trim();if(!t)return;i.value="";const {error}=await sb.from(tbl).insert({[col]:id,user_id:me.id,body:t});if(error)T(error.message);ld()}},"Post"));ld()}
async function follow(p,b){if(fol.has(p.id)){await sb.from("follows").delete().eq("follower",me.id).eq("following",p.id);fol.delete(p.id)}else{const {error}=await sb.from("follows").insert({follower:me.id,following:p.id});if(!error)fol.add(p.id)}b.textContent=fol.has(p.id)?"Following":"Follow";b.className="sm"+(fol.has(p.id)?" o":"")}

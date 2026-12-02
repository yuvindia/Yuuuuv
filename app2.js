/* HOME */
function homeV(){page("yuuuuv",async b=>{
 const st=h("div",{class:"stories"}),fd=h("div"),tb=h("div",{class:"tabs"},...[["for","For you"],["fol","Following"]].map(([k,t])=>h("div",{class:htab===k?"on":"",onclick:()=>{htab=k;homeV()}},t)));b.append(st,tb,fd);fd.append(h("div",{class:"empty"},"Loading…"));
 const {data:g}=await sb.from("glows").select("*").gt("created_at",new Date(Date.now()-864e5).toISOString()).order("created_at");await wp(g);
 const by={};(g||[]).forEach(x=>{if(!blk.has(x.owner))(by[x.owner]=by[x.owner]||[]).push(x)});
 st.append(h("div",{class:"sbx",onclick:()=>composer("story")},h("div",{class:"av"},"＋"),"Your story"),...Object.values(by).map(a=>h("div",{class:"sbx",onclick:()=>story(a,0)},av(a[0].profiles),a[0].profiles.username)));
 let q=sb.from("posts").select("*").order("created_at",{ascending:false}).limit(30);if(htab==="fol")q=q.in("owner",[...fol,me.id]);
 const {data:ps,error}=await q;if(error)return fd.replaceChildren(h("div",{class:"empty"},"Could not load: "+error.message));
 await wp(ps);const ids=(ps||[]).map(p=>p.id);let lk=[],cm=[];
 if(ids.length){const r=await Promise.all([sb.from("post_likes").select("post_id,user_id").in("post_id",ids),sb.from("comments").select("post_id").in("post_id",ids)]);lk=r[0].data||[];cm=r[1].data||[]}
 const l=(ps||[]).filter(p=>!blk.has(p.owner));fd.replaceChildren(...(l.length?l.map(p=>card(p,lk,cm)):[h("div",{class:"empty"},htab==="fol"?"Follow people in Search to see their posts.":"No posts yet. Tap ➕ to share one.")]));
},null,h("span",{},btn("➕",()=>composer()),btn("✈️",inboxV)))}
function story(a,i){const o=h("div",{id:"ov"},h("img",{src:a[i].media_url}),h("div",{style:"position:absolute;top:18px;left:14px;color:#fff;font-weight:700"},a[i].profiles.username+" · "+ago(a[i].created_at)),h("button",{class:"ib",style:"position:absolute;top:10px;right:10px;color:#fff",onclick:()=>{clearTimeout(t);o.remove()}},"✕"));let t;const nx=()=>{o.remove();if(i+1<a.length)story(a,i+1)};o.onclick=e=>{if(e.target.tagName==="IMG"){clearTimeout(t);nx()}};document.body.append(o);t=setTimeout(nx,5000)}
function card(p,lk,cm){
 const pr=p.profiles,my=lk.filter(l=>l.post_id===p.id);let liked=my.some(l=>l.user_id===me.id),n=my.length,nc=cm.filter(c=>c.post_id===p.id).length,lt=0;
 const lb=btn("",null),ln=h("small");const sl=()=>{lb.textContent=liked?"❤️":"🤍";ln.textContent=n||""};sl();
 const like=async()=>{liked=!liked;n+=liked?1:-1;sl();if(liked)await sb.from("post_likes").insert({post_id:p.id,user_id:me.id});else await sb.from("post_likes").delete().eq("post_id",p.id).eq("user_id",me.id)};lb.onclick=like;
 const sv=btn("🔖",async()=>{await sb.from("saves").insert({user_id:me.id,post_id:p.id});T("Saved")});
 const top=h("div",{class:"row",style:"padding:8px 14px"},av(pr,"s"),h("div",{class:"g",onclick:()=>profV(pr.id)},nm(pr),h("small",{}," · "+ago(p.created_at))),p.owner===me.id?btn("🗑",async()=>{if(confirm("Delete post?")){await sb.from("posts").delete().eq("id",p.id);el.remove()}}):null);
 let media=null;if(p.media_url){const im=h("img",{class:"pic",src:p.media_url,loading:"lazy"});media=h("div",{class:"pw"},im);im.onclick=()=>{const t=Date.now();if(t-lt<320){const b=h("div",{class:"burst"},"❤️");media.append(b);setTimeout(()=>b.remove(),700);if(!liked)like()}lt=t}}
 const el=h("div",{class:"card"},top,media,h("div",{class:"acts"},lb,ln,btn("💬",()=>comments("comments","post_id",p.id)),h("small",{},nc||""),btn("✈️",()=>shareTo("post",p)),h("span",{class:"sp"}),sv),p.caption?h("div",{class:"cap"},p.media_url?[nm(pr)," "]:null,rich(p.caption)):null);return el}
function viewPost(p){sheet(h("div",{class:"row",style:"padding:0"},av(p.profiles,"s"),nm(p.profiles||{})),p.media_url?h("img",{class:"pic",src:p.media_url,style:"border-radius:12px"}):null,h("div",{},rich(p.caption||p.body)))}


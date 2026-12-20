/* FOLLOW REQUESTS, PROFESSIONAL DASHBOARD, ACTIVITY DOT */
async function requestsPage(back){
 const bk=typeof back==="function"?back:settingsView,box=h("div",{class:"pad"},skel(2));
 show(btop("Follow requests",bk),box);
 const r=await rawFrom("follows").select("follower,created_at").eq("following",me.id).eq("status","pending").order("created_at",{ascending:false});
 const ps=await profs((r.data||[]).map(x=>x.follower));
 const draw=()=>{
  box.replaceChildren(...ps.map(p=>{
   const row=h("div",{class:"row"},av(p),h("div",{class:"grow",onclick:()=>profileView(p.id,()=>requestsPage(bk))},nameEl(p),h("small",{},p.name||"")),
    h("button",{class:"sm",onclick:async()=>{await rawFrom("follows").update({status:"accepted"}).eq("follower",p.id).eq("following",me.id);ps.splice(ps.indexOf(p),1);toast("Confirmed");draw()}},"Confirm"),
    h("button",{class:"sm o",onclick:async()=>{await rawFrom("follows").delete().eq("follower",p.id).eq("following",me.id);ps.splice(ps.indexOf(p),1);draw()}},"Delete"));
   return row}));
  if(!ps.length)box.append(h("div",{class:"empty"},"No follow requests."));
 };
 draw();
}
async function dashPage(){
 const box=h("div",{class:"scr pad"},skel(3));show(btop("Professional dashboard",settingsView),box);
 const wk=new Date(Date.now()-7*864e5).toISOString(),head={count:"exact",head:true};
 const posts=(await sb.from("posts").select("*").eq("owner",me.id)).data||[],fl=(await sb.from("fliqs").select("id").eq("owner",me.id)).data||[];
 const pid=posts.map(p=>p.id),fid=fl.map(p=>p.id);
 const cnt=async q=>{const r=await q;return r.error?0:(r.count||0)};
 const [fol,fol7,pc,fv,fv7,fl_,fc]=await Promise.all([
  cnt(sb.from("follows").select("*",head).eq("following",me.id)),
  cnt(sb.from("follows").select("*",head).eq("following",me.id).gte("created_at",wk)),
  pid.length?cnt(sb.from("comments").select("*",head).in("post_id",pid)):0,
  fid.length?cnt(sb.from("fliq_views").select("*",head).in("fliq_id",fid)):0,
  fid.length?cnt(sb.from("fliq_views").select("*",head).in("fliq_id",fid).gte("created_at",wk)):0,
  fid.length?cnt(sb.from("fliq_likes").select("*",head).in("fliq_id",fid)):0,
  fid.length?cnt(sb.from("fliq_comments").select("*",head).in("fliq_id",fid)):0]);
 const lk=pid.length?((await sb.from("post_likes").select("post_id").in("post_id",pid)).data||[]):[],per={};lk.forEach(x=>{per[x.post_id]=(per[x.post_id]||0)+1});
 const top=posts.filter(p=>p.media_url).sort((a,b)=>(per[b.id]||0)-(per[a.id]||0)).slice(0,3);
 const card=(n,l)=>h("div",{class:"dcard"},h("b",{},fmt(n)),h("small",{},l));
 box.replaceChildren(h("div",{class:"lt"},"Dashboard"),h("div",{class:"ago",style:"margin:0 2px 12px"},(prof.category||"Professional")+" · "+(prof.account_type==="business"?"Business":"Creator")+" account"),
  h("div",{class:"dgrid"},card(fol,"Followers"),card(fol7,"New followers, 7 days"),card(lk.length,"Post likes"),card(pc,"Post comments"),card(fv,"FLIQ views"),card(fv7,"FLIQ views, 7 days"),card(fl_,"FLIQ likes"),card(fc,"FLIQ comments")),
  h("h3",{},"Top posts"),top.length?h("div",{class:"xg"},...top.map(p=>h("div",{class:"tile",onclick:()=>openPostViewer([Object.assign({profiles:prof},p)],0)},h("img",{src:p.media_url}),h("span",{class:"vw"},"♥ "+(per[p.id]||0))))):h("div",{class:"empty"},"Post something to see your top posts."));
}
/* red dot on the heart when there is something new */
const _homeViewA=homeView;
homeView=function(){_homeViewA();actDot()};
async function actDot(){
 try{
  const seen=new Date(+localStorage.getItem("act_seen")||0).toISOString(),head={count:"exact",head:true};
  const ids=((await sb.from("posts").select("id").eq("owner",me.id).limit(100)).data||[]).map(p=>p.id);
  const [a,b,c]=await Promise.all([sb.from("follows").select("*",head).eq("following",me.id).gt("created_at",seen),rawFrom("follows").select("*",head).eq("following",me.id).eq("status","pending"),ids.length?sb.from("comments").select("*",head).in("post_id",ids).gt("created_at",seen):{count:0}]);
  if(((a.count||0)+(b.count||0)+(c.count||0))>0){const hb=document.querySelectorAll("#v>header .ib")[1];if(hb&&!hb.querySelector(".ud"))hb.append(h("span",{class:"ud"}))}
 }catch(e){}
}

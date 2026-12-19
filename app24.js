/* STICKERS: emoji, location, time, mention, hashtag, labels, music */
const EMX="😀 😁 😂 🤣 😊 😍 😘 😎 🤩 🥳 😢 😭 😡 🤔 🙄 😴 🤗 😇 🥰 😜 🤪 😏 😬 😱 🤯 🥶 🥵 👍 👏 🙌 🙏 💪 👀 💯 🔥 🎉 🎂 💖 💔 💕 😈 👻 💀 🤝 🍕 🍔 🍟 🍿 🍩 🎮 🎵 🌹 🌈 🌙 ⭐ ✨ ⚡ 🎈 🎁 🏆 ⚽ 🚗 🌴 🐶 🐱 🦋 🌸 🍀 ❤️ 🧡 💛 💚 💙 💜".split(" ");
function stickerSheet(E){
 const tabs=[["emoji","Emoji"],["loc","Location"],["time","Time"],["men","Mention"],["tag","Hashtag"],["lab","Labels"]];if(E.music)tabs.push(["mus","Music"]);
 let cur="emoji";const body=h("div",{class:"fe-sb"}),tbar=h("div",{class:"fe-tabs"});
 const bk=h("div",{class:"fe-bk",onclick:e=>{if(e.target===bk)bk.remove()}},h("div",{class:"fe-sheet"},h("div",{class:"fe-grab"}),tbar,body));
 const add=e=>{bk.remove();E.add(e)};
 const pill=(txt,icon,bg,fg)=>add({t:"pill",txt,icon,bg,fg:fg||"#fff"});
 const input=(ph,pre,fn)=>{const i=h("input",{class:"fe-in",placeholder:ph});return[i,h("button",{class:"fe-btn",onclick:()=>{const v=i.value.trim().replace(/^[@#]+/,"");if(v)fn(pre+v)}},"Add")]};
 const gps=()=>{
  if(!navigator.geolocation)return toast("Location is not available");
  toast("Finding your place…");
  navigator.geolocation.getCurrentPosition(async p=>{
   try{const r=await fetch("https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=14&lat="+p.coords.latitude+"&lon="+p.coords.longitude),j=await r.json(),a=j.address||{};
    pill(a.suburb||a.neighbourhood||a.village||a.town||a.city||a.county||j.name||"Here","📍","#ffffff","#111111")}
   catch(e){toast("Could not get the place name. Type it instead.")}
  },()=>toast("Allow location access, or type the place"),{timeout:9000});
 };
 const draw=()=>{
  tbar.replaceChildren(...tabs.map(([k,t])=>h("button",{class:"fc-chip"+(k===cur?" on":""),onclick:()=>{cur=k;draw()}},t)));
  body.replaceChildren();
  if(cur==="emoji")body.append(h("div",{class:"fe-eg"},...EMX.map(e=>h("button",{onclick:()=>add({t:"emoji",ch:e})},e))));
  else if(cur==="loc"){
   const [i,b]=input("Type a place","",v=>pill(v,"📍","#ffffff","#111111"));
   body.append(i,b,h("button",{class:"fe-btn o",onclick:gps},"📍 Use my current location"),h("div",{class:"fe-chips"},...["Home","College","Cafe","Gym","Beach","Work"].map(p=>h("button",{class:"fc-chip",onclick:()=>pill(p,"📍","#ffffff","#111111")},p))));
  }else if(cur==="time"){
   const d=new Date(),t=d.toLocaleTimeString([],{hour:"numeric",minute:"2-digit"}),dt=d.toLocaleDateString([],{day:"numeric",month:"short",year:"numeric"}).toUpperCase(),wd=d.toLocaleDateString([],{weekday:"long"}).toUpperCase();
   body.append(h("button",{class:"fe-btn",onclick:()=>pill(t,"🕒","#ffffff","#111111")},t),h("button",{class:"fe-btn",onclick:()=>pill(dt,"📅","#ffffff","#111111")},dt),h("button",{class:"fe-btn",onclick:()=>pill(wd,"","#111111")},wd));
  }else if(cur==="men"){const [i,b]=input("username","@",v=>pill(v,"","#8b5cf6"));body.append(i,b)}
  else if(cur==="tag"){const [i,b]=input("topic","#",v=>pill(v,"","#0a84ff"));body.append(i,b)}
  else if(cur==="lab"){
   const L=[["WOW!","#ff3b30"],["LOL","#ffcc00","#111111"],["NEW","#34c759"],["LOVE ❤️","#ff2d95"],["GOOD VIBES","#0a84ff"],["MOOD","#8b5cf6"],["BEST DAY","#ff9500"],["THANK YOU","#111111"],["ON MY WAY","#0a84ff"],["BIRTHDAY 🎂","#ff2d95"]];
   body.append(h("div",{class:"fe-chips"},...L.map(([t,bg,fg])=>{const b=h("button",{class:"fc-chip",onclick:()=>pill(t,"",bg,fg)},t);b.style.background=bg;b.style.color=fg||"#fff";return b})));
  }else if(cur==="mus"){
   body.append(h("div",{style:"opacity:.75;font-size:14px"},"Pick a song from your phone. It plays in your story for up to 15 seconds."),h("button",{class:"fe-btn",onclick:()=>pick(f=>{E.setMusic(f);pill(f.name.replace(/\.[^.]+$/,"").slice(0,22),"🎵","#ff2d95")},"audio/*")},"🎵 Choose a song"));
  }
 };
 draw();document.body.append(bk);
}

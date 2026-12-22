"use strict";
// ================= TÀI KHOẢN ZELDA CLOUD: chung với Ngư Long, Ông Chủ bán Phone, Zelda Arena, Zombie Phone =================
// Máy chủ tự gộp: chỉ gửi nhánh _hangrongSave nên không đụng tới dữ liệu các game khác.
const CL_TEST = SAVE!=="hangrong_save_v2", CL_KEY = CL_TEST?SAVE+"_auth":"zp_hangrong_auth_v1", CL_API = ["https://zeldaphone.store/api/ngulong","https://zelda-phone.zelda-phone-web.workers.dev/api/ngulong"];
let acct=null, clBusy=false, clTab="in", clMsg="", clAt=0;
try{ acct=JSON.parse(localStorage.getItem(CL_KEY)||"null"); }catch(e){}
if(acct&&acct.pick) acct=null;                                   // lần trước thoát khi chưa chọn bản lưu: đăng nhập lại để chọn, không tự ghi đè
const esc = t => String(t??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function acctSave(){ try{ acct?localStorage.setItem(CL_KEY,JSON.stringify(acct)):localStorage.removeItem(CL_KEY); }catch(e){} }
async function clCall(path, body, method="POST"){
  for(const b of CL_API){
    const ctl=new AbortController(), tm=setTimeout(()=>ctl.abort(),9000);
    try{
      const h={"Content-Type":"application/json",Accept:"application/json"}; if(acct) h.Authorization="Bearer "+acct.token;
      const r=await fetch(b+path,{method,headers:h,body:body?JSON.stringify(body):undefined,signal:ctl.signal,cache:"no-store"}), d=await r.json();
      if(d&&typeof d.ok==="boolean"){ if(r.status===401&&acct&&path!=="/login"&&path!=="/google"){ acct=null; acctSave(); acctBtn(); } return d; }
    }catch(e){} finally{ clearTimeout(tm); }
  }
  return {ok:false, net:true, error:"Không nối được máy chủ. Kiểm tra mạng rồi thử lại nhé."};
}
const snapOf = u => ({pts:u.pts||1000,power:u.power||0,ownerLv:u.ownerLv||1,wins:u.wins||0,losses:u.losses||0,fish:[]});
const myData = () => { if(S) save(); return S||load(); };
// gửi bản lưu lên. fish để trống thì máy chủ hiểu là game phụ: giữ nguyên đội cá, điểm và hộp thư của Ngư Long
async function clPush(s=myData(), force=false){
  if(!acct||!s||clBusy||(acct.pick&&!force)) return {ok:false}; clBusy=true;
  try{
    const me=await clCall("/me",null,"GET"); if(!me.ok||!me.user) return {ok:false,error:me.error};
    if(!force&&acct.up&&me.user.updatedAt!==acct.up&&!acct.solo){ clAsk(); return {ok:false,error:"Hãy chọn cách đồng bộ trước nhé"}; }
    const r=await clCall("/sync",{displayName:me.user.displayName||acct.name,snapshot:snapOf(me.user),save:{_hangrongSave:s}});
    if(r.ok&&acct){ acct.last=Date.now(); acct.up=r.user&&r.user.updatedAt; acct.pick=false; acctSave(); } return r;
  } finally{ clBusy=false; }
}
// tài khoản vừa được lưu ở nơi khác (máy khác hoặc game khác): hỏi trước, không tự ghi đè
function clAsk(){
  if(!S||modalOpen()&&$("box").dataset.t!=="Tài khoản") return;
  openModal("Đồng bộ","ui3",`<p class="hp">Tài khoản của bạn vừa được dùng ở nơi khác, có thể là máy khác hoặc game khác. Bạn có chơi Phố Hàng Rong trên máy nào khác không?</p><div class="hbig"><div class="btn green" id="c1">Chỉ chơi trên máy này</div><div class="btn blue" id="c2">Có, cho tôi chọn bản lưu</div></div>`,{cls:"w560"});
  on("#c1",async()=>{ acct.solo=true; acctSave(); closeModal(); const r=await clPush(); toast(r.ok?"Đã đồng bộ, lần sau không hỏi lại":r.error||"Sẽ thử lại sau"); });
  on("#c2",()=>{ acct=null; acctSave(); clMsg="Đăng nhập lại để xem và chọn bản lưu."; clTab="in"; accModal(); });
}
async function clIn(res){                                       // đăng nhập xong: chọn bản lưu nào
  acct={token:res.token,username:res.user.username,name:res.user.displayName||res.user.username,last:0}; acctSave(); acctBtn();
  const c=res.save&&res.save._hangrongSave, m=myData();
  if(c&&typeof c==="object"&&c.stalls){ if(!m) return clUse(c,res.user.updatedAt); if(c.last===m.last&&c.money===m.money){ acct.last=Date.now(); acct.up=res.user.updatedAt; acctSave(); return accModal(); } acct.pick=true; acctSave(); return clPick(m,c,res.user.updatedAt); }
  if(m){ const r=await clPush(m,true); toast(r.ok?"Đã lưu game lên tài khoản!":r.error||"Chưa đồng bộ được, sẽ thử lại sau"); }
  accModal();
}
// lấy bản trên tài khoản: cất bản cũ của máy này rồi mới thay
function clUse(c,up){
  const old=localStorage.getItem(SAVE);
  try{ if(old) localStorage.setItem(SAVE+"_truoc_dongbo",old); localStorage.setItem(SAVE,JSON.stringify(c)); }catch(e){ return toast("Máy hết chỗ lưu, chưa lấy được bản trên tài khoản"); }
  acct.last=Date.now(); acct.up=up; acct.pick=false; acctSave(); S=null; location.reload();
}
const when = t => { const d=new Date(t||0), p=n=>String(n).padStart(2,"0"); return t?`${p(d.getHours())}:${p(d.getMinutes())} ngày ${d.getDate()}/${d.getMonth()+1}`:"không rõ"; };
function clPick(m,c,up){
  const n=(+c.last||0)>(+m.last||0), card=(s,t,id,nw)=>`<div class="card ${nw?"on":""}"><div class="cn">${t}</div><h3>${esc(s.name)} · Cấp ${+s.lvl||1}</h3><b class="gr">${fmt(+s.money||0)}</b><small>Đã bán ${+s.sold||0} món</small><small>Chơi lúc ${when(+s.last)}${nw?" (mới hơn)":""}</small><div class="btn ${nw?"green":""}" id="${id}">Chơi bản này</div></div>`;
  openModal("Chọn bản lưu","ui3",`<p class="hp">Tài khoản này đã có game Phố Hàng Rong. Bạn muốn chơi tiếp bản nào? Bản kia sẽ bị thay thế.</p><div class="grid g2">${card(m,"Trên máy này","cm",!n)}${card(c,"Trên tài khoản","cc",n)}</div>`,{cls:"w700",lock:1});
  $("cc").onclick=()=>clUse(c,up);
  $("cm").onclick=async()=>{ $("cm").textContent="Đang lưu..."; const r=await clPush(myData(),true); if(!r.ok) return clPick(m,c,up), toast(r.error||"Chưa lưu được, thử lại nhé"); toast(r.ok?"Đã lưu bản trên máy này lên tài khoản!":r.error||"Chưa lưu được, sẽ thử lại sau"); accModal(); };
}
const FB_CFG = { apiKey: 'AIzaSyCREuHJKrINsUpke5HBZOcmk4R-NN-3iWw', authDomain: 'zp-live.firebaseapp.com', projectId: 'zp-live', };
let fbP=null;
const fbLoad = () => fbP||(fbP=Promise.all([import("https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js"),import("https://www.gstatic.com/firebasejs/11.1.0/firebase-auth.js")]).then(([a,u])=>({u,auth:u.getAuth(a.initializeApp(FB_CFG,"hangrong"))})).catch(e=>{ fbP=null; throw e; }));
async function clGoogle(){
  try{
    const {u,auth}=await fbLoad(), p=new u.GoogleAuthProvider(); p.addScope("email"); p.addScope("profile"); p.setCustomParameters({prompt:"select_account"});
    const r=await u.signInWithPopup(auth,p), c=u.GoogleAuthProvider.credentialFromResult(r);
    return clCall("/google",{accessToken:c&&c.accessToken||"",idToken:c&&c.idToken||"",firebaseIdToken:await r.user.getIdToken(),snapshot:snapOf({})});
  }catch(e){ const k=String(e&&e.code||""); return {ok:false,error:/closed|cancel/.test(k)?"Bạn đã đóng cửa sổ Google.":/blocked/.test(k)?"Trình duyệt chặn cửa sổ Google. Cho phép cửa sổ bật lên rồi bấm lại nhé.":"Không mở được Google ở trình duyệt này, hãy dùng tên tài khoản và mật khẩu."}; }
}
function accModal(){
  if(TRIAL) return toast("Bản trải nghiệm không cần đăng nhập. Vào Cài đặt, bấm Về bản chính để đăng nhập");
  acctBtn();
  if(acct){
    openModal("Tài khoản","ui3",`<div class="accin"><div class="accav">${esc((acct.name[0]||"?").toUpperCase())}</div><div class="fx"><h3>${esc(acct.name)}</h3><small>Tên đăng nhập: ${esc(acct.username)}</small><small>${acct.last?"Đồng bộ lần cuối "+when(acct.last):"Chưa đồng bộ"}</small></div></div>
      <div class="hbig"><div class="btn green" id="as" ${S||load()?"":"disabled"}>Đồng bộ ngay</div><div class="btn gray" id="ao">Đăng xuất</div></div><div class="note">Game tự lưu lên tài khoản khi bạn chơi. Qua máy khác, đăng nhập cùng tài khoản để lấy bản mới nhất.</div>`,{cls:"w560"});
    on("#as",async b=>{ b.textContent="Đang đồng bộ..."; const r=await clPush(); toast(r.ok?"Đã đồng bộ xong!":r.error||"Đang bận, thử lại sau giây lát"); accModal(); });
    on("#ao",()=>{ acct=null; acctSave(); toast("Đã đăng xuất, game trên máy này vẫn còn"); accModal(); }); return;
  }
  const up=clTab==="up";
  openModal("Tài khoản","ui3",`<div class="htabs"><div class="${up?"":"on"}" data-a="in">Đăng nhập</div><div class="${up?"on":""}" data-a="up">Tạo tài khoản</div></div>
    <form class="accf" id="af"><input id="au" autocomplete="username" autocapitalize="off" maxlength="20" placeholder="Tên đăng nhập">${up?`<input id="ad" maxlength="20" placeholder="Tên hiển thị">`:""}<input id="ap" type="password" autocomplete="${up?"new-password":"current-password"}" placeholder="Mật khẩu"><p class="accm" id="am">${esc(clMsg)}</p><button class="btn big green">${up?"Tạo tài khoản":"Đăng nhập"}</button></form><div class="accor">hoặc</div><div class="btn big accg" id="ag">Tiếp tục bằng Google</div>
    <div class="note">Dùng chung tài khoản với Ngư Long, Ông Chủ bán Phone, Zelda Arena và Zombie Phone.</div>`,{cls:"w560"}); clMsg="";
  on("[data-a]",b=>{ clTab=b.dataset.a; sfx("pop"); accModal(); });
  const say1=t=>{ if($("am")) $("am").textContent=t; };
  const go=async f=>{ if(clBusy) return; clBusy=true; say1("Đang kết nối..."); let r; try{ r=await f(); }finally{ clBusy=false; } if(r&&r.ok&&r.token) return clIn(r); say1(r&&r.error||"Chưa đăng nhập được, thử lại nhé."); };
  $("af").onsubmit=e=>{
    e.preventDefault(); const u=$("au").value.trim().toLowerCase(), p=$("ap").value;
    if(!/^[a-z0-9_]{3,20}$/.test(u)) return say1("Tên đăng nhập 3 đến 20 ký tự: chữ không dấu, số hoặc dấu _."); if(p.length<4) return say1("Mật khẩu cần ít nhất 4 ký tự.");
    const nm=up?$("ad").value.trim()||u:""; go(()=>up?clCall("/register",{username:u,password:p,displayName:nm,snapshot:snapOf({})}):clCall("/login",{username:u,password:p}));
  };
  on("#ag",()=>go(clGoogle));
}
function acctBtn(){ for(const id of ["accb","snd"]){ const b=$(id); if(b) b.classList.toggle("on",!!acct); } const s=$("accs"); if(s) s.textContent=acct?"Tài khoản: "+acct.name:"Đăng nhập để đồng bộ game"; }
$("accb").onclick=$("accs").onclick=()=>{ sndInit(); accModal(); }; acctBtn();
setInterval(()=>{ if(S&&acct&&!document.hidden) clPush(); },120000);
document.addEventListener("visibilitychange",()=>{ if(document.hidden&&S&&acct&&Date.now()-clAt>30000){ clAt=Date.now(); clPush(); } });

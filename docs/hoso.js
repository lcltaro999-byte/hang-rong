// ================= HỒ SƠ: ĐỔI TÊN, ĐỔI ẢNH ĐẠI DIỆN =================
// S.av = mã ảnh đại diện ("" = khuôn mặt nhân vật đang mặc). Hình hd/av/*.png cắt bằng tools/title_av.py
const AVS = [...[1,2,3,4,5,6,7,8,9,10,11,12].map(i=>({k:"c"+i})), ...["corgi","vang","miu","muop","tho","heo"].map(p=>({k:"p_"+p})), ...["shiba","husky","poodle"].map(p=>({k:"d_"+p})),
  {k:"lan"},{k:"de"},{k:"devang"}, ...[1,2,3,4,5,6,7,8,9,10].map(i=>({k:"b"+i, b:i}))];
const avUrl = k => `hd/av/${k}.png`, avLock = a => a.b && !S.boss[a.b];
const hsCost = t => t==="ten" ? Math.max(100000, S.lvl*20000) : Math.max(50000, S.lvl*10000);
const hsName = v => String(v||"").replace(/[<>"'&`\\\u0000-\u001f]/g,"").replace(/\s+/g," ").trim().slice(0,18);
let hsTab = 0, hsPick = null, hsText = null, hsPic = null, hsUpAt = 0;                      // hsPic: ảnh trong máy vừa chọn, chưa trả tiền
const meAv = () => S.av==="me" ? S.avp||"" : S.av ? avUrl(S.av) : "";            // ảnh đại diện của mình, "" = khuôn mặt nhân vật
function hsFile(f){                                                             // cắt vuông, thu nhỏ 160px
  if(!f) return; if(!/^image\//.test(f.type)) return toast("Hãy chọn một tấm ảnh nhé"); const u=URL.createObjectURL(f), im=new Image();
  im.onload=()=>{ const s=Math.min(im.naturalWidth,im.naturalHeight), c=document.createElement("canvas"), x=c.getContext("2d"); c.width=c.height=160; x.fillStyle="#fff"; x.fillRect(0,0,160,160); x.imageSmoothingQuality="high"; x.drawImage(im,(im.naturalWidth-s)/2,(im.naturalHeight-s)*0.3,s,s,0,0,160,160); URL.revokeObjectURL(u); hsPic=c.toDataURL("image/jpeg",0.82); hsPick="me"; sfx("pop"); hsModal(); };
  im.onerror=()=>{ URL.revokeObjectURL(u); toast("Không mở được ảnh này, thử ảnh khác nhé"); }; im.src=u;
}
async function hsUp(){                                                          // gửi ảnh lên máy chủ để người chơi khác thấy trên bảng xếp hạng
  if(TRIAL || typeof acct==="undefined" || !acct || acct.pick || S.av!=="me" || !S.avp || S.avi || Date.now()-hsUpAt<120000) return; hsUpAt=Date.now(); const p=S.avp, r=await clCall("/hangrong/pic",{pic:p}); if(r.ok && /^[a-f0-9]{16}$/.test(r.id) && S.avp===p){ S.avi=r.id; save(); }
}
function hsModal(){
  if(hsPick===null) hsPick=S.av||""; const cur=S.av||"", ph=hsPic||S.avp, dirty=hsPick!==cur||hsPick==="me"&&hsPic, ca=hsCost("anh"), ct=hsCost("ten"), nm=hsText===null?S.name:hsText;
  if(khPick===null) khPick=khOn(); const face=hsPick==="me"?`<img src="${ph}">`:hsPick?`<img src="${avUrl(hsPick)}">`:dollImg("face",{glow:false}), kk=hsTab?khPick:khOn(), khN=KHUNG.filter(khReady).length;
  openModal("Hồ sơ","ui3",`<div class="hs ${hsTab?"hsk":""}"><div class="hsl"><div class="hsv">${kk?khBox(face,kk,104):`<div class="hsav">${face}</div>`}</div>
      ${hsTab?khLeft():`${!dirty?`<div class="btn gray" disabled>Đang dùng</div>`:`<div class="btn green" id="hsa" ${hsPick&&S.money<ca?"disabled":""}>Đổi ảnh<br><small>${hsPick?fmt(ca):"Miễn phí"}</small></div>`}${hsPick==="me"?`<small class="nt">Khi bạn đăng nhập, người chơi khác cũng thấy ảnh này trên bảng xếp hạng.</small>`:""}
      <div class="hsn"><b>Tên nhân vật</b><input id="hsi" maxlength="18" value="${esc(nm)}" autocomplete="off" spellcheck="false"><div class="btn" id="hst" ${S.money<ct?"disabled":""}>Đổi tên<br><small>${fmt(ct)}</small></div></div>`}</div>
    <div class="hsr"><div class="cats"><div class="cat ${hsTab?"":"on"}" data-hst="0">Ảnh đại diện</div><div class="cat ${hsTab?"on":""}" data-hst="1">Khung${khN?` (${khN})`:""}</div></div>${hsTab?khGrid(face):`<div class="hsg"><div class="hsc ${hsPick===""?"on":""}" data-av="">${dollImg("face",{glow:false})}</div><div class="hsc add ${hsPick==="me"?"on":""}" id="hsm">${ph?`<img src="${ph}"><span>${hsPick==="me"?"Chọn ảnh khác":"Ảnh của bạn"}</span>`:"<b>+</b>Ảnh trong máy"}</div><input type="file" id="hsf" accept="image/*" hidden>${AVS.map(a=>{ const l=avLock(a); return `<div class="hsc ${hsPick===a.k?"on":""} ${l?"lk":""}" data-av="${a.k}"><img src="${avUrl(a.k)}" loading="lazy">${l?"<i><img class=ic src=hd/e/lock.svg></i>":""}</div>`; }).join("")}</div>`}</div></div>`,{cls:"w960"});
  on("[data-hst]",b=>{ hsTab=+b.dataset.hst; khPick=khOn()||(KHUNG.find(khReady)||{k:""}).k; sfx("pop"); hsModal(); }); if(hsTab) return khBind();
  $("hsi").oninput=e=>{ hsText=e.target.value; };
  $("hsf").onchange=e=>hsFile(e.target.files[0]); on("#hsm",()=>{ if(ph&&hsPick!=="me"){ hsPick="me"; sfx("pop"); return hsModal(); } $("hsf").value=""; $("hsf").click(); });
  on("[data-av]",b=>{ const a=AVS.find(x=>x.k===b.dataset.av); if(a&&avLock(a)) return toast(`Hạ trùm ${BOSS[a.b]?BOSS[a.b].n:"khu "+a.b} để mở ảnh này`); hsPick=b.dataset.av; sfx("pop"); hsModal(); });
  on("#hsa",()=>{ if(hsPick){ if(S.money<ca) return toast(`Còn thiếu ${fmt(ca-S.money)}`); S.money-=ca; } if(hsPick==="me"&&hsPic){ S.avp=hsPic; S.avi=""; hsPic=null; hsUpAt=0; } S.av=hsPick; hudKey=""; hsUp(); hsDone("Đã đổi ảnh đại diện!"); });
  on("#hst",()=>{ const v=hsName($("hsi").value); if(v.length<2) return toast("Tên cần ít nhất 2 ký tự"); if(v===S.name) return toast("Tên này đang dùng rồi"); if(S.money<ct) return toast(`Còn thiếu ${fmt(ct-S.money)}`); S.money-=ct; S.name=v; hsText=null; hsDone("Đã đổi tên thành "+v); });
}
function hsDone(m){ sfx("buy"); save(); hudUpdate(); toast(m); if(typeof rkNet!=="undefined"&&rkNet) rkNet.at=0; hsModal(); }

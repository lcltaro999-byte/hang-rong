"use strict";
// ================= BẠN BÈ: ghé thăm, tặng quà, trộm, trấn lột, tỏ tình / kết nghĩa, xem nhà, kết bạn bằng ID =================
// S.fr = {d: ngày, rob: số lần trấn hôm nay, gf: số quà đã nhận hôm nay, love: id người yêu, mid: thư cuối đã đọc, r: {id: hồ sơ}, real: [bạn thật]}
const FR_KID = [3,4,7,8];                                              // nhân vật nhỏ tuổi: vật tay thay đánh nhau, kết nghĩa thay tỏ tình
const FR_ROB = 3, FR_FLOWER = 30000, FR_MAX = 30;
const frIc = k => `hd/ac/e_${k}.png`;
function FRS(){ const f=S.fr=S.fr||{}; f.r=f.r||{}; f.real=f.real||[]; const d=dayKey(); if(f.d!==d){ f.d=d; f.rob=f.gf=0; } return f; }
function frR(id){ const f=FRS(), r=f.r[id]=f.r[id]||{h:0}; if(r.d!==f.d){ r.d=f.d; r.g=r.s=r.b=r.c=r.o=r.v=0; } return r; }   // h: thân thiết, g: quà, s: trộm, b: trấn, c: tỏ tình, o: đi chơi, v: ghé
function frH(id,n){ const r=frR(id); r.h=Math.max(0,Math.min(100,r.h+n)); return r.h; }
const frKid = f => !f.real && FR_KID.includes(f.ch), frRel = f => FRS().love===f.id ? "yeu" : frR(f.id).bro ? "than" : "";
const frFind = id => friends.find(f=>String(f.id)===String(id)) || FRS().real.map(frReal).find(f=>f.id===id);
const frPow = f => Math.round(f.lv*95+200);
const REL = {yeu:["Người yêu","#ff5c8a"], than:["Anh em kết nghĩa","#2f9be8"]};

// ---- bạn thật: dữ liệu từ máy chủ, lọc sạch trước khi dùng
const frInt = (v,a,b) => Math.max(a,Math.min(b,Math.floor(+v)||0));
const frName = t => String(t||"").replace(/[<>&"'`\\]/g,"").trim().slice(0,18)||"Chủ sạp";
function frClean(p){
  const gid=String(p&&p.gid||""); if(!/^NL-\d{6}$/.test(gid)) return null; const w=p.wear||{}, D=Array.isArray(p.rooms)?p.rooms:[];
  return {gid, name:frName(p.name), sex:p.sex==="f"?"f":"m", wear:{hat:frInt(w.hat,0,35),top:frInt(w.top,0,35),bottom:frInt(w.bottom,0,35),shoes:frInt(w.shoes,0,35)}, lv:frInt(p.lv,1,999), kp:frInt(p.kp,1,10), hl:frInt(p.hl,0,9),
    st:[0,1,2,3].map(i=>{ const s=(p.st||[])[i]; return s&&STALLS[s.t]?{t:frInt(s.t,0,STALLS.length-1),b:frInt(s.b,1,3)}:null; }),
    rooms:D.slice(0,4).filter(R=>R&&roomOf(R.r)).map(R=>({r:R.r, w:/^w\d$/.test(R.w)&&skinOf(R.w)?R.w:"w0", f:/^f\d$/.test(R.f)&&skinOf(R.f)?R.f:"f0", put:(Array.isArray(R.put)?R.put:[]).slice(0,45).filter(q=>q&&decoOf(q.i)).map(q=>({i:q.i,x:frInt(q.x,-600,1800),y:frInt(q.y,0,1200),f:q.f?1:0}))}))};
}
const frObj = {};
function frReal(p){ const o=frObj[p.gid]=frObj[p.gid]||{id:p.gid, real:1, num:+p.gid.slice(3)}; return Object.assign(o,{name:p.name, ch:p.sex==="f"?2:1, lv:p.lv, kp:p.kp, stalls:p.st.some(Boolean)?p.st:[{t:0,b:1},null,null,null], money:50000+Math.min(40,p.lv)*40000, sex:p.sex, wear:p.wear, hl:p.hl, rooms:p.rooms}); }
const frPic = (f, k="w1", o={}) => f.real ? dollImg(k,{sex:f.sex,wear:f.wear,glow:false,...o}) : `<img ${o.id?`id="${o.id}"`:""} class="${o.cls||""}" src="hd/c${f.ch}.png">`;
function drawFriend(b, f){
  const d = f.real && doll(dkey(f.sex,f.wear)); if(!d || !d.ok) return drawBody(b, f.ch, S.t);
  bongNguoi(b); cx.save(); cx.translate(b.x,b.y); const kk=drawKhopDoll(b,d,S.t); cx.restore(); if(kk) return; const q=1+Math.sin(S.t*2.4)*0.012; shadow(b.x,b.y,34,9); cx.save(); cx.translate(b.x,b.y); cx.scale(2-q,q); drawDoll.put(d,"w1",0,0,{s:DSC}); cx.restore();
}

// ---- bảng bạn bè
let frTab = 0;
function busModal(t){
  if(t!=null) frTab=t; const F=FRS(), real=frTab===1, L=real?F.real.map(frReal):friends;
  const card = f => { const r=frR(f.id), q=frRel(f); return `<div class="card frc ${q}"><div class="frp">${frPic(f)}</div><div class="cn">${f.name}</div><div class="bs"><span>Cấp ${f.lv}</span><span>KP${f.kp}</span></div><div class="frh" title="Thân thiết"><img src="${frIc("heart")}"><i><u style="width:${r.h}%"></u></i><b>${r.h}</b></div>${q?`<em style="background:${REL[q][1]}">${REL[q][0]}</em>`:""}<div class="btn blue s" data-f="${f.id}">Ghé thăm</div>${real?`<div class="frx" data-x="${f.id}" title="Xóa bạn">×</div>`:""}</div>`; };
  const add = acct ? `<div class="frid"><img src="${frIc("id")}"><span>ID của bạn <b id="fme">${frMe()}</b></span><div class="btn s" id="fcp">Chép</div><input id="fin" maxlength="9" inputmode="numeric" placeholder="Nhập ID bạn bè"><div class="btn green s" id="fad">Kết bạn</div></div><p class="frm" id="frm"></p>`
    : `<div class="frid"><img src="${frIc("id")}"><span>Đăng nhập để có ID và kết bạn với người chơi khác</span><div class="btn green s" id="flg">Đăng nhập</div></div>`;
  openModal("Bạn bè","ui2",`<div class="htabs"><div class="${frTab===0?"on":""}" data-ft="0">Bạn trong phố</div><div class="${real?"on":""}" data-ft="1">Người chơi thật (${F.real.length})</div><div class="${frTab===2?"on":""}" data-ft="2">Mời bạn${rfWait()?` <u class="rfd">${rfWait()}</u>`:""}</div></div>${frTab===2?rfTab():""}${real?add:""}
    <div class="grid frg">${frTab===2?"":L.map(card).join("")}</div>${real&&acct&&!L.length?`<p class="none">Chưa có bạn nào. Hỏi ID của bạn mình rồi nhập ở trên nhé!</p>`:""}`,{cls:"w1040 wide"});
  on("[data-ft]",b=>{ sfx("pop"); busModal(+b.dataset.ft); });
  on("[data-f]",b=>{ closeModal(); visitFriend(b.dataset.f); });
  on("[data-x]",b=>{ if(!b.dataset.sure){ b.dataset.sure=1; b.textContent="Xóa?"; return; } const f=FRS(); f.real=f.real.filter(p=>p.gid!==b.dataset.x); if(f.love===b.dataset.x) f.love=null; delete f.r[b.dataset.x]; save(); busModal(); });
  on("#flg",()=>accModal()); if(frTab===2) rfBind();
  on("#fcp",()=>{ const t=frMe(), ok=()=>toast("Đã chép ID "+t); navigator.clipboard?navigator.clipboard.writeText(t).then(ok,()=>toast("ID của bạn: "+t)):toast("ID của bạn: "+t); });
  on("#fad",()=>frAdd($("fin").value));
}

// ---- máy chủ: ID, tìm bạn, thư qua lại
function frGid(u){ let h=2166136261; for(const c of "nlid:"+String(u||"").toLowerCase()){ h^=c.charCodeAt(0); h=Math.imul(h,16777619); } return "NL-"+(100000+((h>>>0)%900000)); }   // cùng cách tính với máy chủ
const frMe = () => acct ? acct.gid||frGid(acct.username) : "";
let frOff = false, frBusy = false;
async function frCall(b){ const r=await clCall("/hangrong/friends",b); if(!r.ok&&/Không tìm thấy (đường dẫn )?API/.test(r.error||"")){ frOff=true; r.error="Máy chủ chưa mở phần kết bạn, chờ bản cập nhật tới nhé."; } if(r.me&&acct&&acct.gid!==r.me){ acct.gid=r.me; acctSave(); } return r; }
function frPut(p){ const q=frClean(p); if(!q) return null; const F=FRS(), i=F.real.findIndex(x=>x.gid===q.gid); if(i>=0) F.real[i]=q; else F.real.push(q); save(); return q; }
async function frAdd(t){
  const say=m=>{ if($("frm")) $("frm").textContent=m; }, n=String(t||"").toUpperCase().replace(/[^0-9]/g,""), F=FRS(); if(n.length!==6) return say("ID gồm 6 chữ số, ví dụ NL-123456.");
  const gid="NL-"+n; if(gid===frMe()) return say("Đây là ID của chính bạn."); if(F.real.some(p=>p.gid===gid)) return say("Hai bạn đã là bạn bè rồi."); if(F.real.length>=FR_MAX) return say(`Tối đa ${FR_MAX} người bạn.`);
  if(frBusy) return; frBusy=true; say("Đang tìm..."); let r; try{ r=await frCall({act:"look",gid}); }finally{ frBusy=false; }
  if(!r.ok) return say(r.error||"Chưa tìm được, thử lại nhé."); const p=frPut(r.player); if(!p) return say("Không đọc được dữ liệu người này.");
  frSend(gid,"add"); sfx("lvl"); addLog(`Kết bạn với <b>${p.name}</b>`,gid); toast(`Đã kết bạn với ${p.name}!`); if(modalOpen()) busModal(1);
}
function frSend(gid,type){ if(acct&&!frOff) return frCall({act:"send",gid,type}); }
async function frInbox(){
  if(!S||!acct||frOff||document.hidden) return; const F=FRS(), r=await frCall({act:"inbox",ack:F.mid||0}); if(!r.ok||!Array.isArray(r.msgs)||!S) return;
  for(const m of r.msgs){ if(!(m.id>(F.mid||0))) continue; F.mid=m.id; const n=frName(m.name), gid=String(m.gid||""), fr=F.real.find(p=>p.gid===gid); if(!/^NL-\d{6}$/.test(gid)) continue;
    const st=(img,title,sub,tone,x={})=>evStrip({img,title,sub,tone,sfx:"lvl",...x});
    if(m.type==="add"){ addLog(`<b>${n}</b> (${gid}) đã kết bạn với bạn`); st(frIc("id"),"CÓ BẠN MỚI!",`${n} vừa kết bạn, ID ${gid}`,"green",{burst:true}); if(!fr&&F.real.length<FR_MAX&&m.player) frPut(m.player); }
    else if(!fr) continue;
    else if(m.type==="gift"){ if(F.gf>=5) continue; F.gf++; addMoney(10000); frH(gid,4); addLog(`<b>${n}</b> tặng bạn ${fmt(10000)}`,gid); st("hd/ui11.png",`${n.toUpperCase()} TẶNG QUÀ!`,`Nhận ${fmt(10000)}`,"gold",{burst:true}); }
    else if(m.type==="rob"){ frH(gid,-10); addLog(`<b>${n}</b> trấn lột bạn, may mà bạn giấu tiền kỹ`,gid); st(frIc("glove"),`${n.toUpperCase()} TRẤN LỘT BẠN!`,"Bạn giấu tiền kỹ nên không mất gì. Mở Nhật ký để trả thù","red",{sfx:"bad",shake:1}); }
    else if(m.type==="love"){ if(!F.love) frR(gid).ask=1; addLog(`<b>${n}</b> tặng hoa tỏ tình với bạn`,gid); st(frIc("rose"),`${n.toUpperCase()} TỎ TÌNH VỚI BẠN!`,F.love?"Nhưng bạn đã có người yêu rồi":"Ghé thăm bạn ấy để trả lời","gold",{burst:frIc("heart")}); if(F.love) frSend(gid,"no"); }
    else if(m.type==="yes"&&frR(gid).pend){ frR(gid).pend=0; if(!F.love){ F.love=gid; frH(gid,20); gainXp(60); addLog(`<b>${n}</b> đã nhận lời yêu bạn`); st(frIc("heart"),"HAI BẠN LÀ MỘT ĐÔI!",`${n} đã nhận lời`,"gold",{burst:frIc("heart")}); } }
    else if(m.type==="no"&&frR(gid).pend){ frR(gid).pend=0; addLog(`<b>${n}</b> chưa nhận lời yêu`); st(frIc("rose"),"CHƯA PHẢI LÚC...",`${n} muốn làm bạn thêm một thời gian`,"dark"); }
    else if(m.type==="bye"&&F.love===gid){ F.love=null; addLog(`<b>${n}</b> đã chia tay bạn`); } }
  hudUpdate(); save();
}
setInterval(()=>{ if(S&&acct&&!modalOpen()) frInbox(); },90000); setTimeout(frInbox,15000);

// ---- ghé thăm
function visitFriend(id){
  const f=frFind(id); if(!f) return toast("Người này không còn trong danh sách bạn"); visit=null; if(zone!=="kp") setZone("kp");
  visit=f; f.body=null; f.dk=null; npcs=[]; floats=[]; vehicles=[]; qAdd("visit",1); const r=frR(id), F=FRS();
  if(!r.v){ r.v=1; frH(id,2); const q=frRel(f); if(q&&F.gf<5){ F.gf++; const m=5000+S.lvl*800; addMoney(m); gainXp(10); addLog(`<b>${f.name}</b> biếu bạn ${fmt(m)}`); evStrip({img:frIc("heart"),title:q==="yeu"?"NGƯỜI YÊU CHỜ BẠN!":"ANH EM CHỜ BẠN!",sub:`${f.name} dúi cho bạn ${fmt(m)}`,tone:"gold",sfx:"coin",burst:true}); }
    if(f.real&&acct&&!frOff) frCall({act:"look",gid:id}).then(r=>{ if(r.ok&&FRS().real.some(p=>p.gid===id)){ const p=frPut(r.player); if(p) frReal(p); } }); }
  $("visitbar").style.display="flex"; $("stagein").classList.add("visiting"); frBar(); hudUpdate();
}
function frBar(){
  const f=visit, r=frR(f.id), q=frRel(f), kid=frKid(f), far=zone==="farm", house=zone==="room"; const B=(k,c,ic,t)=>`<div class="btn ${c}" data-v="${k}">${ic?`<img src="${ic}">`:""}${t}</div>`;
  $("visitbar").innerHTML=`<span><b>${f.name}</b><small class="frh"><img src="${frIc("heart")}"><b>${r.h}/100</b></small></span>`
    +(house?(f.rooms&&f.rooms.length>1?f.rooms.map((R,i)=>B("r"+i,f.ri===i?"green":"","",roomOf(R.r).n)).join(""):""):B("buy","","hd/ui1.png","Mua hàng")+B("gift","blue","hd/ui11.png",`Tặng ${fmt(10000)}`)+B("steal","red","hd/ui5.png","Trộm")+B("rob","red",frIc("glove"),kid?"Vật tay":"Trấn lột"))
    +B("love","pink",frIc(kid?"heart":"rose"),q?"Hẹn hò":kid?"Kết nghĩa":r.ask?"Trả lời":"Tỏ tình").replace("Hẹn hò",q==="than"?"Đi chơi":"Hẹn hò")
    +B("house","green",house?"hd/ui4.png":frIc("house"),house?"Ra phố":"Xem nhà")+(house?"":B("farm","green",far?"":"hd/uif.png",far?"Quầy hàng":"Trang trại"))+B("home","gray","","Về");
  $("visitbar").querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{ sndInit(); const k=b.dataset.v; if(/^r\d$/.test(k)) return frRoom(+k[1]); ({buy:frBuy,gift:frGift,steal:frSteal,rob:frRob,love:frLove,home:goHome,house:()=>house?(f.dk=null,setZone("kp"),frBar()):frHouse(),farm:()=>{ setZone(far?"kp":"farm"); frBar(); }})[k](); if(visit&&/buy|gift|steal/.test(k)) frBar(); });
}
function goHome(){ if(visit) visit.dk=null; const z=zone==="room"?"kp":zone; visit=null; $("visitbar").style.display="none"; $("stagein").classList.remove("visiting"); setZone(z); }
function frBuy(){ const g=pick(visit.stalls.filter(Boolean).flatMap(s=>STALLS[s.t].g)), p=Math.round(GOODS[g].p*0.9); if(S.money<p) return toast("Không đủ tiền!"); if(invCount()>=cap()) return toast("Hết chỗ chứa!"); S.money-=p; S.inv[g]=(S.inv[g]||0)+1; gainXp(3); sfx("buy"); toast(`Mua 1 ${GOODS[g].n} giá ${fmt(p)}`); hudUpdate(); }
function frGift(){ if(S.money<10000) return toast("Không đủ tiền"); const r=frR(visit.id); S.money-=10000; gainXp(12); sfx("buy"); qAdd("gift",1); const up=r.g<3; if(up) frH(visit.id,5); if(!r.g&&visit.real) frSend(visit.id,"gift"); r.g++; toast(`Tặng quà cho ${visit.name}, +12 KN${up?", thân hơn +5":""}`); addLog(`Tặng quà cho ${visit.name}`); floatText(576,560,up?"♥ +5":"♥","#ff7aa8"); hudUpdate(); }
function frSteal(){
  const r=frR(visit.id); if(r.s>=3) return toast(`${visit.name} đang canh kỹ lắm, mai quay lại nhé`); r.s++; frH(visit.id,-4);
  const p=0.35+soft(stat("khoe")+stat("khon"),0.4,60)-Math.min(40,visit.lv)*0.004;
  if(Math.random()<p){ const a=Math.round(visit.money*rnd(0.03,0.08)/1000)*1000; addMoney(a); gainXp(15); qAdd("steal",1); evStrip({img:"hd/thief.png",title:`TRỘM ĐƯỢC ${fmt(a)}`,sub:"Chuồn lẹ thôi!",tone:"green",sfx:"coin",move:"sneak",burst:true}); addLog(`Bạn đã trộm <b>${visit.name}</b> ${fmt(a)}`); }
  else { const m=Math.min(S.money,20000+S.lvl*2000); S.money-=m; evStrip({img:"hd/police.png",title:"BỊ BẮT QUẢ TANG!",sub:`Nộp phạt ${fmt(m)}`,tone:"red",sfx:"bad",shake:1,move:"stomp"}); addLog(`Trộm <b>${visit.name}</b> thất bại, mất ${fmt(m)}`); }
  hudUpdate();
}

// ---- xem nhà
const FR_HOUSE = [                                                      // tường, sàn, [món, x, y]
  ["w1","f1",[["cuaso",420,370],["tranh",800,330],["ke",330,640],["sofa",560,660],["tv",860,650],["tham",600,770],["ban",600,748],["dencay",1020,650]]],
  ["w3","f2",[["cuaso",560,370],["maylanh",860,250],["dongho",330,320],["tulanh",330,640],["beca",500,650],["sofa",730,660],["loa",990,680],["tham2",730,775],["cay",1080,760]]],
  ["w4","f0",[["dongho",560,320],["lich",420,340],["giuong",420,670],["tu",700,640],["quat",860,660],["giay",990,660],["cay",230,740]]],
  ["w2","f0",[["cuaso",500,370],["guong",790,340],["sofa",470,660],["ke",700,640],["opet",880,690],["nhameo",1010,670],["tham",500,770]]],
  ["w2","f1",[["tranh",400,330],["guong",620,340],["giuong",430,670],["bantd",660,650],["tu",860,640],["ghegau",1010,700],["tham",560,780]]],
  ["w5","f3",[["denday",480,240],["maylanh",850,250],["tranh",560,390],["beca",330,650],["giuong",560,670],["tv",850,655],["loa",1050,700],["tham2",700,785],["mai",190,700]]],
  ["w1","f3",[["cuaso",430,370],["tranh",730,330],["maylanh",930,250],["tulanh",300,640],["banan",460,690],["bep",640,650],["kechen",820,640],["tv",1010,660],["cay",200,750]]],
  ["w3","f4",[["dongho",380,320],["cuaso",620,370],["tranh",860,330],["ke",340,640],["sofa",590,660],["dencay",770,650],["tv",920,655],["tham",600,775],["ban",600,752]]],
];
function frHouse(){
  const f=visit; if(f.real){ if(f.hl<2||!f.rooms.length) return toast(`${f.name} chưa xây nhà`); } else { const [w,fl,L]=FR_HOUSE[f.id%8]; f.rooms=[{r:"khach",w,f:fl,put:L.map(([i,x,y])=>({i,x,y}))}]; }
  if(zone!=="kp") setZone("kp"); npcs=[]; floats=[]; vehicles=[]; zone="room"; rnight=false; sfx("pop"); frRoom(0); hudUpdate();
}
function frRoom(i){ visit.ri=i; visit.dk=visit.rooms[i]; roomKey=""; frBar(); }

// ---- trấn lột (nhân vật nhỏ tuổi: thi vật tay)
function frRob(){
  const f=visit, F=FRS(), r=frR(f.id), kid=frKid(f); if(r.b) return toast(`Hôm nay đã ${kid?"vật tay với":"trấn"} ${f.name} rồi`); if(F.rob>=FR_ROB) return toast(`Mỗi ngày chỉ được ${FR_ROB} lần, mai làm tiếp`);
  const a=power(), b=frPow(f), p=Math.max(0.2,Math.min(0.85,0.5+0.35*(a-b)/(a+b)+soft(stat("khoe"),0.2,40))), win=Math.round(Math.min(f.money*0.08,20000+S.lvl*3000)/1000)*1000, lose=Math.round(Math.min(S.money,15000+S.lvl*2500)/1000)*1000;
  openModal("","",`<div class="duel" id="duel"><div class="rays"></div><div class="dtitle">${kid?"THI VẬT TAY!":"TRẤN LỘT!"}</div>${dollImg("w1",{id:"dme",cls:"dme",glow:false})}${frPic(f,"w1",{id:"dth",cls:"dth"})}<canvas id="fx" width="960" height="600"></canvas>
    <div class="dsay" id="dsay">${kid?"Thua là khao trà sữa nha!":"Ê ê, định làm gì đó?"}</div><div class="dpow" id="dpow"></div>
    <div class="dbtn" id="dbtn"><div class="btn big gray" id="e1"><b>Thôi, đùa đó</b><small>Bỏ qua</small></div><div class="btn big red" id="e2"><b>${kid?"Vật tay":"Đưa tiền đây!"}</b><small>Thắng ${Math.round(p*100)}%, được ${fmt(win)}</small></div></div></div>`,{lock:true,cls:"duelbox"});
  sfx("bad"); if(!f.real){ const im=new Image(); im.onload=()=>{ const d=$("dth"); if(d&&!d.dataset.dk) d.src=im.src; }; im.src=`hd/ac/${f.ch}_a.png`; }
  const say=t=>{ const d=$("dsay"); if(!d) return; d.innerHTML=t; d.classList.remove("pop"); void d.offsetWidth; d.classList.add("pop"); }, pow=t=>{ const d=$("dpow"); d.textContent=t; d.classList.remove("go"); void d.offsetWidth; d.classList.add("go"); };
  $("e1").onclick=closeModal;
  $("e2").onclick=async()=>{
    r.b=1; F.rob++; frH(f.id,kid?3:-15); if(f.real) frSend(f.id,"rob"); const won=Math.random()<p; if(won){ addMoney(win); gainXp(20); } else S.money-=Math.min(S.money,lose); save();   // tính kết quả ngay, tắt game giữa chừng cũng không gian được
    $("dbtn").innerHTML=""; fxOpen(); const me=$("dme"), th=$("dth");
    if(kid) for(const t of ["HỰ!","CỐ LÊN!","Á Á!"]){ me.classList.add("beg"); th.classList.add("laugh"); pow(t); shake(); sfx("pop"); await wait(650); if(!$("dme")) return; me.classList.remove("beg"); th.classList.remove("laugh"); await wait(60); }
    else { fightPre(); battleStart(); myPose(me,"stance"); await wait(450); for(const [w,t,q] of [["dme","BỐP!","punch"],["dth","CHÁT!",""],["dme","BÙM!","upper"]]){ if(!$("dme")) return battleStop(); fsfx("whoosh");
        if(q){ ghost(me,3,35); me.style.translate="380px 0"; myPose(me,q); fxFist(500,320,700,290,q==="upper"?1.3:0.9,"#ff9322",0.14); } else { th.classList.add("hit"); fxFist(600,300,310,320,1,"#e0332c",0.16); }
        await wait(140); if(!$("dme")) return battleStop(); pow(t); shake(); fsfx(q==="upper"?"boom":"hook"); fxHit(q?720:270,q?290:310,q==="upper"?1.6:1.05,q?"#ffb31a":"#ff4a3a"); if(!q) myPose(me,"hurt"); await wait(300); if(!$("dme")) return battleStop(); th.classList.remove("hit"); me.style.translate="0px 0px"; myPose(me,"stance"); await wait(130); }
      battleStop(); if(!$("dme")) return; myPose(me,won?"win":"hurt"); for(const q in POSE) me.classList.remove("p-"+q); }
    if(won){ flash(); me.classList.add("win"); if(!kid) th.classList.add("flee"); say(kid?"Hu hu, bạn khỏe quá!":"Trời ơi, tiền ăn sáng của tôi!"); sfx("lvl"); burst($("duel"),22,"","72%","45%"); addLog(kid?`Thắng vật tay <b>${f.name}</b>, được ${fmt(win)}`:`Trấn lột <b>${f.name}</b> được ${fmt(win)}`); }
    else { flash("#e03e3e"); me.classList.add("lose"); th.classList.add("laugh"); say(kid?"Hi hi, khao trà sữa đi!":"Đòi trấn tôi hả? Đưa ví đây!"); sfx("bad"); addLog(kid?`Thua vật tay <b>${f.name}</b>, khao ${fmt(lose)}`:`Trấn lột <b>${f.name}</b> bị đánh lại, mất ${fmt(lose)}`); }
    await wait(900); if(!$("dbtn")) return; $("dbtn").innerHTML=`<div class="dres ${won?"good":"badr"}"><b>${won?"THẮNG RỒI! +20 KN":"THUA RỒI"}</b><span>${won?`Được ${fmt(win)}`:`Mất ${fmt(lose)}`}${kid?", thân hơn +3":", bớt thân −15"}</span></div><div class="btn big green" id="eo"><b>Xong</b></div>`; $("eo").onclick=closeModal; hudUpdate(); if(visit) frBar(); save();
  };
}

// ---- tỏ tình / kết nghĩa
function frLove(){
  const f=visit, F=FRS(), r=frR(f.id), kid=frKid(f), q=frRel(f), p=Math.max(0.05,Math.min(0.95,0.05+r.h/100*0.8+soft(stat("dep"),0.15,60))), im=k=>f.real?frPic(f):`<img src="hd/ac/${f.ch}_${k}.png" onerror="this.onerror=null;this.src='hd/c${f.ch}.png'">`;
  const show=(pic,title,txt,btn)=>{ openModal(kid||q==="than"?"Kết nghĩa":"Chuyện tình cảm",null,`<div class="lvw"><div class="lvp">${dollImg("w1",{glow:false})}<img class="lvh" src="${frIc("heart")}">${pic}</div><h3>${title}</h3><div class="frh big"><img src="${frIc("heart")}"><i><u style="width:${r.h}%"></u></i><b>${r.h}/100</b></div><p>${txt}</p><div class="hbig">${btn}</div></div>`,{cls:"w700"}); frBar(); };
  const done=()=>{ hudUpdate(); save(); };
  if(q){ show(im(q==="yeu"?"f":"c"),`${f.name} là ${q==="yeu"?"người yêu":"anh em kết nghĩa"} của bạn`,"Mỗi ngày ghé thăm sẽ được biếu chút tiền. Đi chơi mỗi ngày một lần để thân hơn.",`<div class="btn green" id="lo" ${r.o?"disabled":""}>${r.o?"Hôm nay đã đi chơi":q==="yeu"?"Hẹn hò, +25 KN":"Đi cà phê, +25 KN"}</div><div class="btn gray" id="lb">${q==="yeu"?"Chia tay":"Thôi kết nghĩa"}</div>`);
    on("#lo",()=>{ if(r.o) return; r.o=1; frH(f.id,6); gainXp(25); sfx("lvl"); done(); frLove(); burst($("box"),18,frIc("heart"),"50%","40%"); });
    on("#lb",b=>{ if(!b.dataset.sure){ b.dataset.sure=1; b.textContent="Chắc chưa?"; return; } if(q==="yeu"){ F.love=null; if(f.real) frSend(f.id,"bye"); } else r.bro=0; r.h=Math.round(r.h/2); addLog(`${q==="yeu"?"Chia tay":"Thôi kết nghĩa với"} <b>${f.name}</b>`); done(); closeModal(); frBar(); }); return; }
  if(!kid&&F.love) return toast(`Bạn đang là người yêu của ${(frFind(F.love)||{name:"người khác"}).name} mà!`);
  if(r.ask){ show(im("f"),`${f.name} đã tỏ tình với bạn`,"Bạn trả lời sao đây?",`<div class="btn green" id="ly">Đồng ý</div><div class="btn gray" id="ln">Làm bạn thôi</div>`);
    on("#ly",()=>{ r.ask=0; F.love=f.id; frH(f.id,20); gainXp(60); frSend(f.id,"yes"); sfx("lvl"); done(); frLove(); burst($("box"),26,frIc("heart"),"50%","40%"); }); on("#ln",()=>{ r.ask=0; frSend(f.id,"no"); done(); closeModal(); frBar(); }); return; }
  const nd=30, cost=FR_FLOWER, st=r.pend?"Đang chờ bạn ấy trả lời.":r.c?"Hôm nay đã ngỏ lời rồi, mai thử lại nhé.":r.h<nd?`Cần thân thiết ${nd} trở lên. Ghé thăm và tặng quà mỗi ngày để thân hơn.`:f.real?"Bạn ấy sẽ nhận được hoa và trả lời khi vào game.":`Khả năng đồng ý: ${Math.round(p*100)}%. Càng thân, càng đẹp thì càng dễ.`, ok=!r.pend&&!r.c&&r.h>=nd;
  show(im("s"),kid?`Kết nghĩa với ${f.name}?`:`Tỏ tình với ${f.name}?`,st,`<div class="btn ${ok?"green":""}" id="lg" ${ok?"":"disabled"}>${kid?"Mời trà sữa":"Tặng bó hoa"} (${fmt(cost)})</div>`);
  on("#lg",async()=>{ if(!ok||r.c) return; if(S.money<cost) return toast("Không đủ tiền"); S.money-=cost; r.c=1;
    if(f.real){ if(!acct){ S.money+=cost; r.c=0; return toast("Đăng nhập để gửi hoa cho bạn ấy"); } const x=await frCall({act:"send",gid:f.id,type:"love"}); if(!x.ok){ S.money+=cost; r.c=0; return toast(x.error||"Chưa gửi được"); } r.pend=1; sfx("buy"); addLog(`Tặng hoa tỏ tình <b>${f.name}</b>`); toast("Đã gửi hoa, chờ bạn ấy trả lời!"); done(); closeModal(); if(visit) frBar(); return; }
    const yes=Math.random()<p; if(yes){ if(kid) r.bro=1; else F.love=f.id; frH(f.id,15); gainXp(60); sfx("lvl"); addLog(kid?`Kết nghĩa với <b>${f.name}</b>`:`<b>${f.name}</b> đã nhận lời yêu bạn`); done(); show(im(kid?"c":"f"),kid?"Từ nay là anh em!":`${f.name} đã đồng ý!`,kid?"Có phúc cùng hưởng, có trà sữa cùng uống. +60 KN":"Từ giờ hai bạn là một đôi. +60 KN",`<div class="btn green" id="lk">Tuyệt vời!</div>`); burst($("box"),30,frIc("heart"),"50%","40%"); }
    else { frH(f.id,-3); sfx("bad"); addLog(`${f.name} chưa nhận lời`); done(); show(im("a"),"Chưa được rồi...",pick(["Mình chỉ xem bạn là bạn thôi à.","Để mình suy nghĩ thêm đã nha.","Bữa nay tui đang bực, bữa khác đi!"]),`<div class="btn" id="lk">Hẹn dịp khác</div>`); }
    on("#lk",()=>{ closeModal(); frBar(); }); });
}

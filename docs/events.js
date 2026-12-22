"use strict";
// ================= HOẠT ẢNH & SỰ KIỆN =================
const $ = id => document.getElementById(id);
const wait = ms => new Promise(r=>setTimeout(r,ms));
function shake(){ const g=$("stagein"); g.classList.remove("shake"); void g.offsetWidth; g.classList.add("shake"); }
function flash(col="#fff"){ const f=$("flash"); f.style.background=col; f.classList.remove("go"); void f.offsetWidth; f.classList.add("go"); }
// xu / hình nhỏ bắn ra trong một khung
function burst(host, n=16, img="", x="50%", y="50%"){
  for(let i=0;i<n;i++){ const d=document.createElement("i"); d.className="bit"; if(img) d.style.background=`url(${img}) center/contain no-repeat`; else d.classList.add("xu");
    const a=Math.random()*Math.PI*2, r=90+Math.random()*190;
    d.style.left=x; d.style.top=y; d.style.setProperty("--x",Math.cos(a)*r+"px"); d.style.setProperty("--y",Math.sin(a)*r-70+"px"); d.style.setProperty("--r",Math.random()*720-360+"deg"); d.style.animationDelay=Math.random()*0.12+"s";
    host.appendChild(d); setTimeout(()=>d.remove(),1300); }
}

// --- Dải thông báo lớn lướt ngang màn hình (không chặn chơi)
const evQueue = []; let evBusy = 0;
function evStrip(o){ evQueue.push(o); evStep(0); }
function evStep(dt){
  if(evBusy>0){ evBusy-=dt; return; }
  const o = evQueue.shift(); if(!o) return;
  evBusy = 3.1; const e = $("evs");
  e.className = "evs "+(o.tone||"");
  e.innerHTML = `<div class="evband"></div><div class="evin"><div class="evpic ${o.move||""}"><img src="${o.img}" ${o.flip?'style="transform:scaleX(-1)"':""}></div><div class="evtx"><b>${o.title}</b><span>${o.sub||""}</span></div></div>`;
  void e.offsetWidth; e.classList.add("on"); if(o.sfx) sfx(o.sfx); if(o.shake) shake(); if(o.flash) flash(o.flash);
  if(o.burst) setTimeout(()=>burst(e, 18, o.burst===true?"":o.burst, "30%","50%"), 350);
  clearTimeout(evStep.h); evStep.h = setTimeout(()=>e.classList.remove("on"), 2800);
}

// --- Bảo kê chặn đường
function thugEvent(){
  const L = S.lvl, fee = Math.max(10000, Math.min(Math.round(S.money*0.04/1000)*1000, 40000+L*25000));
  const pWin = Math.min(0.85, 0.3+soft(stat("khoe"),0.6,30)), pBeg = Math.min(0.85, 0.35+soft(stat("khon"),0.5,30));
  openModal("", "", `<div class="duel" id="duel"><div class="rays"></div>
    <div class="dtitle">BẢO KÊ CHẶN ĐƯỜNG!</div>
    ${dollImg("w1",{id:"dme",cls:"dme",glow:false})}<img class="dth" id="dth" src="hd/thug.png"><canvas id="fx" width="960" height="600"></canvas>
    <div class="dsay" id="dsay">Muốn bán ở đây hả?<br>Nộp <b>${fmt(fee)}</b> tiền chỗ!</div><div class="dpow" id="dpow"></div>
    <div class="dbtn" id="dbtn"><div class="btn big" id="e1"><b>Nộp tiền</b><small>−${fmt(fee)}</small></div><div class="btn big blue" id="e3"><b>Năn nỉ</b><small>Thành công ${Math.round(pBeg*100)}% (Khôn)</small></div><div class="btn big red" id="e2"><b>Đánh đuổi</b><small>Thắng ${Math.round(pWin*100)}% (Khỏe)</small></div></div></div>`, {lock:true, cls:"duelbox"});
  sfx("bad"); setTimeout(shake, 420);
  const say = t => { const d=$("dsay"); d.innerHTML=t; d.classList.remove("pop"); void d.offsetWidth; d.classList.add("pop"); };
  const end = async (title, sub, good) => { await wait(900); $("dbtn").innerHTML=`<div class="dres ${good?"good":"badr"}"><b>${title}</b><span>${sub}</span></div><div class="btn big green" id="eo"><b>Tiếp tục bán</b></div>`; $("eo").onclick=closeModal; hudUpdate(); save(); };
  const pow = t => { const d=$("dpow"); d.textContent=t; d.classList.remove("go"); void d.offsetWidth; d.classList.add("go"); };
  const pick1 = f => { $("dbtn").innerHTML=""; f(); };
  $("e1").onclick = ()=>pick1(async()=>{ S.money=Math.max(0,S.money-fee); addLog(`Nộp bảo kê <b>${fmt(fee)}</b>`); sfx("coin"); burst($("duel"),14,"","50%","60%"); say("Ngoan! Vậy có phải nhanh không."); $("dth").classList.add("laugh"); end("Đã nộp "+fmt(fee),"Gã bảo kê bỏ đi, sạp hàng yên ổn.",false); });
  $("e3").onclick = ()=>pick1(async()=>{ $("dme").classList.add("beg"); say("Hừm… để coi…"); await wait(1100);
    if(Math.random()<pBeg){ const f=Math.round(fee*0.3/1000)*1000; S.money-=Math.min(S.money,f); gainXp(12); addLog(`Năn nỉ bảo kê, chỉ mất <b>${fmt(f)}</b>`); say("Thôi được, tha cho lần này!"); sfx("buy"); end("Năn nỉ thành công! +12 KN","Chỉ phải đưa "+fmt(f)+" tiền trà nước.",true); }
    else { const f=Math.round(fee*1.2/1000)*1000, m=Math.min(S.money,f); S.money-=m; addLog(`Năn nỉ bảo kê không xong, mất <b>${fmt(m)}</b>`); say("Không có tha gì hết!"); sfx("bad"); shake(); end("Gã không mủi lòng","Mất "+fmt(m)+". Tăng Khôn để nói khéo hơn.",false); } });
  $("e2").onclick = ()=>pick1(async()=>{
    fightPre(); battleStart(); fxOpen(); const me=$("dme"); myPose(me,"stance"); await wait(500); if(!$("dme")) return;
    for(const [w,t,p] of [["dme","BỐP!","punch"],["dth","CHÁT!",""],["dme","BỤP!","kick"],["dth","BINH!",""],["dme","BÙM!","upper"]]){ fsfx("whoosh");
      if(p){ ghost(me,3,35); me.style.translate="380px 0"; myPose(me,p); if(p==="kick") fxSlash(640,300,140,2.3,-0.5,"#ffcf3f",30); else fxFist(500,320,700,290,p==="upper"?1.3:0.9,"#ff9322",0.14); } else { $(w).classList.add("hit"); fxFist(600,300,310,320,1,"#e0332c",0.16); }
      await wait(140); if(!$("dme")) return; pow(t); shake(); fsfx(p==="upper"?"boom":"hook"); fxHit(p?720:270,p?290:310,p==="upper"?1.6:1.05,p?"#ffb31a":"#ff4a3a"); if(!p) myPose(me,"hurt");
      await wait(300); if(!$("dme")) return; $(w).classList.remove("hit"); me.style.translate="0px 0px"; myPose(me,"stance"); await wait(130); if(!$("dme")) return; }
    battleStop(); const won=Math.random()<pWin; myPose(me,won?"win":"hurt"); for(const q in POSE) me.classList.remove("p-"+q);
    if(won){ S.thug++; tetQ("boss"); const ch=Math.random()<0.4; if(ch) S.chest[1]++; const r=20000+L*6000; addMoney(r); gainXp(30); flash(); $("dth").src="hd/thugcry.png"; $("dth").classList.add("flee"); $("dme").classList.add("win"); say("Huhu, má ơi cứu con!"); sfx("lvl"); burst($("duel"),22,"","72%","45%"); addLog(`Đuổi được bảo kê, nhặt được <b>${fmt(r)}</b>`); end("THẮNG RỒI! +30 KN","Gã chạy mất dép, đánh rơi "+fmt(r)+(ch?" và một Hòm Gỗ!":"."),true); }
    else { const m=Math.min(S.money,Math.round(fee*1.6/1000)*1000); S.money-=m; flash("#e03e3e"); $("dme").classList.add("lose"); $("dth").classList.add("laugh"); say("Yếu mà đòi ra gió!"); sfx("bad"); addLog(`Đánh bảo kê bị thua, mất <b>${fmt(m)}</b>`); end("Thua rồi…","Mất "+fmt(m)+". Tăng Khỏe rồi phục thù nhé.",false); } });
}

function randomEvent(){
  const L = S.lvl, r = Math.random();
  // người mới được bảo vệ: chưa gặp bảo kê, trộm và công an trong vài cấp đầu
  if(r<0.2 && L>=3){ if(!S.boss[S.kp] || Math.random()<0.25) return thugEvent(); return; }   // khu đã hạ trùm: bảo kê ít tới
  if(r<0.34 && L>=2){ police=10; npcs.forEach(n=>{ if(n.state!=="leave"){ n.tx=null; n.stall=null; n.state="walk"; } }); addLog("Bị công an dẹp vỉa hè");
    return evStrip({img:"hd/police.png", title:"DẸP VỈA HÈ!", sub:"Tạm ngưng bán 10 giây", tone:"red", sfx:"bad", shake:1, move:"stomp"}); }
  if(r<0.46 && L>=4){ const f=pick(friends), amt=Math.min(Math.round(S.money*rnd(0.015,0.035)/1000)*1000, 30000+L*15000);
    if(Math.random()<petB("trom")){ const n=S.pets[S.pet].n; pet&&(pet.happy=3); petExp(5); addLog(`<b>${n}</b> đuổi <b>${f.name}</b> chạy mất dép`); return evStrip({img:petUrl(S.pet), title:`${n.toUpperCase()} ĐUỔI TRỘM!`, sub:`${f.name} định lẻn vào, bị rượt chạy mất dép`, tone:"green", sfx:"lvl", burst:true}); }
    if(amt>0){ S.money-=amt; addLog(`<b>${f.name}</b> đã trộm của bạn ${fmt(amt)}`, f.id); evStrip({img:"hd/thief.png", title:`MẤT TRỘM ${fmt(amt)}!`, sub:`${f.name} vừa lẻn vào. Mở Nhật ký để trả thù`, tone:"dark", sfx:"bad", move:"sneak"}); hudUpdate(); } return; }
  if(r<0.68){ rush=40; addLog("Giờ cao điểm, khách kéo tới đông"); return evStrip({img:"hd/n5.png", title:"GIỜ CAO ĐIỂM!", sub:"40 giây khách kéo tới đông, giá bán tăng 30%", tone:"gold", sfx:"lvl", burst:true}); }
  if(r<0.86){ const g=Math.floor(Math.random()*GOODS.length), q=Math.min(3+Math.floor(Math.random()*5), cap()-invCount());
    if(q>0){ S.inv[g]=(S.inv[g]||0)+q; addLog(`Nhặt được ${q} ${GOODS[g].n}`); evStrip({img:`hd/i${g+1}.png`, title:`NHẶT ĐƯỢC ${q} ${GOODS[g].n.toUpperCase()}`, sub:"Ai đó bỏ quên, đã cất vào túi hàng", tone:"green", sfx:"buy", burst:`hd/i${g+1}.png`}); hudUpdate(); } return; }
  if(r<0.93 && decoEvent()) return;
  const b = 20000+Math.round(Math.random()*(20+L*4))*1000; addMoney(b); addLog(`Khách boa ${fmt(b)}`); hudUpdate();
  evStrip({img:"hd/n4.png", title:`KHÁCH BOA ${fmt(b)}`, sub:"Phục vụ dễ thương quá trời", tone:"gold", sfx:"coin", burst:true});
}

// --- Cứu trợ khi trắng tay để không bao giờ bị kẹt
function rescue(){
  if(modalOpen()||visit||S.money>=15000||invCount()>0) return;
  if(S.help.day!==dayKey()) S.help={day:dayKey(), n:0}; if(S.help.n>=3) return;
  S.help.n++; const a=70000+S.lvl*8000; S.money+=a; addLog(`Cô Sáu cho vốn làm lại <b>${fmt(a)}</b>`);
  openModal("Cô Sáu thương tình","n7",`<div class="giftrow"><img src="hd/c6.png"><div><p>“Trắng tay rồi hả con? Cầm đỡ chút vốn mà nhập hàng, lời rồi thì ráng giữ nghen.”</p><div class="giftm">+${fmt(a)}</div><div class="btn green" onclick="closeModal();marketModal()">Đi nhập hàng</div></div></div>`); sfx("coin"); hudUpdate();
}

// --- Lên cấp: chữ lớn, hào quang quanh nhân vật, pháo hoa, nhạc mừng
let lvAuraT = 0;
function levelUp(lv, pts){
  lvAuraT = 3; sfx("levelup"); flash("#fff3b0");
  const e=document.createElement("div"); e.className="lvup";
  e.innerHTML=`<div class="lvrays"></div><div class="lvbox"><b>LÊN CẤP!</b><div class="lvn">${lv}</div><span>+${pts} điểm tiềm năng</span></div>`;
  $("stage").appendChild(e); setTimeout(()=>e.classList.add("out"),2500); setTimeout(()=>e.remove(),3000);
  const C=["#ffd23f","#ff5a4a","#5ad1ff","#9dff6a","#ff8ae2","#ffffff"];
  for(let k=0;k<5;k++) setTimeout(()=>{ const x=15+Math.random()*70, y=14+Math.random()*34, c=C[k%C.length];
    for(let i=0;i<26;i++){ const d=document.createElement("i"); d.className="bit fw"; d.style.background=`radial-gradient(#fff 20%,${c} 45%,transparent 72%)`; const a=i/26*Math.PI*2, r=110+Math.random()*70;
      d.style.left=x+"%"; d.style.top=y+"%"; d.style.setProperty("--x",Math.cos(a)*r+"px"); d.style.setProperty("--y",Math.sin(a)*r+40+"px"); d.style.setProperty("--r","0deg"); e.appendChild(d); } }, 150+k*320);
}
function lvAura(dt){
  if(lvAuraT<=0||visit||!player) return; lvAuraT-=dt; const a=Math.min(1,lvAuraT/0.8), x=player.x, y=player.y-(riding()?100:80), R=150;
  cx.save(); cx.globalAlpha=a*0.9; const g=cx.createRadialGradient(x,y,10,x,y,R); g.addColorStop(0,"#fff6c0"); g.addColorStop(0.45,"#ffd23f88"); g.addColorStop(1,"#ffd23f00"); cx.fillStyle=g; cx.beginPath(); cx.arc(x,y,R,0,7); cx.fill();
  cx.translate(x,y); cx.rotate(S.t*0.8); cx.fillStyle="#fff3a8"; cx.globalAlpha=a*0.45; for(let i=0;i<12;i++){ cx.rotate(Math.PI/6); cx.beginPath(); cx.moveTo(0,0); cx.lineTo(R*1.15,-9); cx.lineTo(R*1.15,9); cx.fill(); }
  cx.restore();
  if(Math.random()<dt*30){ const q=rnd(0,6.28), r=rnd(20,90); sparkAt(x+Math.cos(q)*r, y+Math.sin(q)*r*1.3); }
}
function sparkAt(x,y){ if(sparks.length<160) sparks.push({x,y,vx:rnd(-20,20),vy:rnd(-90,-40),t:0,life:rnd(0.6,1),c:Math.random()<0.6?"#fff3a8":"#ffc93a",r:rnd(2,4)}); }

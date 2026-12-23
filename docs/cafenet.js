"use strict";
// ================= QUÁN CAFE ONLINE: thấy nhau, nhắn tin, thả cảm xúc =================
// Vào quán thì 3 giây hỏi máy chủ một lần (một mình thì 6 giây). Chưa đăng nhập hoặc bản trải nghiệm: chỉ xem.
let cnOn = false, cnTimer = 0, cnBusy = false, cnOff = false, cnSince = 0, cnTotal = 0, cnQ = "", cnErr = "", cnOpen = false, cnNew = 0, cnMine = "", cnGen = 0;
let cnPeople = [], cnLog = [], cnMe = {say:"", t:0, e:"", et:0, ei:0};
const cnMute = new Set();                                             // người bị ẩn tin trong lần chơi này
const CN_EMO = [["note","Lắc lư"],["heart","Thả tim"],["mad","Bực"],["zz","Buồn ngủ"]];
const cnCan = () => !!acct && !acct.pick && !TRIAL;
const cnText = t => String(t||"").replace(/[<>\u0000-\u001f]/g," ").slice(0,90);

function cnStart(){ cnStop(); cnOn = true; cnGen++; cnPeople = []; cnLog = []; cnSince = 0; cnTotal = 0; cnQ = ""; cnErr = ""; cnNew = 0; cnMe = {say:"", t:0, e:"", et:0, ei:cnMe.ei}; cnUi(); cnPoll(); }
function cnStop(){
  if(!cnOn) return; cnOn = false; clearTimeout(cnTimer); if(cnCan()&&!cnOff) clCall("/hangrong/cafe",{leave:1});
  for(const k of Object.keys(DOLLS)) if(k[6]==="L") delete DOLLS[k]; cnPeople = []; const b = $("cfchat"); if(b) b.remove(); }
const cnBody = () => cnCan() ? {name:S.name, sex:S.sex, wear:S.wear, lv:S.lvl, tw:S.tw, x:Math.round(player.x), y:Math.round(player.y), f:player.face<0?-1:1, e:cnMe.e, ei:cnMe.ei, since:cnSince} : {since:cnSince};
async function cnPoll(){
  clearTimeout(cnTimer); if(!cnOn) return; const g = cnGen;
  if(document.hidden || cnBusy || !S){ cnTimer = setTimeout(cnPoll, 2000); return; }
  cnBusy = true; const b = cnBody(), q = cnQ; if(q&&cnCan()) b.say = q; let r; try{ r = await clCall("/hangrong/cafe", b); } finally{ cnBusy = false; }
  if(g!==cnGen || !cnOn) return;
  if(r.ok){ if(q&&cnQ===q) cnQ = ""; cnErr = ""; cnTake(r); if(q){ if(r.sayErr) toast(r.sayErr); } }
  else if(/Không tìm thấy (đường dẫn )?API/.test(r.error||"")){ cnOff = true; cnQ = ""; cnErr = "Quán online sẽ mở khi máy chủ được cập nhật."; cnUi(); return; }
  else { cnErr = r.net?"Mất mạng, đang thử lại...":r.error||""; cnStat(); if(q) { cnQ = ""; toast("Chưa gửi được tin, thử lại nhé"); } }
  cnTimer = setTimeout(cnPoll, cnQ ? 300 : cnPeople.length ? 3000 : 6000);
}
function cnTake(r){
  cnMine = r.me||""; cnTotal = frInt(r.total,0,999); const seen = new Set();
  for(const p of Array.isArray(r.people)?r.people.slice(0,12):[]){
    const gid = String(p.gid||""); if(!/^NL-\d{6}$/.test(gid) || gid===cnMine || seen.has(gid)) continue; seen.add(gid);
    const w = Array.isArray(p.w)?p.w:[], x = frInt(p.x,-400,1600), y = frInt(p.y,WALK_Y0,WALK_Y1+40); let o = cnPeople.find(q=>q.gid===gid);
    if(!o){ o = {gid, b:mkBody(x,y), say:"", sayT:0, em:"", emT:0, ei:frInt(p.ei,0,1e9), a:0}; o.b.face = p.f<0?-1:1; cnPeople.push(o); }
    Object.assign(o, {n:frName(p.name), sex:p.sex==="f"?"f":"m", lv:frInt(p.lv,1,999), tx:x, ty:y, f:p.f<0?-1:1, gone:0, tw:(Array.isArray(p.tw)?p.tw:[]).filter(k=>titleOf(k)).slice(0,3)});
    o.wear = {}; PARTK.forEach((k,i)=>{ const v = frInt(w[i],0,35); o.wear[k] = SETS[v]?v:0; }); o.set = setOf(o.wear);
    if(p.ei>o.ei){ o.ei = p.ei; if(CN_EMO.some(e=>e[0]===p.e)){ o.em = p.e; o.emT = 4; } }
  }
  for(const o of cnPeople) if(!seen.has(o.gid)) o.gone = 1;
  let add = 0; for(const m of Array.isArray(r.msgs)?r.msgs:[]){ const id = +m.id||0; if(id<=cnSince) continue; cnSince = id; const gid = String(m.gid||""), txt = cnText(m.txt), me = gid===cnMine&&!!gid; if(!txt||cnMute.has(gid)) continue;
    cnLog.push({id, gid, n:frName(m.name), txt, me}); add++; if(me){ if(m.age<15000){ cnMe.say = txt; cnMe.t = 6; } } else { const o = cnPeople.find(q=>q.gid===gid); if(o&&m.age<15000){ o.say = txt; o.sayT = 7; } if(!cnOpen) cnNew++; } }
  if(cnLog.length>40) cnLog = cnLog.slice(-40);
  if(add){ cnList(); if(!cnOpen&&cnNew) sfx("pop"); } cnStat();
}
function cnTick(dt){
  if(!cnOn) return; if(cnMe.t>0) cnMe.t -= dt; if(cnMe.et>0) cnMe.et -= dt;
  for(const o of cnPeople){
    const b = o.b, dx = o.tx-b.x, dy = o.ty-b.y, d = Math.hypot(dx,dy), sp = Math.min(330, 120+d*0.6); if(o.sayT>0) o.sayT -= dt; if(o.emT>0) o.emT -= dt;
    stepBody(b, dt, d>4?dx/d*Math.min(sp,d*5):0, d>4?dy/d*Math.min(sp,d*5):0, sp); if(d<=4) b.face += (o.f-b.face)*Math.min(1,dt*9);
    o.a = Math.max(0, Math.min(1, o.a+(o.gone?-dt*1.5:dt*2))); }
  cnPeople = cnPeople.filter(o=>!(o.gone&&o.a<=0));
  // quán đông: chỉ 4 người gần mình nhất hiện đủ cánh và danh hiệu, còn lại giản lược cho máy nhẹ, chữ khỏi chồng nhau
  const many = cnPeople.length>4; [...cnPeople].sort((a,b)=>Math.abs(a.b.x-player.x)-Math.abs(b.b.x-player.x)).forEach((o,i)=>{ o.fx = !many||i<4; o.tn = !many?o.tw:cnPeople.length>7||i>3?[]:o.tw.slice(-1); });
}
const cnKey = o => dkey(o.sex,o.wear).slice(0,5)+"1L";                 // L: bản nhẹ, chỉ ghép dáng đứng và đi
function cnDraw(o){
  const b = o.b, d = doll(cnKey(o)), k = b.moving?["w2","w3","w4","w3"][Math.floor(b.phase*2)%4]:"w1", em = o.emT>0?o.em:"", t = S.t; cx.save(); cx.globalAlpha = o.a;
  if(o.set&&o.fx) setVfx(cx, o.set, b.x, b.y, CHAR_H, t+o.ei%7, false); cx.globalAlpha = o.a;
  if(!d.ok) drawBody(b, o.sex==="f"?2:1, t);
  else { const bt = t*2.1*Math.PI, br = b.moving?Math.abs(Math.sin(b.phase*Math.PI))*0.012:Math.sin(t*2.1+b.x)*0.014, rot = b.moving?b.tilt:em==="note"?Math.sin(bt*0.5)*0.11:em==="mad"?Math.sin(t*38)*0.02:em==="zz"?0.06:Math.sin(t*0.9+b.x)*0.02;
    bongNguoi(b); cx.save(); cx.translate(b.x, b.y-(em==="note"&&!b.moving?Math.abs(Math.sin(bt))*9:0)); cx.rotate(rot); cx.scale(matNguoi(b)*(1-br*0.8), 1+br); if(!drawKhopDoll(b,d,t,{bare:1})) drawDoll.put(d,k,0,0,{s:DSC}); cx.restore(); }
  if(o.set&&o.fx){ cx.globalAlpha = o.a; setVfx(cx, o.set, b.x, b.y, CHAR_H, t+o.ei%7, true); }
  cx.globalAlpha = o.a; const y = b.y-CHAR_H-(o.wear.hat?22:12); label(b.x, y, o.n, o.set?SETS[o.set].c:"#b9f5a0", 16);
  cx.font = `700 ${16*TXS}px `+FONT; const w = cx.measureText(o.n).width; cx.fillStyle = "#39d353"; cx.strokeStyle = "#0d3b17"; cx.lineWidth = 2; cx.beginPath(); cx.arc(b.x-w/2-11, y-5, 5, 0, 7); cx.fill(); cx.stroke();
  if(o.tn&&o.tn.length) drawTitles(b.x, y-18, o.tn, o.sex); cx.restore(); cx.globalAlpha = 1;
}
function cnItems(items){ for(const o of cnPeople) items.push({y:o.b.y, f:()=>cnDraw(o)}); }
// bong bóng nhiều dòng
function cnBubble(x, y, txt){
  const F = 17*TXS; cx.font = `700 ${F}px `+FONT; const L = []; let q = ""; const max = 250;
  for(let w of txt.split(" ")){ while(cx.measureText(w).width>max){ let n = w.length; while(cx.measureText(w.slice(0,n)).width>max) n--; if(q){ L.push(q); q = ""; } L.push(w.slice(0,n)); w = w.slice(n); } const s = q?q+" "+w:w; if(cx.measureText(s).width>max){ L.push(q); q = w; } else q = s; } if(q) L.push(q);
  const w = Math.max(...L.map(s=>cx.measureText(s).width))+28, h = L.length*F*1.2+12, bx = Math.max(left()+8, Math.min(right()-w-8, x-w/2)), by = Math.max(130, y-h);
  cx.fillStyle = "#fff"; cx.strokeStyle = "#7a4a1a"; cx.lineWidth = 3; cx.beginPath(); cx.roundRect(bx,by,w,h,15); cx.fill(); cx.stroke(); cx.beginPath(); cx.moveTo(x-7,by+h-1.5); cx.lineTo(x,by+h+10); cx.lineTo(x+7,by+h-1.5); cx.fill();
  cx.fillStyle = "#4a2a12"; cx.textAlign = "center"; L.forEach((s,i)=>cx.fillText(s, bx+w/2, by+F*1.05+4+i*F*1.2));
}
function cnEmo(k, b, t, top){ const im = cfEm(k); if(!im.naturalWidth) return; for(let i=0;i<2;i++){ const q = (S.t*0.55+i/2)%1, s = 34*(0.7+q*0.4), w = s*im.naturalWidth/im.naturalHeight, x = b.x+(i?1:-1)*(38+q*12)+Math.sin(q*7)*4; cx.globalAlpha = Math.min(1,q*5,(1-q)*3,t*2); cx.drawImage(im, x-w/2, b.y-CHAR_H*0.8-q*46-s/2, w, s); } cx.globalAlpha = 1; }
function cnOver(){
  if(!cnOn) return; for(const o of cnPeople){ if(o.emT>0) cnEmo(o.em, o.b, o.emT); if(o.sayT>0) cnBubble(o.b.x, o.b.y-CHAR_H-(o.wear.hat?46:36)-titlesH(o.tn||[]), o.say); }
  if(cnMe.et>0) cnEmo(cnMe.e, player, cnMe.et); if(cnMe.t>0){ const [x,y] = meAt(); cnBubble(x, y-4, cnMe.say); }
}
function cnHit(p){ const o = cnPeople.find(o=>!o.gone && Math.abs(p.x-o.b.x)<40 && p.y>o.b.y-CHAR_H-20 && p.y<o.b.y+10); if(o) cnCard(o); return !!o; }

// ---- thẻ người chơi: chào, kết bạn, ẩn tin
function cnCard(o){
  sfx("pop"); const fr = FRS().real.some(p=>p.gid===o.gid), mu = cnMute.has(o.gid);
  openModal("Người chơi","ui2",`<div class="cncard"><div class="pic">${dollImg("w1",{sex:o.sex,wear:o.wear})}</div><div><h3>${o.n}</h3><p>Cấp ${o.lv} · ${o.gid}</p>${o.set?`<p>Đang mặc đủ bộ ${SETS[o.set][o.sex]}</p>`:""}
    <div class="acts"><div class="btn green" id="cnhi">Chào</div>${fr?`<div class="btn gray">Đã là bạn</div>`:`<div class="btn blue" id="cnad">Kết bạn</div>`}<div class="btn ${mu?"green":"red"}" id="cnmu">${mu?"Hiện lại tin":"Ẩn tin nhắn"}</div></div></div></div>`,{cls:"w560"});
  on("#cnhi",()=>{ closeModal(); cnSend(`Chào ${o.n} nha!`); });
  on("#cnad",()=>{ closeModal(); if(!cnCan()) return cnLogin(); toast("Đang kết bạn..."); frAdd(o.gid).then(()=>{ if(!FRS().real.some(p=>p.gid===o.gid)) toast("Chưa kết bạn được, thử lại nhé"); }); });
  on("#cnmu",()=>{ mu?cnMute.delete(o.gid):cnMute.add(o.gid); if(!mu){ cnLog = cnLog.filter(m=>m.gid!==o.gid); o.sayT = 0; cnList(); } closeModal(); toast(mu?`Hiện lại tin của ${o.n}`:`Đã ẩn tin của ${o.n}`); });
}
const cnLogin = () => { if(TRIAL) return toast("Bản trải nghiệm chỉ xem, không nhắn tin được"); toast("Đăng nhập để mọi người thấy và nhắn tin với bạn"); accModal(); };
function cnSend(t){
  t = cnText(t).replace(/\s+/g," ").trim(); if(!t) return false; if(cnOff){ toast("Quán online sẽ mở khi máy chủ được cập nhật"); return false; } if(!cnCan()){ cnLogin(); return false; } if(cnQ){ toast("Đang gửi tin trước, chờ chút nhé"); return false; }
  cnQ = t.slice(0,80); sfx("pop"); if(!cnBusy) cnPoll(); return true;
}
function cnEmote(k){ if(cnMe.et>2.5) return; cnMe.e = k; cnMe.et = 4; cnMe.ei = Math.floor(Date.now()/1000); sfx("pop"); if(cnCan()&&!cnOff&&!cnBusy) cnPoll(); }

// ---- khung chat góc trái
function cnUi(){
  let b = $("cfchat"); if(!cnOn){ if(b) b.remove(); return; } if(!b){ b = document.createElement("div"); b.id = "cfchat"; $("stagein").insertBefore(b, $("evs")); ["pointerdown","keydown","keyup"].forEach(e=>b.addEventListener(e,x=>x.stopPropagation())); }
  if(cnOpen) cnNew = 0; b.className = cnOpen?"op":""; b.innerHTML = `<div class="cnh" id="cnh"><i></i><b id="cnst"></b><u id="cnn"></u><span>${cnOpen?"Thu gọn":"Nhắn tin"}</span></div>${cnOpen?`<div class="cnl" id="cnl"></div>${cnCan()&&!cnOff?`<div class="cnf"><input id="cnt" maxlength="80" placeholder="Nhắn cho cả quán..." autocomplete="off" enterkeyhint="send"><div class="btn green s" id="cnsd">Gửi</div></div>`:cnOff?"":`<div class="cnf"><div class="btn green s" id="cnlg">${TRIAL?"Bản trải nghiệm chỉ xem":"Đăng nhập để nhắn tin"}</div></div>`}`:""}
    <div class="cne">${CN_EMO.map(([k,n])=>`<img src="hd/ac/e_${k}.png" data-em="${k}" title="${n}" alt="${n}" onerror="this.remove()">`).join("")}</div>`;
  $("cnh").onclick = ()=>{ cnOpen = !cnOpen; cnNew = 0; sfx("pop"); cnUi(); };
  b.querySelectorAll("[data-em]").forEach(e=>e.onclick = ()=>cnEmote(e.dataset.em));
  const go = ()=>{ if(cnSend($("cnt").value)) $("cnt").value = ""; }; if($("cnsd")){ $("cnsd").onclick = go; $("cnt").onkeydown = e=>{ if(e.key==="Enter"){ e.preventDefault(); go(); } }; } if($("cnlg")) $("cnlg").onclick = cnLogin;
  cnList(); cnStat();
}
function cnStat(){ if(!$("cnst")) return; $("cnst").textContent = cnErr || (cnTotal?`${cnTotal} người online`:"Quán đang vắng"); $("cfchat").classList.toggle("bad",!!cnErr); $("cnn").textContent = cnNew||""; $("cnn").style.display = cnNew?"":"none"; }
function cnList(){ const l = $("cnl"); if(!l) return; l.innerHTML = cnLog.length?cnLog.map(m=>`<p class="${m.me?"me":""}"><b>${esc(m.n)}:</b> ${esc(m.txt)}</p>`).join(""):`<p class="no">${cnPeople.length?"Chưa ai nói gì, bắt chuyện đi bạn!":"Chưa có ai trong quán. Rủ bạn bè vào cùng nhé!"}</p>`; l.scrollTop = l.scrollHeight; }

"use strict";
// ================= QUÁN CAFE: tụ họp, uống cafe lấy hiệu ứng, mỗi ngày một mini game, xếp hạng cả ngày, quà mỗi ngày =================
IMG.bgcafe = Object.assign(new Image(), {src:"hd/bgcafe.jpg"}); IMG.ped = Object.assign(new Image(), {src:"hd/ped.png"});
for(let i=0;i<20;i++) IMG["dh"+i] = Object.assign(new Image(), {src:`hd/dh/${i}.png`});
const CF = {bar:{x:70, y:730}, board:{x:673, y:470}, seats:[[430,770],[560,790],[770,800],[890,768],[1050,794],[1170,772],[250,806]]};
const DRINK = [
  {k:"den", n:"Cà phê đen đá", p:12000, b:{spd:0.1}, d:"Khách tới nhanh hơn 10%"},
  {k:"sua", n:"Cà phê sữa đá", p:18000, b:{gia:0.05}, d:"Giá bán thêm 5%"},
  {k:"bac", n:"Bạc xỉu", p:22000, b:{kn:0.2}, d:"Kinh nghiệm thêm 20%"},
  {k:"muoi", n:"Cà phê muối", p:45000, b:{spd:0.1, gia:0.05, kn:0.2}, d:"Gộp cả ba hiệu ứng trên"}];
const CF_MIN = 30, MG_FREE = 5, MG_XTRA = 5;
const drinkP = d => Math.round(d.p*(1+S.lvl/2)/1000)*1000;
const cfOn = () => S.cf && S.cf.u > Date.now() ? DRINK.find(d=>d.k===S.cf.k) : null;
const cfB = k => { const d = cfOn(); return d && d.b[k] || 0; };
function cfMig(s){ s.cf = s.cf || {k:"", u:0, x:0, xs:0}; }

// ---- mini game: mỗi ngày một trò, xoay vòng
const MG = [
  {k:"tp", n:"Ai là triệu phú", d:"15 câu hỏi từ dễ tới khó, 3 quyền trợ giúp. Sai một câu là dừng.", max:1950, play:()=>tpStart()},
  {k:"dh", n:"Đuổi hình bắt chữ", d:"Nhìn hình đoán từ, xếp chữ cái vào ô trống. Càng nhanh càng nhiều điểm.", max:1750, play:()=>dhStart(), need:()=>IMG.dh0&&IMG.dh0.naturalWidth},
  {k:"dgS", n:"Đoán giá hàng", d:"Đoán giá gốc của 8 món hàng. Đoán càng sát càng nhiều điểm.", max:2000, play:()=>dgStart()},
  {k:"lh", n:"Lật hình trí nhớ", d:"Lật tìm 8 cặp hình giống nhau. Càng ít lượt, càng nhanh càng nhiều điểm.", max:1600, play:()=>lhStart()}];
const mgToday = () => { const d = RK_DAY(); for(let i=0;i<4;i++){ const g = MG[(d+i)%4]; if(!g.need||g.need()) return g; } return MG[0]; };
const mgOf = k => MG.find(g=>g.k===k) || MG[0];
// người chơi ảo trong ngày
function mgBots(slot, gk){ const r = rkRnd(slot*7+3), g = mgOf(gk), n = 20+Math.floor(r()*8), out = [];
  for(let i=0;i<n;i++){ const b = RK_BOTS[Math.floor(r()*RK_BOTS.length)]; if(out.some(o=>o.n===b.n)) continue; out.push({n:b.n, l:b, v:Math.round(g.max*Math.pow(r(),0.6)*0.9/10)*10, bot:1}); }
  return out; }
function mgList(slot, v, gk){
  const net = rkNet&&!rkNet.fail ? (slot===rkNet.slot?rkNet.mg:slot===rkNet.slot-1?rkNet.pmg:null) : null;
  const L = mgBots(slot, gk); (net||[]).forEach(p=>{ if(p.u!==rkNet.me) L.push({n:p.n, l:p.l, v:p.v}); });
  if(v>0 && !TRIAL) L.push({n:S.name, l:rkLook(), v, me:1}); return L.sort((a,b)=>b.v-a.v);
}
const mgRank = (slot, v, gk) => v>0 ? mgList(slot, v, gk).findIndex(x=>x.me)+1 : 0;
const mgLeft = () => { const m = S.rk.mg; return MG_FREE + (S.cf.xs===RK_SLOT()?S.cf.x:0) - (m.s===RK_SLOT()?m.n:0); };

// ---- cảnh trong quán
let cfPeople = [], cfSay = 0;
const CF_TALK = ["Cà phê ở đây đậm đà ghê!","Hôm nay quán chơi {g} đó!","Hôm nay ai đứng nhất vậy ta?","Tuần rồi {c} được dựng tượng ở chợ kìa!","Bán sầu riêng lời quá trời luôn.","Ly bạc xỉu này ngon nha!","Tui mới mở thêm quầy ở KP5.","Nghe nói giờ cao điểm bán x1,3 đó.","Trang trại tui sắp thu hoạch dưa hấu nè.","Ai là triệu phú câu 15 khó thiệt!","Ngồi chút rồi đi bán tiếp.","Ủa nay quán đông vui dữ!"];
// hành động của khách trong quán: hình dáng hd/ac/{nhân vật}_{kiểu}.png (tools/cafeact.py), cử động thêm bằng code
const CF_ACT = {d:{w:4, t:[5,8], e:"note", say:["Lên nhạc đi quán ơi!","Nhảy cái cho tỉnh ngủ!"]}, h:{w:3, t:[4,7], e:"note", say:["Yo yo! Phố Hàng Rong!","Hiphop không bạn ơi?"]},
  s:{w:4, t:[5,9], e:"note", say:["Bài này nghe chill ghê","Lắc lư theo nhạc nè~"]}, y:{w:3, t:[3,4.5], e:"zz", say:["Oáp... buồn ngủ quá","Thêm ly nữa mới tỉnh nổi"]},
  a:{w:2, t:[3,5], e:"mad", say:["Ai uống mất ly của tui rồi?!","Bực ghê, lại thua mini game!"]}, f:{w:2, t:[4,6], e:"heart", say:["Tặng bạn bông hồng nè","Cười cái coi, xinh ghê!"]},
  c:{w:2, t:[3,5], e:"note", say:["Cố lên cố lên!","Hoan hô!"]}};
const CF_KID = [3,4,7,8];                    // nhân vật nhỏ tuổi: không tán tỉnh, thay bằng cổ vũ
const cfActs = c => ["d","h","s","y","a", CF_KID.includes(c)?"c":"f"];
const cfIm = (c,k) => IMG[`ac${c}_${k}`] || (IMG[`ac${c}_${k}`] = Object.assign(new Image(), {src:`hd/ac/${c}_${k}.png`}));
const cfEm = k => IMG["em_"+k] || (IMG["em_"+k] = Object.assign(new Image(), {src:`hd/ac/e_${k}.png`}));
function cfAct(p, k, dur){
  const A = CF_ACT[k]; p.act = k; p.actT = 0; p.actD = dur || rnd(...A.t);
  if(k==="f"){ const o = cfPeople.filter(q=>q!==p && !CF_KID.includes(q.c) && !q.act).sort((a,b)=>Math.abs(a.b.x-p.b.x)-Math.abs(b.b.x-p.b.x))[0]; if(o){ p.b.face = o.b.x>p.b.x?1:-1; o.b.face = -p.b.face; setTimeout(()=>{ if(zone==="cafe" && cfPeople.includes(o)){ o.say = pick(["Ghẹo hoài nha!","Hihi, cảm ơn nha","Thôi đi ông ơi, mắc cỡ!","Bông đẹp vậy ta!"].filter(t=>p.c%2 || !/ông/.test(t))); o.sayT = 2.6; } }, 1800); } }
  if(!p.say && Math.random()<0.5){ p.say = pick(A.say); p.sayT = 2.6; }
}
function cfActStep(p, dt){
  if(p.act){ p.actT += dt; if(p.actT>=p.actD){ p.act = null; p.wait = rnd(2,7); } return; }
  p.wait = (p.wait==null ? rnd(0.5,6) : p.wait) - dt; if(p.wait>0) return;
  const L = cfActs(p.c); let r = Math.random()*L.reduce((a,k)=>a+CF_ACT[k].w,0); cfAct(p, L.find(k=>(r-=CF_ACT[k].w)<0) || "s");
}
function cfDrawAct(p){
  const b = p.b, k = p.act, im = cfIm(p.c,k), t = p.actT, bt = t*2.1; if(!im.naturalWidth) return false;     // 2,1 nhịp mỗi giây
  const h = im.naturalHeight/300*CHAR_H, w = im.naturalWidth/300*CHAR_H, hop = Math.abs(Math.sin(bt*Math.PI)); let flip = b.face, rot = 0, sy = 1, dx = 0, up = 0;
  if(k==="d"){ if(Math.floor(bt/2)%2) flip = -flip; up = hop*9; sy = 0.97+hop*0.05; rot = Math.sin(bt*Math.PI)*0.06; }
  else if(k==="h"){ if(Math.floor(bt/2)%2) flip = -flip; sy = 1-hop*0.07; dx = Math.sin(bt*Math.PI)*6; rot = Math.sin(bt*Math.PI*0.5)*0.09; }
  else if(k==="s"){ rot = Math.sin(bt*Math.PI*0.5)*0.11; dx = Math.sin(bt*Math.PI*0.5)*5; sy = 1+hop*0.015; }
  else if(k==="y"){ const q = Math.sin(Math.min(1,t/p.actD)*Math.PI); sy = 1+q*0.05; rot = -q*0.05; }
  else if(k==="a"){ dx = Math.sin(t*38)*1.6; sy = 1+Math.sin(t*9)*0.015; }
  else if(k==="c"){ up = hop*12; }
  else { rot = Math.sin(t*2.4)*0.045+0.03; }
  shadow(b.x, b.y, 34-up*0.7, 9); const s = Math.min(1, t*7, (p.actD-t)*7)*0.06+0.94;
  cx.save(); cx.translate(b.x+dx, b.y-up); cx.scale((flip<0?-1:1)*(2-sy)*s, sy*s); cx.rotate(rot); cx.drawImage(im, -w/2, -h, w, h); cx.restore();
  return true;
}
// biểu cảm bay trên đầu: nốt nhạc, ngủ gật, bốc khói, trái tim
function cfEmote(p){
  const im = cfEm(CF_ACT[p.act].e); if(!im.naturalWidth) return; const n = p.act==="a"?1:2;
  for(let i=0;i<n;i++){ const q = (p.actT*0.55+i/n)%1, sd = i%2?1:-1; let x = p.b.x+sd*(34+q*12)+Math.sin(q*7)*4, y = p.b.y-CHAR_H*0.86-q*42, s = 30*(0.7+q*0.4), al = Math.min(1,q*5,(1-q)*3);
    if(p.act==="a"){ x = p.b.x+36; y = p.b.y-CHAR_H*0.95; s = 34*(1+Math.sin(p.actT*10)*0.1); al = 1; }
    const w = s*im.naturalWidth/im.naturalHeight; cx.globalAlpha = Math.max(0,al); cx.drawImage(im, x-w/2, y-s/2, w, s); }
  cx.globalAlpha = 1;
}
function cfIn(){
  const r = rkRnd(RK_DAY()*3+Math.floor(Date.now()/600e3)), pool = RK_BOTS.map(b=>({n:b.n, c:b.c}));      // khách quen của quán (máy điều khiển); người chơi thật do cafenet.js vẽ
  cfPeople = CF.seats.map((s,i)=>{ const p = pool.splice(Math.floor(r()*pool.length),1)[0]; const b = mkBody(s[0], s[1]); b.face = s[0]<W/2?1:-1; return {b, n:p.n, c:p.c, say:null, sayT:0}; });
  for(const p of cfPeople) for(const k of cfActs(p.c)){ cfIm(p.c,k); cfEm(CF_ACT[k].e); }
  player.x = player.tx = rnd(260,900); player.y = player.ty = rnd(752,WALK_Y1); cfSay = 1.5; cnStart();
  if(!S.cf.tip){ S.cf.tip = 1; setTimeout(()=>toast("Bấm quầy để gọi cafe, bấm bảng để chơi mini game hôm nay!", 4000), 600); }
}
function cafeTick(dt){
  if(zone!=="cafe") return; cnTick(dt); if(cnPeople.length && cfPeople.length>Math.max(3,7-cnPeople.length)) cfPeople.pop();      // có người thật thì bớt khách quen cho đỡ chật
  for(const p of cfPeople){ if(p.sayT>0) p.sayT -= dt; else p.say = null; p.b.t = (p.b.t||0)+dt; cfActStep(p, dt); }
  cfSay -= dt; if(cfSay<=0 && cfPeople.length){ cfSay = rnd(3,6); const p = pick(cfPeople), ch = rkChamp();
    p.say = pick(CF_TALK).replace("{g}", mgToday().n).replace("{c}", ch?ch.n:"ai đó"); p.sayT = 3.2; }
}
function cafeItems(items){ cnItems(items);
  for(const p of cfPeople) items.push({y:p.b.y, f:()=>{ if(!p.act || !cfDrawAct(p)) drawBody(p.b, p.c, S.t*0.2); label(p.b.x, p.b.y+18, p.n, "#fff", 13); }});
  items.push({y:CF.bar.y-30, f:()=>{ const d = cfOn(); label(CF.bar.x, CF.bar.y-205, d?`${d.n}: còn ${Math.ceil((S.cf.u-Date.now())/60e3)} phút`:"Bấm để gọi cafe", d?"#b9f5a0":"#ffe35a", 15); }});
  items.push({y:CF.board.y, f:()=>{ const g = mgToday();
    label(CF.board.x, CF.board.y-118, "MINI GAME HÔM NAY", "#ffe35a", 17); label(CF.board.x, CF.board.y-92, g.n.toUpperCase(), "#fff", 24);
    label(CF.board.x, CF.board.y-64, `Chốt sau ${RK_LEFT()} · Lượt còn ${Math.max(0,mgLeft())}`, "#b9f5a0", 14);
    const L = mgList(RK_SLOT(), S.rk.mg.s===RK_SLOT()?S.rk.mg.v:0, g.k).slice(0,3); L.forEach((x,i)=>label(CF.board.x, CF.board.y-36+i*20, `${i+1}. ${x.n}  ${x.v}`, x.me?"#ffe35a":"#fff", 13)); }});
}
function cafeOver(){ for(const p of cfPeople) if(p.act) cfEmote(p);
  for(const p of cfPeople) if(p.say) bubble(p.b.x, p.b.y-CHAR_H-10, p.say); cnOver(); }
function cafeDown(p){
  if(cnHit(p)) return;
  if(Math.abs(p.x-CF.bar.x)<120 && p.y>CF.bar.y-220 && p.y<CF.bar.y+20){ player.tx = CF.bar.x+150; player.ty = 760; sfx("pop"); return drinkModal(); }
  if(Math.abs(p.x-CF.board.x)<170 && p.y>CF.board.y-180 && p.y<CF.board.y+60){ player.tx = CF.board.x; player.ty = 740; sfx("pop"); return mgModal(); }
  for(const q of cfPeople) if(Math.abs(p.x-q.b.x)<38 && p.y>q.b.y-150 && p.y<q.b.y+8){ q.say = pick(["Chào bạn nha!","Ngồi chung bàn không?","Hôm nay bạn được mấy điểm?","Uống ly cafe cho tỉnh nè!"]); q.sayT = 2.5; cfAct(q, pick(cfActs(q.c).filter(k=>k!==q.act))); sfx("pop"); return; }
  player.tx = Math.max(left()+60, Math.min(right()-60, p.x)); player.ty = Math.max(WALK_Y0+28, Math.min(WALK_Y1, p.y));
}
function drinkModal(){
  const cur = cfOn();
  openModal("Quầy cafe","uicf",`<div class="note top">Mỗi ly có hiệu ứng trong ${CF_MIN} phút (ly mới thay ly cũ) và tặng thêm 1 lượt mini game trong ngày (tối đa ${MG_XTRA} lượt).${cur?` Đang uống <b>${cur.n}</b>, còn ${Math.ceil((S.cf.u-Date.now())/60e3)} phút.`:""}</div>
    <div class="grid g4">${DRINK.map((d,i)=>`<div class="card"><div class="pic"><img src="hd/cf/${d.k}.png" onerror="this.style.visibility='hidden'"></div><div class="cn">${d.n}</div><small class="dcd">${d.d}</small><div class="btn ${S.money>=drinkP(d)?"green":"gray"}" data-dr="${i}">${fmt(drinkP(d))}</div></div>`).join("")}</div>`,{cls:"w800"});
  on("[data-dr]",b=>{ const d = DRINK[+b.dataset.dr], p = drinkP(d); if(S.money<p) return toast("Không đủ tiền");
    S.money -= p; S.cf.k = d.k; S.cf.u = Date.now()+CF_MIN*60e3; const sl = RK_SLOT(); if(S.cf.xs!==sl){ S.cf.xs = sl; S.cf.x = 0; } if(S.cf.x<MG_XTRA) S.cf.x++;
    sfx("buy"); gainXp(5); floatText(player.x, player.y-170, d.n+"!", "#ffe1a8"); toast(`${d.n}: ${d.d.toLowerCase()} trong ${CF_MIN} phút`); closeModal(); save(); hudUpdate(); });
}
function mgModal(){
  rkRoll(); if(!rkNet || Date.now()-rkNet.at>20e3) rkSync().then(()=>{ if($("box").dataset.t==="Mini game") mgModal(); });
  const g = mgToday(), sl = RK_SLOT(), m = S.rk.mg, my = m.s===sl?m.v:0, L = mgList(sl, my, g.k), myR = L.findIndex(x=>x.me)+1, left = mgLeft(), pend = rkPending().filter(o=>o.k==="s");
  const tl = RK_LEFT(), nx = MG[(RK_DAY()+1)%4];
  const row = i => { const x = L[i]; return `<div class="rkr ${x.me?"me":""} ${i<3?"t"+(i+1):""}"><i>${i+1}</i>${rkAv(x.l,x.me)}<div><b>${esc(x.n)}</b></div><em>${x.v} điểm</em></div>`; };
  const top = L.slice(0,6).map((x,i)=>i); if(myR>6) top[5] = myR-1;
  openModal("Mini game","uicf",`${pend.map(o=>`<div class="rkgift"><div><b>${o.t}: hạng ${o.rank}</b>${mgGift(o.rank)}</div><div class="btn green" id="mgpz">Nhận quà</div></div>`).join("")}
    <div class="mg3"><div class="mghd"><div><small>Hôm nay</small><b>${g.n}</b><span>${g.d}</span></div>
      <div class="mgst"><span>Chốt bảng sau <b>${tl}</b></span><span>Điểm cao nhất của bạn: <b>${my}</b>${myR?` (hạng ${myR})`:""}</span><span>Lượt còn: <b>${Math.max(0,left)}</b></span><span>Ngày mai: <b>${nx.n}</b></span></div>
      <div class="btn big ${left>0?"green":"gray"}" id="mgp">${left>0?"Chơi ngay":"Hết lượt: gọi 1 ly cafe"}</div></div>
    <div><h4 class="mgh">Xếp hạng hôm nay</h4><div class="rklist sm">${top.map(row).join("")}</div></div>
    <div><h4 class="mgh">Quà mỗi ngày (chốt 0 giờ, nhận hôm sau)</h4>${mgPrizes(myR)}</div></div>`,{cls:"w1040 wide"});
  on("#mgpz",()=>{ rkClaim(pend[0]); burst($("box"),26,"","16%","24%"); toast("Đã nhận quà mini game!"); mgModal(); });
  on("#mgp",()=>{ if(mgLeft()<=0){ closeModal(); return drinkModal(); } const s = RK_SLOT(); if(S.rk.mg.s!==s) S.rk.mg = {s, g:g.k, v:0, n:0}; S.rk.mg.n++; S.rk.mg.g = g.k; save(); g.play(); });
}
// quà theo hạng: tiền, hòm, danh hiệu, hiện đủ bằng hình
function mgGift(rank){ const p = prizeOf("s",rank), t = p&&p[4]&&titleOf(p[4]); if(!p) return "";
  return `<div class="gfs"><span><img src="hd/e/coin.svg">+${fmt(Math.round(p[2]*RKF()/1000)*1000)}</span>${p[3].map((n,i)=>n?`<span><img src="hd/ch${i+1}.png">${n} ${CHEST[i+1].n}</span>`:"").join("")}${t?`<span><img src="hd/mrank.png">${titleName(t)}</span>`:""}</div>`; }
const mgPrizes = my => `<div class="mgpr">${PRIZE.s.map((p,i)=>`<div class="${my>=p[0]&&my<=p[1]?"on":""}"><b>${p[0]===p[1]?"Hạng "+p[0]:p[1]>=999?"Từ hạng "+p[0]:"Hạng "+p[0]+"–"+p[1]}</b>${mgGift(p[0])}</div>`).join("")}</div>`;
// kết thúc một lượt chơi
function mgEnd(score, txt){
  mgStop(); score = Math.max(0, Math.round(score)); const m = S.rk.mg, sl = RK_SLOT(), best = score>m.v; if(m.s===sl && best) m.v = score;
  const mon = Math.round(score*20*(1+S.lvl/10)/1000)*1000, xp0 = 10+Math.round(score/40), xp = Math.round(xp0*(1+petB("kn")+cfB("kn"))); gainXp(xp0); addMoney(mon); sfx(best?"lvl":"coin"); save(); hudUpdate(); rkSync();
  const r = mgRank(sl, m.v, m.g);
  $("box").classList.add("w1040","wide");
  $("mgw").innerHTML = `<div class="mgres"><div class="mgend"><b>${txt||"Hết lượt!"}</b><div class="mgsc">${score} điểm</div><span>${best?"Kỷ lục mới của bạn hôm nay!":"Kỷ lục hôm nay: "+m.v+" điểm"}</span>
      <small>Thưởng lượt này</small><div class="gfs"><span><img src="hd/e/coin.svg">+${fmt(mon)}</span><span><img src="hd/e/star.svg">+${xp} kinh nghiệm</span></div>
      <div class="btn green" id="mgb">Xem bảng xếp hạng</div></div>
    <div><h4 class="mgh">Quà cuối ngày${r?`: bạn đang hạng ${r}`:""}</h4>${mgPrizes(r)}</div></div>`; mfit();
  if(best) burst($("box"),22,"","50%","40%"); on("#mgb", mgModal);
}
let mgTm = null;
function mgStop(){ if(mgTm){ clearInterval(mgTm); mgTm = null; } }
function mgTimer(f){ mgStop(); mgTm = setInterval(()=>{ if($("box").dataset.t!=="Mini game" || !$("mgw")) return mgStop(); f(); }, 100); }
function mgOpen(title, html){ openModal("Mini game","uicf",`<div class="mgtt">${title}</div><div id="mgw">${html}</div>`,{cls:"w800"}); }
const shuf = a => { a = [...a]; for(let i=a.length-1;i>0;i--){ const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; };

// ---- 1. AI LÀ TRIỆU PHÚ
const TP_PTS = [100,200,300,500,1000,2000,4000,8000,16000,32000,64000,125000,250000,500000,1000000];
let tp = null;
function tpStart(){
  const qs = [0,1,2].flatMap(lv=>shuf(QZ[lv]).slice(0,5));
  tp = {qs, i:0, sc:0, help:{f:1, a:1, c:1}, t:30, lock:false, hide:[]};
  mgOpen("Ai là triệu phú", ""); tpShow();
  mgTimer(()=>{ if(tp.lock) return; tp.t -= 0.1; const e = $("tpt"); if(e){ e.textContent = Math.ceil(tp.t); e.parentElement.style.setProperty("--p", tp.t/30); } if(tp.t<=0){ tp.lock = true; tpEnd("Hết giờ!"); } });
}
function tpShow(){
  const q = tp.qs[tp.i]; tp.ops = tp.ops && tp.ops.q===q ? tp.ops : {q, a:shuf(q.slice(1))}; const A = "ABCD";
  $("mgw").innerHTML = `<div class="tp"><div class="tpl">${TP_PTS.map((p,i)=>`<div class="${i===tp.i?"on":i<tp.i?"ok":""} ${i%5===4?"mk":""}"><i>${i+1}</i>${fmt(p).replace("đ","")}</div>`).reverse().join("")}</div>
    <div class="tpm"><div class="tph"><div class="tpc"><b id="tpt">${Math.ceil(tp.t)}</b></div>${[["f","50:50"],["a","Hỏi khán giả"],["c","Gọi người thân"]].map(([k,n])=>`<div class="btn ${tp.help[k]?"blue":"gray"} s" data-h="${k}">${n}</div>`).join("")}</div>
    <div class="tpq"><small>Câu ${tp.i+1}/15</small>${esc(q[0])}</div><div id="tpx"></div>
    <div class="tpa">${tp.ops.a.map((o,i)=>`<div class="tpo ${tp.hide.includes(o)?"hid":""}" data-o="${i}"><b>${A[i]}:</b> ${esc(o)}</div>`).join("")}</div></div></div>`;
  on("[data-o]", b=>{ if(tp.lock) return; const o = tp.ops.a[+b.dataset.o]; if(tp.hide.includes(o)) return; tp.lock = true; b.classList.add("pick"); sfx("pop");
    setTimeout(()=>{ const ok = o===q[1], right = [...document.querySelectorAll("#box .tpo")].find((e,i)=>tp.ops.a[i]===q[1]); if(right) right.classList.add("right"); if(!ok) b.classList.add("wrong");
      sfx(ok?"coin":"bad"); setTimeout(()=>{ if(ok){ tp.sc += 100 + Math.round(tp.t); tp.i++; if(tp.i>=15){ S.rk.t.tp15 = 1; titleCheck(); return tpEnd("Bạn là TRIỆU PHÚ!"); } tp.t = 30; tp.lock = false; tp.hide = []; tpShow(); } else tpEnd("Sai rồi! Đáp án đúng: "+q[1]); }, 1100); }, 900); });
  on("[data-h]", b=>{ const k = b.dataset.h; if(!tp.help[k] || tp.lock) return; tp.help[k] = 0; sfx("pop"); const wrong = tp.ops.a.filter(o=>o!==q[1]);
    if(k==="f") tp.hide = shuf(wrong).slice(0,2);
    let x = "";
    if(k==="a"){ const lv = Math.floor(tp.i/5), pr = [0.75,0.55,0.4][lv]; let rest = 100-Math.round(pr*100+Math.random()*15); const v = {}; v[q[1]] = 100-rest; tp.ops.a.filter(o=>o!==q[1]&&!tp.hide.includes(o)).forEach((o,i,arr)=>{ const n = i===arr.length-1?rest:Math.round(rest*Math.random()); v[o] = n; rest -= n; });
      x = `<div class="tpaud">${tp.ops.a.map((o,i)=>`<div><i style="height:${(v[o]||0)}%"></i><b>${"ABCD"[i]}</b><small>${v[o]||0}%</small></div>`).join("")}</div>`; }
    if(k==="c"){ const sure = Math.random() < [0.92,0.75,0.55][Math.floor(tp.i/5)], g = sure?q[1]:pick(wrong.filter(o=>!tp.hide.includes(o))); x = `<div class="tpcall">Người thân: "${sure?"Chắc chắn là":"Tui đoán đại là"} <b>${esc(g)}</b> đó!"</div>`; }
    tpShow(); $("tpx").innerHTML = x; });
}
function tpEnd(t){ mgEnd(tp.sc, t + (tp.i?` · Trả lời đúng ${tp.i} câu`:"")); }

// ---- 2. ĐUỔI HÌNH BẮT CHỮ (hình Gemini: hd/dh/{i}.png)
const DH = ["ĐÀN ÔNG","XE ĐẠP","CÁ VOI","ĐỒNG HỒ","SAO BIỂN","BÁNH MÌ","GÀ TRỐNG","NHÀ BÁO","BÒ BÍA","CÁ NGỰA","HOA TAI","BÁNH BAO","CON ĐƯỜNG","NƯỚC MẮT","HOA HẬU","BÀN TAY","CÁ SẤU","ÁO MƯA","BÁNH XE","ĐẦU BẾP"];
const unacc = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/Đ/g,"D").replace(/đ/g,"d").toUpperCase();
let dh = null;
function dhStart(){ const have = DH.map((a,i)=>i).filter(i=>IMG["dh"+i]&&IMG["dh"+i].naturalWidth); dh = {list:shuf(have).slice(0,5), i:0, sc:0, t:40}; mgOpen("Đuổi hình bắt chữ",""); dhShow();
  mgTimer(()=>{ if(dh.lock) return; dh.t -= 0.1; const e = $("dht"); if(e) e.style.width = Math.max(0,dh.t/40*100)+"%"; if(dh.t<=0) dhNext(false); }); }
function dhShow(){
  const id = dh.list[dh.i], ans = unacc(DH[id]).replace(/ /g,""), extra = shuf("ABCDEGHIKLMNOPQRSTUVXY".split("")).filter(c=>!ans.includes(c)).slice(0, Math.max(4, 14-ans.length));
  dh.ans = ans; dh.tiles = shuf([...ans.split(""), ...extra]).map(c=>({c, used:false})); dh.fill = []; dh.lock = false;
  dhDraw();
}
function dhDraw(){
  const words = DH[dh.list[dh.i]].split(" ").map(w=>unacc(w).length); let k = 0;
  $("mgw").innerHTML = `<div class="dh"><div class="dhtop"><span>Hình ${dh.i+1}/${dh.list.length}</span><div class="bar or"><i id="dht" style="width:${dh.t/40*100}%"></i></div><span>${dh.sc} điểm</span></div>
    <img class="dhimg" src="hd/dh/${dh.list[dh.i]}.png"><div class="dhans">${words.map(n=>`<div class="dhw">${Array.from({length:n},()=>{ const i = k++, f = dh.fill[i]; return `<i data-f="${i}">${f!=null?dh.tiles[f].c:""}</i>`; }).join("")}</div>`).join("")}</div>
    <div class="dhtiles">${dh.tiles.map((t,i)=>`<b class="${t.used?"u":""}" data-t="${i}">${t.c}</b>`).join("")}</div><div class="acts mid"><div class="btn gray s" id="dhs">Bỏ qua hình này</div></div></div>`;
  on("[data-t]", b=>{ const i = +b.dataset.t, t = dh.tiles[i]; if(t.used || dh.lock || dh.fill.length>=dh.ans.length) return; t.used = true; dh.fill.push(i); sfx("pop");
    if(dh.fill.length===dh.ans.length){ const got = dh.fill.map(j=>dh.tiles[j].c).join(""); if(got===dh.ans) return dhNext(true); dhDraw(); const w = $("box").querySelector(".dhans"); w.classList.add("shake"); sfx("bad"); return; } dhDraw(); });
  on("[data-f]", b=>{ const i = +b.dataset.f; if(i>=dh.fill.length || dh.lock) return; dh.fill.splice(i).forEach(j=>dh.tiles[j].used=false); dhDraw(); });
  on("#dhs", ()=>dhNext(false));
}
function dhNext(ok){
  dh.lock = true; const a = DH[dh.list[dh.i]];
  if(ok){ dh.sc += 150 + Math.round(dh.t*5); sfx("coin"); } else sfx("bad");
  $("mgw").querySelector(".dhans").outerHTML = `<div class="dhres ${ok?"ok":""}">${ok?"Chính xác!":"Đáp án:"} <b>${a}</b></div>`;
  setTimeout(()=>{ dh.i++; if(dh.i>=dh.list.length) return mgEnd(dh.sc, "Xong 5 hình!"); dh.t = 40; dhShow(); }, 1400);
}

// ---- 3. ĐOÁN GIÁ HÀNG
let dgS = null;
function dgStart(){ dgS = {list:shuf(GOODS.map((g,i)=>i).filter(i=>IMG["i"+(i+1)]&&IMG["i"+(i+1)].naturalWidth)).slice(0,8), i:0, sc:0}; mgOpen("Đoán giá hàng",""); dgShow(); }
function dgShow(){
  const g = GOODS[dgS.list[dgS.i]], p = g.p, max = Math.max(20000, Math.ceil(p*3/10000)*10000), st = max>200000?5000:1000; dgS.v = Math.round(max/2/st)*st; dgS.lock = false;
  $("mgw").innerHTML = `<div class="dgS"><div class="dhtop"><span>Món ${dgS.i+1}/8</span><span>${dgS.sc} điểm</span></div><img class="dgimg" src="${IMG["i"+(dgS.list[dgS.i]+1)].src}"><div class="dgn">${g.n}</div>
    <div class="dgv" id="dgv">${fmt(dgS.v)}</div><input type="range" id="dgr" min="0" max="${max}" step="${st}" value="${dgS.v}" aria-label="Giá đoán">
    <div class="dgb">${[-10,-1,1,10].map(k=>`<div class="btn blue s" data-k="${k}">${k>0?"+":"−"}${fmt(Math.abs(k)*st)}</div>`).join("")}</div><div class="acts mid"><div class="btn big green" id="dgo">Chốt giá</div></div></div>`;
  const set = v => { dgS.v = Math.max(0, Math.min(max, v)); $("dgv").textContent = fmt(dgS.v); $("dgr").value = dgS.v; };
  $("dgr").oninput = e=>set(+e.target.value); on("[data-k]", b=>set(dgS.v + +b.dataset.k*st));
  on("#dgo", ()=>{ if(dgS.lock) return; dgS.lock = true; const err = Math.abs(dgS.v-p)/p, pts = Math.round(250*Math.max(0, 1-err*1.6)); dgS.sc += pts; sfx(pts>150?"coin":pts>0?"pop":"bad");
    $("dgo").outerHTML = `<div class="dhres ${pts>150?"ok":""}">Giá gốc: <b>${fmt(p)}</b> · +${pts} điểm${err<0.03?" · Quá chuẩn!":""}</div>`;
    setTimeout(()=>{ dgS.i++; if(dgS.i>=dgS.list.length) return mgEnd(dgS.sc, "Xong 8 món!"); dgShow(); }, 1600); });
}

// ---- 4. LẬT HÌNH TRÍ NHỚ
let lh = null;
function lhStart(){
  const ks = shuf(GOODS.map((g,i)=>i).filter(i=>IMG["i"+(i+1)]&&IMG["i"+(i+1)].naturalWidth)).slice(0,8);
  lh = {cards:shuf([...ks, ...ks]).map(k=>({k, up:false, done:false})), open:[], moves:0, t:0, pairs:0}; mgOpen("Lật hình trí nhớ",""); lhDraw();
  mgTimer(()=>{ lh.t += 0.1; const e = $("lht"); if(e) e.textContent = Math.floor(lh.t)+" giây"; });
}
function lhDraw(){
  $("mgw").innerHTML = `<div class="lh"><div class="dhtop"><span id="lht">${Math.floor(lh.t)} giây</span><span>${lh.moves} lượt lật · ${lh.pairs}/8 cặp</span></div>
    <div class="lhg">${lh.cards.map((c,i)=>`<div class="lhc ${c.up||c.done?"up":""} ${c.done?"dn":""}" data-c="${i}"><img src="${IMG["i"+(c.k+1)].src}"></div>`).join("")}</div></div>`;
  on("[data-c]", b=>{ const i = +b.dataset.c, c = lh.cards[i]; if(c.up || c.done || lh.open.length>=2) return; c.up = true; lh.open.push(i); sfx("pop"); lhDraw();
    if(lh.open.length===2){ lh.moves++; const [a,b2] = lh.open.map(j=>lh.cards[j]);
      if(a.k===b2.k){ a.done = b2.done = true; lh.pairs++; lh.open = []; sfx("coin"); setTimeout(()=>{ if(lh.pairs>=8){ return mgEnd(Math.max(100, 2000-lh.moves*30-lh.t*8), `Xong trong ${Math.floor(lh.t)} giây, ${lh.moves} lượt!`); } lhDraw(); }, 300); }
      else setTimeout(()=>{ a.up = b2.up = false; lh.open = []; if($("mgw")) lhDraw(); }, 750); } });
}

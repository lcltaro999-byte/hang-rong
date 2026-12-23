"use strict";
// ================= TRANG TRẠI =================
// cây lớn theo giờ thật (tắt game vẫn lớn), nông sản cất vào kho, chất lên xe hàng thì bán ở quầy được giá +20%
const FIM = {};
for(const k of ["kho","chuong","ao","cho","dat","datuot","ga","vit","bo","ca","trung","sua","co","sau","m_mia","m_banh","m_kem","m_chien","mia","lua","i_tuoi","i_hat",
  "heo","tom","cua","thit","cachua","bap","bido","chonha","bienbao"]) FIM[k] = Object.assign(new Image(), {src:`hd/f/${k}.png`});
// cây càng lâu càng lời mỗi vụ, nhưng lời mỗi giờ giảm dần (cây ngắn cho người chơi chăm, cây dài để treo máy) — chống lạm phát
const CROPS = [
  {id:"rau", n:"Rau cải",  t:300,   c:5000,  y:5},
  {id:"mia", n:"Mía",      t:600,   c:5000,  y:6},
  {id:"lua", n:"Lúa mì",   t:900,   c:6000,  y:8},
  {id:"hoa", n:"Hoa hồng", t:1200,  c:12000, y:5},
  {id:"cachua", n:"Cà chua", t:1500, c:12000, y:6},
  {id:"dua", n:"Dưa hấu",  t:1800,  c:25000, y:7},
  {id:"bap", n:"Bắp",      t:2400,  c:24000, y:7},
  {id:"dau", n:"Dâu tây",  t:2700,  c:70000, y:4},
  {id:"bido", n:"Bí đỏ",   t:3600,  c:80000, y:6},
  {id:"thanhlong", n:"Thanh long", t:7200, c:64000, y:18},
  {id:"nho", n:"Nho",      t:10800, c:76000, y:13},
  {id:"saurieng", n:"Sầu riêng", t:14400, c:95000, y:9},
];
for(const c of CROPS) for(const s of [0,1,2]) FIM[`c_${c.id}${s}`] = Object.assign(new Image(), {src:`hd/f/c_${c.id}${s}.png`});
IMG.bgfarm = Object.assign(new Image(), {src:"hd/bgfarm.jpg"});
// đồ trong kho: g = mặt hàng bán ở quầy, không có g là nguyên liệu (bán sỉ hoặc đưa vào máy)
const FIT = {rau:{g:13}, cachua:{n:"Cà chua",p:24000}, bap:{n:"Bắp",p:30000}, bido:{n:"Bí đỏ",p:55000}, thanhlong:{g:32}, nho:{g:34}, saurieng:{g:33}, mia:{n:"Mía",p:4000}, lua:{n:"Lúa mì",p:4000}, hoa:{g:2}, dua:{g:15}, dau:{g:35}, trung:{n:"Trứng gà",p:3000}, vit:{g:23}, sua:{n:"Sữa bò",p:12000}, ca:{n:"Cá tươi",p:15000}, tom:{n:"Tôm sú",p:22000}, cua:{n:"Cua đồng",p:26000}, sen:{g:37}, thit:{n:"Thịt heo",p:35000}, nmia:{g:1}, bmi:{g:0}, kem:{g:26}, cvien:{g:27}};
const fitN = k => FIT[k].g!=null ? GOODS[FIT[k].g].n : FIT[k].n, fitP = k => FIT[k].g!=null ? GOODS[FIT[k].g].p : FIT[k].p;
const fitSrc = k => FIT[k].g!=null ? `hd/i${FIT[k].g+1}.png` : `hd/f/${k}.png`, fitIm = k => FIT[k].g!=null ? IMG["i"+(FIT[k].g+1)] : FIM[k];
const ANIM = {ga:{n:"Gà mái", c:80000, t:1200, out:"trung", y:3, feed:3000, lua:1, h:56},
              vit:{n:"Vịt", c:120000, t:1800, out:"vit", y:3, feed:4000, lua:1, h:56},
              bo:{n:"Bò sữa", c:600000, t:3600, out:"sua", y:2, feed:15000, lua:2, h:80},
              heo:{n:"Heo", c:900000, t:4200, out:"thit", y:3, feed:20000, lua:2, h:66}};
const PEN = [null, {n:"Chuồng nhỏ", c:500000, sl:3}, {n:"Chuồng vừa", c:2000000, sl:6}, {n:"Chuồng lớn", c:6000000, sl:9}];
const PENK = {ga:1, vit:1.5, bo:3, heo:4};                     // giá chuồng từng loài = PEN[lv].c × hệ số
// ao: mỗi loại một ao riêng, nâng cấp 3 bậc (mỗi bậc thêm 2 sản phẩm)
const PONDS = {ca:{n:"Ao cá", c:1500000, seed:30000, t:2400, y:5, out:"ca"}, tom:{n:"Ao tôm", c:4000000, seed:60000, t:3600, y:5, out:"tom"},
               sen:{n:"Ao sen", c:3000000, seed:40000, t:3000, y:4, out:"sen"}, cua:{n:"Đầm cua", c:7000000, seed:90000, t:4800, y:5, out:"cua"}};
const pondY = (k,o) => PONDS[k].y + (o.lv-1)*2, pondUp = (k,o) => o.lv<3 ? Math.round(PONDS[k].c*o.lv*1.5/10000)*10000 : 0;
const MACH = [{id:"m_mia", n:"Máy ép mía", c:800000, in:{mia:3}, out:"nmia", y:6, t:180},
              {id:"m_banh", n:"Lò bánh mì", c:1500000, in:{lua:3,trung:2}, out:"bmi", y:8, t:300},
              {id:"m_chien", n:"Nồi chiên cá viên", c:2500000, in:{ca:3}, out:"cvien", y:8, t:300},
              {id:"m_kem", n:"Máy làm kem", c:3000000, in:{sua:2,dau:3}, out:"kem", y:6, t:360}];
const POND = 1500000, FISH = {c:30000, t:2400, y:5}, DOG = 1000000, PLOTS = 18, FRESH = 1.2;
// giống chó: mỗi lúc một con giữ trại (mua rồi đổi qua lại được); ch = tỉ lệ đuổi trộm
const DOGS = [
  {id:"vang",    n:"Chó Vàng",     c:1000000, ch:0.80, d:"Đuổi trộm 8/10 lần"},
  {id:"corgi",   n:"Corgi",        c:2500000, ch:0.85, d:"Đuổi trộm 85%"},
  {id:"shiba",   n:"Shiba",        c:3000000, ch:0.80, gift:1, d:"Đuổi trộm 80%, thỉnh thoảng tha quà về"},
  {id:"husky",   n:"Husky",        c:4000000, ch:0.80, cap:20, d:"Đuổi trộm 80%, kéo xe hàng: +20 sức chứa"},
  {id:"phuquoc", n:"Chó Phú Quốc", c:4500000, ch:0.90, d:"Đuổi trộm 90%"},
  {id:"becgie",  n:"Becgie",       c:6000000, ch:0.95, d:"Đuổi trộm 95%"},
  {id:"poodle",  n:"Poodle",       c:7000000, ch:0.80, fresh:0.1, d:"Đuổi trộm 80%, nông sản bán ở quầy +10% giá"}];
// trang trí kho (+ sức chứa xe hàng) và chuồng chó (+ tỉ lệ đuổi trộm)
const KDEC = [{id:"kd_thung", n:"Thùng gỗ", c:300000, cap:5, x:-78, y:30, h:40}, {id:"kd_bao", n:"Bao lúa", c:500000, cap:8, x:-30, y:34, h:38},
              {id:"kd_ke", n:"Kệ dụng cụ", c:800000, cap:10, x:-150, y:-8, h:62}, {id:"kd_den", n:"Đèn dầu", c:1200000, cap:12, x:-104, y:22, h:50},
              {id:"kd_meo", n:"Mèo bắt chuột", c:2000000, cap:15, x:30, y:38, h:44}];
const CDEC = [{id:"cd_nha", n:"Nhà gỗ mái đỏ", c:800000, ch:0.02, d:"Thay nhà chó mới, có bồn hoa"}, {id:"cd_bat", n:"Bát ăn vàng", c:500000, ch:0.01, x:58, y:22, h:24},
              {id:"cd_dem", n:"Đệm êm", c:300000, ch:0.01, x:-58, y:26, h:26}, {id:"cd_rao", n:"Hàng rào nhỏ", c:250000, ch:0.01, x:96, y:-6, h:40},
              {id:"cd_bang", n:"Bảng tên", c:150000, ch:0, x:-74, y:-4, h:46, d:"Treo tên chó trước chuồng"}];
for(const d of DOGS) FIM["d_"+d.id] = Object.assign(new Image(), {src:`hd/f/d_${d.id}.png`});
for(const d of [...KDEC, ...CDEC]) FIM[d.id] = Object.assign(new Image(), {src:`hd/f/${d.id}.png`});
const dogOf = f => f && f.dog ? DOGS.find(d=>d.id===f.dog) || DOGS[0] : null;
const dogCh = () => { const f = S.farm, d = dogOf(f); return d ? Math.min(0.99, d.ch + CDEC.reduce((a,c)=>a+(f.cd[c.id]?c.ch:0), 0)) : 0; };
const farmCap = () => { const f = S.farm; if(!f || !f.kd) return 0; const d = dogOf(f); return KDEC.reduce((a,k)=>a+(f.kd[k.id]?k.cap:0), 0) + (d&&d.cap||0); };
const freshK = () => FRESH + ((dogOf(S.farm)||{}).fresh||0);
const plotCost = n => Math.round(100000*Math.pow(1.35, n-6)/10000)*10000;
// vị trí trong cảnh
const PX = i => 264 + (i%6)*103, PY = i => 666 + Math.floor(i/6)*68, CW = 103;
// mọi thứ đứng trên sân đất trống (hàng rào ảnh nền kết thúc ở y≈615): máy 2x2 bên phải ruộng, chuồng góc phải dưới, ao và chó góc trái dưới
const BARN = {x:120, y:652}, PENP = {x:1150, y:836}, PEN_H = 150, PONDP = {x:122, y:836}, POND_H = 94, DOGP = {x:-28, y:744}, DOG_H = 90, MX = [876, 980, 876, 980], MYS = [735, 735, 836, 836], MH = 86;
const now = () => Date.now();
const fmtT = ms => { const s = Math.max(0, Math.ceil(ms/1000)); if(s>=3600){ const h = Math.floor(s/3600), m = Math.round(s%3600/60); return h+" giờ"+(m?" "+m+" phút":""); } return s>=60 ? Math.floor(s/60)+" phút"+(s%60?" "+s%60+"s":"") : s+" giây"; };

function farmMig(s){
  s.farm = s.farm || {n:6, p:[], kho:{}, pen:0, an:[], m:{}, pond:0, fish:0, dog:0, news:[], fr:{}, sel:"rau"};
  s.fresh = s.fresh || {};
  const f = s.farm;
  if(!f.pens){ f.pens = {}; if(f.pen) for(const a of f.an) f.pens[a.k] = f.pen; }          // chuồng chung cũ → mỗi loài một chuồng
  if(!f.ponds){ f.ponds = {}; if(f.pond) f.ponds.ca = {lv:1, f:f.fish||0}; }               // ao cá cũ → ao cá trong khu Ao cá
  if(f.dog===1) f.dog = "vang"; f.dogs = f.dogs || {}; if(f.dog) f.dogs[f.dog] = 1; f.kd = f.kd || {}; f.cd = f.cd || {}; f.gt = f.gt || now();
}
const F = () => visit ? friendFarm(visit) : S.farm;
const cropOf = id => CROPS.find(c=>c.id===id);
const ripe = p => p && now() >= p.t0+p.d;
const pestOn = p => p && p.ev && !p.ok && now() >= p.at;
const plotYield = p => Math.max(1, cropOf(p.c).y + (p.w?1:0) - (pestOn(p)?1:0) - (p.lost||0));
const anReady = a => a.f && now() >= a.f + ANIM[a.k].t*1000;
const mState = id => { const m = S.farm.m[id]; if(!m) return "none"; if(!m.t0) return "idle"; return now() >= m.t0 + MACH.find(x=>x.id===id).t*1000 ? "done" : "run"; };
const pondReady = k => { const o = S.farm.ponds[k]; return o && o.f && now() >= o.f + PONDS[k].t*1000; };
const penSl = k => { const l = S.farm.pens[k]||0; return l ? PEN[l].sl : 0; }, anOf = k => S.farm.an.filter(a=>a.k===k);
function farmReady(){ const f = S.farm; return f.p.some(ripe) || f.an.some(anReady) || MACH.some(m=>mState(m.id)==="done") || Object.keys(PONDS).some(pondReady); }
function subReady(k){ const f = S.farm; return k==="ruong" ? f.p.some(ripe) : k==="ca" ? Object.keys(PONDS).some(pondReady) : k==="thu" ? f.an.some(anReady) : MACH.some(m=>mState(m.id)==="done"); }
function khoAdd(k, n){ S.farm.kho[k] = (S.farm.kho[k]||0) + n; }
function khoN(){ return Object.values(S.farm.kho).reduce((a,b)=>a+b, 0); }

// ---------- vào, ra ----------
function farmIn(){
  $("stagein").classList.add("infarm"); $("rbar").dataset.k=""; if(visit) fSub = "ruong"; fDung(); fNap(); farmBar();
  if(visit) return;
  if(!S.farm.tip){ S.farm.tip = 1; toast("Bấm ô đất để gieo hạt, bấm cây để tưới, bắt sâu và thu hoạch. Nông sản cất vào Kho!", 6000); }
  const nw = S.farm.news.filter(x=>!x.seen); if(nw.length) setTimeout(()=>{ if(zone==="farm") farmNews(); }, 400);
}
function farmOut(){ $("stagein").classList.remove("infarm"); }
let farmT = 0, farmFT = 0;
function farmTick(dt){
  if(!S.farm) return;
  farmAuto(dt); farmFT += dt; if(farmFT > 75){ farmFT = 0; farmFriends(); }
  if(zone==="farm"){ farmT += dt; if(farmT > 1){ farmT = 0; farmBar(); dogGift(); } penStep(dt); }
}
// Shiba tha quà về: mỗi 40 phút một món (cộng dồn tối đa 3, kể cả lúc tắt game)
function dogGift(){
  const f = S.farm, d = dogOf(f); if(visit || !d || !d.gift) return; const n = Math.min(3, Math.floor((now()-f.gt)/2400000)); if(n<1) return;
  f.gt = now(); let m = 0, da = 0; for(let i=0;i<n;i++){ if(Math.random()<0.3) da++; else m += Math.round(rnd(15000,45000)/1000)*1000; }
  if(m) addMoney(m); if(da){ S.mat = S.mat||{}; S.mat.da = (S.mat.da||0)+da; } sfx("coin");
  floatText(DOGP.x+40, DOGP.y-DOG_H-20, "Shiba tha quà về!", "#ffe9a0"); toast(`Shiba tha về ${[m?fmt(m):"", da?da+" đá mài":""].filter(Boolean).join(" và ")}!`, 3500); hudUpdate();
}
function farmOffline(mins){ for(let i=0; i<Math.min(6, Math.floor(mins/12)); i++) farmFriends(true); }
// bạn bè ghé: hái trộm cây chín lâu, hoặc bắt sâu giúp. Có chó thì thường bị đuổi.
function dogModal(){
  const f = S.farm, ch = Math.round(dogCh()*100);
  openModal("Chó giữ trại","uif",`<div class="frow"><span>${f.dog?`Đang giữ trại: <b>${dogOf(f).n}</b> · đuổi trộm <b>${ch}%</b>`:"Chưa có chó giữ trại. Bạn bè sẽ ghé hái trộm nông sản chín lâu."}</span></div>
    <div class="fgrid">${DOGS.map(d=>{ const own = f.dogs[d.id], on = f.dog===d.id; return `<div class="fc ${on?"on":""}"><img src="hd/f/d_${d.id}.png"><b>${d.n}</b><small>${d.d}</small>${on?`<div class="btn" disabled>Đang giữ trại</div>`:own?`<div class="btn blue" data-dg="${d.id}">Cho giữ trại</div>`:`<div class="btn green" data-db="${d.id}" ${S.money<d.c?"disabled":""}>${fmt(d.c)}</div>`}</div>`; }).join("")}</div>
    <h4 class="fh">Trang trí chuồng chó <small>(mỗi món thêm tỉ lệ đuổi trộm)</small></h4>
    <div class="fgrid">${CDEC.map(c=>`<div class="fc ${f.cd[c.id]?"on":""}"><img src="hd/f/${c.id}.png"><b>${c.n}</b><small>${c.d||""}${c.ch?`${c.d?" · ":""}+${Math.round(c.ch*100)}% đuổi trộm`:""}</small>${f.cd[c.id]?`<div class="btn" disabled>Đã có</div>`:`<div class="btn green" data-cb="${c.id}" ${S.money<c.c||!f.dog?"disabled":""}>${f.dog?fmt(c.c):"Cần có chó"}</div>`}</div>`).join("")}</div>`,{cls:"w960"});
  const done = t => { sfx("buy"); toast(t); dogModal(); hudUpdate(); farmBar(); save(); };
  document.querySelectorAll("[data-db]").forEach(e=>e.onclick=()=>{ const d = DOGS.find(x=>x.id===e.dataset.db); if(S.money<d.c) return; S.money -= d.c; f.dogs[d.id] = 1; f.dog = d.id; f.gt = now(); done(`${d.n} về giữ trại rồi!`); });
  document.querySelectorAll("[data-dg]").forEach(e=>e.onclick=()=>{ f.dog = e.dataset.dg; f.gt = now(); done(`${dogOf(f).n} ra giữ trại`); });
  document.querySelectorAll("[data-cb]").forEach(e=>e.onclick=()=>{ const c = CDEC.find(x=>x.id===e.dataset.cb); if(S.money<c.c) return; S.money -= c.c; f.cd[c.id] = 1; done(`Đã thêm ${c.n.toLowerCase()} cho chuồng chó`); });
}
function kdModal(){
  const f = S.farm, n = KDEC.reduce((a,k)=>a+(f.kd[k.id]?k.cap:0), 0);
  openModal("Trang trí kho","uif",`<div class="frow"><span>Đồ trang trí bày quanh kho, mỗi món cho xe hàng chở thêm vài món. Đang được <b>+${n}</b> chỗ.</span><div class="btn" id="fkb">Về kho</div></div>
    <div class="fgrid">${KDEC.map(k=>`<div class="fc ${f.kd[k.id]?"on":""}"><img src="hd/f/${k.id}.png"><b>${k.n}</b><small>Xe hàng +${k.cap} chỗ</small>${f.kd[k.id]?`<div class="btn" disabled>Đã có</div>`:`<div class="btn green" data-kb="${k.id}" ${S.money<k.c?"disabled":""}>${fmt(k.c)}</div>`}</div>`).join("")}</div>`,{cls:"w960"});
  $("fkb").onclick = khoModal;
  document.querySelectorAll("[data-kb]").forEach(e=>e.onclick=()=>{ const k = KDEC.find(x=>x.id===e.dataset.kb); if(S.money<k.c) return; S.money -= k.c; f.kd[k.id] = 1; sfx("buy"); toast(`Đã bày ${k.n.toLowerCase()} ở kho`); kdModal(); hudUpdate(); save(); });
}
function farmFriends(quiet){
  if(!friends.length) return; const f = pick(friends), P = S.farm.p.filter(Boolean);
  const old = P.filter(p=>ripe(p) && now()-(p.t0+p.d) > 120000 && (p.lost||0) < cropOf(p.c).y-1), bad = P.filter(p=>pestOn(p) && !ripe(p));
  let t = null;
  if(old.length && Math.random() < 0.3){
    const p = pick(old);
    if(S.farm.dog && Math.random() < dogCh()) t = `${dogOf(S.farm).n} đuổi <b>${f.name}</b> chạy mất dép khi định hái trộm ${cropOf(p.c).n}!`;
    else { p.lost = (p.lost||0) + 1; t = `<b>${f.name}</b> ghé hái trộm 1 ${cropOf(p.c).n}${S.farm.dog?"":" (nuôi chó giữ trại để đuổi trộm)"}`; }
  } else if(bad.length && Math.random() < 0.35){ const p = pick(bad); p.ok = 1; t = `<b>${f.name}</b> ghé ${p.ev==="sau"?"bắt sâu":"nhổ cỏ"} giúp ô ${cropOf(p.c).n}`; }
  if(!t) return;
  S.farm.news.unshift({t, ts:now()}); S.farm.news.length = Math.min(S.farm.news.length, 12); addLog(t);
  if(zone==="farm" && !visit && !quiet){ S.farm.news[0].seen = 1; toast(t.replace(/<\/?b>/g,""), 4000); }
}
function farmNews(){
  const l = S.farm.news; l.forEach(x=>x.seen=1);
  openModal("Tin trang trại","uif",`<div class="fnews">${l.map(x=>`<div>${x.t}<small>${Math.max(1,Math.round((now()-x.ts)/60000))} phút trước</small></div>`).join("") || "<p>Chưa có ai ghé.</p>"}</div><div class="note">${S.farm.dog?"Chó giữ trại đuổi được phần lớn kẻ trộm.":"Nuôi chó giữ trại (trong Mở rộng) để đuổi bạn bè hái trộm."} Thu hoạch sớm thì không ai hái được.</div>`, {cls:"w700"});
}

// ---------- thanh điều khiển trên cùng ----------
function farmBar(){
  if(zone!=="farm") return; const b = $("rbar");
  if(visit){ const d = frDay(visit); b.innerHTML = `<div class="rinfo"><b>Trang trại của ${visit.name}</b><span>Giúp ${d.help}/10</span><span>Hái trộm ${d.st}/3</span></div><div class="btn gray" id="fb9">Về khu phố</div>`; $("fb9").onclick=()=>setZone("kp"); b.dataset.k=""; return; }
  const f = S.farm, sel = cropOf(f.sel), k = [fSub, f.sel, f.p.filter(ripe).length, f.p.filter(p=>p&&!p.w&&!ripe(p)).length, khoN(), farmReady(), FSUB.map(z=>subReady(z.k)).join(""), f.news.filter(x=>!x.seen).length, FAUTO.map(a=>+fAuto(a.k)).join("")].join();
  if(b.dataset.k===k) return; b.dataset.k = k;
  b.innerHTML = `<div class="rinfo" id="fb0" style="cursor:pointer"><b>Trang trại${f.news.some(x=>!x.seen)?` <i class="fdot">!</i>`:""}</b><span>Kho ${khoN()} món</span></div>
    <div class="btn fsel" id="fb1"><img src="${FIM["c_"+f.sel+"2"].src}">${sel.n}</div>
    <div class="btn green" id="fb2" ${farmReady()?"":"disabled"}>Thu hoạch hết</div><div class="btn blue" id="fb3"><img class=ic src="hd/f/i_tuoi.png">Tưới hết</div><div class="btn ${FAUTO.some(a=>fAuto(a.k))?"green":""}" id="fb6">Tự động</div>
    <div class="btn" id="fb4"><img class=ic src="hd/f/kho.png">Kho</div><div class="btn" id="fb5">Mở rộng</div>
    <div class="rtabs">${FSUB.map(z=>`<div class="${z.k===fSub?"on":""}" data-fz="${z.k}">${z.n}${subReady(z.k)&&z.k!==fSub?` <i class="fdot">!</i>`:""}</div>`).join("")}</div>`;
  document.querySelectorAll("[data-fz]").forEach(e=>e.onclick=()=>fGo(e.dataset.fz));
  $("fb0").onclick = farmNews; $("fb1").onclick = ()=>seedModal(); $("fb2").onclick = harvestAll; $("fb3").onclick = waterAll; $("fb4").onclick = khoModal; $("fb5").onclick = shopModal; $("fb6").onclick = fAutoModal;
}
// ---------- hành động ----------
function plant(i, quiet){
  const f = S.farm, c = cropOf(f.sel); if(f.p[i] || i >= f.n) return false;
  if(S.money < c.c){ if(!quiet) toast("Không đủ tiền mua hạt giống!"); return false; }
  S.money -= c.c; const d = c.t*1000, t0 = now(), r = Math.random();
  f.p[i] = {c:c.id, t0, d, w:0, ev: r<0.35?"sau":r<0.6?"co":null, at: t0 + d*rnd(0.2,0.65)};
  if(!quiet){ sfx("pop"); floatText(PX(i), PY(i)-40, "-"+fmt(c.c), "#ffd0a0"); hudUpdate(); }
  return true;
}
// ---- Tự động: tưới, thu hoạch, trồng; chạy khi đang mở game, dù đang ở khu nào
const FAUTO = [{k:"w", lv:15, n:"Tự động tưới", d:"Tưới mọi ô chưa tưới", img:"i_tuoi"}, {k:"h", lv:25, n:"Tự động thu hoạch", d:"Ruộng, ao, chuồng và máy, cất hết vào kho", img:"kho"}, {k:"p", lv:35, n:"Tự động trồng", d:"Gieo hạt đang chọn vào ô trống", img:"i_hat"}];
const fAuto = k => !!(S.farm.au && S.farm.au[k] && S.lvl >= FAUTO.find(a=>a.k===k).lv);
const fSee = () => zone==="farm" && !visit && fSub==="ruong";          // chỉ hiện chữ bay khi đang đứng ở ruộng
const fFloat = (...a) => { if(fSee()) floatText(...a); };
let fauT = 3;
function farmAuto(dt){
  fauT -= dt; if(fauT > 0 || !S.farm.au) return; fauT = 3; const f = S.farm; let n = 0, ch = 0;
  if(fAuto("h") && farmReady()){ n = harvestCore(); ch = 1; }
  if(fAuto("p")) for(let i=0;i<f.n;i++) if(!f.p[i] && plant(i, true)) ch = 1;
  if(fAuto("w")) f.p.forEach((p,i)=>{ if(p && water(p,i)) ch = 1; });
  if(!ch) return; if(n && zone==="farm" && !visit){ sfx("coin"); toast(`Tự thu hoạch ${n} món vào kho`, 1800); } farmBar(); hudUpdate();
}
function fAutoModal(){
  const f = S.farm; f.au = f.au || {};
  openModal("Trang trại tự động","uif",`<div class="sets fau">${FAUTO.map(a=>{ const ok = S.lvl>=a.lv; return `<div class="srow ${ok?"":"off"}"><img src="hd/f/${a.img}.png"><b>${a.n}<small>${a.d}</small></b>${ok?sw("fau_"+a.k, f.au[a.k]):`<span class="lkv"><img class=ic src=hd/e/lock.svg> Mở ở cấp ${a.lv}</span>`}</div>`; }).join("")}</div>
    <div class="note">Đang trồng: <b>${cropOf(f.sel).n}</b>, hạt ${fmt(cropOf(f.sel).c)} một ô (đổi ở nút hạt giống). Chỉ chạy khi đang mở game. Sâu và cỏ vẫn cần bạn bắt.</div>`,{cls:"w700"});
  for(const a of FAUTO) if(S.lvl>=a.lv) $("fau_"+a.k).onclick = ()=>{ f.au[a.k] = f.au[a.k]?0:1; fauT = 0; sfx("pop"); save(); fAutoModal(); };
}
function water(p, i){ if(p.w || ripe(p)) return false; const left = p.t0 + p.d - now(); p.w = 1; p.t0 -= left*0.2; fFloat(PX(i), PY(i)-60, "Tưới nước", "#9fe0ff"); gainXp(1); return true; }
function harvest(i){
  const f = S.farm, p = f.p[i], n = plotYield(p); khoAdd(p.c, n); f.p[i] = null; gainXp(2*n);
  fFloat(PX(i), PY(i)-70, `+${n} ${cropOf(p.c).n}`, "#b9f5a0"); if(fSee()) coinPop(PX(i), PY(i)-40); return n;
}
function anFeed(a){
  const A = ANIM[a.k], f = S.farm; if(a.f) return 0;
  if((f.kho.lua||0) >= A.lua){ f.kho.lua -= A.lua; if(!f.kho.lua) delete f.kho.lua; }
  else if(S.money >= A.feed) S.money -= A.feed; else return -1;
  a.f = now(); return 1;
}
function collectAn(a){ const A = ANIM[a.k]; khoAdd(A.out, A.y); a.f = 0; gainXp(3*A.y); return A.y; }
function mCollect(M){ khoAdd(M.out, M.y); S.farm.m[M.id].t0 = 0; gainXp(4*M.y); }
function mCan(M){ return Object.entries(M.in).every(([k,n])=>(S.farm.kho[k]||0) >= n); }
function mStart(M){ if(!mCan(M)) return false; for(const [k,n] of Object.entries(M.in)){ S.farm.kho[k] -= n; if(!S.farm.kho[k]) delete S.farm.kho[k]; } S.farm.m[M.id].t0 = now(); return true; }
function harvestCore(){
  const f = S.farm; let n = 0;
  f.p.forEach((p,i)=>{ if(ripe(p)) n += harvest(i); });
  for(const a of f.an) if(anReady(a)){ n += collectAn(a); anFeed(a); }
  for(const M of MACH) if(mState(M.id)==="done"){ mCollect(M); n += M.y; mStart(M); }
  for(const k in f.ponds) if(pondReady(k)){ n += pondGet(k); pondSeed(k, true); }
  return n;
}
function harvestAll(){
  const n = harvestCore();
  if(n){ sfx("coin"); toast(`Thu được ${n} món, đã cất vào kho. Gà vịt được cho ăn lại, máy chạy tiếp nếu đủ nguyên liệu.`, 3500); } farmBar(); hudUpdate(); save();
}
function waterAll(){ let n = 0; S.farm.p.forEach((p,i)=>{ if(p && water(p,i)) n++; }); if(n){ sfx("pop"); toast(`Đã tưới ${n} ô: cây lớn nhanh hơn và được thêm 1 nông sản`); } else toast("Không có ô nào cần tưới"); farmBar(); }

// ---------- bấm trong cảnh ----------
function farmDown(p){
  if(visit) return visitDown(p);
  if(fSub!=="ruong") return subDown(p);
  const f = S.farm, go = (x,y) => { player.tx = x; player.ty = Math.max(640, Math.min(830, y)); };
  let best = -1, bd = 1e9;
  for(let i=0; i<PLOTS; i++){ const dx = Math.abs(p.x-PX(i)); if(dx < 54 && p.y > PY(i)-92 && p.y < PY(i)+18){ const d = dx + Math.abs(p.y-PY(i)+30); if(d < bd){ bd = d; best = i; } } }
  if(best >= 0){
    const i = best, q = f.p[i]; go(PX(i)-40, PY(i)+20);
    if(i >= f.n){ if(i === f.n) return buyPlot(); return toast("Mở các ô phía trước trước nhé"); }
    if(!q){ if(!plant(i)) seedModal(i); return; }
    if(pestOn(q)){ q.ok = 1; sfx("pop"); gainXp(2); floatText(PX(i), PY(i)-70, q.ev==="sau"?"Bắt được sâu!":"Nhổ sạch cỏ!", "#fff"); return; }
    if(ripe(q)){ harvest(i); sfx("coin"); farmBar(); return; }
    if(water(q, i)){ sfx("pop"); return; }
    return toast(`${cropOf(q.c).n}: còn ${fmtT(q.t0+q.d-now())} nữa là chín`);
  }
  for(let i=0;i<3;i++){ const y = SIGN.y-118+i*40; if(Math.abs(p.x-SIGN.x-10) < 85 && p.y > y-20 && p.y < y+18) return fGo(FSUB[i+1].k); }
  if(Math.abs(p.x-DOGP.x) < 58 && p.y > DOGP.y-DOG_H && p.y < DOGP.y+8){ return dogModal(); }
  if(Math.abs(p.x-BARN.x) < 130 && p.y > BARN.y-215 && p.y < BARN.y+8){ go(BARN.x+120, BARN.y+40); return khoModal(); }
  player.tx = Math.max(left()+60, Math.min(right()-60, p.x)); player.ty = Math.max(640, Math.min(830, p.y)); floatText(player.tx, player.ty-6, "•", "#fff");
}
function machTap(M){
  const st = mState(M.id);
  if(st==="none") return shopModal();
  const X = fMid(MACH.indexOf(M))[0], Y = fY(560);
  if(st==="done"){ mCollect(M); sfx("coin"); floatText(X, Y, `+${M.y} ${fitN(M.out)}`, "#b9f5a0"); mStart(M); farmBar(); return; }
  if(st==="run") return toast(`${M.n}: còn ${fmtT(S.farm.m[M.id].t0+M.t*1000-now())}`);
  if(mStart(M)){ sfx("pop"); floatText(X, Y, "Bắt đầu làm!", "#fff"); return; }
  machModal();
}
function penTap(k){
  const f = S.farm; if(!f.pens[k]) return buyPen(k); let c = 0, fd = 0, no = 0; const [X, Y] = fMid(Object.keys(ANIM).indexOf(k));
  if(!anOf(k).length) return penModal(k);
  for(const a of anOf(k)){ if(anReady(a)){ c += collectAn(a); } if(!a.f){ const r = anFeed(a); if(r>0) fd++; if(r<0) no++; } }
  if(c){ sfx("coin"); floatText(X, Y-70, `+${c} ${fitN(ANIM[k].out)}`, "#b9f5a0"); }
  if(fd){ sfx("pop"); toast(`Đã cho ${fd} con ăn${(f.kho.lua||0)?"":" (mua cám bằng tiền vì kho hết lúa mì)"}`); }
  if(no) toast("Không đủ tiền mua cám!");
  if(!c && !fd) penModal(k); farmBar(); hudUpdate();
}
// ao: thu hoạch rồi thả giống lại
function pondGet(k){ const o = S.farm.ponds[k], n = pondY(k,o); khoAdd(PONDS[k].out, n); o.f = 0; gainXp(10*o.lv); return n; }
function pondSeed(k, quiet){ const o = S.farm.ponds[k], P = PONDS[k]; if(o.f) return false; if(S.money < P.seed){ if(!quiet) toast("Không đủ tiền mua giống"); return false; } S.money -= P.seed; o.f = now(); return true; }
function pondTap(k){
  const f = S.farm, o = f.ponds[k], P = PONDS[k], [X, Y] = fMid(Object.keys(PONDS).indexOf(k)); if(!o) return buyPond(k);
  if(pondReady(k)){ const n = pondGet(k); sfx("coin"); floatText(X, Y-60, `+${n} ${fitN(P.out)}`, "#b9f5a0"); pondSeed(k, true); farmBar(); hudUpdate(); return; }
  if(o.f) return pondModal(k);
  if(pondSeed(k)){ sfx("pop"); floatText(X, Y-40, "Thả giống -"+fmt(P.seed), "#9fe0ff"); farmBar(); hudUpdate(); }
}
function buyPlot(){
  const f = S.farm, c = plotCost(f.n); if(f.n >= PLOTS) return;
  openModal("Mở ô đất mới","uif",`<div class="fone"><img src="hd/f/dat.png"><p>Mở thêm ô đất số <b>${f.n+1}</b>/${PLOTS} để trồng nhiều hơn.</p><div class="btn green" id="fbp" ${S.money<c?"disabled":""}>Mở với ${fmt(c)}</div></div>`,{cls:"w560"});
  $("fbp").onclick = ()=>{ if(S.money<c) return; S.money -= c; f.n++; sfx("buy"); closeModal(); toast("Đã mở ô đất mới!"); farmBar(); };
}

// ---------- bảng ----------
function seedModal(i){
  const f = S.farm;
  openModal("Chọn hạt giống","f/i_hat",`<div class="fgrid">${CROPS.map(c=>`<div class="fc ${f.sel===c.id?"on":""}" data-c="${c.id}"><img src="${FIM["c_"+c.id+"2"].src}"><b>${c.n}</b><small>Hạt ${fmt(c.c)} · ${fmtT(c.t*1000)}</small><small>Thu ${c.y} (tưới thêm 1) → ${FIT[c.id].g!=null?"bán ở quầy":"nguyên liệu"}</small><small>Mỗi món ~${fmt(fitP(c.id))}</small></div>`).join("")}</div>
    <div class="frow"><div class="btn green" id="fsa">Gieo hết ô trống</div><span class="note" style="margin:0">Bấm ô đất trống là gieo hạt đang chọn. Có sâu hay cỏ thì bấm vào để bắt, kẻo mất 1 nông sản.</span></div>`,{cls:"w960"});
  document.querySelectorAll(".fc[data-c]").forEach(e=>e.onclick=()=>{ f.sel = e.dataset.c; sfx("pop"); if(i!=null){ closeModal(); plant(i); farmBar(); } else seedModal(); });
  $("fsa").onclick = ()=>{ let n = 0; for(let k=0;k<f.n;k++) if(!f.p[k] && plant(k,true)) n++; closeModal(); sfx(n?"buy":"bad"); toast(n?`Đã gieo ${n} ô ${cropOf(f.sel).n}`:"Không còn ô trống hoặc không đủ tiền"); hudUpdate(); farmBar(); };
}
function khoModal(){
  const f = S.farm, ks = Object.keys(f.kho).filter(k=>f.kho[k]>0), room = cap()-invCount();
  openModal("Kho trang trại","uif",`<div class="frow"><span>Túi hàng còn trống <b>${Math.max(0,room)}</b> chỗ. Hàng nhà trồng bày bán ở quầy được giá <b>+${Math.round((freshK()-1)*100)}%</b>.</span><div class="btn" id="fkd">Trang trí kho</div><div class="btn green" id="fka" ${room<=0||!ks.some(k=>FIT[k].g!=null)?"disabled":""}>Chất hết lên xe hàng</div></div>
    <div class="fgrid">${ks.map(k=>{ const g = FIT[k].g!=null; return `<div class="fc"><i>x${f.kho[k]}</i><img src="${fitSrc(k)}"><b>${fitN(k)}</b><small>${g?"Bán ở quầy ~"+fmt(Math.round(fitP(k)*freshK())):"Nguyên liệu, bán sỉ "+fmt(fitP(k))}</small>${g?`<div class="btn" data-up="${k}" ${room<=0?"disabled":""}>Lên xe hàng</div>`:""}<div class="btn gray" data-sell="${k}">Bán sỉ ${fmt(Math.round(fitP(k)*(g?0.6:1))*f.kho[k])}</div></div>`; }).join("") || "<p>Kho trống. Ra ruộng thu hoạch nhé!</p>"}</div>`,{cls:"w960"});
  const up = k => { const q = Math.min(f.kho[k], cap()-invCount()); if(q<=0) return 0; const g = FIT[k].g; S.inv[g] = (S.inv[g]||0)+q; S.fresh[g] = (S.fresh[g]||0)+q; f.kho[k] -= q; if(!f.kho[k]) delete f.kho[k]; return q; };
  document.querySelectorAll("[data-up]").forEach(e=>e.onclick=()=>{ const q = up(e.dataset.up); if(q){ sfx("buy"); toast(`Đã chất ${q} ${fitN(e.dataset.up)} lên xe hàng`); } khoModal(); hudUpdate(); });
  document.querySelectorAll("[data-sell]").forEach(e=>e.onclick=()=>{ const k = e.dataset.sell, m = Math.round(fitP(k)*(FIT[k].g!=null?0.6:1))*f.kho[k]; addMoney(m); delete f.kho[k]; sfx("coin"); toast("Bán sỉ được "+fmt(m)); khoModal(); hudUpdate(); });
  $("fkd").onclick = kdModal;
  $("fka").onclick = ()=>{ let n = 0; for(const k of ks) if(FIT[k].g!=null) n += up(k); sfx(n?"buy":"bad"); toast(n?`Đã chất ${n} món lên xe hàng`:"Túi hàng đầy rồi"); khoModal(); hudUpdate(); };
}
function penModal(k){
  const f = S.farm, l = f.pens[k]||0, P = PEN[l], sl = penSl(k), A0 = ANIM[k], nx = PEN[l+1], up = nx ? nx.c*PENK[k] : 0, L = f.an.map((a,i)=>[a,i]).filter(([a])=>a.k===k);
  openModal("Chuồng "+A0.n.toLowerCase(),"uif",`<div class="fcg">${fDoi(penSrc(k,l), nx?penSrc(k,l+1):"")}</div><div class="frow"><b>${P.n}</b><span>${L.length}/${sl} con</span>${nx?`<div class="btn blue" id="fpu" ${S.money<up?"disabled":""}>Nâng lên ${nx.n.toLowerCase()} (${nx.sl} con): ${fmt(up)}</div>`:""}<span class="note" style="margin:0">Cho ăn bằng lúa mì trong kho, hết lúa thì tự mua cám.</span></div>
    <div class="fgrid">${L.map(([a,i])=>{ const A = ANIM[a.k], st = anReady(a)?`Có ${A.y} ${fitN(A.out)}!`:a.f?"Còn "+fmtT(a.f+A.t*1000-now()):"Đang đói"; return `<div class="fc ${anReady(a)?"on":""}"><img src="hd/f/${a.k}.png"><b>${A.n}</b><small>${st}</small>${!a.f?`<div class="btn green" data-fd="${i}">Cho ăn</div>`:anReady(a)?`<div class="btn green" data-cl="${i}">Thu</div>`:""}</div>`; }).join("")}</div>
    <div class="sect">Mua thêm con giống</div><div class="fgrid">${[[k,A0]].map(([k,A])=>`<div class="fc"><img src="hd/f/${k}.png"><b>${A.n}</b><small>Cho ăn ${A.lua} lúa mì hoặc ${fmt(A.feed)}</small><small>${fmtT(A.t*1000)} ra ${A.y} ${fitN(A.out)}</small><div class="btn" data-buy="${k}" ${L.length>=sl||S.money<A.c?"disabled":""}>${fmt(A.c)}</div></div>`).join("")}</div>`,{cls:"w960"});
  document.querySelectorAll("[data-fd]").forEach(e=>e.onclick=()=>{ const r = anFeed(f.an[+e.dataset.fd]); if(r<0) toast("Không đủ tiền mua cám!"); else sfx("pop"); penModal(k); hudUpdate(); });
  document.querySelectorAll("[data-cl]").forEach(e=>e.onclick=()=>{ collectAn(f.an[+e.dataset.cl]); sfx("coin"); penModal(k); });
  document.querySelectorAll("[data-buy]").forEach(e=>e.onclick=()=>{ const A = ANIM[k]; if(S.money<A.c||anOf(k).length>=sl) return; S.money -= A.c; f.an.push({k, f:0}); sfx("buy"); toast(`Đã mua ${A.n}, nhớ cho ăn nhé`); penModal(k); hudUpdate(); });
  if($("fpu")) $("fpu").onclick = ()=>{ if(S.money<up) return; S.money -= up; f.pens[k] = l+1; sfx("build"); toast(`Chuồng ${A0.n.toLowerCase()} thành ${nx.n.toLowerCase()}!`); penModal(k); hudUpdate(); save(); };
}
function machModal(){
  const f = S.farm;
  openModal("Máy chế biến","uif",`<div class="fgrid">${MACH.map(M=>{ const st = mState(M.id), ins = Object.entries(M.in).map(([k,n])=>`<span class="${(f.kho[k]||0)>=n?"ok":"no"}">${n} ${fitN(k)}</span>`).join(" + ");
    return `<div class="fc ${st==="done"?"on":""}"><img src="${machSrc(M)}"><b>${M.n}</b><small class="fin">${ins} → ${M.y} ${fitN(M.out)}</small><small>${fmtT(M.t*1000)} · mỗi món ~${fmt(Math.round(fitP(M.out)*freshK()))}</small>
      ${st==="none"?`<div class="btn" data-mb="${M.id}" ${S.money<M.c?"disabled":""}>Mua ${fmt(M.c)}</div>`:st==="done"?`<div class="btn green" data-mc="${M.id}">Lấy hàng</div>`:st==="run"?`<small>Đang làm, còn ${fmtT(f.m[M.id].t0+M.t*1000-now())}</small>`:`<div class="btn green" data-ms="${M.id}" ${mCan(M)?"":"disabled"}>Bắt đầu</div>`}</div>`; }).join("")}</div>`,{cls:"w960"});
  const M = id => MACH.find(m=>m.id===id);
  document.querySelectorAll("[data-mb]").forEach(e=>e.onclick=()=>{ const m = M(e.dataset.mb); if(S.money<m.c) return; S.money -= m.c; f.m[m.id] = {t0:0}; sfx("buy"); machModal(); hudUpdate(); });
  document.querySelectorAll("[data-mc]").forEach(e=>e.onclick=()=>{ mCollect(M(e.dataset.mc)); sfx("coin"); machModal(); });
  document.querySelectorAll("[data-ms]").forEach(e=>e.onclick=()=>{ if(mStart(M(e.dataset.ms))) sfx("pop"); machModal(); });
}
function shopModal(){
  const f = S.farm, pc = plotCost(f.n);
  const card = (img, name, d, btn, id, ok) => `<div class="fc"><img src="${img}"><b>${name}</b><small>${d}</small><div class="btn ${ok===true?"":""}" ${id?`id="${id}"`:""} ${ok?"":"disabled"}>${btn}</div></div>`;
  openModal("Mở rộng trang trại","uif",`<div class="fgrid">
    ${card("hd/f/dat.png","Ô đất",`Đang có ${f.n}/${PLOTS} ô`,f.n>=PLOTS?"Đã đủ":fmt(pc),"fs1",f.n<PLOTS&&S.money>=pc)}
    ${Object.keys(PONDS).map(k=>card(pondSrc(k,(f.ponds[k]||{lv:1}).lv),PONDS[k].n,`Khu Ao cá · ${fmtT(PONDS[k].t*1000)} được ${PONDS[k].y} ${fitN(PONDS[k].out)}`,f.ponds[k]?"Đã có":fmt(PONDS[k].c),"fp_"+k,!f.ponds[k]&&S.money>=PONDS[k].c)).join("")}
    ${Object.keys(ANIM).map(k=>card(penSrc(k,f.pens[k]||1),"Chuồng "+ANIM[k].n.toLowerCase(),`Khu Chăn nuôi · nuôi ${PEN[1].sl} con, nâng được 3 bậc`,f.pens[k]?"Đã có":fmt(PEN[1].c*PENK[k]),"fc_"+k,!f.pens[k]&&S.money>=PEN[1].c*PENK[k])).join("")}
    ${card("hd/f/d_"+(f.dog||"vang")+".png","Chó giữ trại",f.dog?`Đang có ${dogOf(f).n} · đuổi trộm ${Math.round(dogCh()*100)}%`:`${DOGS.length} giống chó, đuổi bạn bè hái trộm`,"Xem các giống chó","fs4",true)}
    ${card("hd/f/kd_meo.png","Trang trí kho",`${KDEC.filter(k=>f.kd[k.id]).length}/${KDEC.length} món · xe hàng +${KDEC.reduce((a,k)=>a+(f.kd[k.id]?k.cap:0),0)} chỗ`,"Xem đồ trang trí","fs5",true)}
    ${MACH.map((M,i)=>card(machSrc(M),M.n,`Làm ${fitN(M.out)}`,f.m[M.id]?"Đã có":fmt(M.c),"fm"+i,!f.m[M.id]&&S.money>=M.c)).join("")}</div>`,{cls:"w960"});
  const buy = (c, fn, t) => { if(S.money<c) return; S.money -= c; fn(); sfx("buy"); toast(t); shopModal(); hudUpdate(); farmBar(); };
  $("fs1").onclick = ()=>buy(pc, ()=>f.n++, "Đã mở thêm ô đất");
  for(const k in PONDS) $("fp_"+k).onclick = ()=>buy(PONDS[k].c, ()=>f.ponds[k]={lv:1,f:0}, `Đã đào ${PONDS[k].n.toLowerCase()}! Vào khu Ao cá bấm ao để thả giống`);
  for(const k in ANIM) $("fc_"+k).onclick = ()=>buy(PEN[1].c*PENK[k], ()=>f.pens[k]=1, `Đã xây chuồng ${ANIM[k].n.toLowerCase()}! Vào khu Chăn nuôi để mua con giống`);
  $("fs4").onclick = dogModal; $("fs5").onclick = kdModal;
  MACH.forEach((M,i)=>$("fm"+i).onclick = ()=>buy(M.c, ()=>f.m[M.id]={t0:0}, `Đã mua ${M.n}`));
}

// ---------- vẽ ----------
const penB = [];
const PENQ = [[245,470,165,455],[560,835,535,835],[905,1160,905,1190],[1275,1530,1300,1575]];      // nền chuồng: trái, phải ở mép sau rồi mép trước (điểm trên tranh)
const VITQ = [742,640,72,23];                                                                          // hồ nhỏ trong chuồng vịt
function penStep(dt){
  if(visit || fSub!=="thu") return; const an = S.farm.an, y0 = fY(630), y1 = fY(700);
  const cho = a => { const i = Object.keys(ANIM).indexOf(a.k), q = PENQ[i], D = anOf(a.k), n = D.length, j = D.indexOf(a), co = n > 6 ? 5 : n > 3 ? 3 : n, ha = Math.ceil(n/co), h = Math.floor(j/co), so = Math.min(co, n-h*co);   // mỗi con một góc riêng cho khỏi chen
    const r = (h+0.5+rnd(-0.38,0.38))/ha, m = ANIM[a.k].h*0.5, L = fX(q[0]+(q[2]-q[0])*r)+m, R = fX(q[1]+(q[3]-q[1])*r)-m; return [L+(R-L)*Math.max(0, Math.min(1, (j%co+0.5+rnd(-0.42,0.42)+(h%2?0.18:-0.18))/so)), y0+(y1-y0)*r]; };
  while(penB.length < an.length) penB.push({x:0, y:0, tx:0, ty:0, w:0, face:1, k:""});
  an.forEach((a,i)=>{ const b = penB[i]; if(b.k!==a.k || b.s!==fS){ b.k = a.k; b.s = fS; [b.x,b.y] = cho(a); b.w = 0; b.on = 1; } b.w -= dt; if(b.w <= 0){ b.w = rnd(2,6); [b.tx,b.ty] = cho(a); } });
  for(const b of penB.slice(0, an.length)){ const dx = b.tx-b.x, dy = b.ty-b.y, d = Math.hypot(dx,dy); if(d > 2){ const s = Math.min(d, 18*dt); b.x += dx/d*s; b.y += dy/d*s; if(Math.abs(dx) > 1) b.face = dx > 0 ? 1 : -1; } }
}
let fov = [];
// hình lớn thu nhỏ sẵn đúng cỡ hiển thị một lần rồi dùng lại: vẽ mỗi khung không phải thu nhỏ ảnh to (máy yếu bị giật)
const FSC = new Map();
function fsc(im, h){ if(!im||!im.naturalWidth) return null; const ph = Math.max(1, Math.round(h*Q)), key = im.src+"|"+ph; let c = FSC.get(key);
  if(!c){ if(FSC.size > 300) FSC.clear(); c = document.createElement("canvas"); c.height = ph; c.width = Math.max(1, Math.round(ph*im.naturalWidth/im.naturalHeight)); const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, c.width, c.height); FSC.set(key, c); }
  return c; }
function fspr(im, x, y, h, flip=false, alpha=1){ const c = fsc(im, h); if(!c) return; const w = c.width/c.height*h; cx.save(); cx.globalAlpha = alpha; cx.translate(x, y); if(flip) cx.scale(-1,1); cx.drawImage(c, -w/2, -h, w, h); cx.restore(); }
function fIcon(im, x, y, s=40){ if(!im||!im.naturalWidth) return; const b = Math.sin(S.t*4+x)*4; cx.fillStyle="#fff"; cx.strokeStyle="#7a4a1a"; cx.lineWidth=3; cx.beginPath(); cx.arc(x, y+b, s*0.62, 0, 7); cx.fill(); cx.stroke(); const ih = im.naturalHeight >= im.naturalWidth ? s : s*im.naturalHeight/im.naturalWidth; fspr(im, x, y+b+ih/2, ih); }
function fBar(x, y, w, p, col="#5cc93a"){ cx.fillStyle="#3a1c08aa"; cx.beginPath(); cx.roundRect(x-w/2-2, y-2, w+4, 10, 5); cx.fill(); cx.fillStyle=col; cx.beginPath(); cx.roundRect(x-w/2, y, Math.max(6, w*Math.min(1,p)), 6, 3); cx.fill(); }
function fGhost(im, x, y, h, t, sub){ fspr(im, x, y, h, false, 0.38); fov.push(()=>{ label(x, y-h*0.45, t, "#fff", 15); if(sub) label(x, y-h*0.45+18, sub, "#ffe35a", 13); }); }
function farmItems(items){
  const f = F(), T = now(), mine = !visit; fov = [];
  if(!visit && fSub!=="ruong") return subItems(items);
  if(mine) items.push({y:SIGN.y, f:()=>signPost()});
  items.push({y:BARN.y, f:()=>{ shadow(BARN.x, BARN.y-6, 120, 14); fspr(FIM.kho, BARN.x, BARN.y, 205); if(mine){ const n = khoN(); fov.push(()=>label(BARN.x, BARN.y-214, n?`Kho (${n})`:"Kho", "#fff", 16)); } }});
  const cd = mine ? f.cd : {}, kd = mine ? f.kd : {};
  for(const k of KDEC) if(kd[k.id]) items.push({y:BARN.y+k.y, f:()=>{ const b = k.id==="kd_meo" ? Math.abs(Math.sin(S.t*1.5))*1.2 : 0; shadow(BARN.x+k.x, BARN.y+k.y-3, k.h*0.55, 6); fspr(FIM[k.id], BARN.x+k.x, BARN.y+k.y-b, k.h); }});
  for(const c of CDEC) if(c.x!=null && cd[c.id]) items.push({y:DOGP.y+c.y, f:()=>{ fspr(FIM[c.id], DOGP.x+c.x, DOGP.y+c.y, c.h); if(c.id==="cd_bang"&&f.dog) fov.push(()=>label(DOGP.x+c.x, DOGP.y+c.y-c.h-10, dogOf(f).n, "#ffe9a0", 13)); }});
  items.push({y:DOGP.y, f:()=>{ if(f.dog){ const b = Math.abs(Math.sin(S.t*2))*1.5, hi = cd.cd_nha ? FIM.cd_nha : FIM.chonha, dim = FIM["d_"+(typeof f.dog==="string"?f.dog:"vang")];
      shadow(DOGP.x, DOGP.y-4, 56, 9); fspr(hi, DOGP.x-8, DOGP.y-6, DOG_H*0.92); fspr(dim, DOGP.x+30, DOGP.y+14-b, DOG_H*0.62); }
    else if(mine) fGhost(FIM.cho, DOGP.x, DOGP.y, DOG_H, "Chó giữ trại", fmt(DOG)); }});
  for(let i=0; i<PLOTS; i++){ const x = PX(i), y = PY(i), p = f.p[i];
    if(i >= f.n){ if(i===f.n && mine) items.push({y, f:()=>{ fspr(FIM.dat, x, y+4, 42, false, 0.35); cx.save(); cx.setLineDash([8,6]); cx.lineDashOffset = -S.t*12; cx.strokeStyle="#fff"; cx.lineWidth=3; cx.beginPath(); cx.ellipse(x, y-10, 44, 15, 0, 0, 7); cx.stroke(); cx.restore(); fov.push(()=>{ label(x, y-28, "+ Mở ô", "#fff", 14); label(x, y-11, fmt(plotCost(f.n)), "#ffe35a", 12); }); }}); continue; }
    items.push({y, f:()=>{
      if(!p){ fspr(FIM.dat, x, y+4, 42); return; }
      const c = cropOf(p.c), k = Math.min(1, (T-p.t0)/p.d), s = k>=1 ? 2 : k<0.34 ? 0 : 1, im = FIM[`c_${p.c}${s}`]; if(p.w) fspr(FIM.datuot, x, y+7, 46);
      if(im && im.naturalWidth){ const h = im.naturalHeight/im.naturalWidth*CW*(s===2?1.04:1); if(s===2){ cx.save(); cx.translate(x, y+6); cx.rotate(Math.sin(S.t*1.6+i)*0.025); fspr(im, 0, 0, h); cx.restore(); } else fspr(im, x, y+6, h); }
      if(pestOn(p)) fspr(FIM[p.ev], x+(p.ev==="sau"?22:-20), y+(p.ev==="sau"?-6:4), p.ev==="sau"?30:42, p.ev==="sau"&&Math.sin(S.t*2)>0);
      fov.push(()=>{ if(k>=1){ if(!visit||!p.taken) fIcon(fitIm(p.c), x, y-(s===2?(im.naturalHeight/im.naturalWidth*CW)+10:60), 30); }
        else { fBar(x, y+12, 60, k); if(!p.w) fIcon(FIM.i_tuoi, x+30, y-56, 26); } });
    }}); }
}
function farmOver(){ for(const f of fov) f(); fov = []; }

// ---------- trang trại bạn bè ----------
function frDay(fr){ const d = S.farm.fr[fr.id], k = dayKey(); if(!d || d.d!==k) S.farm.fr[fr.id] = {d:k, help:0, st:0}; return S.farm.fr[fr.id]; }
function friendFarm(fr){
  const k = dayKey(); if(fr.farm && fr.farm.k===k) return fr.farm;
  let h = ((fr.num||fr.id)*977 + k.length*31 + new Date().getDate()*131) % 2147483646 + 1; const r = () => (h = h*16807 % 2147483647)/2147483647, T = now();
  const n = Math.min(PLOTS, 8 + fr.lv % 11), p = [];
  for(let i=0;i<n;i++){ if(r() < 0.12){ p.push(null); continue; } const c = CROPS[Math.floor(r()*CROPS.length)], d = c.t*1000, ok = r() < 0.45;
    p.push(ok ? {c:c.id, t0:T-d-r()*600000, d, w:1} : {c:c.id, t0:T-d*r()*0.8, d, w:r()<0.5?1:0, ev:r()<0.55?(r()<0.5?"sau":"co"):null, at:T-1000}); }
  const pen = 1 + fr.lv % 3, an = Array.from({length: Math.min(PEN[pen].sl, 2 + fr.lv % 5)}, () => ({k: pick(["ga","ga","vit","bo"]), f: T - r()*1e6}));
  return fr.farm = {k, n, p, pen, an, m:{}, mc: fr.lv % 5, pond: fr.lv > 6 ? 1 : 0, fish: fr.lv > 6 ? T-1000 : 0, dog: fr.lv % 3 === 0 ? 1 : 0};
}
function visitDown(p){
  const fr = visit, f = friendFarm(fr), d = frDay(fr);
  for(let i=0;i<f.n;i++){ const q = f.p[i]; if(!q || Math.abs(p.x-PX(i)) > 54 || p.y < PY(i)-92 || p.y > PY(i)+18) continue;
    if(ripe(q)){
      if(q.taken) return toast("Ô này bạn hái rồi");
      if(d.st >= 3) return toast(`Hôm nay hái trộm nhà ${fr.name} đủ rồi, để mai nha!`);
      d.st++; q.taken = 1;
      if(f.dog && Math.random() < 0.35){ const m = Math.min(S.money, 20000); S.money -= m; sfx("bad"); floatText(PX(i), PY(i)-90, "Bị chó đuổi! -"+fmt(m), "#ff8a8a"); addLog(`Hái trộm nhà <b>${fr.name}</b> bị chó đuổi, rơi mất ${fmt(m)}`); farmBar(); hudUpdate(); return; }
      const n = 1 + (Math.random() < 0.4 ? 1 : 0); khoAdd(q.c, n); gainXp(4); sfx("coin"); floatText(PX(i), PY(i)-90, `+${n} ${cropOf(q.c).n} vào kho`, "#b9f5a0"); addLog(`Hái trộm ${n} ${cropOf(q.c).n} nhà <b>${fr.name}</b>`); farmBar(); return;
    }
    if(pestOn(q) || !q.w){
      if(d.help >= 10) return toast("Hôm nay bạn giúp đủ 10 lần rồi");
      const t = pestOn(q) ? (q.ev==="sau"?"Bắt sâu giúp":"Nhổ cỏ giúp") : "Tưới giúp"; if(pestOn(q)) q.ok = 1; else q.w = 1;
      d.help++; gainXp(5); addMoney(1000); sfx("pop"); floatText(PX(i), PY(i)-90, t+" +1.000đ", "#fff"); farmBar(); hudUpdate(); return;
    }
    return toast("Cây đang lớn tốt, không cần giúp");
  }
  toast("Bấm cây chín để hái trộm, cây có sâu, có cỏ hay khô để giúp bạn");
}

// ---------- 4 khu trang trại: Ruộng, Ao cá, Chăn nuôi, Xưởng (khu phụ xếp 4 gian như chợ đầu mối) ----------
const FSUB = [{k:"ruong",n:"Ruộng"},{k:"ca",n:"Ao cá"},{k:"thu",n:"Chăn nuôi"},{k:"xuong",n:"Xưởng"}];
const SIGN = {x:1010, y:812};
let fSub = "ruong";
// ba khu phụ: một tranh đất trống, mỗi ô lấy mảnh tranh đúng bậc (0 chưa có, 1..3) ghép vào; điểm (x,y) tính trên tranh 1734x974, cảnh bỏ 94 dòng trời
const FCUT = {ca:[[[425,800],[558,550],[560,400]], [[868,800],[868,400]], [[1318,800],[1283,690],[1255,640],[1183,545],[1190,400]]],
  thu:[[[482,800],[548,540],[548,400]], [[868,800],[868,400]], [[1262,800],[1187,530],[1190,400]]], xuong:[[[580,800],[580,695],[538,685],[538,400]], [[866,800],[866,400]], [[1202,800],[1202,400]]]};
const FMID = {ca:[[300,665],[668,665],[1060,665],[1445,665]], thu:[[320,655],[690,655],[1060,655],[1430,655]], xuong:[[385,600],[702,600],[1034,600],[1362,600]]};
const FBIEN = {ca:[215,648,1090,1535], thu:[278,673,1066,1462], xuong:[380,702,1034,1362]}, FHINH = {ca:"#3f8fd6", thu:"#c9612f", xuong:"#8a5bd0"};
let fS = 1; const fX = x => W/2+(x/1734-0.5)*1812.8*fS, fY = y => (y-94)*920/880, fMid = i => { const m = FMID[fSub]||FMID.ca; return [fX(m[i][0]), fY(m[i][1])]; };
const fTai = {}, fAnh = s => fTai[s] || (fTai[s] = Object.assign(new Image(), {src:s, onerror:()=>setTimeout(()=>{ delete fTai[s]; }, 4000)}));
const fBac = k => k==="ca" ? Object.keys(PONDS).map(p=>(S.farm.ponds[p]||{}).lv||0) : k==="thu" ? Object.keys(ANIM).map(a=>S.farm.pens[a]||0) : MACH.map(m=>S.farm.m[m.id]?1:0);
const fBo = (k, l) => [`hd/f/bg_${k}${l||""}.jpg`, `hd/n3/bgf${k}${l||""}.webp`, `hd/n3/bgf${k}${l||""}d.webp`].map(fAnh);
function fNap(){ if(!visit) for(const k of ["ca","thu","xuong"]) for(const l of new Set([0, ...fBac(k)])) fBo(k, l); }
let fGh = {};
function fGhep(k){
  const lv = fBac(k), s = Math.max(0.72, Math.min(1, VW/1813)), id = k+lv.join("")+"|"+s.toFixed(3); if(fGh.id===id) return true; const bo = {}; let cho = 0;
  for(const l of new Set([0, ...lv])){ bo[l] = fBo(k, l); if(!bo[l][0].naturalWidth || bo[l].some(m=>!m.complete)) cho = 1; } if(cho) return fGh.k===k && fGh.s===s;
  const ghep = (j, w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; const b = bo[0][j]; if(b.naturalWidth) x.drawImage(b, 0, 0, w, h);
    lv.forEach((l,i)=>{ if(!l || !bo[l][j].naturalWidth) return; const L = i ? FCUT[k][i-1] : [[0,800],[0,400]], R = i<3 ? FCUT[k][i] : [[1734,800],[1734,400]], P = [...L, ...[...R].reverse()]; x.save(); x.beginPath(); x.rect(0, (420-94)/880*h, w, (786-420)/880*h); x.clip();
      x.beginPath(); P.forEach(([a,b],n)=>x[n?"lineTo":"moveTo"](a/1734*w, (b-94)/880*h)); x.closePath(); x.clip(); x.drawImage(bo[l][j], 0, 222/600*h, w, 260/600*h); x.restore(); }); return c; };
  const c = ghep(0, 2304, 1169), cu = fGh; c.naturalWidth = 2304*s; c.naturalHeight = 1169; c.s = s; c.lop = ghep(1, 1182, 600); c.den = ghep(2, 1182, 600);
  for(const z of ["ca","thu","xuong"]) delete IMG["bgf"+z]; IMG["bgf"+k] = c; bgKey = ""; fS = s; fGh = {id, k, s, lv};
  if(cu.k===k && cu.s===s) lv.forEach((l,i)=>{ if(l > cu.lv[i]){ const [X, Y] = fMid(i); coinPop(X, Y); if(window.N3) N3.xay = {i, t:0}; } });      // vừa xây, nâng cấp xong: tung hoa vàng
  return true;
}
const farmBgKey = () => !visit && fSub!=="ruong" && fGhep(fSub) ? "bgf"+fSub : "bgfarm";
const pondSrc = (k, l=1) => `hd/f/o_ca${Object.keys(PONDS).indexOf(k)}${l}.jpg`, penSrc = (k, l=1) => `hd/f/o_thu${Object.keys(ANIM).indexOf(k)}${l}.jpg`, machSrc = M => `hd/f/o_xuong${MACH.indexOf(M)}1.jpg`;
const fDoi = (a, b) => `<div class="fdoi"><img src="${a}">${b?`<i>›</i><img src="${b}">`:""}</div>`;
function fDung(){ const r = fSub==="ruong"; if(!r) fS = Math.max(0.72, Math.min(1, VW/1813)); player.x = player.tx = r ? 205 : fX(868); player.y = player.ty = r ? 712 : 800; }
function fGo(k){ if(visit) return; fSub = k; penB.length = 0; fDung(); sfx("pop"); $("rbar").dataset.k = ""; farmBar(); }
// biển gỗ có hình nhỏ + tên, treo trên từng gian
function fSign(x, y, t, im, col="#3f9a3a"){
  cx.save(); cx.font = "800 17px "+FONT; const w = cx.measureText(t).width + (im?52:28), h = 36;
  for(const d of [-1,1]){ cx.fillStyle = "#6b3f1c"; cx.fillRect(x+d*w*0.3-3, y, 6, 22); }
  cx.beginPath(); cx.roundRect(x-w/2, y-h/2, w, h, 10); cx.fillStyle = col; cx.fill(); cx.lineWidth = 3; cx.strokeStyle = "#4a2410"; cx.stroke();
  cx.beginPath(); cx.roundRect(x-w/2+4, y-h/2+4, w-8, h-8, 7); cx.fillStyle = "#fff3d6"; cx.fill();
  if(im&&im.naturalWidth){ const s = 24/Math.max(im.naturalWidth, im.naturalHeight); cx.drawImage(im, x-w/2+12, y-im.naturalHeight*s/2, im.naturalWidth*s, im.naturalHeight*s); }
  cx.fillStyle = "#4a2410"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText(t, x+(im?13:0), y+1); cx.restore();
}
// biển chỉ đường ở ruộng
function signPost(){
  shadow(SIGN.x, SIGN.y-3, 30, 6); cx.fillStyle = "#7a4a22"; cx.fillRect(SIGN.x-5, SIGN.y-150, 10, 150); cx.strokeStyle = "#4a2410"; cx.lineWidth = 2; cx.strokeRect(SIGN.x-5, SIGN.y-150, 10, 150);
  FSUB.slice(1).forEach((z,i)=>{ const y = SIGN.y-118+i*40, x = SIGN.x+10, w = 150, r = subReady(z.k);
    cx.beginPath(); cx.moveTo(x-w/2, y-15); cx.lineTo(x+w/2-12, y-15); cx.lineTo(x+w/2+6, y); cx.lineTo(x+w/2-12, y+15); cx.lineTo(x-w/2, y+15); cx.closePath();
    cx.fillStyle = ["#d9a35c","#c98f4e","#e0b06a"][i]; cx.fill(); cx.lineWidth = 3; cx.strokeStyle = "#4a2410"; cx.stroke();
    cx.font = "800 16px "+FONT; cx.fillStyle = "#4a2410"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText(z.n+" ›", x-4, y+1);
    if(r){ cx.beginPath(); cx.arc(x-w/2, y-14, 9, 0, 7); cx.fillStyle = "#ff4d3a"; cx.fill(); cx.fillStyle = "#fff"; cx.font = "900 13px "+FONT; cx.fillText("!", x-w/2, y-13); } });
}
function subItems(items){
  const f = S.farm, T = now(), z = fSub, bien = (i, t, im, p) => { const X = fX(FBIEN[z][i]), Y = fY(806); items.push({y:Y+14, f:()=>{ fSign(X, Y, t, im, FHINH[z]); if(p!=null) fBar(X, Y+24, 100, p, z==="xuong" ? "#ffb23a" : "#4fb4ff"); }}); };
  const chua = (i, t, gia) => { const [X, Y] = fMid(i); fov.push(()=>{ label(X, Y-10, t, "#fff", 18); label(X, Y+14, fmt(gia), "#ffe35a", 16); }); };
  if(fGh.k!==z) return;
  if(z==="ca") Object.keys(PONDS).forEach((k,i)=>{ const P = PONDS[k], o = f.ponds[k], [X, Y] = fMid(i), out = fitIm(P.out);
    if(!o){ bien(i, P.n, out); return chua(i, "Đào "+P.n.toLowerCase(), P.c); }
    const xong = pondReady(k); bien(i, `${P.n} · bậc ${o.lv}`, out, o.f && !xong ? (T-o.f)/(P.t*1000) : null);
    fov.push(()=>{ if(xong) fIcon(out, X, Y-20, 44); else if(!o.f) label(X, Y, "Bấm để thả giống", "#fff", 17); }); });
  if(z==="thu"){ Object.keys(ANIM).forEach((k,i)=>{ const A = ANIM[k], l = f.pens[k]||0, [X, Y] = fMid(i), n = anOf(k).length;
      if(!l){ bien(i, "Chuồng "+A.n.toLowerCase(), FIM[k]); return chua(i, "Xây chuồng "+A.n.toLowerCase(), PEN[1].c*PENK[k]); }
      bien(i, `${A.n} ${n}/${PEN[l].sl}`, FIM[k]); if(!n) fov.push(()=>label(X, Y, "Bấm để mua con giống", "#fff", 16)); });
    f.an.forEach((a,i)=>{ const b = penB[i]; if(!b||!b.on) return; const A = ANIM[a.k], im = FIM[a.k]&&FIM[a.k].naturalWidth ? FIM[a.k] : FIM.bo, h = Math.round(A.h*(0.9+0.12*(b.y-fY(636))/54));
      const [vx,vy,vr,vq] = VITQ, boi = a.k==="vit" && ((b.x-fX(vx))/(vr*fS))**2+((b.y-fY(vy))/(vq*1.05))**2 < 0.8;
      items.push({y:b.y, f:()=>{ const hop = a.f&&!anReady(a) ? Math.abs(Math.sin(S.t*5+i))*2 : 0;
        if(boi){ const y = b.y+Math.sin(S.t*2.2+i)*1.2; cx.save(); cx.strokeStyle = "rgba(255,255,255,.7)"; cx.lineWidth = 2; cx.beginPath(); cx.ellipse(b.x, y-2, h*(0.42+0.05*Math.sin(S.t*3+i)), 5, 0, 0, 7); cx.stroke(); cx.beginPath(); cx.rect(b.x-h, y-h*1.2, h*2, h*1.2-2); cx.clip(); fspr(im, b.x, y+h*0.2, h, b.face<0); cx.restore(); }
        else { shadow(b.x, b.y-2, h*0.36, 6); fspr(im, b.x, b.y-hop, h, b.face<0); }
        fov.push(()=>{ if(anReady(a)) fIcon(fitIm(A.out), b.x, b.y-h-22, 30); else if(!a.f) fIcon(FIM.lua, b.x, b.y-h-18, 24); }); }}); }); }
  if(z==="xuong") MACH.forEach((M,i)=>{ const st = mState(M.id), out = fitIm(M.out), [X, Y] = fMid(i), m = f.m[M.id];
    bien(i, M.n, out, st==="run" ? (T-m.t0)/(M.t*1000) : null); if(st==="none") return chua(i, "Mua máy", M.c);
    fov.push(()=>{ if(st==="done") fIcon(out, X, Y-30, 44);
      else if(st==="run"){ if(window.N3&&N3.bat) return; for(let k=0;k<3;k++){ const r = (S.t*0.7+k/3)%1; cx.globalAlpha = 0.5*(1-r); cx.fillStyle="#fff"; cx.beginPath(); cx.arc(X+Math.sin(r*6+k)*8, Y-40-r*50, 7+r*12, 0, 7); cx.fill(); } cx.globalAlpha = 1; }
      else label(X, Y+fY(770)-fY(600), mCan(M) ? "Bấm để làm" : "Thiếu nguyên liệu", mCan(M) ? "#b9f5a0" : "#ffd0a0", 15); }); });
}
function subDown(p){
  const x = ((p.x-W/2)/(1812.8*fS)+0.5)*1734, y = p.y*880/920+94;
  if(y > 440 && y < 826 && x > 0 && x < 1734){
    const cat = q => { for(let n=0;n<q.length-1;n++){ const [a,b] = q[n], [c,d] = q[n+1]; if(y <= b && y >= d) return a+(c-a)*(b-y)/((b-d)||1); } return q[0][0]; }, i = FCUT[fSub].filter(q=>x > cat(q)).length, X = fX(FBIEN[fSub][i]);
    player.tx = Math.max(left()+60, Math.min(right()-60, X+(i<2?130:-130))); player.ty = 800;
    if(fSub==="ca") return pondTap(Object.keys(PONDS)[i]); if(fSub==="thu") return penTap(Object.keys(ANIM)[i]); return machTap(MACH[i]);
  }
  player.tx = Math.max(left()+60, Math.min(right()-60, p.x)); player.ty = Math.max(775, Math.min(830, p.y));
}
function buyPond(k){
  const P = PONDS[k];
  openModal(P.n,"uif",`<div class="fone">${fDoi(pondSrc(k))}<p>Đào <b>${P.n.toLowerCase()}</b>: thả giống ${fmt(P.seed)}, sau ${fmtT(P.t*1000)} được ${P.y} ${fitN(P.out)}. Nâng cấp thêm sản phẩm.</p><div class="btn green" id="fbo" ${S.money<P.c?"disabled":""}>Đào với ${fmt(P.c)}</div></div>`,{cls:"w560"});
  $("fbo").onclick = ()=>{ if(S.money<P.c) return; S.money -= P.c; S.farm.ponds[k] = {lv:1, f:0}; sfx("build"); closeModal(); toast(`Đã đào ${P.n.toLowerCase()}! Bấm vào để thả giống`); hudUpdate(); farmBar(); save(); };
}
function buyPen(k){
  const A = ANIM[k], c = PEN[1].c*PENK[k];
  openModal("Chuồng "+A.n.toLowerCase(),"uif",`<div class="fone">${fDoi(penSrc(k))}<p>Xây chuồng <b>${A.n.toLowerCase()}</b> nuôi ${PEN[1].sl} con (nâng cấp lên ${PEN[3].sl} con). Mỗi con ${fmtT(A.t*1000)} cho ${A.y} ${fitN(A.out)}.</p><div class="btn green" id="fbo" ${S.money<c?"disabled":""}>Xây với ${fmt(c)}</div></div>`,{cls:"w560"});
  $("fbo").onclick = ()=>{ if(S.money<c) return; S.money -= c; S.farm.pens[k] = 1; sfx("build"); closeModal(); toast(`Đã xây chuồng ${A.n.toLowerCase()}! Bấm vào để mua con giống`); hudUpdate(); farmBar(); save(); };
}
function pondModal(k){
  const P = PONDS[k], o = S.farm.ponds[k], up = pondUp(k,o);
  openModal(P.n,"uif",`<div class="fone">${fDoi(pondSrc(k,o.lv), up?pondSrc(k,o.lv+1):"")}<p><b>${P.n} bậc ${o.lv}/3</b><br>${o.f?`Đang nuôi, còn ${fmtT(o.f+P.t*1000-now())} nữa thu ${pondY(k,o)} ${fitN(P.out)}.`:"Ao đang trống."}</p>
    ${up?`<div class="btn blue" id="fpo" ${S.money<up?"disabled":""}>Nâng bậc ${o.lv+1} (+2 ${fitN(P.out)} mỗi lứa): ${fmt(up)}</div>`:`<small>Ao đã lớn nhất</small>`}</div>`,{cls:"w560"});
  if($("fpo")) $("fpo").onclick = ()=>{ if(S.money<up) return; S.money -= up; o.lv++; sfx("build"); toast(`${P.n} lên bậc ${o.lv}!`); pondModal(k); hudUpdate(); save(); };
}

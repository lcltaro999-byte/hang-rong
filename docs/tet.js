"use strict";
// ================= SỰ KIỆN TẾT ĐINH MÙI 2027 =================
// 22/12/2026 – hết ngày 03/01/2027 theo giờ Việt Nam (01/01 nhận lộc gấp đôi). Thử ngoài ngày: thêm &tet=1 vào địa chỉ.
const TET_A = Date.UTC(2026,11,21,17), TET_B = Date.UTC(2027,0,3,17);      // 0 giờ 22/12 và 24 giờ 03/01 giờ Việt Nam
const TET_THU = !!window.HR_TRIAL;   // chỉ app THỬ của chủ game mở sẵn các bộ đồ sự kiện chưa có ngày bán (wear.js); bản chính luôn khóa
const tetOn = () => /[?&]tet=1/.test(location.search) || (Date.now()>=TET_A && Date.now()<TET_B);
const tetX2 = () => { const d=new Date(Date.now()+7*3600e3); return d.getUTCMonth()===0 && d.getUTCDate()===1; };
// đếm ngược tới lúc hết hạn: còn trên 1 ngày hiện ngày và giờ, ngày cuối đếm từng giây
function tetLeft(){ const s=Math.max(0,Math.ceil((TET_B-Date.now())/1000)), p=n=>String(n).padStart(2,"0"), d=Math.floor(s/86400), h=Math.floor(s%86400/3600), m=Math.floor(s%3600/60); return d?`${d} ngày ${p(h)}:${p(m)}:${p(s%60)}`:`${p(h)}:${p(m)}:${p(s%60)}`; }
let tetWas = null;
setInterval(()=>{ if(!S) return; const on=tetOn(), a=$("tetcd"), b=$("tetcd2"); if(tetWas&&!on){ tetBtn(); toast("Sự kiện Tết 2027 đã kết thúc, đồ đã đổi được giữ mãi",5000); if(b) tetModal(); } tetWas=on; if(!on) return;
  const t=tetLeft(), hot=TET_B-Date.now()<864e5; for(const e of [a,b]) if(e){ e.textContent=t; e.classList.toggle("hot",hot); } }, 1000);
const LXI = new Image(); LXI.src = "hd/tet/lx.png";
function tetMig(s){ s.tet = s.tet || {lx:0, all:0, own:{}, day:"", q:[], cay:"", kq:0}; }

// ---- nhiệm vụ Tết mỗi ngày
const TETQ = [{k:"sell", n:50, t:"Bán 50 món hàng", r:8}, {k:"visit", n:1, t:"Ghé nhà bạn chúc Tết", r:6}, {k:"boss", n:1, t:"Hạ 1 trùm hoặc đuổi bảo kê", r:10}];
function tetDay(){ const T=S.tet; if(T.day!==dayKey()){ T.day=dayKey(); T.q=TETQ.map(()=>({p:0, c:0})); } }
function tetQ(kind, amt=1){ if(!S||!S.tet||!tetOn()) return; tetDay(); TETQ.forEach((q,i)=>{ const o=S.tet.q[i]; if(q.k===kind && o.p<q.n){ o.p=Math.min(q.n,o.p+amt); if(o.p>=q.n) toast("Xong nhiệm vụ Tết! Mở Tết 2027 để nhận lì xì"); } }); tetBadge(); }
function tetGain(n){ S.tet.lx+=n; S.tet.all+=n; }
const tetReady = () => { if(!S||!S.tet||!tetOn()) return 0; tetDay(); return TETQ.filter((q,i)=>S.tet.q[i].p>=q.n&&!S.tet.q[i].c).length + (S.tet.cay!==dayKey()?1:0); };

// ---- lì xì rơi trên phố: người chơi hoặc thú cưng nhặt
let tetDT = 20;
function tetDrops(dt){
  if(!tetOn()) return; tetDT-=dt;
  if(tetDT<=0 && drops.filter(d=>d.lx).length<2){ tetDT=rnd(55,95); const y=zone==="lot"?rnd(785,822):rnd(WALK_Y0+45,WALK_Y1); drops.push({x:rnd(left()+170,right()-170), y, v:0, lx:1, t:0, r:rnd(0,6)}); }
}
function tetTake(d, byPet){ const n=tetX2()?2:1; tetGain(n); sfx("coin"); floatText(d.x,d.y-34,`+${n} lì xì`,"#ff6b5a"); if(byPet&&pet){ pet.happy=1.4; petExp(3); } tetBadge(); }
function tetDropDraw(d){ const b=Math.abs(Math.sin(S.t*2.6+d.r))*5, p=Math.min(1,d.t*3); shadow(d.x,d.y,14,4); if(!LXI.naturalWidth) return;
  cx.save(); cx.translate(d.x,d.y-18-b-(1-p)*60); cx.rotate(Math.sin(S.t*2+d.r)*0.18); cx.globalAlpha=d.t>52?0.4+0.4*Math.sin(S.t*12):1; cx.drawImage(LXI,-17,-21,34,42); cx.restore(); cx.globalAlpha=1; }

// ---- phố ngày Tết: dây đèn lồng, chậu mai đào hai bên, khung quầy
function tetStreet(items){
  if(!tetOn()||visit||zone!=="kp") return;
  const L=left(), R=right(), pots=[[L+70,"d_mai"],[R-70,"d_dao"],[W/2-470,"d_dao"],[W/2+470,"d_mai"]];
  for(const [x,k] of pots) items.push({y:SLOT_Y-18, f:()=>{ const im=IMG[k]; if(!im||!im.naturalWidth) return; const h=150, w=h*im.naturalWidth/im.naturalHeight; shadow(x,SLOT_Y-20,w*0.3,8); cx.drawImage(im,x-w/2,SLOT_Y-16-h,w,h); }});
}
function tetSky(){
  if(!tetOn()||visit||zone!=="kp") return; const im=IMG.d_denlong; if(!im||!im.naturalWidth) return;
  const L=left(), R=right(), y0=OY+112, n=Math.ceil((R-L)/190); cx.strokeStyle="#7a1d10"; cx.lineWidth=3; cx.beginPath();
  for(let i=0;i<=n;i++){ const x=L+i*190; if(i) cx.quadraticCurveTo(x-95,y0+34,x,y0); else cx.moveTo(x,y0); } cx.stroke();
  for(let i=0;i<n;i++){ const x=L+95+i*190, sw=Math.sin(S.t*1.6+i)*0.06; cx.save(); cx.translate(x,y0+17); cx.rotate(sw); cx.drawImage(im,-22,0,44,74); cx.restore(); }
}
function tetStall(x, ytop){ if(!S.tet||!S.tet.kq||visit||zone!=="kp") return; const im=IMG.d_dayphao; if(!im||!im.naturalWidth) return; const w=190, h=w*im.naturalHeight/im.naturalWidth; cx.drawImage(im, x-w/2, ytop-h*0.12, w, h); }
const TET_SAY = ["Chúc mừng năm mới!","An khang thịnh vượng!","Vạn sự như ý nha!","Năm Mùi phát tài!","Lì xì đâu, lì xì đâu?","Tết này mua sắm thả ga!","Sức khỏe dồi dào nghen!","Tiền vô như nước!","Xuân Đinh Mùi rực rỡ!","Mua bánh chưng chưa?"];

// ---- Chợ Tết: đổi lì xì lấy đồ riêng của Tết 2027, giữ mãi
const TETW = (p,lx) => ({cat:"Trang phục", n:()=>SETS[8][p][S.sex], img:()=>`hd/oi_${S.sex}8_${p}.png`, lx, own:()=>wlv(8,p)>0, get:()=>{ S.wlv[wkey(8,p)]=1; S.wear[p]=8; }});
const TETD = (id,lx) => ({cat:"Trang trí", n:()=>decoOf(id).n, img:()=>`hd/d/${id}.png`, lx, own:()=>(S.deco.own[id]||0)>=3, cnt:()=>S.deco.own[id]||0, get:()=>giveDeco(id,true)});
const TET_SHOP = [
  TETW("hat",60), TETW("top",100), TETW("bottom",70), TETW("shoes",60),
  {cat:"Đặc biệt", n:()=>"Mũ lân cho thú", d:"Kỹ năng thú +35%", img:()=>"hd/pa/7.png", lx:120, own:()=>S.pa&&S.pa.own.includes(7), get:()=>{ S.pa=S.pa||{own:[],on:{}}; S.pa.own.push(7); }},
  {cat:"Đặc biệt", n:()=>"Đồng phục Tết nhân viên", d:"Áo dài đỏ cho mọi nhân viên, chỉ số +10", img:()=>"hd/w2u6_1.png", lx:150, own:()=>!!S.uniU[6], get:()=>{ S.uniU[6]=1; }},
  {cat:"Đặc biệt", n:()=>"Khung quầy Tết", d:"Treo đèn lồng, pháo đỏ lên mọi quầy", img:()=>"hd/d/dayphao.png", lx:150, own:()=>!!S.tet.own.kq, get:()=>{ S.tet.own.kq=1; S.tet.kq=1; }},
  {cat:"Đặc biệt", n:()=>"Danh hiệu Phát Tài 2027", d:"Danh hiệu vàng, giá bán tăng", img:()=>"hd/tet/lixi.png", lx:200, own:()=>!!S.tet.own.tit, get:()=>{ S.tet.own.tit=1; titleCheck(); }},
  TETD("mamqua",40), TETD("banhchung",40), TETD("caudoi",30), TETD("binhmai",40), TETD("hopmut",35), TETD("phao",25), TETD("dayphao",35), TETD("de",80), TETD("devang",300),
];
const CAY = [[60,"lx"],[25,"da"],[15,"ch"]];
function cayPick(){
  const x=tetX2()?2:1; let r=Math.random()*100, k=CAY.find(c=>(r-=c[0])<0)[1]; S.tet.cay=dayKey();
  if(k==="lx"){ const n=(3+Math.floor(Math.random()*4))*x; tetGain(n); return {img:"hd/tet/lixi.png", t:`+${n} bao lì xì`}; }
  if(k==="da"){ crMig(S); const n=(3+Math.floor(Math.random()*4))*x; S.mat.da+=n; return {img:"hd/tet/cayloc.png", t:`+${n} đá mài`}; }
  S.chest[2]+=x; return {img:"hd/tet/cayloc.png", t:`+${x} Hòm Bạc`};
}
let tetTab = 0;
function tetModal(){
  tetMig(S); tetDay(); const T=S.tet, open=tetOn(), x2=tetX2();
  const head = `<div class="tethead"><img src="hd/tet/lixi.png"><div class="fx"><b>${T.lx} bao lì xì</b><small>${open?(x2?"Hôm nay 1/1: mọi lộc nhân đôi!":"Nhặt lì xì rơi trên phố, làm nhiệm vụ Tết, hái lộc mỗi ngày"):"Sự kiện đã kết thúc, đồ đã đổi được giữ mãi"}</small></div>${open?`<div class="tetcd"><small>Kết thúc sau</small><b id="tetcd2">${tetLeft()}</b><small>Hết ngày 3/1/2027</small></div>`:""}</div>
    <div class="ttabs"><div class="${tetTab?"":"on"}" data-tt="0">Lộc Tết</div><div class="${tetTab?"on":""}" data-tt="1">Chợ Tết</div></div>`;
  let body;
  if(!tetTab){
    const cay = T.cay===dayKey();
    body = `<div class="cay ${cay?"off":""}"><img src="hd/tet/cayloc.png" class="${cay?"":"wig"}"><div class="fx"><b>Cây hái lộc</b><small>Mỗi ngày hái một lần: lì xì, đá mài hoặc Hòm Bạc</small></div><div class="btn ${cay?"gray":"green"}" id="tcay" ${cay||!open?"disabled":""}>${cay?"Mai hái tiếp":"Hái lộc"}</div></div>
      <div class="sect">Nhiệm vụ Tết hôm nay</div>` + TETQ.map((q,i)=>{ const o=T.q[i], ok=o.p>=q.n; return `<div class="row ${o.c?"off":ok?"rdy":""}"><img src="hd/tet/lx.png"><div class="fx"><b>${q.t}</b>${bar(o.p/q.n)}<small>${Math.floor(o.p)} / ${q.n}</small></div><div class="rw"><span>+${q.r*(x2?2:1)} lì xì</span></div><div class="btn ${o.c?"gray":ok?"green":""}" data-tq="${i}" ${o.c||!ok||!open?"disabled":""}>${o.c?"Đã nhận":"Nhận"}</div></div>`; }).join("");
  } else {
    let cat="";
    body = `<div class="tshop">` + TET_SHOP.map((it,i)=>{ const own=it.own(), g=it.cat==="Trang trí"?"Trang trí":"Trang phục và đồ đặc biệt", c=g!==cat?(cat=g,`<div class="sect">${g}</div>`):""; return c+`<div class="tsi ${own?"own":""}"><img src="${it.img()}"><b>${it.n()}</b>${it.d?`<small>${it.d}</small>`:it.cnt?`<small>Đang có ${it.cnt()}/3</small>`:""}<div class="btn ${own?"gray":""}" data-ts="${i}" ${own||!open||T.lx<it.lx?"disabled":""}>${own?"Đã có":`<img class=ic src=hd/tet/lx.png> ${it.lx}`}</div></div>`; }).join("") + `</div>`;
  }
  openModal("Tết Đinh Mùi 2027","tet/lixi", head+body, {cls:"tetm"+(tetTab?" w1040 wide":"")});
  on("[data-tt]",b=>{ tetTab=+b.dataset.tt; sfx("pop"); tetModal(); });
  on("#tcay",()=>{ const r=cayPick(); sfx("lvl"); save(); tetModal(); burst($("box"),20,"hd/tet/lx.png","20%","30%"); evStrip({img:r.img, title:"HÁI LỘC ĐẦU XUÂN!", sub:r.t, tone:"gold", sfx:"coin"}); tetBadge(); });
  on("[data-tq]",b=>{ const i=+b.dataset.tq, o=T.q[i]; if(o.c) return; o.c=1; const n=TETQ[i].r*(x2?2:1); tetGain(n); sfx("coin"); save(); tetModal(); toast(`+${n} bao lì xì`); tetBadge(); });
  on("[data-ts]",b=>{ const it=TET_SHOP[+b.dataset.ts]; if(it.own()||T.lx<it.lx) return; T.lx-=it.lx; it.get(); sfx("buy"); save(); hudUpdate(); tetModal(); toast(`Đã đổi ${it.n()}!`); });
}

// ---- nút Tết dưới khung nhân vật
function tetBtn(){
  let b=$("tetbtn"); const show = S && tetOn();
  if(!b){ b=document.createElement("div"); b.id="tetbtn"; b.innerHTML=`<i class="tsh"></i><img src="hd/tet/lixi.png"><div><b>TẾT 2027</b><span id="tetlx"></span><span class="tcd" id="tetcd">${tetLeft()}</span></div><em class="dot" id="bte"></em>`; b.onclick=()=>{ sndInit(); if(visit) return toast("Về khu phố trước đã nhé!"); tetModal(); }; $("stage").appendChild(b); }
  b.style.display = show ? "" : "none"; tetBadge();
}
function tetBadge(){ const e=$("tetlx"); if(!e||!S||!S.tet) return; e.textContent=S.tet.lx+" lì xì"; badge("bte", tetReady()); }

// ================= MÃ QUÀ TẶNG (Cài đặt > Nhập code) =================
// mỗi mã: một lần mỗi máy và một lần mỗi tệp lưu
const CODES = {
  ZELDATANTHU: {n:"Quà tân thủ", m:500000, ch:2, free:3, da:20},
};
const codeKey = () => SAVE.startsWith("hangrong_test") ? SAVE+"_codes" : "hangrong_codes";
function codeUse(raw){
  const k=String(raw||"").trim().toUpperCase().replace(/\s+/g,""), c=CODES[k]; if(!k) return toast("Nhập mã trước đã nhé"); if(/^(NL-?)?\d{6}$/.test(k)){ if(!rfCan()) return toast("Đăng nhập trước rồi mới nhập mã mời được nhé"); frTab=2; busModal(2); return rfUse(k); }
  if(!c){ sfx("bad"); return toast("Mã không đúng hoặc đã hết hạn"); }
  let dev={}; try{ dev=JSON.parse(localStorage.getItem(codeKey())||"{}"); }catch(e){}
  S.codes=S.codes||{}; if(S.codes[k]||dev[k]){ sfx("bad"); return toast("Mã này đã dùng trên máy hoặc tài khoản này rồi"); }
  S.codes[k]=Date.now(); dev[k]=1; try{ localStorage.setItem(codeKey(),JSON.stringify(dev)); }catch(e){}
  addMoney(c.m); S.chest[c.ch]+=1; S.free+=c.free; crMig(S); S.mat.da+=c.da; addLog(`Nhập mã <b>${k}</b>: ${c.n}`); save(); hudUpdate(); updateBadges();
  closeModal(); sfx("lvl"); evStrip({img:"hd/mchest.png", title:c.n.toUpperCase()+"!", sub:`+${fmt(c.m)}, 1 ${CHEST[c.ch].n}, ${c.free} điểm tiềm năng, ${c.da} đá mài`, tone:"gold", burst:true});
}

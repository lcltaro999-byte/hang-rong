"use strict";
// ================= BẢNG XẾP HẠNG: tiền kiếm được mỗi giây (ngày, tuần), quà xếp hạng, tượng vua tuần ở chợ đầu mối =================
// Người thật lấy từ máy chủ ZELDA (khi đã đăng nhập) + 30 chủ sạp ảo cố định theo ngày để bảng luôn đông.
const RK_DAY = (t=Date.now()) => Math.floor((t+7*3600e3)/864e5);          // ngày theo giờ Việt Nam
const RK_WK = (t=Date.now()) => Math.floor((RK_DAY(t)+3)/7);              // tuần tính từ thứ Hai
const RK_SLOT = (t=Date.now()) => RK_DAY(t);                              // mini game quán cafe: xếp hạng theo ngày
const RK_LEFT = () => { const t = 864e5-((Date.now()+7*3600e3)%864e5); return `${Math.floor(t/3600e3)}g${String(Math.floor(t%3600e3/60e3)).padStart(2,"0")}p`; };
const RK_WK0 = RK_WK(Date.UTC(2026,11,21));
function rkRnd(seed){ let s=(seed*2654435761)>>>0||1; return ()=>((s=(s*16807)%2147483647)/2147483647); }

// ---- chủ sạp ảo
const RK_BOTS = ["Út Mập","Tư Lùn","Bé Na","Sáu Bảnh","Hai Lúa","Thím Ba","Cô Út","Bảy Chợ Lớn","Tèo Em","Mận Hậu Giang","Long Bến Tre","Chị Mười","Tuấn Xe Ôm","Phúc Bánh Mì","Bà Tám","Hùng Ve Chai","Thảo Mai","Ken Nguyễn","Lan Chè","Đức Cà Phê","Bông Bông","Khoa Mì Gõ","Yến Bún Riêu","Tí Nị","Ba Khía","Ngọc Trinh Phố","Sơn Tùng Chợ","Mỹ Tâm Lề Đường","Đạt Đá Me","Vy Trà Sữa"]
  .map((n,i)=>{ const r=rkRnd(i+7), sex=/Bé|Thím|Cô|Mận|Chị|Bà|Thảo|Lan|Bông|Yến|Ngọc|Mỹ|Vy/.test(n)?"f":"m", st=[1,2,3,5,6,4,7][Math.floor(r()*7)];
    return {id:"b"+i, n, sex, c:sex==="f"?[2,4,6,8,10,12][i%6]:[1,3,5,7,9,11][i%6], wear:{hat:st,top:st,bottom:st,shoes:st}, base:1500*Math.pow(240,i/29)*(0.85+r()*0.3), lv:8+Math.round(i*0.9+r()*4)}; });
const rkGrow = d => 1+Math.max(0,Math.floor((d+3)/7)-RK_WK0)*0.04;        // chủ sạp ảo giàu dần mỗi tuần
const botDay = (b,d) => Math.round(b.base*rkGrow(d)*(0.7+0.45*rkRnd(d*131+ +b.id.slice(1))()));
const botWk = (b,w) => { let m=0; const d0=w*7-3, dn=Math.min(d0+6, RK_DAY()); for(let d=d0; d<=dn; d++) m=Math.max(m, botDay(b,d)); return m; };
const rkLook = () => ({sex:S.sex, wear:{...S.wear}, c:S.sex==="f"?2:1, av:S.av==="me"?(S.avi?"@"+S.avi:""):S.av||"", kh:khOn()});

// ---- đo tiền kiếm mỗi giây: cộng dồn 30 ô, mỗi ô 10 giây (5 phút gần nhất) + tiền thuê nhà chảy đều
let ernB = new Array(30).fill(0), ernI = 0, ernT = 0, rkT = 0, rkNet = null, rkBusy = false, rkTab = 0;
function earnAdd(a){ if(a>0) ernB[ernI] += a; }
const epsNow = () => Math.round(ernB.reduce((a,b)=>a+b,0)/300 + houseInc()/60);
setInterval(()=>{ if(typeof S==="object"&&S&&!visit){ const v=epsNow()*60; S.ipm = S.ipm ? S.ipm*0.9+v*0.1 : v; } }, 10000);   // thu nhập mỗi phút (trung bình), dùng để tính thưởng
function rkMig(s){
  const d=RK_DAY(), w=RK_WK();
  s.rk = s.rk || {d, dB:0, w, wB:0, pd:{k:0,v:0}, pw:{k:0,v:0}, cd:d, cw:w, mg:{s:0,g:"",v:0,n:0}, ps:{s:0,v:0}, cs:0, t:{}};
  if(s.rk.cs>1e5 || s.rk.mg.s>1e5){ s.rk.mg = {s:0,g:"",v:0,n:0}; s.rk.ps = {s:0,v:0}; s.rk.cs = 0; }   // bỏ số ca 30 phút cũ
}
function rkRoll(){                                                     // sang ngày/tuần mới: cất kỷ lục cũ để nhận quà
  const r=S.rk, d=RK_DAY(), w=RK_WK();
  if(r.d!==d){ r.pd={k:r.d, v:r.dB}; r.d=d; r.dB=0; }
  if(r.w!==w){ r.pw={k:r.w, v:r.wB}; r.w=w; r.wB=0; }
  const sl=RK_SLOT(); if(r.mg.s!==sl && r.mg.s){ r.ps={s:r.mg.s, v:r.mg.v, g:r.mg.g}; r.mg={s:sl,g:"",v:0,n:0}; }
}
function rankTick(dt){
  ernT += dt; if(ernT>=10){ ernT-=10; ernI=(ernI+1)%30; ernB[ernI]=0; }
  rkT += dt; if(rkT<1) return; rkT=0; rkRoll();
  const e=epsNow(), r=S.rk; if(e>r.dB) r.dB=e; if(e>r.wB) r.wB=e;
  if(typeof acct!=="undefined" && acct && !acct.pick && (!rkNet || Date.now()-rkNet.at>90e3)) rkSync();
}
// ---- máy chủ
async function rkSync(){
  if(rkBusy) return; rkBusy=true; await hsUp();
  try{
    const sl=RK_SLOT(), m=S.rk.mg, d = acct ? await clCall("/hangrong/rank",{name:S.name, look:rkLook(), lvl:S.lvl, eps:S.rk.dB, mg:m.v&&m.s===sl?{slot:sl,game:m.g,score:m.v}:null}) : await clCall("/hangrong/rank",null,"GET");
    if(d&&d.ok) rkNet={...d, at:Date.now()}; else rkNet = rkNet&&!rkNet.fail ? {...rkNet, at:Date.now()} : {at:Date.now(), fail:1};   // lỗi mạng: 20 giây sau mới thử lại
  } finally{ rkBusy=false; }
}
// ---- danh sách đã gộp: người thật + ảo + mình
function rkList(kind, key){
  const me = S.rk, mine = kind==="d" ? (key===me.d?me.dB:key===me.pd.k?me.pd.v:0) : (key===me.w?me.wB:key===me.pw.k?me.pw.v:0);
  const net = rkNet&&!rkNet.fail ? (kind==="d" ? (key===rkNet.day?rkNet.tday:key===rkNet.day-1?rkNet.pday:null) : (key===rkNet.wk?rkNet.twk:key===rkNet.wk-1?rkNet.pwk:null)) : null;
  const L = RK_BOTS.map(b=>({n:b.n, l:b, lv:b.lv, v:kind==="d"?botDay(b,key):botWk(b,key), bot:1}));
  (net||[]).forEach(p=>{ if(p.u!==rkNet.me) L.push({n:p.n, l:p.l, lv:p.lv, v:p.v}); });
  if(mine>0 && !TRIAL) L.push({n:S.name, l:rkLook(), lv:S.lvl, v:mine, me:1});
  return L.sort((a,b)=>b.v-a.v).slice(0,60);
}
const rkRank = (kind,key) => { const i=rkList(kind,key).findIndex(x=>x.me); return i<0?0:i+1; };
const rkChamp = () => rkList("w", RK_WK()-1)[0];

// ---- quà
const RKF = () => 1+S.lvl/10;
const PRIZE = {
  d:[[1,1,10e6,[0,0,2],"ngay1"],[2,3,5e6,[0,0,1]],[4,10,2e6,[0,2,0]],[11,50,6e5,[0,1,0]],[51,999,1.5e5,[1,0,0]]],
  w:[[1,1,60e6,[0,0,4],"tuan1"],[2,3,30e6,[0,0,2],"tuan3"],[4,10,12e6,[0,0,1]],[11,50,4e6,[0,2,0]],[51,999,1e6,[0,1,0]]],
  s:[[1,1,15e6,[0,0,2],"cafe1"],[2,3,8e6,[0,0,1]],[4,10,3e6,[0,2,0]],[11,30,1e6,[0,1,0]],[31,999,3e5,[1,0,0]]]};
const prizeOf = (k,rank) => PRIZE[k].find(p=>rank>=p[0]&&rank<=p[1]);
const chestTxt = c => [1,2,3].filter(i=>c[i-1]).map(i=>`${c[i-1]} ${CHEST[i].n}`).join(", ");
function prizeHtml(k,rank){ const p=prizeOf(k,rank); if(!p) return ""; const t=p[4]&&titleOf(p[4]);
  return `<b class="gr">+${fmt(Math.round(p[2]*RKF()/1000)*1000)}</b>${chestTxt(p[3])?` · ${chestTxt(p[3])}`:""}${t?` · danh hiệu <b>${titleName(t)}</b> (24 giờ)`:""}`; }
function prizeGive(k,rank){ const p=prizeOf(k,rank); if(!p) return; addMoney(Math.round(p[2]*RKF()/1000)*1000); p[3].forEach((n,i)=>S.chest[i+1]+=n); if(p[4]){ S.tx=S.tx||{}; S.tx[p[4]]=Date.now()+RK24; S.rk.t[p[4]]=(S.rk.t[p[4]]||0)+1; } sfx("lvl"); titleCheck(); hudUpdate(); }
// quà chưa nhận của ngày/tuần/ca trước
function rkPending(){
  const r=S.rk, out=[];
  if(r.pd.k && r.cd<r.pd.k+1 && r.pd.v>0) out.push({k:"d", key:r.pd.k, rank:rkRank("d",r.pd.k), t:"Bảng ngày hôm qua"});
  if(r.pw.k && r.cw<r.pw.k+1 && r.pw.v>0) out.push({k:"w", key:r.pw.k, rank:rkRank("w",r.pw.k), t:"Bảng tuần trước"});
  if(r.ps.s && r.cs<r.ps.s && r.ps.v>0) out.push({k:"s", key:r.ps.s, rank:mgRank(r.ps.s, r.ps.v, r.ps.g), t:"Mini game hôm qua"});
  return out.filter(o=>o.rank>0);
}
function rkClaim(o){ const r=S.rk; if(o.k==="d") r.cd=o.key+1; else if(o.k==="w") r.cw=o.key+1; else r.cs=o.key; prizeGive(o.k,o.rank); save(); }

// ---- giao diện
const rkAv = (l,me) => { const k=me?khOn():l&&khGet(l.kh)?l.kh:"", im=rkImg(l,me); return k?khBox(im,k,28,0):im; };
const rkImg = (l,me) => `<img src="${me&&meAv()||(l&&/^@[a-f0-9]{16}$/.test(l.av)?CL_API[0]+"/hangrong/pic?id="+l.av.slice(1):l&&AVS.some(a=>a.k===l.av)?avUrl(l.av):`hd/cs/c${(l&&+l.c)||1}.png`)}" onerror="this.onerror=null;this.src='hd/cs/c${(l&&+l.c)||1}.png'" loading="lazy" decoding="async">`;   // ảnh mặt nhỏ, nhẹ cho điện thoại
const epsTxt = v => fmt(v)+"/giây";
function rankModal(tab=rkTab){
  rkTab=tab; rkRoll(); if(!rkNet || Date.now()-rkNet.at>20e3){ const was=JSON.stringify(rkNet&&[rkNet.fail,rkNet.tday,rkNet.twk]); rkSync().then(()=>{ const now=JSON.stringify(rkNet&&[rkNet.fail,rkNet.tday,rkNet.twk]); if(now!==was && $("box").dataset.t==="Bảng xếp hạng" && modalOpen()){ const b=$("box"), y=b.scrollTop, l=b.querySelector(".rklist"), ly=l?l.scrollTop:0; rankModal(rkTab); b.scrollTop=y; const l2=b.querySelector(".rklist"); if(l2) l2.scrollTop=ly; } }); }
  const pend=rkPending(), d=RK_DAY(), w=RK_WK(), kind=tab===0?"d":"w", key=tab===0?d:w, L=rkList(kind,key), myR=L.findIndex(x=>x.me)+1;
  const ch=rkChamp(), left=tab===0?864e5-((Date.now()+7*3600e3)%864e5):(7-((d+3)%7))*864e5-((Date.now()+7*3600e3)%864e5);
  const hh=Math.floor(left/3600e3), tl=hh>=24?`${Math.floor(hh/24)} ngày ${hh%24} giờ`:`${hh} giờ ${Math.floor(left%3600e3/60e3)} phút`;
  const row=(x,i)=>`<div class="rkr ${x.me?"me":""} ${i<3?"t"+(i+1):""}"><i>${i+1}</i>${rkAv(x.l,x.me)}<div><b>${esc(x.n)}</b><small>Cấp ${x.lv}${x.bot?"":x.me?" · Bạn":" · Người chơi"}</small></div><em>${epsTxt(x.v)}</em></div>`;
  openModal("Bảng xếp hạng","mrank",`
    <div class="rkhd"><div class="rkme"><small>Bạn đang kiếm</small><b>${epsTxt(epsNow())}</b><span>Kỷ lục ${tab===0?"hôm nay":"tuần này"}: <b>${epsTxt(tab===0?S.rk.dB:S.rk.wB)}</b>${myR?` · Hạng <b>${myR}</b>`:""}</span></div>
      <div class="rkch"><small>Vua tuần trước</small><b>${ch?esc(ch.n):"Chưa có"}</b><span>${ch?epsTxt(ch.v)+" · có tượng ở Chợ đầu mối":""}</span></div></div>
    ${pend.map((o,i)=>`<div class="rkgift"><div><b>${o.t}: hạng ${o.rank}</b><span>${prizeHtml(o.k,o.rank)}</span></div><div class="btn green" data-pz="${i}">Nhận quà</div></div>`).join("")}
    <div class="rktabs">${["Hôm nay","Tuần này","Quà xếp hạng"].map((t,i)=>`<div class="${i===tab?"on":""}" data-rt="${i}">${t}</div>`).join("")}<span>${tab<2?"Chốt sau "+tl:""}</span></div>
    ${tab<2?`<div class="rklist">${L.slice(0,50).map(row).join("")}</div><div class="note">Xếp theo tiền kiếm được mỗi giây (trung bình 5 phút gần nhất, gồm bán hàng, nhân viên, bãi xe, tiền thuê nhà). ${typeof acct!=="undefined"&&acct?"Đang đua cùng người chơi thật trên máy chủ ZELDA.":"Đăng nhập tài khoản để đua cùng người chơi thật."}</div>`
     :`<div class="rkpz">${[["d","Mỗi ngày (chốt 0 giờ)"],["w","Mỗi tuần (chốt 0 giờ thứ Hai)"],["s","Mini game quán cafe (chốt 0 giờ mỗi ngày)"]].map(([k,t])=>`<h4>${t}</h4>${PRIZE[k].map(p=>`<div class="dl"><span>${p[0]===p[1]?"Hạng "+p[0]:p[1]>=999?"Từ hạng "+p[0]:"Hạng "+p[0]+"–"+p[1]}</span><span>${prizeHtml(k,p[0])}</span></div>`).join("")}`).join("")}<div class="note">Người đứng đầu tuần được dựng tượng ở Chợ đầu mối suốt tuần kế tiếp.</div></div>`}`,{cls:"w800"});
  on("[data-rt]",b=>rankModal(+b.dataset.rt));
  on("[data-pz]",b=>{ const o=pend[+b.dataset.pz]; rkClaim(o); burst($("box"),26,"","16%","24%"); toast("Đã nhận quà xếp hạng!"); rankModal(rkTab); });
}

// ---- tượng vua tuần ở chợ đầu mối
const STATUE = {x:W/2, y:676};
let rkStC = null, rkStK = "";
function statueCv(ch){
  const l=ch.l||{}, key=(l.sex||"m")+JSON.stringify(l.wear||{})+ch.n; if(rkStK===key && rkStC) return rkStC;
  const d=doll(dkey(l.sex||"m", {...plain(), ...(l.wear||{})})); if(!d.ok) return null;
  const fr=d.f.w1, c=document.createElement("canvas"); c.width=fr.c.width; c.height=fr.c.height; const x=c.getContext("2d");
  x.filter="grayscale(1) sepia(1) saturate(2.6) hue-rotate(-8deg) brightness(1.02) contrast(1.15)"; x.drawImage(fr.c,0,0); x.filter="none";
  x.globalCompositeOperation="source-atop"; const g=x.createLinearGradient(0,0,c.width,c.height); g.addColorStop(0,"#fff6c066"); g.addColorStop(0.5,"#ffd04000"); g.addColorStop(1,"#5a2c0040"); x.fillStyle=g; x.fillRect(0,0,c.width,c.height);
  rkStC={c, m:fr.m, P:fr.P}; rkStK=key; return rkStC;
}
function drawStatue(){
  const ch=rkChamp(); if(!ch) return; const X=STATUE.x, Y=STATUE.y, ped=IMG.ped;
  shadow(X, Y+2, 92, 14);
  if(ped&&ped.naturalWidth) fspr(ped, X, Y+8, 128); else { cx.fillStyle="#8a7a66"; cx.fillRect(X-70,Y-90,140,96); }
  const st=statueCv(ch);
  if(st){ const k=0.43, m=st.m, w=st.c.width*k, h=st.c.height*k; cx.drawImage(st.c, X-(st.P+m.cx)*k, Y-112-(st.P+m.base)*k, w, h);
    const p=(S.t*0.4)%1; cx.save(); cx.globalAlpha=0.5*(1-Math.abs(p*2-1)); cx.fillStyle="#fff8d0"; cx.beginPath(); cx.arc(X-30+p*60, Y-112-m.base*k*0.6, 4, 0, 7); cx.fill(); cx.restore(); }
  label(X, Y-52, "VUA TUẦN", "#ffe35a", 13); label(X, Y-34, ch.n, "#fff", 15);
}
const statueHit = p => zone==="market" && !visit && Math.abs(p.x-STATUE.x)<70 && p.y>STATUE.y-300 && p.y<STATUE.y+10;

"use strict";
// ================= BẢNG =================
function modalOpen(){ return $("modal").style.display==="flex"; }
function openModal(title, icon, html, opt={}){
  const m=$("modal"), b=$("box"), again = modalOpen() && b.dataset.t===title && title, tab = () => [...b.querySelectorAll(".cats .on,.wtabs .on,.kptabs .on,.htabs .on")].map(e=>e.textContent).join("|"), SCR = ".body,.body *", at = e => e.className+"#"+[...b.querySelectorAll(SCR)].filter(x=>x.className===e.className).indexOf(e);
  const t0 = again?tab():"", sc = again?[...b.querySelectorAll(SCR)].filter(e=>e.scrollTop||e.scrollLeft).map(e=>[at(e),e.scrollTop,e.scrollLeft]):[];   // nhớ chỗ đang cuộn của mọi danh sách
  b.className = "box "+(opt.cls||"")+(again?" still":""); b.dataset.t = title; b.dataset.lock = opt.lock?"1":"";
  b.innerHTML = (opt.cls||"").startsWith("duelbox") ? html : `<div class="ttl">${icon?`<img src="hd/${icon.includes(".")?icon:icon+".png"}">`:""}<span>${title}</span><div class="ttlr"><span class="purse"><img class=ic src=hd/e/coin.svg> ${fmt(S?S.money:0)}</span>${opt.lock?"":`<div class="xbtn" onclick="closeModal()"><img class=ic src=hd/e/x.svg></div>`}</div></div><div class="body">${html}</div>`;
  mfit();
  if(sc.length && tab()===t0) for(const e of b.querySelectorAll(SCR)){ const q=sc.find(q=>q[0].startsWith(e.className+"#")&&q[0]===at(e)); if(q){ e.scrollTop=q[1]; e.scrollLeft=q[2]; } }
  $("toast").style.display="none"; m.style.display="flex"; if(PH) mfit(); m.style.zIndex=S?"":40; if(!again) sfx("open");
}
// Điện thoại: phóng to bảng cho chữ đủ to, bảng cao quá thì cuộn
function mfit(){ const b=$("box"); b.style.zoom=""; b.style.maxHeight=""; b.style.maxWidth=""; if(!PH) return;
  const w=parseFloat(getComputedStyle(b).width)||640; let z=Math.max(1,Math.min(1.5,(VW-24)/w,0.6/SC));
  if(b.offsetParent){ b.style.maxHeight="none"; const h=b.scrollHeight; if(h) z=Math.max(Math.min(z,1.1),Math.min(z,(H-14)/h)); }   /* thu bảng vừa một màn hình; danh sách quá dài thì giữ chữ đủ to và cuộn */ b.style.zoom=z; b.style.maxHeight=Math.floor((H-14)/z)+"px"; b.style.maxWidth=Math.floor((VW-16)/z)+"px"; }
function closeModal(){ battleStop(); $("modal").style.display="none"; $("box").dataset.t=""; hudUpdate(); }
$("modal").addEventListener("pointerdown",e=>{ if(e.target.id==="modal" && !$("box").dataset.lock) closeModal(); });
addEventListener("keydown",e=>{ if(e.key==="Escape" && modalOpen() && !$("box").dataset.lock) closeModal(); });
const on = (sel,f) => document.querySelectorAll("#box "+sel).forEach(b=>b.onclick=()=>{ if(!b.hasAttribute("disabled")) f(b); });
const bar = (p,cls="") => `<div class="bar ${cls}"><i style="width:${Math.max(0,Math.min(100,p*100))}%"></i></div>`;
const stars = (n,m=5) => `<span class="stars">${"★".repeat(n)}<s>${"★".repeat(m-n)}</s></span>`;

// dòng chỉ số nhỏ: biểu tượng, tên, thanh, giá trị; nx là giá trị sau khi nâng
const sr = (ic,n,p,v,nx="",tip="") => `<div class="sr1" ${tip?`title="${tip}"`:""}>${ic}<span>${n}</span>${bar(p)}<b>${v}${nx?`<em>${nx}</em>`:""}</b></div>`;
const stallRows = (t,lv,up,b=1) => stallSt(t,lv,b).map((v,q)=>sr(STS[q][0],STS[q][1],v/STS[q][3]/(1+(b-1)*0.17),STS[q][2](v),up&&lv<STALL_MAX?"→"+stallSt(t,lv+1,b)[q]:"")).join("");
const staffRows = (st,up) => Object.keys(SS).map(k=>sr(SS[k][0],SS[k][1],sts(st,k)/SS_MAX,sts(st,k),up&&st.lv<STAFF_MAX?"+"+(SS[k][2]===st.sk?3:2):"",SS[k][3](sts(st,k)))).join("");
// ---- Ô quầy
function slotMenu(i, k=S.kp){
  const sl=S.stalls[k], s=sl[i], st=S.staff[k][i];
  if(!s){
    openModal(k===KP_RIVER?"Đặt quầy miền sông nước":"Đặt quầy hàng mới","n6",`${k===KP_RIVER?`<div class="note top">Phố Sông Nước chỉ đặt được ghe, xe miền Tây. Khách ở đây trả giá cao hơn mọi khu phố.</div>`:""}<div class="grid g4">`+STALLS.map((t,j)=>!stallOk(j,k)?"":`<div class="card"><div class="pic"><img src="hd/s${j+1}.png"></div><div class="cn">${t.n}</div><div class="gi">${t.g.map(g=>`<img src="hd/i${g+1}.png" title="${GOODS[g].n}">`).join("")}</div><div class="srs">${stallRows(j,1)}</div>
      <div class="btn ${S.money<t.cost?"gray":""}" data-k="${j}" ${S.money<t.cost||S.lvl<(t.lv||1)?"disabled":""}>${S.lvl<(t.lv||1)?`Mở ở cấp ${t.lv}`:fmt(t.cost)}</div></div>`).join("")+`</div>`,{cls:"w900"});
    on("[data-k]",b=>{ const j=+b.dataset.k; S.money-=STALLS[j].cost; sl[i]={t:j,lv:1}; sfx("buy"); closeModal(); if(k===S.kp&&zone==="kp") coinPop(SLOT_X[i],SLOT_Y-60); toast(`Đã đặt ${STALLS[j].n}. Nhớ nhập hàng nhé!`); });
    return;
  }
  const lv=s.lv||1, c=stallUp(s,k);
  openModal(STALLS[s.t].n,"n6",`<div class="split"><div class="show"><img src="${stallUrl(s.t,s.b)}"><div class="bt s" style="--gc:${BAC[s.b||1].c}">Bậc ${s.b||1} · ${BAC[s.b||1].n}</div>${stars(lv)}<div class="srs">${stallRows(s.t,lv,1,s.b||1)}</div></div><div class="col">
    <div class="sect">Hàng bán ở quầy này</div><div class="goods">${STALLS[s.t].g.map(g=>`<div class="${S.inv[g]?"":"out"}"><img src="hd/i${g+1}.png"><b>${GOODS[g].n}</b><span>${S.inv[g]?"Còn "+S.inv[g]:"Hết hàng"}</span><em>${fmt(sellPrice(g,k,s,st))}</em></div>`).join("")}</div>
    <div class="line"><div><b>Nâng cấp quầy</b><small>${lv<STALL_MAX?`Tăng cả 3 chỉ số của quầy`:`Quầy đã đạt mức cao nhất`}</small></div>${lv<STALL_MAX?`<div class="btn" id="su" ${S.money<c?"disabled":""}>${fmt(c)}</div>`:`<span class="done"><img class=ic src=hd/e/check.svg></span>`}</div>
    <div class="line"><div><b>Nâng bậc quầy</b><small>${(s.b||1)<3?`Quầy đổi hình đẹp hơn, lên bậc ${BAC[(s.b||1)+1].n}`:`Quầy đã ở bậc cao nhất`}</small></div><div class="btn blue" id="sb">${(s.b||1)<3?"Xem 3 bậc":"Ngắm quầy"}</div></div>
    <div class="line">${st?`<img class="face" src="hd/${st.o?`w${stC(st)}_1`:`c${st.c}`}.png"><div><b>${st.n} ${stars(st.lv)}</b><small>${SKILL[st.sk].i} ${SKILL[st.sk].n}. Đã bán được ${fmt(st.e||0)}</small></div><div class="btn blue" id="sn">Quản lý</div>`:`<div><b>Chưa có nhân viên</b><small>Thuê người đứng bán để có tiền cả khi bạn đi vắng</small></div><div class="btn green" id="sn">Thuê người</div>`}</div>
    <div class="acts"><div class="btn blue" id="so"><img class=ic src=hd/e/basket.svg> Đi nhập hàng</div><div class="btn red" id="sd">Dỡ quầy (+${fmt(STALLS[s.t].cost/2)})</div></div></div></div>`,{cls:"w820"});
  if($("su")) on("#su",()=>{ S.money-=c; s.lv=lv+1; sfx("up"); slotMenu(i,k); toast(`Quầy lên ${s.lv} sao!`); });
  $("sn").onclick=()=>st?staffModal(k):hireModal(k,i); $("sb").onclick=()=>bacModal(i,k);
  $("so").onclick=()=>marketModal();
  $("sd").onclick=()=>{ if(st){ toast("Cho nhân viên nghỉ trước rồi mới dỡ quầy được"); return; } S.money+=STALLS[s.t].cost/2; sl[i]=null; closeModal(); };
}

// ---- Nhân viên
let staffK = 0;
function staffModal(k){
  if(typeof k==="number") staffK=k; if(!staffK) staffK=S.kp; k=staffK;
  const tabs=`<div class="kptabs">`+kpList().map(j=>{ const lock=S.lvl<kpReq(j), n=S.staff[j].filter(Boolean).length; return `<div class="${j===k?"on":""} ${lock?"lock":""}" data-t="${j}"><b>${lock?"<img class=ic src=hd/e/lock.svg>":j===KP_RIVER?"Sông nước":"KP"+j}</b><small>${lock?"Cấp "+kpReq(j):n+"/4"}</small></div>`; }).join("")+`</div>`;
  const cards=[0,1,2,3].map(i=>{ const s=S.stalls[k][i], st=S.staff[k][i];
    if(!s) return `<div class="scard empty"><div class="spic"><span><img class=ic src=hd/e/plus.svg></span></div><b>Ô số ${i+1} còn trống</b><p>Cần có quầy thì mới thuê người đứng bán được.</p><div class="btn" data-s="${i}">Đặt quầy</div></div>`;
    if(!st) return `<div class="scard hire"><div class="spic"><img class="st" src="${stallUrl(s.t,s.b)}"><img class="who" src="hd/c6.png"></div><b>${STALLS[s.t].n}</b><p>Chưa có ai đứng bán.</p><div class="btn green" data-h="${i}">Thuê người</div></div>`;
    const c=staffUp(k,st); return `<div class="scard"><div class="spic"><img class="st" src="${stallUrl(s.t,s.b)}">${staffPic(stC(st),i)}<div class="uni" data-o="${i}" title="Thay đồ"><img class=ic src=hd/e/top.svg>${st.o?UNI[st.o].n:"Thay đồ"}</div></div><b>${st.n}</b>${stars(st.lv)}<div class="skill">${SKILL[st.sk].i} ${SKILL[st.sk].n}</div><div class="srs">${staffRows(st,1)}</div><p>Đã bán <b>${fmt(st.e||0)}</b></p>
      ${st.lv<STAFF_MAX?`<div class="btn" data-u="${i}" ${S.money<c?"disabled":""}>Đào tạo ${fmt(c)}</div>`:`<div class="btn gray" disabled>Đã giỏi nhất</div>`}<div class="lnk" data-f="${i}">Cho nghỉ việc</div></div>`; }).join("");
  openModal("Nhân viên","n1",`${tabs}<div class="scards">${cards}</div><div class="note">Mỗi khu phố thuê tối đa 4 người. Nhân viên tự bán ở khu khác và cả khi bạn tắt game (tối đa 4 giờ), chỉ lấy công ${STAFF_FEE*100}% tiền bán. Nhớ giữ túi hàng còn đồ nhé!</div>`,{cls:"w960"});
  on("[data-t]",b=>{ const j=+b.dataset.t; if(S.lvl<kpReq(j)){ toast(`KP${j} mở ở cấp ${kpReq(j)}`); return; } sfx("pop"); staffModal(j); });
  on("[data-s]",b=>slotMenu(+b.dataset.s,k)); on("[data-h]",b=>hireModal(k,+b.dataset.h));
  on("[data-o]",b=>{ sfx("pop"); uniModal(k,+b.dataset.o); });
  on("[data-u]",b=>{ const st=S.staff[k][+b.dataset.u]; S.money-=staffUp(k,st); st.lv++; trainStaff(st); sfx("up"); toast(`${st.n} lên ${st.lv} sao!`); staffModal(); });
  on("[data-f]",b=>{ const i=+b.dataset.f, st=S.staff[k][i]; if(b.dataset.sure){ S.staff[k][i]=null; addLog(`Cho <b>${st.n}</b> nghỉ việc`); staffModal(); } else { b.dataset.sure=1; b.textContent="Bấm lần nữa để cho nghỉ"; } });
}
// ---- Đồng phục nhân viên: mua riêng từng người, mặc bộ nào cộng chỉ số bộ đó
function uniModal(k,i,see){
  const st=S.staff[k][i]; if(!st) return staffModal(k); const own=st.oo||[], all=UNI.map((u,n)=>n).filter(n=>!n||(HAVE.uni[n]||[]).length), cur=st.o||0, pv=see===undefined?cur:see;
  const cards=all.map(n=>{ const u=UNI[n], art=!n||HAVE.uni[n].includes(st.c), spec=!!(u.ev||u.a), has=!n||own.includes(n)||(spec&&uniOpen(n)), low=S.lvl<u.lv;
    return `<div class="scard ${n===cur?"won":""}" style="--gc:${u.c}"><div class="spic solo" data-v="${n}">${art?`<img class="me" src="hd/w${n?st.c+"u"+n:st.c}_${n===pv&&(n||st.c>8)?5:1}.png">`:`<span class="sil"><img class=ic src=hd/e/top.svg></span>`}</div><b>${u.n}</b><p>${n?`Cả 4 chỉ số <b>+${u.b}</b>`:"Không cộng chỉ số"}</p>
      ${!art?`<div class="btn gray" disabled>Sắp có</div>`:n===cur?`<div class="btn gray" disabled>Đang mặc</div>`:has?`<div class="btn green" data-w="${n}">Mặc</div>`:spec?`<div class="btn gray" disabled><img class=ic src=hd/e/lock.svg> Chưa mở</div><small class="uhow">${u.how}</small>`:`<div class="btn" data-b="${n}" ${low||S.money<u.p?"disabled":""}>${low?`Mở ở cấp ${u.lv}`:fmt(u.p)}</div>`}</div>`; }).join("");
  openModal(`Thay đồ cho ${st.n}`,"n1",`<div class="scards three">${cards}</div><div class="scard unis">${staffRows(st)}</div><div class="acts mid"><div class="btn gray" id="back">Quay lại</div></div>`,{cls:"w820"});
  const wear=n=>{ st.o=n; delete stand["s"+i]; save(); uniModal(k,i); };
  on("[data-v]",b=>{ sfx("pop"); uniModal(k,i,+b.dataset.v); });
  on("[data-w]",b=>{ sfx("pop"); wear(+b.dataset.w); });
  on("[data-b]",b=>{ const n=+b.dataset.b; S.money-=UNI[n].p; st.oo=[...own,n]; sfx("buy"); toast(`${st.n} có ${UNI[n].n.toLowerCase()}!`); wear(n); });
  $("back").onclick=()=>staffModal(k);
}
let pool = null;
function hireModal(k,i){
  if(!pool){ const sk=Object.keys(SKILL).sort(()=>Math.random()-0.5), ch=[...STAFF_CH].sort(()=>Math.random()-0.5); pool=[]; [0,1,2].forEach(j=>pool.push(rollStaff({c:ch[j], n:staffName(ch[j],pool.map(p=>p.n)), sk:sk[j], lv:1, e:0}))); }
  const c=hireCost(k);
  openModal("Tuyển nhân viên","n1",`<div class="note top">Chọn một người đứng bán ở <b>${STALLS[S.stalls[k][i].t].n}</b>, KP${k}. Tiền thuê một lần: <b>${fmt(c)}</b></div><div class="scards three">`+pool.map((p,j)=>`<div class="scard"><div class="spic solo">${staffPic(p.c,j)}</div><b>${p.n}</b>${stars(1)}<div class="skill">${SKILL[p.sk].i} ${SKILL[p.sk].n}</div><p>${SKILL[p.sk].d}</p><div class="srs">${staffRows(p)}</div><div class="btn green" data-j="${j}" ${S.money<c?"disabled":""}>Thuê ${fmt(c)}</div></div>`).join("")+`</div><div class="acts mid"><div class="btn gray" id="back">Quay lại</div><div class="btn blue" id="re" ${S.money<5000?"disabled":""}>Tìm người khác (${fmt(5000)})</div></div>`,{cls:"w820"});
  on("[data-j]",b=>{ if(S.staff[k].filter(Boolean).length>=4) return; const p=pool[+b.dataset.j]; pool=null; S.money-=c; S.staff[k][i]=p; delete stand["s"+i]; sfx("lvl"); addLog(`Thuê <b>${p.n}</b> đứng bán ở KP${k}`); staffModal(k); toast(`${p.n} đã nhận việc!`); save(); });
  $("back").onclick=()=>staffModal(k); on("#re",()=>{ S.money-=5000; pool=null; hireModal(k,i); });
}

// ---- Chợ đầu mối
let mkTab=-1, mkSel=0, mkQty=5;
// nhập đều các món quầy đang cần: luôn bù món ít nhất trước
function stockEven(budget, cheap){
  const u=[...usedGoods()].filter(i=>!cheap||S.mk[i]<=1.08); let f=cap()-invCount(), n=0, spent=0, moved=true;
  while(f>0&&moved){ moved=false; u.sort((a,b)=>(S.inv[a]||0)-(S.inv[b]||0)); for(const i of u){ const p=buyPrice(i); if(spent+p<=budget){ S.inv[i]=(S.inv[i]||0)+1; spent+=p; f--; n++; moved=true; break; } } }
  if(n){ S.money-=spent; qAdd("buy",n); } return {n,spent};
}
// ---- Tự động nhập hàng (mở ở cấp 25): hàng xuống dưới mức lo% túi, hoặc có quầy hết hàng, thì tự nhập
const AU_LV = 25, AU0 = {on:false, lo:50, keep:1000000, cheap:false}; let auT = 0, auWarn = 0;
function autoStep(dt){
  auWarn-=dt; auT-=dt; if(auT>0||!S.au||!S.au.on||S.lvl<AU_LV) return; auT=3;
  const c=invCount(), cp=cap(); if(c>=cp) return;
  if(c>=cp*S.au.lo/100 && !Object.values(S.stalls).flat().some(s=>s&&!stallStockGoods(s).length)) return;
  const r=stockEven(S.money-S.au.keep, S.au.cheap); auT=15;
  if(r.n){ hudUpdate(); if(r.n>=5) toast(`Tự nhập ${r.n} món, hết ${fmt(r.spent)}`,1800); }
  else if(auWarn<=0&&usedGoods().size){ auWarn=180; toast(S.au.cheap&&S.money-S.au.keep>1e6?"Chưa tự nhập: hàng đang đắt":"Chưa tự nhập: tiền đã chạm mức giữ lại"); }
}
function autoModal(){
  const a=S.au=Object.assign({},AU0,S.au), chip=(k,v,t)=>`<div class="${a[k]===v?"on":""}" data-k="${k}" data-v="${v}">${t}</div>`;
  openModal("Tự động nhập hàng","ui1",`<div class="sets"><div class="srow"><b>Tự động nhập hàng</b>${sw("aon",a.on)}</div><div class="srow"><b>Bỏ qua món đang đắt</b>${sw("ach",a.cheap)}</div></div>
    <div class="mhd"><b>Nhập khi túi hàng còn dưới</b></div><div class="cats">${[25,50,75].map(v=>chip("lo",v,v+"%")).join("")}</div>
    <div class="mhd"><b>Luôn giữ lại trong ví</b></div><div class="cats">${[[0,"Không giữ"],[1e6,"1 triệu"],[5e6,"5 triệu"],[2e7,"20 triệu"],[1e8,"100 triệu"]].map(x=>chip("keep",...x)).join("")}</div>
    <div class="note">Quầy nào hết hàng cũng được nhập bù ngay. Chỉ chạy khi đang mở game, không chạy lúc bạn tắt game.</div><div class="acts mid"><div class="btn gray" id="back">Quay lại</div></div>`,{cls:"w700"});
  const re=()=>{ auT=0; auWarn=0; save(); autoModal(); };
  on("#aon",()=>{ a.on=!a.on; re(); }); on("#ach",()=>{ a.cheap=!a.cheap; re(); });
  on("[data-k]",b=>{ a[b.dataset.k]=+b.dataset.v; re(); }); $("back").onclick=()=>marketModal();
}
const usedGoods = () => new Set(Object.values(S.stalls).flat().filter(Boolean).flatMap(s=>STALLS[s.t].g));
function bestStall(g){ let r=null; for(const k in S.stalls) S.stalls[k].forEach((s,i)=>{ if(s&&STALLS[s.t].g.includes(g)){ const p=sellPrice(g,+k,s,S.staff[k][i]); if(!r||p>r.p) r={p,k:+k,s}; } }); return r; }
function marketModal(cat){
  if(cat && cat.g){ mkTab=MARKET_CATS.indexOf(cat); if(!cat.g.includes(mkSel)) mkSel=cat.g[0]; }
  const used=usedGoods(), c=invCount(), cp=cap(), free=cp-c, cc=MARKET_CATS[mkTab];
  const list=GOODS.map((g,i)=>i).filter(i=>!cc||cc.g.includes(i)).sort((a,b)=>(used.has(b)-used.has(a))||a-b);
  const trend=i=>S.mk[i]>1.08?`<span class="tr up">▲ Đắt</span>`:S.mk[i]<0.92?`<span class="tr dn">▼ Rẻ</span>`:`<span class="tr">Ổn định</span>`;
  const tile=i=>`<div class="tile ${i===mkSel?"on":""} ${used.has(i)?"":"dim"}" data-g="${i}">${isHot(i)?`<span class="hot"><img class=ic src=hd/e/fire.svg> Hot</span>`:""}${S.inv[i]?`<span class="have">${S.inv[i]}</span>`:""}<img src="hd/i${i+1}.png"><b>${GOODS[i].n}</b><div class="pr">${fmt(buyPrice(i))}</div>${trend(i)}</div>`;
  const g=mkSel, bp=buyPrice(g), best=bestStall(g), est=best?best.p:sellPrice(g,S.kp), mx=Math.max(0,Math.min(free,Math.floor(S.money/bp)));
  mkQty=Math.max(1,Math.min(mkQty,Math.max(1,mx)));
  const prof=(est-bp)*mkQty, sh=S.inv[g]||0, seller=MARKET_CATS.find(m=>m.g.includes(g));
  openModal("Chợ đầu mối","ui1",`<div class="shop"><div class="sl"><div class="cats"><div class="${!cc?"on":""}" data-t="-1">Tất cả</div>${MARKET_CATS.map((m,i)=>`<div class="${mkTab===i?"on":""}" data-t="${i}"><img src="hd/${m.icon}.png">${m.n}</div>`).join("")}</div><div class="tiles">${list.map(tile).join("")}</div></div>
    <div class="sr"><div class="seller"><img src="hd/c${seller.ch}.png"><p>${!used.has(g)?"Chưa có quầy nào bán món này đâu nha!":isHot(g)?"Món này đang hot dữ lắm, lấy nhiều đi!":S.mk[g]<0.92?"Bữa nay giá mềm, tranh thủ lấy nghen!":S.mk[g]>1.08?"Hàng khan nên hơi mắc, thông cảm nha!":"Hàng mới về, tươi ngon lắm!"}</p></div>
      <div class="dt"><div class="dpic"><img src="hd/i${g+1}.png"></div><div><h3>${GOODS[g].n}</h3><div class="dl"><span>Giá nhập</span><b>${fmt(bp)}</b></div><div class="dl"><span>Bán được</span><b class="gr">${fmt(est)}</b></div><div class="dl"><span>Nhu cầu</span><b>${Math.round(S.dem[g]*100)}%</b></div></div></div>
      ${bar(S.dem[g],S.dem[g]<0.75?"low":"")}<small class="hint">${S.dem[g]<0.75?"Bán nhiều quá nên khách ngán, đổi món khác sẽ lời hơn.":best?`Bán lời nhất ở KP${best.k}`:"Đặt quầy phù hợp để bán món này."}</small>
      <div class="qty"><span class="rb" data-q="-5">−5</span><span class="rb" data-q="-1">−</span><input id="qn" inputmode="numeric" value="${mkQty}"><span class="rb" data-q="1">+</span><span class="rb" data-q="5">+5</span><span class="rb mx" data-q="max">Hết</span></div>
      <div class="sum"><div><span>Tổng tiền</span><b>${fmt(bp*mkQty)}</b></div><div><span>Lời dự kiến</span><b class="${prof>0?"gr":"rd"}">${prof>0?"+":""}${fmt(prof)}</b></div></div>
      <div class="btn big green" id="buy" ${mx<1?"disabled":""}><b>${mx>0?`Nhập ${mkQty} ${GOODS[g].n.toLowerCase()}`:free<1?"Túi hàng đã đầy":"Không đủ tiền"}</b></div>
      ${sh?`<div class="lnk" id="ret">Trả lại ${sh} món đang có (+${fmt(Math.round(bp*0.5)*sh)})</div>`:""}</div></div>
    <div class="foot"><div class="capb"><span><img class=ic src=hd/e/bag.svg> Túi hàng <b>${c}/${cp}</b></span>${bar(c/cp,free<1?"low":"")}</div><div class="btn ${S.lvl<AU_LV?"gray":S.au&&S.au.on?"green":""}" id="aus">${S.lvl<AU_LV?`<img class=ic src=hd/e/lock.svg> Tự động nhập · Cấp ${AU_LV}`:`Tự động nhập: ${S.au&&S.au.on?"Bật":"Tắt"}`}</div><div class="btn blue" id="auto" ${free<1||!used.size?"disabled":""}><img class=ic src=hd/e/bolt.svg> Nhập đều cho các quầy</div></div>`,{cls:"w1040"});
  const re=()=>marketModal();
  on("[data-t]",b=>{ mkTab=+b.dataset.t; const m=MARKET_CATS[mkTab]; if(m&&!m.g.includes(mkSel)) mkSel=m.g[0]; sfx("pop"); re(); });
  on("[data-g]",b=>{ mkSel=+b.dataset.g; sfx("pop"); re(); });
  on("[data-q]",b=>{ mkQty=b.dataset.q==="max"?Math.max(1,mx):Math.max(1,mkQty+(+b.dataset.q)); re(); });
  $("qn").onchange=e=>{ mkQty=Math.max(1,parseInt(e.target.value)||1); re(); };
  on("#buy",b=>{ const n=mkQty; S.money-=n*bp; S.inv[g]=(S.inv[g]||0)+n; sfx("buy"); qAdd("buy",n); const r=b.getBoundingClientRect(), o=$("box").getBoundingClientRect(); re(); burst($("box"),Math.min(12,4+n),`hd/i${g+1}.png`,(r.left+r.width/2-o.left)/o.width*100+"%",(r.top-o.top)/o.height*100+"%"); toast(`Đã nhập ${n} ${GOODS[g].n}`,1400); });
  on("#ret",()=>{ S.money+=Math.round(bp*0.5)*sh; delete S.inv[g]; sfx("coin"); re(); });
  on("#aus",()=>{ if(S.lvl<AU_LV) return toast(`Tự động nhập hàng mở ở cấp ${AU_LV}`); sfx("pop"); autoModal(); });
  on("#auto",()=>{ const r=stockEven(S.money*0.8); if(!r.n){ toast("Không đủ tiền để nhập"); return; } sfx("buy"); re(); toast(`Đã nhập đều ${r.n} món, hết ${fmt(r.spent)}`); });
}

// ---- Cửa hàng xe
const ownVeh = i => i<=Math.max(S.veh, S.vmax||0);
const vehPic = v => v.img?`<img src="${vehUrl(v)}">`:dollImg(v.spr>=0?"r"+v.spr:"w2",{glow:false});
function vehicleModal(){
  const a=VEH.map((v,i)=>vst(i,VEH_MAX)), mx=k=>Math.max(...a.map(v=>v[k]),1), IC=n=>`<img class=ic src=hd/e/${n}.svg>`;
  openModal("Cửa hàng xe","ui4",`<div class="grid g3">`+VEH.map((v,i)=>{ const cur=i===S.veh, own=ownVeh(i), l=vlv(i), up=own&&i>0&&l<VEH_MAX, c=vehUp(i), s=vst(i), x=vst(i,Math.min(VEH_MAX,l+1));
    const row=(ic,n,k,u="")=>sr(IC(ic),n,s[k]/mx(k),String(s[k]).replace(".",",")+u,up&&x[k]!==s[k]?"→"+String(x[k]).replace(".",","):"");
    return `<div class="card ${cur?"on":""}"><div class="pic tall">${vehPic(v)}</div><div class="cn">${v.n}</div>${i&&own?stars(l):""}
    <div class="srs">${row("bag","Chở","cap")}${row("shoe","Tốc độ","speed")}${row("star","Nổi bật","hut","%")}${row("basket","Mua sỉ rẻ","si","%")}</div>
    <div class="vbt">${cur?`<div class="btn green" disabled>${IC("check")} Đang dùng</div>`:`<div class="btn ${own?"blue":""}" data-v="${i}" ${!own&&S.money<v.cost?"disabled":""}>${own?"Dùng xe này":fmt(v.cost)}</div>`}${up?`<div class="btn" data-u="${i}" ${S.money<c?"disabled":""}>Nâng ${fmt(c)}</div>`:""}</div></div>`; }).join("")+`</div>${helmHtml()}<div class="note">Nổi bật: thêm khách ghé quầy. Mua sỉ rẻ: giảm giá nhập hàng ở chợ đầu mối.</div>`,{cls:"w960"});
  on("[data-v]",b=>{ const i=+b.dataset.v; if(!ownVeh(i)){ S.money-=VEH[i].cost; sfx("buy"); } S.vmax=Math.max(S.vmax||0,S.veh,i); S.veh=i; S.ride=i>0; closeModal(); rideReset(); if(i) engine(); toast("Đang dùng "+VEH[i].n); });
  on("[data-h]",b=>helmPick(+b.dataset.h));
  on("[data-u]",b=>{ const i=+b.dataset.u; S.money-=vehUp(i); S.vlv[i]=vlv(i)+1; sfx("up"); toast(`${VEH[i].n} lên ${S.vlv[i]} sao!`); save(); vehicleModal(); });
}

// ---- Nhân vật
const STATS = {dep:["<img class=ic src=hd/e/dep.svg>","Đẹp",()=>`Khách ghé thêm ${Math.round(depBonus()*100)}%`], khon:["<img class=ic src=hd/e/khon.svg>","Khôn",()=>`Giá bán +${Math.round((khonBonus()-1)*100)}%, ít bị quỵt`], khoe:["<img class=ic src=hd/e/khoe.svg>","Khỏe",()=>`Chở thêm ${stat("khoe")*2} món, dễ thắng bảo kê`]};
const RARE = ["Đồ thường","Thường","Hiếm","Sử thi","Huyền thoại","Thần thoại"], PEMO = {hat:"<img class=ic src=hd/e/hat.svg>",top:"<img class=ic src=hd/e/top.svg>",bottom:"<img class=ic src=hd/e/bottom.svg>",shoes:"<img class=ic src=hd/e/shoe.svg>"};
// thử tính với bộ đồ khác mà không đổi đồ thật
function withWear(w,f){ const o=S.wear; S.wear=w; try{ return f(); } finally{ S.wear=o; } }
const power = () => Math.round((S.lvl*20 + (stat("dep")+stat("khon")+stat("khoe"))*15 + (cap()-Math.max(0,vst().cap-260))*2 + Math.round((speedMul()-1)*500) + S.house.lvl*60)*(1+wpAtk()));
const gear = () => ({dep:stat("dep"), khon:stat("khon"), khoe:stat("khoe"), cap:cap(), spd:Math.round(vst().speed*speedMul()), pw:power()});
function bestWear(){ const w={}; PARTK.forEach(p=>w[p]=SDESC.find(n=>wlv(n,p))||0);
  let b=w, v=withWear(w,power); const c=[S.wear,...SORD.filter(n=>PARTK.every(p=>wlv(n,p))).map(n=>({hat:n,top:n,bottom:n,shoes:n}))]; for(const p of PARTK) for(const n of SORD) if(wlv(n,p)) c.push({...w,[p]:n});
  for(const x of c){ const y=withWear(x,power); if(y>v){ b=x; v=y; } } return {...b}; }
let csel = null, cpw = 0, cbrk = "", cws = 0;
function equipWear(w, snd="pop"){ const had=setOf(S.wear), a=power(); S.wear={...w}; sfx(snd); cpw=power()-a; save(); charModal(); if(setOf(S.wear)&&setOf(S.wear)!==had) cheerSet(); }
function charModal(){
  if(!csel){ const p=PARTK.find(p=>S.wear[p])||"hat"; const n=S.wear[p]||SDESC.find(m=>wlv(m,p)); csel=n?[n,p]:SDESC.flatMap(m=>PARTK.map(q=>[m,q])).find(a=>wlv(...a))||[1,p]; }
  const [n,p]=csel, g=S.sex, c=20000*S.lvl, mx=S.lvl*3+10, full=setOf(S.wear), art=ART[g].includes(n), v=VEH[S.veh], bw=bestWear(), canBest=PARTK.some(q=>bw[q]!==S.wear[q]);
  const slot=q=>{ const m=S.wear[q]; return `<div class="rs ${m?"has":""} ${p===q?"sel":""}" ${m?`style="--gc:${SETS[m].c}"`:""} data-s="${q}">${m?`<img src="hd/oi_${g}${m}_${q}.png"><i>${wlv(m,q)}</i>`:""}<small>${PARTN[q]}</small></div>`; };
  const it=SETS[n][p], lv=wlv(n,p), cur=S.wear[p]===n, up=wup(n,p), top=lv>=WMAX;
  const now=gear(), nx=withWear({...S.wear,[p]:cur?0:n},()=>{ if(lv) return gear(); S.wlv[wkey(n,p)]=1; const r=gear(); delete S.wlv[wkey(n,p)]; return r; });
  const NM={dep:"<img class=ic src=hd/e/dep.svg> Đẹp",khon:"<img class=ic src=hd/e/khon.svg> Khôn",khoe:"<img class=ic src=hd/e/khoe.svg> Khỏe",cap:"<img class=ic src=hd/e/bag.svg> Chở",spd:"<img class=ic src=hd/e/shoe.svg> Tốc độ"};
  const dif=Object.keys(NM).map(k=>[k,nx[k]-now[k]]).filter(a=>a[1]).map(([k,d])=>`<span class="${d>0?"up":"dn"}">${NM[k]} ${d>0?"▲":"▼"}${Math.abs(d)}</span>`).join("")||"<span>Không đổi</span>";
  const pieces=PARTK.filter(q=>S.wear[q]===n).length, bag=SDESC.flatMap(m=>PARTK.map(q=>[m,q])).filter(a=>wlv(...a)), wbag=WPN.map((w,i)=>w&&wpLv(i)?i:0).filter(Boolean).sort((a,b)=>WPN[b].r-WPN[a].r);      // chỉ hiện món đang có
  openModal("Nhân vật","ui3",`<div class="rpg"><div class="rl">
    <div class="rstage ${full?"full":""} ${full&&SETS[full].r>=3?"rich":""}" id="rstage" style="--gc:${full?SETS[full].c:"#ffd79a"}"><div class="rray"></div>
      <div class="rcol">${slot("hat")}${slot("top")}${slot("bottom")}</div>
      <div class="rmid"><div class="rname"><b>${S.name}</b><span>Cấp ${S.lvl}${full?" · "+SETS[full][g]:""}</span></div><div class="rped"></div>${dollImg("w1",{cls:"bob"})}<div class="rpow"><img class=ic src=hd/e/bolt.svg> <b>${power().toLocaleString("vi-VN")}</b>${cpw?`<em class="${cpw>0?"up":"dn"}">${cpw>0?"+":"−"}${Math.abs(cpw)}</em>`:""}</div></div>
      <div class="rcol">${slot("shoes")}<div class="rs has x" id="rveh" style="--gc:#6fc3ff">${v.img?`<img src="${vehUrl(v)}">`:v.spr>=0?dollImg("r"+v.spr,{glow:false}):`<img src="hd/ui4.png">`}<small>Xe</small></div>${(()=>{ const w=S.wp.on; return `<div class="rs ${w?"has":""} ${cws?"sel":""}" id="rwp" style="--gc:${w?WP_COL[WPN[w].r]:"#ffb45c"}">${w?`<img src="hd/wp/${w}.png"><i>${wpLv(w)}</i>`:""}<small>Vũ khí</small></div>`; })()}</div></div>
    <div class="rxp"><span>Kinh nghiệm</span>${bar(S.xp/need())}<b>${S.xp}/${need()}</b></div>
    ${Object.keys(STATS).map(k=>`<div class="rstat"><span class="emo">${STATS[k][0]}</span><div><b>${STATS[k][1]} ${stat(k)}</b>${eqB(k)?`<em>+${eqB(k)} từ đồ</em>`:""}${bar(stat(k)/mx,"or")}<small>${STATS[k][2]()}</small></div><div class="btn green sq" data-p="${k}" ${S.free<1?"disabled":""}><img class=ic src=hd/e/plus.svg></div></div>`).join("")}
    <div class="rfree"><span>${S.free?`Còn <b>${S.free}</b> điểm tiềm năng`:"Lên cấp để có thêm điểm"}</span><div class="btn gray s" id="tay" ${S.money<c||!(S.st.dep+S.st.khon+S.st.khoe)?"disabled":""}>Chia lại (${fmt(c)})</div></div></div>
  <div class="rr"><div class="rbh"><b>Tủ đồ</b><span>${bag.length+wbag.length} món</span><div class="btn s" id="cbrk">Phân hủy</div><div class="btn s" id="cgem">Khảm ngọc</div><div class="btn green s" id="best" ${canBest?"":"disabled"}>Mặc đồ mạnh nhất</div></div>
    <div class="rbag">${bag.map(([m,q])=>{ const l=wlv(m,q), w=S.wear[q]===m, a=ART[g].includes(m); return `<div class="rc ${l?"own":"no"} ${w?"on":""} ${m===n&&q===p?"sel":""}" style="--gc:${SETS[m].c}" data-c="${m}${q}" title="${SETS[m][q][g]}" ${l?'draggable="true"':""}>${a?`<img src="hd/oi_${g}${m}_${q}.png" draggable="false">`:`<span class="sil">${PEMO[q]}</span>`}${l?`<i>${l}</i>`:`<u><img class=ic src=hd/e/lock.svg></u>`}${w?"<em><img class=ic src=hd/e/check.svg></em>":""}</div>`; }).join("")}${wbag.map(k=>`<div class="rc own wpc ${S.wp.on===k?"on":""} ${cws===k?"sel":""}" style="--gc:${WP_COL[WPN[k].r]}" data-wk="${k}" title="${WPN[k].n}"><img src="hd/wp/${k}.png" draggable="false"><i>${wpLv(k)}</i>${S.wp.on===k?"<em><img class=ic src=hd/e/check.svg></em>":""}</div>`).join("")}${"<div class='rc nil'></div>".repeat(Math.max(24,Math.ceil((bag.length+wbag.length)/6)*6)-bag.length-wbag.length)}</div>
    ${cws?(()=>{ const k=cws>0?cws:0, w=WPN[k]; if(!w) return `<div class="rdet" style="--gc:#d3bb8a"><div class="rdt"><b>Chưa có vũ khí nào</b><small>Vũ khí rơi ra khi mở hòm quà, hòm càng xịn càng dễ ra đồ hiếm.</small></div><div class="rdb"><div class="btn blue" id="wpall">Xem các vũ khí</div></div></div>`; const on=S.wp.on===k, l=wpLv(k);
      return `<div class="rdet" style="--gc:${WP_COL[w.r]}"><div class="rdi"><img src="hd/wp/${k}.png"></div><div class="rdt"><b>${w.n}</b><span class="rar">${RARE[w.r]} · cấp ${l}/${WP_FORGE}</span><small style="display:block">${wpStat(k)}</small><small style="display:block">${w.d}</small></div><div class="rdb"><div class="btn ${on?"gray":"green"}" id="wpon">${on?"Cất đi":"Cầm lên"}</div><div class="btn" id="wpforge">Rèn</div><div class="btn blue s" id="wpall">Tất cả vũ khí</div></div></div>`; })():""}<div class="${cws?"hid":""}">
    ${lv?"":`<div class="rdet" style="--gc:#d3bb8a"><div class="rdt"><b>Chưa có ${PARTN[p].toLowerCase()} nào</b><small>Mua ở tiệm đồ hoặc mở hòm quà để có thêm.</small></div><div class="rdb"><div class="btn blue" id="rbuy">Tới tiệm đồ</div></div></div>`}<div class="rdet ${lv?"":"hid"}" style="--gc:${SETS[n].c}"><div class="rdi">${art?`<img src="hd/oi_${g}${n}_${p}.png">`:`<span class="sil">${PEMO[p]}</span>`}</div><div class="rdt"><b>${it[g]}</b><span class="rar">${RARE[SETS[n].r]}${lv?` · cấp ${lv}/${WMAX}`:""}</span>
        <div class="rdf"><small>${cur?"Nếu cởi ra:":"Nếu mặc:"}</small>${dif}</div><small>Bộ ${SETS[n][g]} (${pieces}/4): đủ 4 món mọi chỉ số +${setAll(n,1)} và phát sáng</small></div>
      <div class="rdb">${lv?`<div class="btn ${cur?"gray":"green"}" id="req">${cur?"Cởi ra":"Mặc vào"}</div><div class="btn" id="rup" ${top||S.money<up?"disabled":""}>${top?"Tối đa":`Nâng cấp<br><small>${fmt(up)}</small>`}</div>${cur?"":`<div class="btn red s" id="rbrk">${cbrk===n+p?"Chắc chưa? Bấm lần nữa":`Phân hủy (+${clYield(n,p).bn} bụi ngọc)`}</div>`}`:""}</div></div></div>
    <small class="hint">Bấm vào món đồ để xem, bấm đúp hoặc kéo vào nhân vật để mặc.</small></div></div>`,{cls:"w1040 rpgbox"});
  cpw=0;
  const wearIt=(m,q)=>equipWear({...S.wear,[q]:S.wear[q]===m?0:m});
  on("[data-p]",b=>{ const a=power(); S.free--; S.st[b.dataset.p]++; cpw=power()-a; sfx("pop"); charModal(); });
  on("#tay",()=>{ S.money-=c; S.free+=S.st.dep+S.st.khon+S.st.khoe; S.st={dep:0,khon:0,khoe:0}; charModal(); });
  on("[data-s]",b=>{ cws=0; const q=b.dataset.s; csel=[S.wear[q]||SDESC.find(m=>wlv(m,q))||1,q]; sfx("pop"); charModal(); });
  on("[data-c]",b=>{ cws=0; const m=+b.dataset.c[0], q=b.dataset.c.slice(1), t=Date.now(), dbl=csel[0]===m&&csel[1]===q&&t-(charModal.t||0)<420; charModal.t=dbl?0:t; csel=[m,q]; if(dbl&&wlv(m,q)) wearIt(m,q); else { sfx("pop"); charModal(); } });
  document.querySelectorAll("#box .rc.own").forEach(b=>b.ondragstart=e=>{ e.dataTransfer.setData("text/plain",b.dataset.c); $("rstage").classList.add("drop"); });
  document.querySelectorAll("#box .rc.own").forEach(b=>b.ondragend=()=>{ const r=$("rstage"); if(r) r.classList.remove("drop"); });
  $("rstage").ondragover=e=>e.preventDefault();
  $("rstage").ondrop=e=>{ e.preventDefault(); const d=e.dataTransfer.getData("text/plain"), m=+d[0], q=d.slice(1); if(!PARTK.includes(q)||!wlv(m,q)) return; csel=[m,q]; equipWear({...S.wear,[q]:m}); };
  on("#cgem",()=>crafModal(2)); on("#cbrk",()=>crafModal(0));
  on("#rbrk",()=>{ if(cbrk!==n+p){ cbrk=n+p; sfx("pop"); return charModal(); } cbrk=""; crBreak({t:"c", id:wkey(n,p), n:it[g], y:clYield(n,p)}); csel=null; charModal(); }); on("#req",()=>wearIt(n,p)); on("#best",()=>equipWear(bw,"buy"));
  on("#rup",()=>{ const a=power(); S.money-=up; S.wlv[wkey(n,p)]++; cpw=power()-a; sfx("up"); toast(`${it[g]} lên cấp ${lv+1}`); save(); charModal(); });
  on("#rbuy",()=>{ wtab=SORD.filter(m=>SETS[m].lv<=S.lvl).pop()||1; wtry=null; clothesModal(); });
  on("#rveh",()=>vehicleModal()); on("#rwp",()=>{ cws=S.wp.on||+Object.keys(S.wp.own)[0]||-1; sfx("pop"); charModal(); });
  on("[data-wk]",b=>{ cws=+b.dataset.wk; sfx("pop"); charModal(); }); on("#wpon",()=>{ S.wp.on=S.wp.on===cws?0:cws; sfx("pop"); save(); hudUpdate(); charModal(); }); on("#wpall",()=>wpModal()); on("#wpforge",()=>crafModal(1));
}

// ---- Quần áo
let wtab = 0, wtry = null;
function buyWear(n,p){ S.money-=SETS[n][p].p; S.wlv[wkey(n,p)]=1; S.wear[p]=n; }
function cheerSet(){ const n=setOf(S.wear); if(n){ sfx("lvl"); flash(SETS[n].c); const b=$("box"); if(b) burst(b,26,"","20%","45%"); toast(`Đủ bộ ${SETS[n][S.sex]}! Mọi chỉ số +${setAll(n,setLv())}`); } }
function clothesModal(){
  if(!wtab) wtab = SDESC.find(n=>PARTK.some(p=>S.wear[p]===n))||1;
  const n=wtab, st=SETS[n], g=S.sex, art=ART[S.sex].includes(n), lock=S.lvl<st.lv||!art, w=wtry||S.wear, have=PARTK.filter(p=>wlv(n,p)), on4=PARTK.filter(p=>S.wear[p]===n).length, rest=PARTK.filter(p=>!wlv(n,p)).reduce((a,p)=>a+st[p].p,0);
  const l4=have.length===4?Math.min(...PARTK.map(p=>wlv(n,p))):1;
  const cards=PARTK.map(p=>{ const it=st[p], lv=wlv(n,p), cur=S.wear[p]===n, L=lv||1, k=Object.keys(it.b)[0], up=wup(n,p), mx=lv>=WMAX, nx=lv&&!mx;
    const bs=[`${STATS[k][0]} ${STATS[k][1]} +${wstat(n,p,k,L)}${nx?`<i>→${wstat(n,p,k,L+1)}</i>`:""}`]; if(it.cap) bs.push(`<img class=ic src=hd/e/bag.svg> +${Math.round(it.cap*wmul(L))}`); if(it.spd) bs.push(`<img class=ic src=hd/e/shoe.svg> +${Math.round(it.spd*100)}%`);
    return `<div class="wc ${cur?"on":""} ${lv?"own":""}"><div class="wpic" data-try="${p}">${lv?`<span class="wlv">Cấp ${lv}</span>`:""}${art?`<img src="hd/oi_${g}${n}_${p}.png">`:`<span class="sil">${PEMO[p]}</span>`}</div><div class="winf"><b>${it[g]}</b><div class="bs">${bs.map(x=>`<span>${x}</span>`).join("")}</div>
      <div class="wbt">${lv?`<div class="btn ${cur?"gray":"green"}" data-w="${p}">${cur?"Cởi ra":"Mặc"}</div><div class="btn ${mx?"gray":""}" data-u="${p}" ${mx||S.money<up?"disabled":""}>${mx?"Tối đa":`Nâng ${fmt(up)}`}</div>`:`<div class="btn" data-b="${p}" ${lock||S.money<it.p?"disabled":""}>${!art?"Sắp có":lock?`Mở ở cấp ${st.lv}`:fmt(it.p)}</div>`}</div></div></div>`; }).join("");
  openModal("Cửa hàng quần áo","ui7",`<div class="split top"><div class="show stick wshow" style="--gc:${st.c}">${wtry?`<span class="rib">Mặc thử</span>`:""}${dollImg("w1",{wear:w,cls:"bob"})}<div class="mini">${Object.keys(STATS).map(k=>`<span>${STATS[k][0]} ${stat(k)}</span>`).join("")}</div>${wtry?`<div class="btn gray" id="untry">Bỏ mặc thử</div>`:""}<div class="btn green" id="wrd">Tủ đồ</div></div><div class="col">
    <div class="wtabs">${SORD.map(i=>[SETS[i],i-1]).map(([s,i])=>`<div class="${n===i+1?"on":""}" style="--gc:${s.c}" data-t="${i+1}" title="${s[g]}"><img class="wti" src="hd/oi_${g}${i+1}_top.png"><b>${s[g]}</b>${S.lvl<s.lv?`<small><img class=ic src=hd/e/lock.svg>Cấp ${s.lv}</small>`:`<small class="pips">${PARTK.map(p=>`<i class="${wlv(i+1,p)?"y":""}"></i>`).join("")}</small>`}</div>`).join("")}</div>
    <div class="wgrid">${cards}</div>
    <div class="wset ${on4===4?"full":""}" style="--gc:${st.c}"><div><b>${on4===4?"<img class=ic src=hd/e/spark.svg> Đang mặc đủ bộ":`Mặc đủ bộ (${on4}/4)`}</b><span>Viền sáng, mọi chỉ số +${setAll(n,l4)}, tốc độ +${Math.round(st.spd*100)}%</span></div>
      ${on4===4?"":have.length===4?`<div class="btn green" id="wall">Mặc cả bộ</div>`:`<div class="btn gray" id="tall">Xem thử</div><div class="btn" id="ball" ${lock||S.money<rest?"disabled":""}>Mua đủ ${fmt(rest)}</div>`}</div></div></div>`,{cls:"w960"});
  const re=()=>{ save(); clothesModal(); }, put1=f=>{ const had=setOf(S.wear); wtry=null; f(); re(); if(setOf(S.wear)&&setOf(S.wear)!==had) cheerSet(); };
  on("[data-t]",b=>{ wtab=+b.dataset.t; wtry=null; sfx("pop"); clothesModal(); });
  on("[data-b]",b=>put1(()=>{ buyWear(n,b.dataset.b); sfx("buy"); }));
  on("[data-w]",b=>put1(()=>{ const p=b.dataset.w; S.wear[p]=S.wear[p]===n?0:n; sfx("pop"); }));
  on("[data-u]",b=>put1(()=>{ const p=b.dataset.u; S.money-=wup(n,p); S.wlv[wkey(n,p)]++; sfx("up"); toast(`${st[p][g]} lên cấp ${wlv(n,p)}`); }));
  on("[data-try]",b=>{ const p=b.dataset.try; wtry=Object.assign({},wtry||S.wear,{[p]:n}); sfx("pop"); clothesModal(); });
  on("#wrd",()=>{ wtry=null; csel=null; charModal(); });
  on("#wall",()=>put1(()=>PARTK.forEach(p=>S.wear[p]=n)));
  on("#tall",()=>{ wtry={hat:n,top:n,bottom:n,shoes:n}; sfx("pop"); clothesModal(); });
  on("#ball",()=>put1(()=>{ PARTK.forEach(p=>{ if(!wlv(n,p)) buyWear(n,p); else S.wear[p]=n; }); sfx("buy"); }));
  on("#untry",()=>{ wtry=null; clothesModal(); });
}

// ---- Khu nhà: bảng nằm ngay trên cảnh
// ---- Nhiệm vụ
function questModal(){
  ensureQuests(); const L=S.q.list, n=L.filter(q=>q.claimed).length, all=n===L.length, bm=rwd(100000+S.lvl*20000,5);
  openModal("Nhiệm vụ hằng ngày","ui6",`<div class="qtop"><img src="hd/n4.png" class="${all&&!S.q.bonus?"wig":""}"><div class="fx"><b>Rương thưởng ngày</b>${bar(n/L.length,"or")}<small>Làm xong cả ${L.length} nhiệm vụ để nhận ${fmt(bm)}, 1 điểm tiềm năng và 1 Hòm Bạc</small></div><div class="btn ${S.q.bonus?"gray":"green"}" id="qb" ${!all||S.q.bonus?"disabled":""}>${S.q.bonus?"Đã mở":"Mở rương"}</div></div>`+L.map((q,i)=>{ const d=QT.find(x=>x.k===q.k), ok=q.p>=q.n;
    return `<div class="row ${q.claimed?"off":ok?"rdy":""}"><img src="hd/${QI[q.k]}.png"><div class="fx"><b>${d.t(q.n)}</b>${bar(q.p/q.n)}<small>${q.k==="earn"?fmt(q.p)+" / "+fmt(q.n):Math.floor(q.p)+" / "+q.n}</small></div><div class="rw"><span><img class=ic src=hd/e/coin.svg> ${fmt(rwd(q.rm,1.5))}</span><span><img class=ic src=hd/e/star.svg> ${q.rx} KN</span></div><div class="btn ${q.claimed?"gray":"green"}" data-q="${i}" ${!ok||q.claimed?"disabled":""}>${q.claimed?"Đã nhận":"Nhận"}</div></div>`; }).join(""),{cls:"w820"});
  on("[data-q]",b=>{ const q=L[+b.dataset.q]; if(q.claimed) return; q.claimed=true; addMoney(rwd(q.rm,1.5)); gainXp(q.rx); sfx("coin"); updateBadges(); questModal(); burst($("box"),14,"","84%","50%"); });
  on("#qb",()=>{ S.q.bonus=true; S.chest[2]++; addMoney(bm); S.free++; sfx("lvl"); questModal(); burst($("box"),26,"","16%","24%"); toast(`+${fmt(bm)}, 1 điểm tiềm năng và 1 Hòm Bạc!`); });
}

// ---- Điểm danh
const dstr = d => d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();
const canDaily = () => S.day.last!==dayKey();
const dailyMoney = i => rwd(Math.round(DAILY[i].m*(1+S.lvl*0.08)/1000)*1000, DAILY[i].m/50000);
function dailyModal(){
  const y=new Date(); y.setDate(y.getDate()-1); const can=canDaily(), keep=S.day.last===dstr(y)||!can, done=keep?S.day.n:0, idx=can?done%7:(done-1)%7, base=can?done%7:((done-1)%7)+1;
  openModal("Điểm danh mỗi ngày","n2",`<div class="note top">Ghé chơi liên tục để nhận quà lớn dần. Chuỗi hiện tại: <b>${done} ngày</b>${can&&!keep&&S.day.n?" (bị đứt, bắt đầu lại)":""}</div><div class="days">${DAILY.map((d,i)=>`<div class="${i<base?"got":""} ${can&&i===idx?"now":""} ${i===6?"last":""}"><small>Ngày ${i+1}</small><img src="hd/${i===6?"n4":"ui10"}.png"><b>${fmt(dailyMoney(i))}</b>${d.pt?`<em>+${d.pt} điểm tiềm năng</em>`:""}${d.ch?`<em>+1 ${CHEST[d.ch].n}</em>`:""}${i<base?`<i><img class=ic src=hd/e/check.svg></i>`:""}</div>`).join("")}</div><div class="acts mid"><div class="btn big green" id="dg" ${can?"":"disabled"}><b>${can?"Nhận quà hôm nay":"Đã nhận, mai quay lại nhé"}</b></div></div>`,{cls:"w820"});
  on("#dg",()=>{ if(!canDaily()) return; const m=dailyMoney(idx), p=DAILY[idx].pt||0; S.day={last:dayKey(), n:done+1, best:Math.max(S.day.best,done+1)}; addMoney(m); S.free+=p; const dc=DAILY[idx].ch; if(dc) S.chest[dc]++; sfx("lvl"); dailyModal(); burst($("box"),26,"","50%","55%"); toast(`Điểm danh: +${fmt(m)}${p?`, ${p} điểm tiềm năng`:""}${dc?`, 1 ${CHEST[dc].n}`:""}`); updateBadges(); save(); });
}

// ---- Thành tựu
const achReady = a => { const i=S.ach[a.k]||0; return i<a.t.length && a.v()>=a.t[i]; };
function achModal(){
  openModal("Thành tựu","n3",ACH.map((a,j)=>{ const i=S.ach[a.k]||0, full=i>=a.t.length, v=a.v(), t=a.t[Math.min(i,a.t.length-1)], ok=achReady(a);
    return `<div class="row ${full?"off":ok?"rdy":""}"><img src="hd/${a.ic}.png"><div class="fx"><b>${a.n} ${stars(i,a.t.length)}</b>${bar(v/t,"or")}<small>${a.d(t)} (${a.k==="earn"?fmt(Math.min(v,t)):Math.min(v,t)}/${a.k==="earn"?fmt(t):t})</small></div><div class="rw">${full?"":`<span><img class=ic src=hd/e/coin.svg> ${fmt(a.r[i])}</span>${achDeco(a.k,i+1)?`<span class="dg"><img src="${decoImg(achDeco(a.k,i+1).id)}"> ${achDeco(a.k,i+1).n}</span>`:""}`}</div><div class="btn ${full?"gray":"green"}" data-a="${j}" ${ok?"":"disabled"}>${full?"Hoàn tất":"Nhận"}</div></div>`; }).join(""),{cls:"w820"});
  on("[data-a]",b=>{ const a=ACH[+b.dataset.a], i=S.ach[a.k]||0; if(!achReady(a)) return; S.ach[a.k]=i+1; S.money+=a.r[i]; const dg=achDeco(a.k,i+1); if(dg) giveDeco(dg.id,true); gainXp(40); sfx("lvl"); updateBadges(); achModal(); burst($("box"),20,"","84%","50%"); toast(`${a.n}: +${fmt(a.r[i])}${dg?` và ${dg.n}`:""}`); });
}

// ---- Nhật ký, xe buýt
function ago(ts){ const m=Math.floor((Date.now()-ts)/60000); return m<1?"vừa xong":m<60?m+" phút trước":m<1440?Math.floor(m/60)+" giờ trước":Math.floor(m/1440)+" ngày trước"; }
function logModal(){
  openModal("Nhật ký","ui5",S.log.length?S.log.map(l=>`<div class="lrow"><span>${l.t}</span><small>${ago(l.ts)}</small>${l.x!=null?`<div class="btn red s" data-r="${l.x}">Trả thù</div>`:""}</div>`).join(""):`<p class="none">Chưa có gì xảy ra. Ra phố bán hàng thôi!</p>`,{cls:"w700"});
  on("[data-r]",b=>{ closeModal(); visitFriend(+b.dataset.r); });
}
function busModal(){
  openModal("Xe buýt tới nhà bạn bè","ui2",`<div class="grid g4">`+friends.map(f=>`<div class="card"><div class="pic tall"><img src="hd/c${f.ch}.png"></div><div class="cn">${f.name}</div><div class="bs"><span>Cấp ${f.lv}</span><span>KP${f.kp}</span></div><div class="btn blue" data-f="${f.id}">Ghé thăm</div></div>`).join("")+`</div>`,{cls:"w900"});
  on("[data-f]",b=>{ closeModal(); visitFriend(+b.dataset.f); });
}
function visitFriend(id){
  visit=friends[id]; visit.body=null; npcs=[]; floats=[]; vehicles=[]; qAdd("visit",1);
  const vb=$("visitbar"); vb.style.display="flex";
  vb.innerHTML=`<span>Đang ở chỗ <b>${visit.name}</b></span><div class="btn" id="vb">Mua hàng</div><div class="btn blue" id="vg">Tặng quà (${fmt(10000)})</div><div class="btn red" id="vs">Trộm</div><div class="btn green" id="vf">${zone==="farm"?"Xem quầy hàng":"Xem trang trại"}</div><div class="btn gray" id="vh">Về khu phố</div>`;
  $("vh").onclick=goHome; $("vf").onclick=()=>{ setZone(zone==="farm"?"kp":"farm"); $("vf").textContent=zone==="farm"?"Xem quầy hàng":"Xem trang trại"; };
  $("vb").onclick=()=>{ const g=pick(visit.stalls.filter(Boolean).flatMap(s=>STALLS[s.t].g)), p=Math.round(GOODS[g].p*0.9); if(S.money<p) return toast("Không đủ tiền!"); if(invCount()>=cap()) return toast("Hết chỗ chứa!"); S.money-=p; S.inv[g]=(S.inv[g]||0)+1; gainXp(3); sfx("buy"); toast(`Mua 1 ${GOODS[g].n} giá ${fmt(p)}`); hudUpdate(); };
  $("vs").onclick=()=>{ const key=dayKey(); if(visit.day!==key){ visit.day=key; visit.tr=0; } if(visit.tr>=3) return toast(`${visit.name} đang canh kỹ lắm, mai quay lại nhé`); visit.tr++;
    const p=0.35+soft(stat("khoe")+stat("khon"),0.4,60)-visit.lv*0.004;
    if(Math.random()<p){ const a=Math.round(visit.money*rnd(0.03,0.08)/1000)*1000; addMoney(a); gainXp(15); qAdd("steal",1); evStrip({img:"hd/thief.png",title:`TRỘM ĐƯỢC ${fmt(a)}`,sub:"Chuồn lẹ thôi!",tone:"green",sfx:"coin",move:"sneak",burst:true}); addLog(`Bạn đã trộm <b>${visit.name}</b> ${fmt(a)}`); }
    else { const f=Math.min(S.money,20000+S.lvl*2000); S.money-=f; evStrip({img:"hd/police.png",title:"BỊ BẮT QUẢ TANG!",sub:`Nộp phạt ${fmt(f)}`,tone:"red",sfx:"bad",shake:1,move:"stomp"}); addLog(`Trộm <b>${visit.name}</b> thất bại, mất ${fmt(f)}`); } hudUpdate(); };
  $("vg").onclick=()=>{ if(S.money<10000) return toast("Không đủ tiền"); S.money-=10000; gainXp(12); sfx("buy"); qAdd("gift",1); toast(`Tặng quà cho ${visit.name}, +12 KN`); addLog(`Tặng quà cho ${visit.name}`); hudUpdate(); };
  hudUpdate();
}
function goHome(){ visit=null; $("visitbar").style.display="none"; setZone(zone); }

// ---- Mục tiêu tiếp theo: luôn có việc để làm
function goal(){
  const own=Object.values(S.stalls).flat().filter(Boolean).length, u=[...usedGoods()];
  if(!u.some(g=>S.inv[g])) return {t:"Nhập hàng ở chợ đầu mối", ic:"ui1", p:0, n:1, f:()=>marketModal()};
  if(own<2) return {t:"Đặt quầy hàng thứ 2", ic:"i1", p:own, n:2, f:()=>{ zone==="kp"||setZone("kp"); const i=S.stalls[S.kp].indexOf(null); if(i>=0) slotMenu(i); }};
  if(!staffCount()) return {t:"Thuê nhân viên đầu tiên", ic:"n1", p:Math.min(S.money,hireCost(1)), n:hireCost(1), m:1, f:()=>staffModal(S.kp)};
  if(Math.max(S.veh,S.vmax||0)<1) return {t:"Mua Xe Wave để chở nhiều hơn", ic:"ui4", p:Math.min(S.money,VEH[1].cost), n:VEH[1].cost, m:1, f:vehicleModal};
  const k=[2,3,4,5,6,7,8,9,10].find(k=>S.lvl<kpReq(k)), h=HOUSE[S.house.lvl];
  if(S.house.lvl>=3&&!estN()&&S.lvl>=EST[0].lv) return {t:"Mua Phòng trọ cho thuê", ic:"ui8", p:Math.min(S.money,EST[0].cost), n:EST[0].cost, m:1, f:()=>{ hsel=0; houseModal(2); }};
  if(h && S.money>h.cost*0.25) return {t:S.house.lvl?`Xây ${h.n}`:"Mua mảnh đất", ic:"ui8", p:Math.min(S.money,h.cost), n:h.cost, m:1, f:()=>houseModal(0)};
  if(k) return {t:`Lên cấp ${kpReq(k)} để mở KP${k}`, ic:"ui6", p:S.lvl, n:kpReq(k), f:questModal};
  return h?{t:`Xây ${h.n}`, ic:"ui8", p:Math.min(S.money,h.cost), n:h.cost, m:1, f:()=>houseModal(0)}:{t:"Chinh phục hết thành tựu", ic:"n3", p:Object.values(S.ach).reduce((a,b)=>a+b,0), n:ACH.reduce((a,b)=>a+b.t.length,0), f:achModal};
}

// ================= HUD =================
// nút chức năng gom theo nhóm có tiêu đề: trái = việc mỗi ngày, phải = nhân vật và cửa hàng
const MENU_L = [["Mỗi ngày",[["ui6","Nhiệm vụ",()=>questModal(),"bq"],["n2","Điểm danh",()=>dailyModal(),"bd"],["mchest","Hòm quà",()=>chestModal(),"bh"]]],
  ["Thử thách",[["mboss","Trùm",()=>bossModal(),"bb"],["mrank","Xếp hạng",()=>rankModal(0),"bk"],["n3","Thành tựu",()=>achModal(),"ba"]]]];
const MENU_R = [["Nhân vật",[["ui3","Nhân vật",()=>charModal(),"bc"],["mdanh","Danh hiệu",()=>titleModal(),"bt"],["mpet.svg","Thú cưng",()=>{ psel=null; petModal(); },"bp"]]],
  ["Cửa hàng",[["n1","Nhân viên",()=>staffModal(S.kp)],["ui7","Quần áo",()=>{ wtab=0; wtry=null; clothesModal(); }],["ui4","Mua xe",()=>vehicleModal()]]]];
function buildMenus(){
  for(const [id,groups] of [["menu",MENU_R],["menul",MENU_L]]){ const m=$(id), all=groups.flatMap(g=>g[1]);
    m.innerHTML=groups.map(([t,list])=>`<div class="mg"><b class="mgt">${t}</b>${list.map(b=>`<div class="mb" data-mi="${all.indexOf(b)}"><img src="hd/${b[0].includes(".")?b[0]:b[0]+".png"}"><span>${b[1]}</span>${b[3]?`<i class="dot" id="${b[3]}"></i>`:""}</div>`).join("")}</div>`).join("");
    m.querySelectorAll("[data-mi]").forEach(e=>e.onclick=()=>{ sndInit(); if(visit){ toast("Về khu phố trước đã nhé!"); return; } all[+e.dataset.mi][2](); }); }
  $("hud").innerHTML=`<div class="av"><img id="hav"></div><div class="hi"><div class="nm"><span id="hnm"></span><span class="lv" id="hlv"></span></div><div class="m"><img src="hd/ui10.png"><b id="hmo"></b></div><div class="bar xp"><i id="hxp"></i><u id="hxt"></u></div><div class="chips" id="hch"></div></div>`;
  $("hud").onclick=()=>{ if(!visit){ csel=null; charModal(); } };
  $("goal").onclick=()=>{ if(!visit) goal().f(); };
}
function badge(id,n){ const e=$(id); if(!e) return; e.style.display=n?"block":"none"; e.textContent=n===true?"!":n; }
function updateBadges(){ if(!S||!$("bq")) return; badge("bq",qDoneCount()+(S.q.list.every(q=>q.claimed)&&!S.q.bonus?1:0)); badge("bd",canDaily()); badge("ba",ACH.filter(achReady).length); badge("bc",S.free); badge("bb",bossReady()); badge("bh",chestN()); badge("bt",S.tnew||0); badge("bk",rkPending().filter(o=>o.k!=="s").length); const zc=$("zcafe"); if(zc) zc.style.display=rkPending().some(o=>o.k==="s")||mgLeft()===MG_FREE?"block":"none"; const z=$("zhome"); if(z) z.style.display=S.house.acc>=5000||S.lot.acc>=5000?"block":"none"; const zf=$("zfarm"); if(zf) zf.style.display=S.farm&&farmReady()?"block":"none"; }
let shown=null, kpKey="", hudKey="";
const put=(id,v)=>{ const e=$(id); if(e.innerHTML!==v) e.innerHTML=v; };
function hudLight(dt){
  if(shown==null) shown=S.money; const d=S.money-shown; shown = Math.abs(d)<60 ? S.money : shown+d*Math.min(1,dt*7);      // số tiền chạy mượt
  put("hmo",fmt(shown)); const a=$("hmo"); a.className = d>60?"upm":d<-60?"dnm":"";
}
function hudUpdate(){
  if(!S) return; if(shown==null) shown=S.money; if(modalOpen()) shown=S.money;
  const k=[myKey(),S.name,S.lvl,S.xp,S.free,invCount(),cap(),stat("dep"),stat("khon"),stat("khoe")].join("|");
  if(k!==hudKey){ hudKey=k; const av=$("hav"); { const key=myKey(), d=doll(key); if(av.dataset.dk!==key+"|face"){ av.dataset.dk=key+"|face"; if(d.ok) av.src=dollUrl(d,"face"); } } $("hnm").textContent=S.name; put("hlv","Cấp "+S.lvl); $("hxp").style.width=S.xp/need()*100+"%"; put("hxt",S.xp+"/"+need());
    const full=invCount()>=cap(), out=invCount()===0; put("hch",`<span class="${full?"w":out?"r":""}"><img class=ic src=hd/e/bag.svg> ${invCount()}/${cap()}</span><span><img class=ic src=hd/e/dep.svg> ${stat("dep")}</span><span><img class=ic src=hd/e/khon.svg> ${stat("khon")}</span><span><img class=ic src=hd/e/khoe.svg> ${stat("khoe")}</span>`); }
  put("hmo",fmt(shown));
  const g=goal(), gv=g.m?fmt(g.p)+" / "+fmt(g.n):g.p+" / "+g.n; const gp=Math.max(0,Math.min(1,g.p/g.n)); put("goal",`<div class="gic"><img src="hd/${g.ic||"n3"}.png"></div><div class="gtx"><small>Mục tiêu</small><b>${g.t}</b><div class="gbar"><i style="width:${gp*100}%"></i><span>${gv}</span></div></div><div class="ggo">›</div>`);
  $("goal").style.display=$("menul").style.display=visit?"none":"";
  const z=visit?"v":zone, key=[S.lvl,z,curKp(),S.stalls&&Object.values(S.staff).map(a=>a.filter(Boolean).length)].join("|");
  if(key!==kpKey){ kpKey=key; const nx=kpList().slice(1).find(k=>S.lvl<kpReq(k));
    $("kp").innerHTML=`<div class="track"><span class="lbl">Khu phố</span>${kpList().map(k=>{ const lock=S.lvl<kpReq(k), n=S.staff[k].filter(Boolean).length, rv=k===KP_RIVER; return `<div class="k ${rv?"rv":""} ${lock?"lock":""} ${z==="kp"&&S.kp===k?"on":""}" data-k="${k}" title="${rv?"Phố Sông Nước · ":""}${lock?"Mở ở cấp "+kpReq(k):"Giá bán +"+Math.round((kpBonus(k)-1)*100)+"%"}">${lock?"<img class=ic src=hd/e/lock.svg>":rv?`<img src="hd/kp11.png">`:k}${n?`<i>${n}</i>`:""}</div>`; }).join("")}</div>
      <div class="zinfo">${z==="kp"||z==="v"?`<b>${curKp()===KP_RIVER?"Sông nước":"KP"+curKp()}: giá bán +${Math.round((kpBonus(curKp())-1)*100)}%</b><span>${nx?`${nx===KP_RIVER?"Phố Sông Nước":"KP"+nx} mở ở cấp ${kpReq(nx)}`:"Đã mở hết khu phố"}</span>`:z==="lot"?"<b>Bãi giữ xe</b><span>Bấm vào khách để nhận, trả xe</span>":z==="farm"?"<b>Trang trại</b><span>Trồng cây, nuôi thú</span>":z==="cafe"?`<b>Quán cafe</b><span>Hôm nay: ${mgToday().n}</span>`:z==="room"?"<b>Trong nhà</b><span>Bấm Bày đồ để trang trí</span>":z==="home"?"<b>Khu nhà</b><span>Xây nhà, thu tiền thuê</span>":"<b>Chợ đầu mối</b><span>Bấm vào sạp để nhập hàng</span>"}</div>
      <div class="zones"><div class="z ${z==="home"||z==="room"||z==="lot"?"on":""}" data-z="home"><img src="hd/ui8.png"><b>Khu nhà</b><i class="dot" id="zhome">$</i></div><div class="z ${z==="farm"?"on":""}" data-z="farm"><img src="hd/uif.png"><b>Trang trại</b><i class="dot" id="zfarm">!</i></div><div class="z ${z==="cafe"?"on":""}" data-z="cafe"><img src="hd/uicf.png"><b>Quán cafe</b><i class="dot" id="zcafe">!</i></div><div class="z ${z==="market"?"on":""}" data-z="market"><img src="hd/ui1.png"><b>Chợ đầu mối</b></div><div class="z zf" id="zfr"><img src="hd/ui2.png"><b>Bạn bè</b></div></div>`;
    $("kp").querySelectorAll("[data-z]").forEach(b=>b.onclick=()=>{ sndInit(); if(visit) goHome(); sfx("pop"); setZone(b.dataset.z); }); $("zfr").onclick=()=>{ sndInit(); sfx("pop"); busModal(); };
    $("kp").querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{ sndInit(); const k=+b.dataset.k; if(S.lvl<kpReq(k)){ toast(`KP${k} mở ở cấp ${kpReq(k)}`); return; } if(visit) goHome(); S.kp=k; for(const q in stand) if(q[0]==="s") delete stand[q]; sfx("pop"); setZone("kp"); });
  }
  renderHome(); updateBadges(); rideBtn(); lotBar(); { $("petbtn").style.display="none"; const im=document.querySelector('#menu [data-mi="2"] img'), u=S.pet?petUrl(S.pet):"hd/mpet.svg"; if(im&&im.getAttribute("src")!==u) im.src=u; badge("bp",(S.pet&&S.pets[S.pet].f<=10)||walkReady()?"!":0); }
}
setInterval(()=>{ if(S && !modalOpen()) hudUpdate(); }, 1000);

// ================= KHỞI ĐỘNG =================
function fit(){
  const a=innerWidth/innerHeight; VW=Math.round(Math.max(W,Math.min(2420,H*a))); OX=(VW-W)/2;
  const s=Math.min(innerWidth/VW, innerHeight/H), st=$("stage"); SC=s; PH=Math.min(innerWidth,innerHeight)<560; TXS=PH?Math.min(1.4,Math.max(1,0.55/s)):1; st.classList.toggle("ph",PH); st.style.setProperty("--hz",PH?Math.max(1,Math.min(1.45,0.6/s)):1); st.style.setProperty("--vw",VW+"px"); if($("box")&&modalOpen()) mfit(); st.style.width=VW+"px"; st.style.transform=`scale(${s})`; st.style.left=(innerWidth-VW*s)/2+"px"; st.style.top=(innerHeight-H*s)/2+"px";
  Q=Math.min(2.2, Math.max(1, s*(devicePixelRatio||1))); const f=Math.min(1.65,1+(VW/W-1)*0.75); SLOT_X=[-400,-160,160,400].map(d=>Math.round(W/2+d*f));
  const cw=Math.round(VW*Q), chh=Math.round(H*Q); if(cv.width!==cw||cv.height!==chh){ cv.width=cw; cv.height=chh; } cx.imageSmoothingQuality="high"; bgKey=""; homeKey=""; if(S){ draw(); renderHome(); }
}
addEventListener("resize", fit); document.addEventListener("fullscreenchange", fit); fit();

function offline(){
  const mins=Math.min(240,(Date.now()-(S.last||Date.now()))/60000); if(mins<2) return null;
  const before=S.money, h=Math.min(houseInc()*60-S.house.acc, houseInc()*mins*0.5); S.house.acc+=Math.max(0,h); lotOffline(mins); farmOffline(mins);
  let sold=0; const list=[]; for(let k=1;k<=KPN;k++) S.staff[k].forEach((st,i)=>{ if(st&&S.stalls[k][i]) list.push([k,i,Math.floor(mins*60/staffWait(st)*0.3)]); });
  for(let go=true;go;){ go=false; for(const l of list) if(l[2]>0){ l[2]--; if(staffSell(l[0],l[1])){ sold++; go=true; } else l[2]=0; } }
  S.dem=GOODS.map(()=>1); gainXp(sold); return {mins, sold, got:S.money-before, rent:Math.max(0,h)||0, staff:list.length};
}
let chosen="m";
function startScreen(){
  const old=load(), box=$("chars"); if(old) chosen=old.sex||([2,4,6,8].includes(old.ch)?"f":"m");
  const draw2=()=>{ box.innerHTML=[["m","Nam"],["f","Nữ"]].map(([g,t])=>`<div data-c="${g}" class="${g===chosen?"on":""}">${dollImg("w1",{sex:g, wear:old&&old.wear||plain()})}<b>${t}</b></div>`).join(""); box.querySelectorAll("div").forEach(d=>d.onclick=()=>{ chosen=d.dataset.c; draw2(); }); }; draw2();
  const go=$("go"), rs=$("reset"), nm=$("nm"); go.style.visibility="visible"; $("loading").style.display="none"; $("start").classList.remove("ld");
  if(old){ nm.value=old.name; go.textContent="Chơi tiếp"; rs.style.display="inline-block"; rs.onclick=()=>{ if(rs.dataset.sure){ localStorage.removeItem(SAVE); location.reload(); } else { rs.dataset.sure=1; rs.textContent="Bấm lần nữa để xóa hết và chơi lại"; } }; }
  go.onclick=()=>{
    S=migrate(old||newState((nm.value||"Chú Hai").trim(),chosen)); if(old){ S.sex=chosen; S.name=(nm.value||old.name).trim(); }
    roomMigrate(); const off=old?offline():null; ensureQuests(); if(S.mute){ CFG.sfx=CFG.mus=false; S.mute=false; cfgSave(); } cfgApply(); friends=FRIENDS.map(makeFriend);
    $("start").style.display="none"; buildMenus(); sndInit(); lifeStart(); setZone("kp"); $("ridebtn").onclick=rideToggle; $("petbtn").onclick=()=>{ if(!visit){ psel=null; petModal(); } }; save(); if(S.refund){ const r=S.refund; delete S.refund; setTimeout(()=>toast(`Đồ cũ đã đổi sang tủ đồ mới, hoàn lại ${fmt(r)}`),1500); }
    if(off && (off.got>0||off.rent>=1000)) openModal("Mừng bạn quay lại!","n4",`<div class="giftrow">${dollImg("w1")}<div><p>Bạn đi vắng ${off.mins>=60?Math.floor(off.mins/60)+" giờ "+Math.round(off.mins%60)+" phút":Math.round(off.mins)+" phút"}.</p>${off.staff?`<div class="dl"><span>${off.staff} nhân viên bán được ${off.sold} món</span><b class="gr">+${fmt(off.got)}</b></div>`:""}${off.rent>=1000?`<div class="dl"><span>Tiền thuê nhà cộng dồn</span><b class="gr">+${fmt(off.rent)}</b></div>`:""}<div class="btn green" id="okb">Tuyệt vời</div></div></div>`), $("okb").onclick=()=>{ closeModal(); if(canDaily()) dailyModal(); };
    else if(canDaily()) dailyModal(); else if(rkPending().length) rankModal(0); else toast("Chào mừng trở lại!");
  };
  if(old && !(typeof acct!=="undefined" && acct && acct.pick)){ $("start").style.display="none"; go.onclick(); }
}
$("snd").onclick=()=>{ sndInit(); setModal(); };
// ---- Cài đặt: âm thanh và chọn nhạc nền
const sw = (id,v) => `<div class="sw ${v?"on":""}" id="${id}"><i></i></div>`;
function setModal(){
  const IC=n=>`<img class=ic src=hd/e/${n}.svg>`, set=()=>{ cfgSave(); cfgApply(); setModal(); };
  const row=(i,n,s,own)=>{ const on=CFG.m===i, now=CFG.m==="all"&&TRACKS[trk].id===i&&CFG.mus; return `<div class="mrow ${on?"on":""}" data-m="${i}"><span class="mp">${IC(on?"check":"play")}</span><div><b>${esc(n)}</b>${s||now?`<small>${now?"Đang phát":s}</small>`:""}</div>${own?`<div class="mdel" data-d="${i}">Xóa</div>`:""}</div>`; };
  openModal("Cài đặt","caidat",`<div class="sets"><div class="srow"><b>Tài khoản</b><div class="btn ${acct?"green":"blue"} s" id="sacc">${acct?esc(acct.name):"Đăng nhập để lưu game"}</div></div><div class="srow"><b>Nhật ký</b><div class="btn blue s" id="slog">Xem nhật ký</div></div><div class="srow"><b>Toàn màn hình</b>${sw("sfull",!!document.fullscreenElement)}</div><div class="srow"><b>Nhạc nền</b><input type="range" id="mv" min="0" max="100" value="${Math.round(CFG.mv*100)}" aria-label="Âm lượng nhạc" ${CFG.mus?"":"disabled"}>${sw("smus",CFG.mus)}</div><div class="srow"><b>Hiệu ứng âm thanh</b>${sw("ssfx",CFG.sfx)}</div></div>
    <div class="mhd"><b>Chọn nhạc nền</b><div class="btn blue s" id="madd">Thêm nhạc từ máy</div><input type="file" id="mf" accept="audio/*" hidden></div>
    <div class="mlist">${row("all","Phát lần lượt tất cả",TRACKS.length+" bài")}${TRACKS.map(t=>row(t.id,t.n,t.s,t.own)).join("")}</div>
    <div class="acts mid"><div class="lnk" id="sreset">Xóa và chơi lại từ đầu</div></div>`,{cls:"w700"});
  on("#sreset",b=>{ if(!b.dataset.sure){ b.dataset.sure=1; b.textContent="Bấm lần nữa: xóa hết tiến trình và chơi lại"; return; } S=null; localStorage.removeItem(SAVE); location.reload(); });
  on("#sacc",()=>{ closeModal(); accModal(); }); on("#slog",()=>{ closeModal(); logModal(); });
  on("#sfull",()=>{ const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen(); Promise.resolve(p).then(()=>setTimeout(setModal,150)).catch(()=>toast("Trình duyệt không cho mở toàn màn hình, bấm F11 nhé")); });
  on("#smus",()=>{ CFG.mus=!CFG.mus; set(); }); on("#ssfx",()=>{ CFG.sfx=!CFG.sfx; set(); });
  $("mv").oninput=e=>{ CFG.mv=e.target.value/100; BGM.volume=CFG.mv; cfgSave(); };
  on("[data-m]",b=>{ const i=b.dataset.m; CFG.m=i; CFG.mus=true; if(i!=="all"&&TRACKS[trk].id!==i) bgmSet(TRACKS.findIndex(t=>t.id===i)); set(); });
  on("#madd",()=>$("mf").click());
  $("mf").onchange=async e=>{ const f=e.target.files[0]; if(!f) return; if(f.type&&!f.type.startsWith("audio/")) return toast("Đây không phải file nhạc"); if(f.size>30e6) return toast("File nặng quá, chọn bài dưới 30 MB nhé");
    const x={id:"o"+Date.now(),n:f.name.replace(/\.[^.]+$/,"").slice(0,60),f}; try{ await musDb("readwrite",s=>s.put(x)); }catch(err){ return toast("Máy hết chỗ, chưa lưu được bài này"); }
    musAdd(x); CFG.m=x.id; CFG.mus=true; bgmSet(TRACKS.length-1); cfgSave(); cfgApply(); if($("mf")) setModal(); toast("Đã thêm và đang phát bài của bạn"); };
  document.querySelectorAll("#box [data-d]").forEach(b=>b.onclick=async e=>{ e.stopPropagation(); if(!b.dataset.sure){ b.dataset.sure=1; b.textContent="Xóa thật?"; return; }
    const i=TRACKS.findIndex(t=>t.id===b.dataset.d); if(i<0) return; await musDb("readwrite",s=>s.delete(b.dataset.d)).catch(()=>{}); const cur=TRACKS[trk].id, t=TRACKS.splice(i,1)[0]; if(CFG.m===t.id) CFG.m="all";
    if(cur===t.id) bgmSet(0); else trk=TRACKS.findIndex(q=>q.id===cur); URL.revokeObjectURL(t.u); set(); });
}
$("full").onclick=()=>{ if(document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(()=>toast("Trình duyệt không cho mở toàn màn hình, bấm F11 nhé")); };
addEventListener("pagehide", save);
if(document.fonts) ["600","700","800"].forEach(w=>document.fonts.load(w+" 20px 'Baloo 2'","Đặt quầy"));
loadSfx(); loadImgs(()=>{ startScreen(); requestAnimationFrame(loop); });
window.__dbg=()=>S;

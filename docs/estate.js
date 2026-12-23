"use strict";
// ================= NHÀ ĐẤT: mua thêm nhà cho thuê, nâng cấp nhà =================
const EST = [
  {id:"tro",  n:"Phòng trọ",        cost:2000000,   inc:2500,   cap:5,   lv:3,  d:"Vài phòng nhỏ cho sinh viên thuê"},
  {id:"hem",  n:"Nhà trong hẻm",    cost:8000000,   inc:9000,   cap:12,  lv:6,  d:"Yên tĩnh, có giàn hoa giấy"},
  {id:"mt",   n:"Nhà mặt tiền",     cost:25000000,  inc:27000,  cap:25,  lv:10, d:"Tầng trệt cho thuê mở tiệm"},
  {id:"vuon", n:"Nhà vườn",         cost:60000000,  inc:62000,  cap:40,  lv:14, d:"Sân rộng, ao cá và vườn cây"},
  {id:"bt",   n:"Biệt thự hồ bơi",  cost:150000000, inc:145000, cap:60,  lv:18, d:"Sang trọng, khách thuê xếp hàng"},
  {id:"cc",   n:"Chung cư mini",    cost:400000000, inc:360000, cap:100, lv:24, d:"Cả tòa căn hộ là của bạn"},
];
const EST_MAX = 8, estLv = i => (S.est&&S.est[EST[i].id])||0, estN = () => EST.filter((e,i)=>estLv(i)>0).length;
const estIncAt = (i,l) => Math.round(EST[i].inc*(1+0.4*(l-1))), estCapAt = (i,l) => Math.round(EST[i].cap*(1+0.2*(l-1)));
const estInc = () => EST.reduce((a,e,i)=>a+(estLv(i)?estIncAt(i,estLv(i)):0),0), estCap = () => EST.reduce((a,e,i)=>a+(estLv(i)?estCapAt(i,estLv(i)):0),0);
const estUp = i => Math.round(EST[i].cost*0.35*Math.pow(estLv(i),1.5)/100000)*100000;
// nhà đang ở: nâng sao
const HST_MAX = 5, hst = () => S.house.st||1, hstMul = () => 1+0.25*(hst()-1), hstUp = () => Math.max(500000,Math.round(HOUSE[S.house.lvl-1].cost*0.5*Math.pow(hst(),1.5)/100000)*100000);
const roomMax = () => ROOM_MAX[S.house.lvl]+3*(hst()-1);
const estIm = (i,l) => { const b=IMG[`en${i+1}b`], a=IMG[`en${i+1}`]; return l>=3&&b&&b.naturalWidth?b:a&&a.naturalWidth?a:IMG["ho"+Math.min(4,2+(i>>1))]; };
const estUrl = (i,l) => estIm(i,l).src;
let htab = 0, hsel = 0;

// ---- Cảnh khu nhà: nhà bán | nhà mình | bãi xe dựng cạnh nhau, mỗi thứ một ô nên không bao giờ chồng lên nhau
const homeSp = () => Math.max(322, Math.min(400,(right()-left()-190)/3)), homeW = () => homeSp()-28, homeX = i => W/2+(i-1)*homeSp(), HOME_Y = SLOT_Y-14;
const homeFit = im => { const q=im.naturalWidth/im.naturalHeight, h=Math.min(335,homeW()/q); return [q*h,h]; };
const shedIm = lv => { const a=IMG["shed"+lv]; return a&&a.naturalWidth?a:null; };
function homeH(i){                                             // chiều cao của từng ô, để đặt bảng tên ngay trên mái
  if(i===0) return homeFit(estIm(hsel,estLv(hsel)||1))[1];
  if(i===1){ const l=S.house.lvl; return l<1?96:homeFit(IMG["ho"+l])[1]; }
  const l=S.lot.lv; return !l?96:shedIm(l)?homeFit(shedIm(l))[1]:272*homeW()/440;
}
function drawHomeZone(){ if(S.lot.lv) lotIm(S.lot.lv);
  const y=HOME_Y, put1=(im,x)=>{ const [w,h]=homeFit(im); shadow(x,y-4,w*0.47,15); drawSpr(im,x,y,h); return w; };
  const ex=homeX(0), ew=put1(estIm(hsel,estLv(hsel)||1),ex); if(!estLv(hsel)) signBoard(ex-ew*0.2,y+30,"BÁN NHÀ",fmt(EST[hsel].cost),null);
  const lv=S.house.lvl, hx=homeX(1); if(!lv) signBoard(hx,y,"ĐẤT BÁN",fmt(HOUSE[0].cost),null); else { const hw=put1(IMG["ho"+lv],hx); if(lv>=2) hdDraw(hx,y,hw,homeFit(IMG["ho"+lv])[1]); if(lv===1) signBoard(hx,y+6,"Đất của "+S.name,"Sẵn sàng xây nhà",null); }
  const x=homeX(2), n=S.lot.lv; if(!n) return signBoard(x,y,"BÃI GIỮ XE","Bấm để mở bãi",null);
  const im=shedIm(n), k=homeW()/440; if(im) put1(im,x); else { shadow(x,y,205*k,14); cx.save(); cx.translate(x,y); cx.scale(k,k); lotShed(cx,n,-185,185,-235,0,true); cx.restore(); }
  const B=[0,2,1,3].slice(0,Math.min(4,1+n)), gap=(homeW()-70)/B.length; B.forEach((q,i)=>{ const p=IMG["p"+q], w=Math.min(PARKW[q]*0.66,gap*1.35), h=w*p.naturalHeight/p.naturalWidth; cx.drawImage(p,x+(i-(B.length-1)/2)*gap-w/2,y-h+3+(i%2)*3,w,h); });
}
function homeClick(p){
  const i=[0,1,2].find(i=>Math.abs(p.x-homeX(i))<homeW()/2&&p.y>HOME_Y-homeH(i)&&p.y<HOME_Y+8); if(i==null) return false;
  if(i===2) S.lot.lv?lotEnter():houseModal(1); else if(i===1&&S.house.lvl>=2) roomEnter(); else houseModal(i?0:2);
  return true;
}
// ---- Bảng tên nhỏ trên mái
let homeKey="";
function renderHome(){
  const p=$("home"), show=S&&zone==="home"&&!visit; p.style.display=show?"block":"none"; if(!show){ homeKey=""; return; }
  const key=[S.house.lvl,Math.floor(S.house.acc/1000),S.deco.nw,S.lot.lv,Math.floor(S.lot.acc/1000),hsel,S.house.st,S.lvl,JSON.stringify(S.est),VW,OX].join(); if(key===homeKey) return; homeKey=key;
  const box=(i,h)=>`<div class="hpl" style="left:${OX+homeX(i)}px;top:${HOME_Y-homeH(i)-12-OY}px;max-width:${homeW()+16}px">${h}</div>`, thu=(q,a)=>a>=1000?`<div class="btn green hth" data-${q}>Thu ${fmt(Math.floor(a/1000)*1000)}</div>`:"";
  const e=EST[hsel], l=estLv(hsel), lk=!l&&S.lvl<e.lv, hv=S.house.lvl, n=S.lot.lv;
  p.innerHTML=box(0,`<div class="hnv"><span class="rb" data-hp="-1">◀</span><div><b>${e.n}</b><small>${l?stars(l,Math.max(5,l)):lk?`Mở bán ở cấp ${e.lv}`:"Đang bán"}</small></div><span class="rb" data-hp="1">▶</span></div><div class="hrow"><div class="btn ${l||lk?"":"green"}" data-hm="2">${l?"Nâng cấp":lk?"Xem nhà":"Mua "+fmt(e.cost)}</div></div>`)
    +box(1,`<b>${hv?"Nhà của "+esc(S.name):"Mảnh đất trống"}</b>${hv>1?`<small>${stars(hst())}</small>`:""}${thu("hc",S.house.acc)}<div class="hrow">${hv>1?`<div class="btn blue" data-hr>Vào nhà</div>`:""}${hv>1?`<div class="btn" data-hd>Trang trí</div>`:""}<div class="btn" data-hm="0">${hv?hv>1?"Nâng cấp":"Xây nhà":"Mua đất"}</div></div>`)
    +box(2,`<b>${n?LOT[n].n:"Bãi giữ xe"}</b>${thu("lc",S.lot.acc)}<div class="hrow">${n?`<div class="btn blue" data-hl>Vào bãi</div>`:""}<div class="btn" data-hm="1">${n?"Nâng cấp":"Mở bãi"}</div></div>`);
  bindHouse(p,renderHome);
}
function houseModal(t){ if(t!=null) htab=t; if(zone!=="home") setZone("home"); openModal("Khu nhà","ui8",houseHtml(),{cls:"w560 hbx"}); bindHouse($("box"),houseModal0); }
const houseModal0 = () => { houseModal(); homeKey=""; renderHome(); };

// ---- Bảng chi tiết, ba mục
const moneyLeft = c => S.money<c?`<small class="hint">Còn thiếu ${fmt(c-S.money)}</small>`:"";
function houseHtml(){
  const ac=Math.floor(S.house.acc/1000)*1000, inc=houseInc(), T=["Nhà của tôi","Bãi giữ xe","Mua nhà"];
  const tabs=`<div class="htabs">${T.map((t,i)=>`<div class="${i===htab?"on":""}" data-ht="${i}">${t}</div>`).join("")}</div>`;
  const rent=inc?`<div class="rent"><div><span>Tiền thuê đang chờ (${fmt(inc)}/phút)</span><b id="hacc">${fmt(ac)}</b></div><div class="btn green" data-hc ${ac<1000?"disabled":""}>Thu tiền</div></div>${bar(S.house.acc/(inc*60))}<small class="hint">Đầy sau 60 phút, nhớ ghé thu nhé.</small>`:"";
  if(htab===1){
    const lv=S.lot.lv, nx=LOT[lv+1], a=Math.floor(S.lot.acc/1000)*1000;
    return tabs+(lv?`<div class="hinfo"><div><span>${LOT[lv].n}</span><b>${LOT[lv].sl} chỗ</b></div><div><span>Tự thu</span><b>${fmt(lotInc())}/phút</b></div></div>
      <div class="rent"><div><span>Tiền giữ xe đang chờ</span><b>${fmt(a)}</b></div><div class="btn green" data-lc ${a<1000?"disabled":""}>Thu tiền</div></div>${bar(S.lot.acc/((lotInc()||1)*LOT_CAP))}
      <div class="hbig"><div class="btn blue" data-hl>Vào bãi</div><div class="btn" data-lm>${S.lot.g?"":"Thuê người, "}nâng cấp</div></div>`:`<p class="hp">Mở bãi giữ xe để có thêm tiền đều đặn. Vào bãi tự tay nhận và trả xe còn được tiền boa.</p>`)
      +(nx?`<div class="upg"><img src="hd/bai${lv+1}.webp"><div><b>${nx.n}</b><small>${nx.d}</small><div class="btn" data-lm>${lv?"Nâng":"Mở bãi"} ${fmt(nx.cost)}</div></div></div>${moneyLeft(nx.cost)}`:`<div class="upg one"><b><img class=ic src=hd/e/trophy.svg> Bãi xe đã xịn nhất rồi!</b></div>`);
  }
  if(htab===2){
    const e=EST[hsel], l=estLv(hsel), c=l?estUp(hsel):e.cost, lock=!l&&S.lvl<e.lv, mx=l>=EST_MAX;
    const ln=(t,f)=>`<div class="dl"><span>${t}</span><b>${f(l||1)}${l&&!mx?` <em>➜ ${f(l+1)}</em>`:""}</b></div>`;
    return tabs+`<div class="ests">${EST.map((q,i)=>{ const v=estLv(i); return `<div class="${i===hsel?"on":""} ${v?"own":S.lvl<q.lv?"lk":""}" data-he="${i}" title="${q.n}"><img src="${estUrl(i,v||1)}">${v?`<i>${v}★</i>`:S.lvl<q.lv?`<i class="lv">Cấp ${q.lv}</i>`:""}</div>`; }).join("")}</div>
      <div class="estd"><div class="eh"><b>${e.n}</b>${l?stars(l,EST_MAX):""}</div><small>${e.d}</small>${ln("Tiền thuê",q=>fmt(estIncAt(hsel,q))+"/phút")}${ln("Kho thêm",q=>"+"+estCapAt(hsel,q)+" chỗ")}
      ${mx?`<div class="btn gray" disabled>Đã nâng tối đa</div>`:`<div class="btn ${l?"":"green"}" data-eb ${lock||S.money<c?"disabled":""}>${lock?`Mở bán ở cấp ${e.lv}`:(l?"Nâng cấp nhà ":"Mua nhà ")+fmt(c)}</div>`}${lock||mx?"":moneyLeft(c)}</div>${rent}`;
  }
  const lv=S.house.lvl, nx=HOUSE[lv], st=hst(), su=lv>=2?hstUp():0;
  return tabs+`<div class="steps">${HOUSE.map((h,i)=>`<div class="${i<lv?"ok":i===lv?"nx":""}"><i>${i<lv?"<img class=ic src=hd/e/check.svg>":i+1}</i><span>${h.n}</span></div>`).join("")}</div>
    <div class="hinfo"><div><span>Kho thêm</span><b>+${houseCap()} chỗ</b></div><div><span>Tiện nghi</span><b>${lv>=2?comfort()+" điểm":"Chưa có"}</b></div></div>
    ${lv>=2?`<div class="rent"><div><span>Nhà ${st} sao, bày được ${roomMax()} món</span>${stars(st)}</div><div class="btn blue" data-hr>Vào nhà${S.deco.nw?" (có đồ mới)":""}</div></div>
      ${st<HST_MAX?`<div class="rent up"><div><span>Nâng sao: tiền thuê nhà này +25%, bày thêm 3 món</span></div><div class="btn" data-hs ${S.money<su?"disabled":""}>${fmt(su)}</div></div>`:""}`:""}
    ${rent}
    ${nx?`<div class="upg"><img src="hd/ho${lv+1}.png"><div><b>${lv?"Bước tiếp: "+nx.n:"Mua mảnh đất đầu tiên"}</b><small>${nx.d}</small><div class="btn" data-hb ${S.money<nx.cost?"disabled":""}>${lv?"Xây nhà ":"Mua đất "}${fmt(nx.cost)}</div></div></div>`:`<div class="upg one"><b><img class=ic src=hd/e/trophy.svg> Nhà đẹp nhất khu phố rồi! Qua mục Mua nhà để sắm thêm.</b></div>`}`;
}
function bindHouse(root,re){
  const on1=(q,f)=>root.querySelectorAll(`[data-${q}]`).forEach(b=>b.onclick=()=>{ if(!b.hasAttribute("disabled")) f(b); }), done=()=>{ re(); hudUpdate(); updateBadges(); save(); };
  on1("ht",b=>{ htab=+b.dataset.ht; sfx("pop"); re(); }); on1("he",b=>{ hsel=+b.dataset.he; sfx("pop"); re(); });
  on1("hp",b=>{ hsel=(hsel+(+b.dataset.hp)+EST.length)%EST.length; sfx("pop"); re(); }); on1("hm",b=>houseModal(+b.dataset.hm));
  on1("hr",()=>{ closeModal(); roomEnter(); }); on1("hd",()=>hdecoModal()); on1("hl",()=>{ closeModal(); lotEnter(); }); on1("lm",()=>lotModal());
  on1("lc",()=>{ lotCollect(); done(); });
  on1("hc",()=>{ const m=Math.floor(S.house.acc/1000)*1000; addMoney(m); S.house.acc-=m; sfx("cash"); const x=homeX(1); coinPop(x,SLOT_Y-200); coinPop(x,SLOT_Y-160); floatText(x,SLOT_Y-250,"+"+fmt(m)); done(); });
  on1("hb",()=>{ const n=HOUSE[S.house.lvl]; if(S.money<n.cost) return; S.money-=n.cost; S.house.lvl++; sfx("build"); flash(); homeParty(); addLog(`Đã ${S.house.lvl===1?"mua đất":"xây "+n.n}`); toast(`${S.house.lvl===1?"Mua đất thành công":"Đã xây xong "+n.n}!`); done(); });
  on1("hs",()=>{ const c=hstUp(); if(S.money<c) return; S.money-=c; S.house.st=hst()+1; sfx("up"); flash("#ffe9a8"); homeParty(); gainXp(60); addLog(`Nhà lên <b>${S.house.st} sao</b>`); toast(`Nhà đã lên ${S.house.st} sao!`); done(); });
  on1("eb",()=>{ const e=EST[hsel], l=estLv(hsel), c=l?estUp(hsel):e.cost; if(S.money<c||l>=EST_MAX||(!l&&S.lvl<e.lv)) return;
    S.money-=c; S.est[e.id]=l+1; sfx(l?"up":"build"); flash(l?"#ffe9a8":"#fff"); homeParty(); gainXp(l?50:120);
    addLog(l?`Nâng <b>${e.n}</b> lên ${l+1} sao`:`Mua <b>${e.n}</b>`); toast(l?`${e.n} lên ${l+1} sao!`:`${e.n} đã là của bạn!`); done(); });
}
function homeParty(){ const x=homeX(htab===2?0:1); for(const dx of [-90,-30,30,90]) coinPop(x+dx,SLOT_Y-170); if(modalOpen()) burst($("box"),26,"","50%","40%"); }

// ---- Trang trí khu nhà: phông nền + đồ trang trí quanh nhà mình (cộng tiện nghi)
const HBG = [{id:"bgst",n:"Phố ven sông",p:0},{id:"hb_bien",n:"Phố biển",p:20000000,lv:12},{id:"hb_que",n:"Làng quê",p:30000000,lv:16},{id:"hb_tet",n:"Phố ngày Tết",p:50000000,lv:20}];
for(const b of HBG) if(b.id!=="bgst") IMG[b.id] = Object.assign(new Image(), {src:`hd/${b.id}.jpg`});
// k: dat (đặt dưới đất bên trái/phải nhà), treo (treo trước nhà). h: cao so với nhà. c: tiện nghi
const HDECO = [
  {id:"mai",n:"Chậu mai vàng",k:"dat",h:0.42,p:3000000,c:12},{id:"dao",n:"Chậu đào hồng",k:"dat",h:0.42,p:3000000,c:12},
  {id:"bonsai",n:"Cây kiểng bonsai",k:"dat",h:0.26,p:5000000,c:15},{id:"hoagiay",n:"Giàn hoa giấy",k:"dat",h:0.5,p:4000000,c:14},
  {id:"nonbo",n:"Hòn non bộ",k:"dat",h:0.34,p:9000000,c:22},{id:"xichdu",n:"Xích đu gỗ",k:"dat",h:0.38,p:7000000,c:18},
  {id:"hopthu",n:"Hộp thư đỏ",k:"dat",h:0.3,p:1500000,c:6},{id:"xedap",n:"Xe đạp giỏ hoa",k:"dat",h:0.28,p:2500000,c:9},
  {id:"denlong2",n:"Cặp đèn lồng",k:"treo",h:0.24,p:2000000,c:8},{id:"dayden",n:"Dây đèn màu",k:"treo",h:0.14,p:2500000,c:10}];
for(const d of HDECO) IMG["hd_"+d.id] = Object.assign(new Image(), {src:`hd/hd/${d.id}.png`});
const HD_POS = {trai:"Bên trái nhà", phai:"Bên phải nhà", treo:"Treo trước nhà"};
const hdOk = id => { const im=IMG[id]||IMG["hd_"+id]; return im&&im.naturalWidth; };
function hdMig(){ S.hd = S.hd || {bg:"bgst", own:{}, put:{}}; return S.hd; }
const hbgKey = () => { const b=S&&S.hd&&S.hd.bg; return b&&b!=="bgst"&&hdOk(b) ? b : "bgst"; };
const hdecoC = () => { const h=S&&S.hd; if(!h) return 0; return Object.values(h.put).reduce((a,id)=>{ const d=HDECO.find(x=>x.id===id); return a+(d?d.c:0); },0) + (h.bg!=="bgst"?10:0); };
// vẽ đồ quanh nhà mình (gọi sau khi vẽ nhà)
function hdDraw(hx, y, w, h){
  const P = (S.hd||{}).put||{};
  for(const pos of ["trai","phai"]){ const d=HDECO.find(x=>x.id===P[pos]), im=d&&IMG["hd_"+d.id]; if(!im||!im.naturalWidth) continue;
    const dh=Math.min(170,h*d.h+40), dw=dh*im.naturalWidth/im.naturalHeight, x=hx+(pos==="trai"?-1:1)*(w*0.5+dw*0.15); shadow(x,y-3,dw*0.42,8); drawSpr(im,x,y+4,dh); }
  const d=HDECO.find(x=>x.id===P.treo), im=d&&IMG["hd_"+d.id];
  if(im&&im.naturalWidth){ const dw=w*(d.id==="dayden"?0.95:0.42), dh=dw*im.naturalHeight/im.naturalWidth; cx.drawImage(im,hx-dw/2,y-h*(d.id==="dayden"?0.62:0.7)-dh*0.25,dw,dh); }
}
let hdTab = 0;
function hdecoModal(){
  const h=hdMig(), T=["Phông nền","Trang trí nhà"];
  const tabs=`<div class="htabs">${T.map((t,i)=>`<div class="${i===hdTab?"on":""}" data-dt="${i}">${t}</div>`).join("")}</div>`;
  let body;
  if(hdTab===0) body=`<div class="hdg">${HBG.filter(b=>b.id==="bgst"||hdOk(b.id)).map(b=>{ const own=!b.p||h.own[b.id], on=hbgKey()===b.id, lk=S.lvl<(b.lv||0);
      return `<div class="hdc ${on?"on":""}"><img src="hd/${b.id}.jpg"><b>${b.n}</b>${on?`<div class="btn gray s" disabled>Đang dùng</div>`:own?`<div class="btn green s" data-bu="${b.id}">Dùng</div>`:`<div class="btn s" data-bb="${b.id}" ${lk||S.money<b.p?"disabled":""}>${lk?`Cấp ${b.lv}`:fmt(b.p)}</div>`}</div>`; }).join("")}</div>
    <div class="note">Phông nền mới cộng 10 điểm tiện nghi (tiền thuê nhà cao hơn). Mua rồi thì đổi qua lại thoải mái.</div>`;
  else body=`<div class="hdpos">${Object.keys(HD_POS).map(pos=>{ const d=HDECO.find(x=>x.id===h.put[pos]); return `<div><small>${HD_POS[pos]}</small>${d?`<img src="hd/hd/${d.id}.png"><b>${d.n}</b><div class="btn gray s" data-hx="${pos}">Cất đi</div>`:`<span class="sil">Trống</span>`}</div>`; }).join("")}</div>
    <div class="hdg four">${HDECO.filter(d=>hdOk("hd_"+d.id)).map(d=>{ const own=h.own[d.id], used=Object.values(h.put).includes(d.id);
      return `<div class="hdc"><img src="hd/hd/${d.id}.png"><b>${d.n}</b><small>Tiện nghi +${d.c}</small>${own?(used?`<div class="btn gray s" disabled>Đang bày</div>`:(d.k==="treo"?`<div class="btn green s" data-hp2="treo|${d.id}">Treo lên</div>`:`<div class="hrow"><div class="btn green s" data-hp2="trai|${d.id}">Trái</div><div class="btn green s" data-hp2="phai|${d.id}">Phải</div></div>`)):`<div class="btn s" data-hb2="${d.id}" ${S.money<d.p?"disabled":""}>${fmt(d.p)}</div>`}</div>`; }).join("")||"<p>Đồ trang trí đang được vẽ, chờ chút nhé.</p>"}</div>`;
  openModal("Trang trí khu nhà","ui8",tabs+body,{cls:"w820"});
  const re=()=>{ save(); homeKey=""; bgKey=""; hudUpdate(); hdecoModal(); };
  on("[data-dt]",b=>{ hdTab=+b.dataset.dt; sfx("pop"); hdecoModal(); });
  on("[data-bu]",b=>{ h.bg=b.dataset.bu; sfx("pop"); re(); });
  on("[data-bb]",b=>{ const B=HBG.find(x=>x.id===b.dataset.bb); if(S.money<B.p) return; S.money-=B.p; h.own[B.id]=1; h.bg=B.id; sfx("build"); toast(`Đã đổi phông nền: ${B.n}!`); re(); });
  on("[data-hb2]",b=>{ const d=HDECO.find(x=>x.id===b.dataset.hb2); if(S.money<d.p) return; S.money-=d.p; h.own[d.id]=1; sfx("buy"); toast(`Đã mua ${d.n}, chọn chỗ bày nhé`); re(); });
  on("[data-hp2]",b=>{ const [pos,id]=b.dataset.hp2.split("|"); h.put[pos]=id; sfx("build"); re(); });
  on("[data-hx]",b=>{ delete h.put[b.dataset.hx]; sfx("pop"); re(); });
}

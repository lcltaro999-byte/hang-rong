"use strict";
// ================= LÒ RÈN: PHÂN HỦY, RÈN VŨ KHÍ, KHẢM NGỌC =================
// Đá mài (S.mat.da): phân hủy đồ trang trí, dùng rèn vũ khí. Bụi ngọc (S.mat.bn): phân hủy vũ khí, quần áo, dùng khảm ngọc vào quần áo.
const GEM = {do:{n:"Hồng ngọc",k:"khoe",c:"#ff4d5e"}, lam:{n:"Lam ngọc",k:"khon",c:"#3fa2ff"}, luc:{n:"Lục bảo",k:"dep",c:"#3fd06a"}, vang:{n:"Hoàng ngọc",k:"all",c:"#ffc933"}};
const GEM_V = [0,3,7,12], GEM_VA = [0,1,3,5], GEM_COST = [0,6,18,45], GEM_MAX = 3, WP_FORGE = 10;
const CR_NM = {dep:"Đẹp", khon:"Khôn", khoe:"Khỏe"};
const crIc = k => `<img class="cric" src="hd/cr/${k}.png">`;
function crMig(s){ s.mat = s.mat || {da:0, bn:0}; s.gem = s.gem || {}; }
const gemSlots = (n,p) => SETS[n].r>=3 ? 3 : 2;
const gemsOf = key => S.gem[key] || [];
function gemB(k){                                                     // cộng chỉ số từ ngọc trên đồ đang mặc
  if(!S||!S.gem||!S.wear) return 0; let t=0;
  for(const p of PARTK){ const n=S.wear[p]; if(!n) continue; for(const g of gemsOf(wkey(n,p))){ if(!g) continue; const G=GEM[g.c]; if(G.k===k) t+=GEM_V[g.l]; else if(G.k==="all") t+=GEM_VA[g.l]; } }
  return t;
}
const gemTxt = g => { const G=GEM[g.c]; return G.k==="all" ? `mọi chỉ số +${GEM_VA[g.l]}` : `${CR_NM[G.k]} +${GEM_V[g.l]}`; };
// ---- Phân hủy
const decoYield = d => Math.max(2, Math.round(d.c*1.5 + (d.p||0)/250000));
const wpYield = n => ({bn:[0,4,10,24,50][WPN[n].r]*wpLv(n), da:3*wpLv(n)});
const clYield = (n,p) => ({bn:(SETS[n].r+1)*3*wlv(n,p) + gemsOf(wkey(n,p)).reduce((a,g)=>a+(g?Math.floor(GEM_COST[g.l]/2):0),0)});
function crBreakList(){
  const L=[];
  for(const d of DECO) if(!d.a && freeOf(d.id)>0) L.push({t:"d", id:d.id, n:d.n, img:decoImg(d.id), cnt:freeOf(d.id), y:{da:decoYield(d)}, c:"#c98a4c"});
  for(const i in S.wp.own){ const n=+i; if(S.wp.on===n||!wpLv(n)) continue; L.push({t:"w", id:n, n:WPN[n].n, img:`hd/wp/${n}.png`, lv:wpLv(n), y:wpYield(n), c:WP_COL[WPN[n].r]}); }
  for(const n of SDESC) for(const p of PARTK){ if(!wlv(n,p)||S.wear[p]===n) continue; L.push({t:"c", id:n+p, n:SETS[n][p][S.sex], img:`hd/oi_${S.sex}${n}_${p}.png`, lv:wlv(n,p), y:clYield(n,p), c:SETS[n].c}); }
  return L;
}
function crBreak(o){
  if(o.t==="d"){ S.deco.own[o.id]--; if(!S.deco.own[o.id]) delete S.deco.own[o.id]; }
  else if(o.t==="w"){ delete S.wp.own[o.id]; }
  else { delete S.wlv[o.id]; delete S.gem[o.id]; }
  S.mat.da+=o.y.da||0; S.mat.bn+=o.y.bn||0; sfx("cash");
  toast(`Phân hủy ${o.n}: ${o.y.da?`+${o.y.da} đá mài `:""}${o.y.bn?`+${o.y.bn} bụi ngọc`:""}`);
  save(); hudUpdate();
}
// ---- Rèn vũ khí
const forgeCost = n => { const l=wpLv(n), r=WPN[n].r; return {da:Math.round((6+l*l*3)*(0.5+r*0.5)), m:50000*l*l*r}; };
function crForge(n){ const c=forgeCost(n), l=wpLv(n); if(l>=WP_FORGE) return; if(S.mat.da<c.da) return toast(`Còn thiếu ${c.da-S.mat.da} đá mài, phân hủy đồ trang trí để có thêm`); if(S.money<c.m) return toast(`Còn thiếu ${fmt(c.m-S.money)}`);
  const a=power(); S.mat.da-=c.da; S.money-=c.m; S.wp.own[n]=l+1; sfx("up"); toast(`${WPN[n].n} lên cấp ${l+1}, sức mạnh +${power()-a}`); save(); hudUpdate(); }
// ---- Khảm ngọc
let crTab=0, crSel=null, crGem="do";
function crGemSet(key, i, c){
  const a=gemsOf(key).slice(), cur=a[i], same=cur&&cur.c===c, l=same?cur.l+1:1; if(same&&cur.l>=GEM_MAX) return;
  const cost=GEM_COST[l]-(same?GEM_COST[cur.l]:0); if(S.mat.bn<cost) return toast(`Còn thiếu ${cost-S.mat.bn} bụi ngọc, phân hủy vũ khí hoặc quần áo thừa để có thêm`);
  const pw=power(); S.mat.bn-=cost; a[i]={c,l}; S.gem[key]=a; sfx(same?"up":"buy"); toast(`${same?"Nâng":"Khảm"} ${GEM[c].n} cấp ${l} · sức mạnh ${power()-pw>=0?"+":""}${power()-pw}`); save(); hudUpdate();
}
function crafModal(tab){
  if(tab!=null) crTab=tab; crMig(S);
  const head=`<div class="crhd"><span>${crIc("da")}<b>${S.mat.da}</b> đá mài</span><span>${crIc("bn")}<b>${S.mat.bn}</b> bụi ngọc</span><span><img class=ic src=hd/e/bolt.svg> Sức mạnh <b>${power().toLocaleString("vi-VN")}</b></span></div>
    <div class="cats crtabs">${["Phân hủy","Rèn vũ khí","Khảm ngọc"].map((t,i)=>`<div class="${i===crTab?"on":""}" data-ct="${i}">${t}</div>`).join("")}</div>`;
  let body="";
  if(crTab===0){ const L=crBreakList();
    body=`<div class="note">Đồ trang trí thừa (chưa bày) ra <b>đá mài</b> để rèn vũ khí. Vũ khí, quần áo không dùng ra <b>bụi ngọc</b> để khảm ngọc. Đồ đang bày, đang cầm, đang mặc và đồ thành tựu không phân hủy được.</div>
      <div class="crgrid">${L.length?L.map((o,i)=>`<div class="crc" style="--gc:${o.c}"><img src="${o.img}"><b>${o.n}</b><small>${o.t==="d"?`Còn thừa ${o.cnt}`:`Cấp ${o.lv}`}</small><span>${o.y.da?`${crIc("da")}+${o.y.da} `:""}${o.y.bn?`${crIc("bn")}+${o.y.bn}`:""}</span><div class="btn s red" data-br="${i}">Phân hủy</div></div>`).join(""):`<div class="crempty">Chưa có đồ thừa. Mua thêm đồ trang trí hoặc mở hòm quà nhé.</div>`}</div>`;
    openModal("Lò rèn","cr/lo.png",head+body,{cls:"w960"});
    on("[data-br]",b=>{ const o=L[+b.dataset.br]; if(o.t!=="d"&&!b.dataset.sure){ b.dataset.sure=1; b.textContent="Chắc chưa?"; return; } crBreak(o); crafModal(); });
  } else if(crTab===1){ const own=WPN.map((w,i)=>w&&wpLv(i)?i:0).filter(Boolean);
    body=`<div class="note">Hòm quà chỉ nâng vũ khí tới cấp ${WP_MAX}. Rèn bằng đá mài để lên tới cấp <b>${WP_FORGE}</b>.</div><div class="crgrid">${own.length?own.map(n=>{ const w=WPN[n], l=wpLv(n), c=forgeCost(n), top=l>=WP_FORGE;
      return `<div class="crc ${S.wp.on===n?"on":""}" style="--gc:${WP_COL[w.r]}"><em>Cấp ${l}</em><img src="hd/wp/${n}.png"><b>${w.n}</b><small>${wpStat(n)}</small>${top?`<div class="btn s gray" disabled>Tối đa</div>`:`<span>${crIc("da")}${c.da} · ${fmt(c.m)}</span><div class="btn s" data-fg="${n}" ${S.mat.da<c.da||S.money<c.m?"disabled":""}>Rèn lên ${l+1}</div>`}</div>`; }).join(""):`<div class="crempty">Chưa có vũ khí nào. Mở hòm quà để nhận vũ khí.</div>`}</div>`;
    openModal("Lò rèn","cr/lo.png",head+body,{cls:"w960"});
    on("[data-fg]",b=>{ crForge(+b.dataset.fg); crafModal(); });
  } else {
    const worn=PARTK.filter(p=>S.wear[p]); if(!crSel||!S.wear[crSel]) crSel=worn[0]||null;
    const n=crSel&&S.wear[crSel], key=n&&wkey(n,crSel), gs=n?gemsOf(key):[];
    body=`<div class="note">Khảm ngọc vào đồ <b>đang mặc</b>. Khảm lại cùng màu để nâng cấp ngọc (tối đa ${GEM_MAX}), khảm màu khác sẽ thay viên cũ. Đồ Sử thi trở lên có 3 lỗ.</div>
      ${!n?`<div class="crempty">Bạn chưa mặc món đồ nào.</div>`:`<div class="crgem"><div class="crw">${worn.map(p=>{ const m=S.wear[p], k=wkey(m,p); return `<div class="crit ${p===crSel?"on":""}" style="--gc:${SETS[m].c}" data-cp="${p}"><img src="hd/oi_${S.sex}${m}_${p}.png"><b>${SETS[m][p][S.sex]}</b><span>${Array.from({length:gemSlots(m,p)},(_,i)=>{ const g=gemsOf(k)[i]; return g?`<img class="gs" src="hd/cr/${g.c}.png" title="${GEM[g.c].n} ${g.l}">`:`<i class="gs0"></i>`; }).join("")}</span></div>`; }).join("")}</div>
      <div class="crr"><div class="crpick">${Object.keys(GEM).map(c=>`<div class="${c===crGem?"on":""}" style="--gc:${GEM[c].c}" data-gc="${c}"><img src="hd/cr/${c}.png"><b>${GEM[c].n}</b><small>${GEM[c].k==="all"?"Mọi chỉ số":CR_NM[GEM[c].k]}</small></div>`).join("")}</div>
        <div class="crsock">${Array.from({length:gemSlots(n,crSel)},(_,i)=>{ const g=gs[i], same=g&&g.c===crGem, nl=same?g.l+1:1, cost=GEM_COST[nl]-(same?GEM_COST[g.l]:0), top=same&&g.l>=GEM_MAX;
          return `<div class="sock" style="--gc:${g?GEM[g.c].c:"#d9c7a3"}">${g?`<img src="hd/cr/${g.c}.png"><b>${GEM[g.c].n} cấp ${g.l}</b><small>${gemTxt(g)}</small>`:`<i class="gs0 big"></i><b>Lỗ trống ${i+1}</b><small>Chưa khảm</small>`}
            ${top?`<div class="btn s gray" disabled>Tối đa</div>`:`<div class="btn s ${same?"":"green"}" data-gs="${i}" ${S.mat.bn<cost?"disabled":""}>${same?"Nâng":"Khảm"} ${GEM[crGem].n} ${nl}<br><small>${crIc("bn")}${cost}</small></div>`}</div>`; }).join("")}</div></div></div>`}`;
    openModal("Lò rèn","cr/lo.png",head+body,{cls:"w960"});
    on("[data-cp]",b=>{ crSel=b.dataset.cp; sfx("pop"); crafModal(); }); on("[data-gc]",b=>{ crGem=b.dataset.gc; sfx("pop"); crafModal(); });
    on("[data-gs]",b=>{ const i=+b.dataset.gs, g=gs[i]; if(g&&g.c!==crGem&&!b.dataset.sure){ b.dataset.sure=1; b.innerHTML="Thay viên cũ?<br><small>Mất ngọc cũ</small>"; return; } crGemSet(key,i,crGem); crafModal(); });
  }
  on("[data-ct]",b=>{ crTab=+b.dataset.ct; sfx("pop"); crafModal(); });
}

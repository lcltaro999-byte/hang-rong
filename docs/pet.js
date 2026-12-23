"use strict";
// ================= THÚ CƯNG ĐI THEO =================
// ear: tai, tail: đuôi, sn: mõm; b: màu thân, d: màu đậm, l: màu nhạt (bụng, mõm)
const PETS = [
  {id:"miu",  n:"Mèo trắng",  p:200000,  ear:"cat",  tail:"cat",  b:"#ffffff", d:"#d9d4de", l:"#ffffff", i:"#ffb3c4", eye:"#3aa0d8", sk:"nhat", d1:"Tiền rơi nhặt được nhiều hơn", v:l=>40+l*16, u:"%", say:["Meo!","Méo meo","Grừ grừ"]},
  {id:"vang", n:"Chó vàng",   p:800000,  ear:"flop", tail:"curl", b:"#e8a94f", d:"#b9742a", l:"#fff0d0", i:"#a5622c", eye:"#4a2a12", sk:"trom", d1:"Đuổi kẻ trộm, đỡ bị mất tiền", v:l=>25+l*6, u:"%", say:["Gâu!","Gâu gâu!","Ẳng ẳng"]},
  {id:"muop", n:"Mèo mướp",   p:1200000, ear:"cat",  tail:"cat",  b:"#f2a65a", d:"#c86f2a", l:"#fff1dc", i:"#ffb3a0", eye:"#4f9a3a", str:1, sk:"khach", d1:"Kéo thêm khách ghé quầy", v:l=>3+l, u:"%", say:["Meo!","Meo meo","Ngoao"]},
  {id:"tho",  n:"Thỏ bông",   p:2000000, ear:"tho",  tail:"tho",  b:"#f4e9e4", d:"#cdb8ae", l:"#ffffff", i:"#ffb8c8", eye:"#c2385a", sk:"kn", d1:"Nhận thêm kinh nghiệm", v:l=>5+l*2, u:"%", say:["Chụt chụt","Nhảy nhảy!"]},
  {id:"corgi",n:"Corgi mông to", p:3500000, ear:"big", tail:"tho", b:"#e99a45", d:"#b5671f", l:"#ffffff", i:"#ffc9b0", eye:"#4a2a12", blaze:1, sk:"gia", d1:"Dễ thương quá nên bán được giá hơn", v:l=>1+l*0.5, u:"%", say:["Gâu!","Hộc hộc","Ngoáy mông"]},
  {id:"heo",  n:"Heo đất hồng", p:6000000, ear:"heo", tail:"heo", b:"#ffb0c4", d:"#e47d99", l:"#ffd3de", i:"#e47d99", eye:"#4a2a12", pig:1, sk:"thue", d1:"Tăng tiền thuê nhà và bãi xe", v:l=>5+l*2, u:"%", say:["Ụt ịt","Ịt ịt!"]},
];
const PET_MAX = 10, petOf = id => PETS.find(p=>p.id===id), petNeed = l => 40*l;
// ---- kỹ năng thứ hai (mở ở cấp 5, bằng nửa sức kỹ năng chính của loài có kỹ năng đó) và đồ cho thú
const SKILL2N = {khach:"Kéo thêm khách", kn:"Thêm kinh nghiệm", nhat:"Nhặt tiền rơi nhiều hơn", thue:"Tăng tiền thuê nhà, bãi xe", trom:"Đuổi kẻ trộm", gia:"Bán được giá hơn"};
const SK2 = {miu:"khach", vang:"kn", muop:"nhat", tho:"thue", corgi:"trom", heo:"gia"}, SK2_LV = 5;
const PACC = [null,
  {n:"Nơ hồng", p:2e6, b:10}, {n:"Khăn quàng đỏ", p:1e7, b:20}, {n:"Nón lá mini", p:4e7, b:30},
  {n:"Kính râm", p:1.5e8, b:45}, {n:"Áo len", p:5e8, b:60}, {n:"Vương miện vàng", p:2e9, b:80}, {n:"Mũ lân", p:0, b:35, lx:120}];
const paOf = id => { const a=S.pa&&S.pa.on&&S.pa.on[id]; return a&&PACC[a]?a:0; };
const paB = id => paOf(id) ? PACC[paOf(id)].b/100 : 0;
const skOwner = sk => PETS.find(x=>x.sk===sk);
const petSkV = (id, sk, l) => { const P=petOf(id); let v=0; if(P.sk===sk) v+=P.v(l); if(l>=SK2_LV && SK2[id]===sk) v+=skOwner(sk).v(l)*0.5; return v*(1+paB(id)); };
const petB = sk => { const q=S.pet&&S.pets[S.pet]; return q && q.f>10 && !q.w ? petSkV(S.pet,sk,q.l)/100 : 0; };
const petAtk = () => { const q=S&&S.pet&&S.pets[S.pet]; return q && q.f>10 && !q.w ? (3+q.l*1.2)*(1+paB(S.pet))/100 : 0; };   // cùng đánh trùm
// ---- đi dạo tìm quà
const WALK_MS = 30*60000, WALK_FOOD = 25;
const walkDone = q => q && q.w && Date.now()>=q.w;
const walkReady = () => Object.values(S.pets||{}).some(walkDone);
function walkGo(id){ const q=S.pets[id]; if(!q||q.w||q.f<WALK_FOOD+5) return; q.f-=WALK_FOOD; q.w=Date.now()+WALK_MS; if(S.pet===id){ S.pet=null; petReset(); } sfx("pop"); save(); }
function walkTake(id){ const q=S.pets[id]; if(!walkDone(q)) return null; delete q.w; const l=q.l, R=Math.random;
  const r={m:rwd(Math.round(150000*l/1000)*1000, 3+l*0.3), da:2+Math.floor(R()*(l+1)), bn:1+Math.floor(R()*(l/2+1)), ch:R()<(l>=5?0.12:0)?2:R()<0.3?1:0};
  addMoney(r.m); crMig(S); S.mat.da+=r.da; S.mat.bn+=r.bn; if(r.ch) S.chest[r.ch]++;
  const old=S.pet; S.pet=id; petExp(20); S.pet=old; sfx("cash"); addLog(`<b>${q.n}</b> đi dạo về, mang theo ${fmt(r.m)}`); save(); return r; }
let pet = null, drops = [], dropT = 12;

// ---- Vẽ thú: chân tại (0,0), mặt quay phải. Hình vẽ tay, dáng đi 8 khung xếp hàng ngang
const PT = 0.3;
function petDraw(c, P, o){
  const T=o.t||0, run=o.pose==="run", im=IMG[`pt_${P.id}_${run?"walk":o.pose}`]; if(!im||!im.naturalWidth) return;
  const n=run?8:1, w=im.naturalWidth/n, h=im.naturalHeight, k=run?Math.floor(o.ph/(Math.PI*2)*8)%8:0, hop=P.ear==="tho"&&run?Math.abs(Math.sin(o.ph/2))*7:run?Math.abs(Math.sin(o.ph))*1.6:0;
  const br=run?1:1+Math.sin(T*(o.pose==="sleep"?1.5:2.4))*(o.pose==="sleep"?0.022:0.014), jump=o.happy&&!run?Math.abs(Math.sin(T*7))*8:0;
  c.save(); c.translate(0,-hop-jump); c.rotate(run?Math.sin(o.ph)*0.025:(o.tilt||0)*0.5); c.scale(PT/Math.sqrt(br),PT*br); c.drawImage(im,k*w,0,w,h,-w/2,-h+(run?6:0),w,h); c.restore();
}
const petUrl = (id, pose="sit") => `hd/pt/${id}_${pose}.png`;

// ---- Đi theo chủ, nhặt tiền rơi
function petReset(){ drops=[]; dropT=rnd(8,16); if(S.pet&&S.pets[S.pet]&&S.pets[S.pet].w) S.pet=null; pet = S.pet ? {x:player.x-70, y:player.y+4, vx:0, vy:0, face:1, ph:0, idle:0, happy:0, say:null, sayT:0, go:null} : null; }
const dropZone = () => !visit && (zone==="kp"||zone==="market"||zone==="home"||zone==="lot");
function petStep(dt){
  if(dropZone()){ dropT-=dt; if(dropT<=0 && drops.length<3){ dropT=rnd(22,42); const y=zone==="lot"?rnd(785,822):rnd(WALK_Y0+45,WALK_Y1); drops.push({x:rnd(left()+170,right()-170), y, v:Math.round((1500+S.lvl*600)*rnd(0.7,1.4)/500)*500, t:0, r:rnd(0,6)}); } tetDrops(dt); }
  for(const d of drops){ d.t+=dt; if(Math.abs(d.x-player.x)<36 && Math.abs(d.y-player.y)<24) dropTake(d,false); }
  drops=drops.filter(d=>!d.got&&d.t<60);
  if(!pet) return; const q=S.pets[S.pet]; q.f=Math.max(0,q.f-dt/45);
  pet.happy=Math.max(0,pet.happy-dt); pet.sayT-=dt; if(pet.sayT<=0){ pet.say=null; if(Math.random()<dt*0.035){ pet.say=q.f<15?"Đói quá!":pick(petOf(S.pet).say); pet.sayT=1.8; } }
  const nest = zone==="room" && S.deco.put.find(p=>p.i==="opet"), d0=q.f>5 && drops.find(d=>d.t>1.2);
  let tx=player.x-(player.face<0?-1:1)*(riding()?112:66), ty=player.y+5, near=26, sp=Math.max(150, Math.hypot(player.vx,player.vy)*1.12);
  if(nest && !redit && Math.abs(player.vx)<6){ tx=clampX(nest.x); ty=nest.y-19; near=4; sp=120; }
  if(d0){ tx=d0.x; ty=d0.y; near=6; sp=230; }
  const dx=tx-pet.x, dy=ty-pet.y, d=Math.hypot(dx,dy), go=d>(pet.mv?near:near+26), v=go?Math.min(sp,d*3.2+24):0, k=Math.min(1,dt*8);
  pet.mv=go; pet.vx+=((d?dx/d*v:0)-pet.vx)*k; pet.vy+=((d?dy/d*v:0)-pet.vy)*k; pet.x+=pet.vx*dt; pet.y+=pet.vy*dt;
  const V=Math.hypot(pet.vx,pet.vy); if(V>14){ pet.ph+=V*dt*0.085; pet.idle=0; if(Math.abs(pet.vx)>10) pet.face=pet.vx<0?-1:1; } else { pet.idle+=dt; if(pet.idle>0.6&&pet.idle<0.7&&!nest) pet.face=player.x<pet.x?-1:1; }
  pet.run=V>14; pet.nest=nest&&d<14;
  if(d0&&d<16) dropTake(d0,true);
}
function dropTake(d, byPet){ if(d.got) return; d.got=1; if(d.lx) return tetTake(d,byPet); const m=Math.round(d.v*(byPet?1+petB("nhat"):1)/500)*500; addMoney(m); sfx("coin"); coinPop(d.x,d.y-10); floatText(d.x,d.y-34,"+"+fmt(m)); if(byPet){ pet.happy=1.4; petExp(3); } }
function petExp(n){ const q=S.pets[S.pet]; if(!q||q.l>=PET_MAX) return; q.x+=n; while(q.l<PET_MAX&&q.x>=petNeed(q.l)){ q.x-=petNeed(q.l); q.l++; sfx("lvl"); toast(`${q.n} lên cấp ${q.l}!`); } if(q.l>=PET_MAX) q.x=0; }
function petDrawWorld(){
  if(!pet) return; const P=petOf(S.pet), pose=pet.run?"run":pet.nest?"sleep":pet.idle>14&&!pet.happy?"sleep":"sit", s=0.98; shadow(pet.x,pet.y-1,pose==="sit"?27:36,6);
  cx.save(); cx.translate(pet.x,pet.y); cx.scale(pet.face*s,s); petDraw(cx,P,{pose,ph:pet.ph,t:S.t,happy:pet.happy>0,tilt:pose==="sit"?Math.sin(S.t*0.7)*0.07:0}); cx.restore();
  if(pose==="sleep"){ cx.textAlign="center"; for(let i=0;i<2;i++){ const a=(S.t*0.5+i*0.5)%1; cx.globalAlpha=1-a; cx.font=`800 ${12+a*9}px ${FONT}`; cx.lineWidth=4; cx.strokeStyle="#3a1c08"; cx.strokeText("z",pet.x+pet.face*(26+a*14),pet.y-34-a*26); cx.fillStyle="#cfe8ff"; cx.fillText("z",pet.x+pet.face*(26+a*14),pet.y-34-a*26); } cx.globalAlpha=1; }
  if(pet.happy>0) for(let i=0;i<3;i++){ const a=(S.t*0.9+i/3)%1, x=pet.x+(i-1)*17+Math.sin(a*6+i)*4, y=pet.y-76-a*28, r=5.5*(1-a*0.4); cx.globalAlpha=1-a; cx.fillStyle="#ff5f86"; cx.strokeStyle="#fff"; cx.lineWidth=1.6; cx.beginPath(); cx.moveTo(x,y+r); cx.bezierCurveTo(x-r*2,y-r*0.4,x-r*0.8,y-r*1.6,x,y-r*0.5); cx.bezierCurveTo(x+r*0.8,y-r*1.6,x+r*2,y-r*0.4,x,y+r); cx.fill(); cx.stroke(); cx.globalAlpha=1; }
  if(pet.say) bubble(pet.x, pet.y-92, pet.say);
}
function dropDraw(d){ if(d.lx) return tetDropDraw(d); const b=Math.abs(Math.sin(S.t*2.6+d.r))*5, p=Math.min(1,d.t*3); shadow(d.x,d.y,13,4); cx.save(); cx.translate(d.x,d.y-13-b-(1-p)*60); cx.globalAlpha=d.t>52?0.4+0.4*Math.sin(S.t*12):1; cx.fillStyle="#ffcf3f"; cx.strokeStyle="#8a4f0a"; cx.lineWidth=3; cx.scale(0.45+0.55*Math.abs(Math.cos(S.t*2+d.r)),1); cx.beginPath(); cx.arc(0,0,12,0,7); cx.fill(); cx.stroke(); cx.fillStyle="#fff0a8"; cx.beginPath(); cx.arc(0,0,6.5,0,7); cx.fill(); cx.restore(); }
function petItems(items){ for(const d of drops) items.push({y:d.y,f:()=>dropDraw(d)}); if(pet) items.push({y:pet.nest?pet.y+40:pet.y,f:petDrawWorld}); }
const petHit = p => pet && Math.abs(p.x-pet.x)<36 && p.y>pet.y-78 && p.y<pet.y+6;

// ---- Bảng thú cưng
let psel = null;
function petStroke(){ const w=Math.ceil((( S.petT||0)+120000-Date.now())/1000); if(pet) pet.happy=2; sfx("pop"); if(w>0) return false; S.petT=Date.now(); petExp(6); return true; }
function petModal(){
  S.pa=S.pa||{own:[],on:{}};
  if(!psel) psel=S.pet||"miu"; const P=petOf(psel), q=S.pets[psel], on1=S.pet===psel, l=q?q.l:1, w=Math.ceil(((S.petT||0)+120000-Date.now())/1000);
  const M=petModal; if($("box").dataset.t!=="Thú cưng"){ M.t="cs"; M.r=0; } if(!q&&M.t==="cs") M.t="kn"; else if(q&&M.n) M.t="cs"; M.n=!q;
  const so=x=>String(x).replace(".",","), IC=n=>`<img class=ic src=hd/e/${n}.svg>`, hun=q&&q.f<=10;
  const act=(id,ic,t,s,dis)=>`<div class="pact" id="${id}" ${dis?"disabled":""}><img src="${ic}"><b>${t}</b><small>${s}</small></div>`;
  const skr=(ic,t,s,v,off)=>`<div class="pkn ${off?"off":""}">${IC(ic)}<div><b>${t}</b><small>${s}</small></div><em>${v}</em></div>`;
  const pane=M.t==="cs"?`<div class="pas">${act("pf1","hd/i1.png","Cho ăn",fmt(10000),q.f>=99||S.money<10000)}${act("pf2","hd/i12.png","Bữa ngon",fmt(50000),q.f>=99||S.money<50000)}${act("ps","hd/e/dep.svg","Vuốt ve",!on1?"Dắt theo mới vuốt được":w>0?`Chờ ${w} giây`:"Thêm kinh nghiệm",!on1||w>0)}</div>
      <div class="pex"><img src="hd/ch1.png"><div class="pxb"><b>Đi dạo tìm quà</b><small>${q.w?(walkDone(q)?"Bé đã về, có quà nè!":`Đang đi dạo, về sau ${Math.ceil((q.w-Date.now())/60000)} phút`):`30 phút, tốn ${WALK_FOOD}% no bụng. Mang về tiền, đá mài, bụi ngọc, có khi cả hòm quà`}</small></div>${q.w?`<div class="btn ${walkDone(q)?"green":"gray"}" id="pwt" ${walkDone(q)?"":"disabled"}>Nhận quà</div>`:`<div class="btn blue" id="pwk" ${q.f<WALK_FOOD+5?"disabled":""}>Cho đi dạo</div>`}</div>`
    :M.t==="kn"?skr("star",P.d1,l<PET_MAX?`Lên cấp ${l+1}: +${so(P.v(l+1))}${P.u}`:"Đã cao nhất",`+${so(P.v(l))}${P.u}`)+skr("spark",SKILL2N[SK2[psel]],l>=SK2_LV?"Kỹ năng thứ hai":`Mở khi bé đạt cấp ${SK2_LV}`,l>=SK2_LV?`+${so(+(skOwner(SK2[psel]).v(l)*0.5*(1+paB(psel))).toFixed(1))}%`:IC("lock"),l<SK2_LV)+skr("bolt","Cùng đánh trùm",on1&&q&&!q.w?"Bé đang đi theo, đánh phụ bạn":"Dắt bé đi theo để bé đánh phụ",on1&&q&&!q.w?`+${so((petAtk()*100).toFixed(1))}%`:"",!(on1&&q&&!q.w))
    :`<div class="paccs">${PACC.map((x,i)=>{ if(!x) return ""; const own=S.pa.own.includes(i), wr=Object.keys(S.pa.on).find(k=>S.pa.on[k]===i), me=paOf(psel)===i;
        return `<div class="pa ${me?"on":""} ${own?"":"no"}" data-pa="${i}" title="${x.n}"><img src="hd/pa/${i}.png"><b>${x.n}</b><small>Kỹ năng +${x.b}%</small><em>${me?"Đang mặc":own?(wr?"Bé "+esc(S.pets[wr]?S.pets[wr].n:"")+" mặc":"Mặc vào"):x.lx?"Chợ Tết":fmt(x.p)}</em></div>`; }).join("")}</div>`;
  openModal("Thú cưng","mpet",`<div class="xs"><div class="xl pl2">${PETS.map(x=>{ const o=S.pets[x.id]; return `<div class="xt ${x.id===psel?"sel":""} ${o?"":"no"}" data-p="${x.id}"><div><img src="${petUrl(x.id)}"></div><b>${o?esc(o.n):x.n}</b>${o?(S.pet===x.id?`<small class="use">Đi theo</small>`:`<small>${o.w?(walkDone(o)?"Có quà!":"Đi dạo"):"Cấp "+o.l}</small>`):`<small class="${S.money<x.p?"":"ok"}">${fmt(x.p)}</small>`}</div>`; }).join("")}</div>
    <div class="xr pr2"><div class="ptop"><div class="pstage"><img class="${on1?"bob":""}" src="${petUrl(psel)}"></div><div class="pin">
      ${q&&M.r?`<div class="prn"><input id="pn" maxlength="12" value="${q.n.replace(/["<>&]/g,"")}"><div class="btn green s" id="pnb">Lưu tên</div></div>`:`<div class="pnm"><b>${q?esc(q.n):P.n}</b>${q?`<div class="btn gray s" id="prn">Đổi tên</div>`:""}</div>`}
      ${q?`<div class="pb"><span>Cấp ${q.l}/${PET_MAX}</span>${bar(q.l>=PET_MAX?1:q.x/petNeed(q.l),"or")}<b>${q.l>=PET_MAX?"Tối đa":Math.floor(q.x)+"/"+petNeed(q.l)}</b></div><div class="pb"><span>No bụng</span>${bar(q.f/100)}<b>${Math.round(q.f)}%</b></div>${hun?`<small class="warn">Đói quá, bé chưa giúp được gì!</small>`:""}
      <div class="btn big ${on1?"gray":"green"}" id="pg" ${q.w?"disabled":""}>${q.w?"Đang đi dạo":on1?"Cho ở nhà":"Dắt đi theo"}</div>`
      :`<p>Rước về, bé sẽ đi theo bạn khắp phố và nhặt tiền rơi.</p><div class="btn green big" id="pbuy" ${S.money<P.p?"disabled":""}>Rước về ${fmt(P.p)}</div>`}</div></div>
      <div class="cats">${[["cs","Chăm sóc"],["kn","Kỹ năng"],["do","Đồ mặc"]].filter(a=>q||a[0]!=="cs").map(([k,t])=>`<div class="${M.t===k?"on":""}" data-tab="${k}">${t}</div>`).join("")}</div><div class="ppane">${pane}</div></div></div>`,{cls:"w960"});
  on("[data-tab]",b=>{ M.t=b.dataset.tab; sfx("pop"); petModal(); }); on("#prn",()=>{ M.r=1; petModal(); });
  on("[data-p]",b=>{ psel=b.dataset.p; M.r=0; sfx("pop"); petModal(); });
  on("#pbuy",()=>{ S.money-=P.p; S.pets[psel]={l:1,x:0,f:80,n:P.n}; S.pet=psel; petReset(); if(pet) pet.happy=3; sfx("lvl"); save(); petModal(); burst($("box"),26,"","65%","40%"); toast(`${P.n} đã về với bạn!`); });
  const feed=(m,f,x)=>{ S.money-=m; q.f=Math.min(100,q.f+f); const old=S.pet; S.pet=psel; petExp(x); S.pet=old; if(pet&&on1) pet.happy=2; sfx("buy"); save(); petModal(); };
  on("#pf1",()=>feed(10000,30,8)); on("#pf2",()=>feed(50000,70,30)); on("#ps",()=>{ petStroke(); save(); petModal(); });
  on("#pg",()=>{ S.pet=on1?null:psel; petReset(); sfx("pop"); save(); petModal(); });
  on("#pwk",()=>{ walkGo(psel); petModal(); updateBadges(); });
  on("#pwt",()=>{ const r=walkTake(psel); if(!r) return; petModal(); updateBadges(); burst($("box"),22,"","65%","40%"); toast(`+${fmt(r.m)}, +${r.da} đá mài, +${r.bn} bụi ngọc${r.ch?", +1 "+CHEST[r.ch].n:""}`); });
  on("[data-pa]",b=>{ const i=+b.dataset.pa, x=PACC[i]; if(!q) return toast("Rước bé về trước đã nhé!");
    if(!S.pa.own.includes(i)){ if(x.lx) return toast("Đổi bằng lì xì ở Chợ Tết 2027"); if(S.money<x.p) return toast(`Còn thiếu ${fmt(x.p-S.money)}`); S.money-=x.p; S.pa.own.push(i); sfx("buy"); toast(`Đã mua ${x.n}`); }
    if(paOf(psel)===i) delete S.pa.on[psel]; else { for(const k in S.pa.on) if(S.pa.on[k]===i) delete S.pa.on[k]; S.pa.on[psel]=i; sfx("up"); }
    save(); petModal(); hudUpdate(); });
  on("#pnb",()=>{ const v=$("pn").value.replace(/[<>&"]/g,"").trim(); if(v){ q.n=v; M.r=0; sfx("pop"); save(); petModal(); toast(`Từ nay bé tên là ${v}`); } });
}

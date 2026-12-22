"use strict";
// ================= BÃI GIỮ XE =================
const LOT = [null,
  {n:"Bãi đất trống",    cost:800000,   sl:4,  d:"4 chỗ, căng bạt che nắng"},
  {n:"Bãi mái tôn",      cost:3000000,  sl:6,  d:"6 chỗ, mái tôn và nền xi măng"},
  {n:"Bãi tường gạch",  cost:12000000, sl:9,  d:"9 chỗ, tường gạch, mái tôn đỏ, có chòi gác"},
  {n:"Bãi xe cao cấp",   cost:35000000, sl:12, d:"12 chỗ, mái pin mặt trời, vách kính, cổng tự động"}];
const LOT_CAP = 60, GUARD = 1000000, LANE = 806;
const lotFee = () => Math.round(3000*S.lot.lv*(1+petB("thue"))/500)*500, lotInc = () => S.lot.lv ? Math.round(LOT[S.lot.lv].sl*800*S.lot.lv*(S.lot.g?1:0.4)*(1+petB("thue"))) : 0;
const lotSlotX = i => W/2 + (i-(LOT[S.lot.lv].sl-1)/2)*Math.min(150, 930/LOT[S.lot.lv].sl), FRONT = 742, BACK = 606;
let cars = [], carT = 1;
const lotN = () => cars.filter(c=>["wait","parked","come","want"].includes(c.st)).length;
function lotEnter(){ if(!S.lot.lv) return lotModal(); setZone("lot"); player.x=player.tx=Math.max(W/2-330,left()+350); player.y=player.ty=LANE+20; rideReset(); if(park) { park.x=player.x-135; park.y=player.y-5; } petReset(); cars=[]; carT=1.5;
  const n=Math.round(LOT[S.lot.lv].sl*0.6); for(let i=0,f=[...Array(LOT[S.lot.lv].sl).keys()].sort(()=>Math.random()-0.5);i<n;i++) cars.push({k:pick([0,0,2,1,3]),ch:1+Math.floor(Math.random()*8),i:f[i],st:"parked",t:0,stay:rnd(4,70),x:lotSlotX(f[i]),y:FRONT});
  $("stagein").classList.add("inlot"); lotBar(); hudUpdate(); sfx("pop"); if(!S.lot.tip){ S.lot.tip=1; toast("Bấm vào khách để nhận xe và trả xe, làm nhanh được thêm tiền boa!",5000); } }
function lotLeave(){ cars=[]; $("stagein").classList.remove("inlot"); }
// khách đi bộ ra khỏi bãi
function lotWalk(ch,x,out){ const n=Object.assign(mkBody(x,LANE-rnd(14,26)),{spr:ch,spd:(Math.random()<0.5?-1:1)*rnd(48,62),state:"walk",t:0,say:null,sayT:0,tx:null,stall:null}); n.face=n.spd<0?-1:1; npcs.push(n); return n; }
function lotStep(dt){
  if(S.lot.lv && zone!=="lot") S.lot.acc=Math.min(lotInc()*LOT_CAP, S.lot.acc+lotInc()/60*dt);
  if(zone!=="lot"||visit) return; const sl=LOT[S.lot.lv].sl, g=S.lot.g;
  carT-=dt; if(carT<=0){ const used=cars.filter(c=>c.st!=="out").map(c=>c.i), free=[...Array(sl).keys()].filter(i=>!used.includes(i)); carT=rnd(4,8)*(rush>0?0.6:1)*(sl>6?0.75:1);
    if(free.length) cars.push({k:pick([0,0,0,2,2,1,3]),ch:1+Math.floor(Math.random()*8),i:pick(free),st:"in",t:0,x:right()+140,y:LANE}); }
  for(const c of cars){ c.t+=dt; const sx=lotSlotX(c.i);
    if(c.st==="in"){ const d=c.x-sx; c.x-=Math.min(175,d*2.2+20)*dt; if(c.x<=sx+3){ c.x=sx; c.st="wait"; c.t=0; } }
    else if(c.st==="wait"){ if(g&&c.t>2.2) lotTake(c,false); else if(c.t>18){ c.st="out"; c.t=0; c.v=0; floatText(c.x,c.y-170,"Lâu quá, đi chỗ khác!","#ffb0a0"); } }
    else if(c.st==="parked"){ if(c.t>c.stay){ c.st="come"; c.t=0; const L=Math.random()<0.5; c.b=mkBody(L?left()-50:right()+50,LANE-18); } }
    else if(c.st==="come"){ const d=c.x+46-c.b.x; stepBody(c.b,dt,Math.sign(d)*Math.min(78,Math.abs(d)*2+8),0,80); if(Math.abs(d)<5){ c.st="want"; c.t=0; c.b.moving=false; c.b.vx=0; } }
    else if(c.st==="want"){ stepBody(c.b,dt,0,0,80); if(c.t>(g?2.4:16)) lotPay(c,false); }
    else if(c.st==="out"){ c.v=Math.min(190,(c.v||0)+160*dt); c.x-=c.v*dt; c.y+=(LANE-c.y)*Math.min(1,dt*4); }
  }
  cars=cars.filter(c=>c.st!=="out"||c.x>left()-200);
}
function lotTake(c, me){ c.st="parked"; c.t=0; c.fast=0; c.stay=rnd(35,95); c.hop=0.35; c.x=lotSlotX(c.i); c.y=FRONT; lotWalk(c.ch,c.x); sfx("pop"); floatText(c.x,LANE-165,me?"Phát vé xe!":"Vé đây anh ơi","#fff"); if(me) gainXp(2); lotBar(); }
function lotPay(c, me){ const f=lotFee()*(c.k===3?1.5:1), tip=me&&c.t<7?Math.round(f*0.5/500)*500:0, m=f+tip; addMoney(m); earnAdd(m); sfx("coin"); coinPop(c.x,FRONT-60); floatText(c.x,FRONT-150,"+"+fmt(m)+(tip?" (có boa)":"")); gainXp(me?3:1); S.lot.n=(S.lot.n||0)+1; c.st="out"; c.t=0; c.v=0; c.b=null; lotBar(); }
const lotHit = p => cars.filter(c=>(c.st==="wait"||c.st==="want")).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x)).find(c=>{ const x=c.st==="want"?c.x+23:c.x; return Math.abs(p.x-x)<(c.st==="want"?72:80)&&p.y>LANE-215&&p.y<LANE+12; });
function lotDown(p){
  const mine=lotMine().reverse().find(m=>Math.abs(p.x-m.x)<m.w/2&&p.y>BACK-m.h&&p.y<BACK+6); if(mine){ S.veh=mine.i; S.ride=true; rideReset(); engine(); save(); hudUpdate(); return toast("Lấy "+VEH[mine.i].n+" ra chạy!"); }
  if(p.y<LOTROOF&&p.y>LOTROOF-110&&Math.abs(p.x-W/2)<190) return lotModal();
  player.tx=Math.max(left()+60,Math.min(right()-60,p.x)); player.ty=Math.max(LANE-8,Math.min(LANE+24,p.y)); floatText(player.tx,player.ty-6,"•","#fff");
}
// xe của mình đậu hàng sau
function lotMine(){ const L=[]; for(let i=1;i<VEH.length;i++) if(i<=Math.max(S.veh,S.vmax||0)&&i!==S.veh){ const z=vehSize(VEH[i]); L.push({i,w:z.w*0.8,h:z.h*0.8}); } const gap=Math.min(1,900/Math.max(1,L.reduce((a,m)=>a+m.w+6,0))); let x=W/2-L.reduce((a,m)=>a+(m.w+6)*gap,0)/2; for(const m of L){ m.x=x+(m.w+6)*gap/2; x+=(m.w+6)*gap; } return L; }

// ---- Vẽ mái che, nền, bảng giá (vẽ sẵn một lần)
const LOTROOF = 330, lotC=document.createElement("canvas"); let lotKey="";
function lotShed(c, lv, x0, x1, y0, yb, small){                     // x0..x1: bề ngang, y0: mép mái, yb: chân cột
  const K="#3d2012", w=x1-x0, C=[null,["#7fb2d8","#4f86b4","#a97a4a"],["#b9c4cd","#7f8d99","#7d8a94"],["#e8735a","#b4402e","#8a4f22"],["#8a5bd0","#5b34a0","#f2b632"]][lv], ln=(q=4)=>{ c.lineWidth=small?q*0.75:q; c.strokeStyle=K; c.lineJoin="round"; c.stroke(); }, k=small?0.45:1;
  // tường sau
  const g=c.createLinearGradient(0,y0,0,yb); g.addColorStop(0,lv===1?"#cdb08a":lv===2?"#c7d0d6":lv===3?"#f3dcae":"#efe6ff"); g.addColorStop(1,lv===1?"#a98a62":lv===2?"#98a5ae":lv===3?"#dcb777":"#cdb8f0"); c.fillStyle=g; c.beginPath(); c.rect(x0+14*k,y0,w-28*k,yb-y0-34*k); c.fill(); ln();
  c.strokeStyle="#00000022"; c.lineWidth=2; if(lv===1||lv===2) for(let x=x0+14*k;x<x1-14*k;x+=26*k){ c.beginPath(); c.moveTo(x,y0); c.lineTo(x,yb-34*k); c.stroke(); } else for(let y=y0+30*k,r=0;y<yb-34*k;y+=30*k,r++){ c.beginPath(); c.moveTo(x0+14*k,y); c.lineTo(x1-14*k,y); for(let x=x0+14*k+(r%2?35*k:0);x<x1-14*k;x+=70*k){ c.moveTo(x,y); c.lineTo(x,Math.min(yb-34*k,y+30*k)); } c.stroke(); }
  const sh=c.createLinearGradient(0,y0,0,y0+110*k); sh.addColorStop(0,"#00000055"); sh.addColorStop(1,"#00000000"); c.fillStyle=sh; c.fillRect(x0+14*k,y0,w-28*k,110*k);
  // cột
  const n=small?2:4; for(let i=0;i<n;i++){ const x=x0+16*k+(w-32*k)*i/(n-1); c.fillStyle=C[2]; c.beginPath(); c.roundRect(x-9*k,y0-6*k,18*k,yb-y0+6*k,4*k); c.fill(); ln(); if(lv>=3){ c.beginPath(); c.roundRect(x-15*k,yb-14*k,30*k,16*k,4*k); c.fill(); ln(); } c.fillStyle="#ffffff55"; c.fillRect(x-5*k,y0+8*k,3*k,yb-y0-24*k); }
  // mái
  const top=y0-74*k, over=34*k; c.beginPath(); if(lv===4){ c.moveTo(x0-over,y0); c.quadraticCurveTo(x0+w*0.1,top-24*k,x0+w/2,top-34*k); c.quadraticCurveTo(x1-w*0.1,top-24*k,x1+over,y0); } else { c.moveTo(x0-over,y0); c.lineTo(x0+30*k,top); c.lineTo(x1-30*k,top); c.lineTo(x1+over,y0); } c.closePath(); const r=c.createLinearGradient(0,top-30*k,0,y0); r.addColorStop(0,C[0]); r.addColorStop(1,C[1]); c.fillStyle=r; c.fill(); ln(); c.save(); c.clip();
  if(lv===3) for(let y=top,j=0;y<y0;y+=19*k,j++) for(let x=x0-over+(j%2?16*k:0);x<x1+over;x+=32*k){ c.beginPath(); c.arc(x,y,16*k,0,Math.PI); c.strokeStyle="#7a241788"; c.lineWidth=2.5*k+0.5; c.stroke(); }
  else for(let x=x0-over,j=0;x<x1+over;x+=(lv===1?64:30)*k,j++){ const q=(x-(x0+w/2))*0.9+(x0+w/2); c.beginPath(); c.moveTo(q,top-40*k); c.lineTo(x,y0); if(lv===1&&j%2===0){ c.lineTo(x+64*k,y0); c.lineTo(q+58*k,top-40*k); c.closePath(); c.fillStyle="#ffffff88"; c.fill(); } else { c.strokeStyle="#00000030"; c.lineWidth=3*k+0.5; c.stroke(); c.beginPath(); c.moveTo(q+6*k,top-40*k); c.lineTo(x+6*k,y0); c.strokeStyle="#ffffff45"; c.stroke(); } }
  c.restore(); // diềm mái
  const m=Math.round((w+2*over)/(34*k)), sw=(w+2*over)/m; for(let i=0;i<m;i++){ const x=x0-over+i*sw; c.beginPath(); c.moveTo(x,y0-3*k); c.lineTo(x+sw,y0-3*k); c.lineTo(x+sw,y0+9*k); c.quadraticCurveTo(x+sw/2,y0+26*k,x,y0+9*k); c.closePath(); c.fillStyle=i%2?"#fff":C[lv===4?2:1]; c.fill(); ln(3); }
}
function lotSign(c, x, y, s, t1, t2){ c.save(); c.translate(x,y); c.scale(s,s); c.font=`800 34px ${FONT}`; const w=Math.max(c.measureText(t1).width,230)+64; c.fillStyle="#b3241f"; c.strokeStyle="#3d2012"; c.lineWidth=4.5; c.beginPath(); c.roundRect(-w/2,-46,w,82,18); c.fill(); c.stroke(); c.strokeStyle="#ffd23f"; c.lineWidth=3; c.beginPath(); c.roundRect(-w/2+7,-39,w-14,68,12); c.stroke(); c.textAlign="center"; c.fillStyle="#ffe98a"; c.fillText(t1,0,1); c.font=`700 17px ${FONT}`; c.fillStyle="#fff"; c.fillText(t2,0,22); c.restore(); }
function lotBg(){
  const lv=S.lot.lv; drawBg("bghome"); const id=[lv,cv.width,cv.height,S.name,S.pet,lotFee()].join("|");
  if(id!==lotKey){ lotKey=id; lotC.width=cv.width; lotC.height=cv.height; const c=lotC.getContext("2d"); c.setTransform(Q,0,0,Q,OX*Q,-OY*Q); const x0=W/2-510, x1=W/2+510;
    // nền xi măng phủ hết bề ngang
    const g=c.createLinearGradient(0,612,0,920); g.addColorStop(0,lv===1?"#c9ad82":"#b5b4ae"); g.addColorStop(1,lv===1?"#b3946a":"#8f908d"); c.fillStyle=g; c.fillRect(left()-5,622,VW+10,320); c.fillStyle="#00000025"; c.fillRect(left()-5,622,VW+10,6);
    c.strokeStyle="#0000001c"; c.lineWidth=2.5; for(let x=left()-60;x<right()+60;x+=150){ c.beginPath(); c.moveTo(W/2+(x-W/2)*0.86,622); c.lineTo(W/2+(x-W/2)*1.12,920); c.stroke(); } for(const y of [700,832]){ c.beginPath(); c.moveTo(left(),y); c.lineTo(right(),y); c.stroke(); }
    const sm=shedIm(lv); if(sm){ const w=1090, h=w*sm.naturalHeight/sm.naturalWidth; c.drawImage(sm,W/2-w/2,700-h,w,h); } else lotShed(c,lv,x0,x1,LOTROOF,692,false);
    { const px=x0+30, pw=x1-x0-60; c.fillStyle=["","#8f6a3e","#7c868e","#b4583a","#6a44b8"][lv]; c.strokeStyle="#3d2012"; c.lineWidth=4; c.beginPath(); c.roundRect(px,BACK-8,pw,42,8); c.fill(); c.stroke(); c.fillStyle=["","#c9a470","#b9c4cb","#f0b88a","#f5c542"][lv]; c.beginPath(); c.roundRect(px,BACK-12,pw,18,7); c.fill(); c.stroke(); c.font=`800 15px ${FONT}`; c.textAlign="center"; c.fillStyle="#fff"; c.fillText("XE CỦA CHỦ BÃI",W/2,BACK+24); }
    c.strokeStyle=lv>=4?"#ffd23f":"#fff"; c.lineWidth=5; c.lineCap="round"; const n=LOT[lv].sl, d=lotSlotX(1)-lotSlotX(0); for(let i=0;i<=n;i++){ const x=lotSlotX(0)-d/2+i*d; c.beginPath(); c.moveTo(W/2+(x-W/2)*0.985-8,FRONT-38); c.lineTo(W/2+(x-W/2)*1.01-18,FRONT+14); c.stroke(); }
    lotSign(c,W/2,sm?286:LOTROOF-30,1,"BÃI GIỮ XE "+S.name.toUpperCase().slice(0,14),`Xe máy ${fmt(lotFee())} · xe ba gác ${fmt(lotFee()*1.5)}`);
    for(const [j,hx] of [[0,-330],[1,-270],[2,-210],[3,210],[4,270],[5,330]]){ const im=IMG["hm"+(j+1)]; c.fillStyle="#6b3a14"; c.fillRect(W/2+hx-24,LOTROOF+(sm?134:104),48,7); c.drawImage(im,W/2+hx-24,LOTROOF+(sm?96:66),50,38); }
  }
  cx.setTransform(1,0,0,1,0,0); cx.drawImage(lotC,0,0); world();
}
const lotBike = (c,flip) => { const w=PARKW[c.k]*0.86, im=IMG["p"+c.k], h=w*im.naturalHeight/im.naturalWidth, j=c.hop>0?Math.sin(c.hop/0.35*Math.PI)*12:0; if(c.hop>0) c.hop-=0.016; shadow(c.x,c.y,w*0.44,8); cx.save(); cx.translate(c.x,c.y+3-j); if(flip) cx.scale(-1,1); cx.drawImage(im,-w/2,-h,w,h); cx.restore(); };
function lotItems(items){
  for(const m of lotMine()) items.push({y:BACK+m.i*0.01, f:()=>{ const v=VEH[m.i], im=IMG[v.img||"p"+v.spr]; shadow(m.x,BACK,m.w*0.45,9); cx.drawImage(im,m.x-m.w/2,BACK+3-m.h,m.w,m.h); }});
  for(const c of cars){ const rid=c.st==="in"||c.st==="wait"||c.st==="out"; items.push({y:rid?c.y+0.2:FRONT+c.i*0.01, f:()=>{ if(rid) drawRider(c.ch,c.k,c.x,c.y,RIDE_H[c.k]*0.9,true,S.t+c.i,c.st==="wait"?0:100); else lotBike(c,false); }});
    if(c.b) items.push({y:c.b.y, f:()=>drawBody(c.b,c.ch,S.t)});
    if(c.st==="wait"||c.st==="want") items.push({y:9999, f:()=>{ const x=c.st==="want"?c.b.x:c.x, y=c.st==="want"?c.b.y-CHAR_H-12:c.y-RIDE_H[c.k]*0.9-10; bubble(x,y+Math.sin(S.t*5+c.i)*4,c.st==="wait"?"Gửi xe!":"Lấy xe!"); }}); }
  if(S.lot.g){ const x=W/2+478, y=LANE-40; items.push({y, f:()=>{ shadow(x,y,32,8); const b=1+Math.sin(S.t*2.2)*0.012, im=IMG.w1_1, h=CHAR_H*b, w=im.naturalWidth/im.naturalHeight*CHAR_H; cx.save(); cx.translate(x,y); cx.scale(-1,1); cx.drawImage(im,-w/2,-h,w,h); cx.restore(); label(x,y-CHAR_H-12,"Chú Bảy giữ xe","#b9f5a0",14); }}); }
}

// ---- Bãi xe nhỏ nhìn từ khu nhà
const lotHomeX = () => homeX(2);
// ---- Bảng
function lotCollect(){ const m=Math.floor(S.lot.acc/1000)*1000; if(m<1000) return; addMoney(m); S.lot.acc-=m; sfx("cash"); if(zone==="lot") for(const q of [-120,0,120]) coinPop(W/2+q,FRONT-40); else coinPop(lotHomeX(),SLOT_Y-120); floatText(zone==="lot"?W/2:lotHomeX(),SLOT_Y-310,"+"+fmt(m)); save(); }
function lotBar(){ if(zone!=="lot") return; const a=Math.floor(S.lot.acc/1000)*1000; $("rbar").innerHTML=`<div class="rinfo"><b>${LOT[S.lot.lv].n}</b><span>Đang giữ ${lotN()}/${LOT[S.lot.lv].sl}</span><span>Đã trả ${S.lot.n||0} xe</span></div>${a>=1000?`<div class="btn green" id="lb0">Thu ${fmt(a)}</div>`:""}<div class="btn blue" id="lb1">Nâng cấp</div><div class="btn" id="lb2">Ra ngoài</div>`; if($("lb0")) $("lb0").onclick=()=>{ lotCollect(); lotBar(); hudUpdate(); }; $("lb1").onclick=lotModal; $("lb2").onclick=()=>setZone("home"); }
const LPIC = {}; function lotPic(lv){ if(LPIC[lv]) return LPIC[lv]; const c=document.createElement("canvas"); c.width=600; c.height=420; const x=c.getContext("2d"); x.scale(2,2); { const sm=shedIm(lv); if(sm){ const h=280*sm.naturalHeight/sm.naturalWidth; x.drawImage(sm,10,200-h,280,h); } else lotShed(x,lv,30,270,70,196,true); } [0,2,1,3].slice(0,lv===1?2:lv===2?3:4).forEach((k,i,A)=>{ const w=PARKW[k]*0.6, im=IMG["p"+k], h=w*im.naturalHeight/im.naturalWidth; x.drawImage(im,150-w/2+(i-(A.length-1)/2)*56,200-h,w,h); }); return LPIC[lv]=c.toDataURL(); }
function lotModal(){
  const lv=S.lot.lv; openModal("Bãi giữ xe","ui4",`${lv?`<div class="lotop"><div><span>Tự thu khi vắng mặt</span><b>${fmt(lotInc())}/phút</b></div><div><span>Đang chờ thu</span><b>${fmt(Math.floor(S.lot.acc/1000)*1000)}</b></div><div class="btn green" id="lc" ${S.lot.acc<1000?"disabled":""}>Thu tiền</div>${zone==="lot"?"":`<div class="btn blue" id="lgo">Vào bãi</div>`}</div>`:""}
    <div class="grid g4">${[1,2,3,4].map(n=>{ const L=LOT[n], own=lv>=n, nx=n===lv+1; return `<div class="card ${lv===n?"on":""}"><div class="pic tall"><img src="${lotPic(n)}"></div><div class="cn">${L.n}</div><small>${L.d}</small><small>Phí mỗi xe ${fmt(3000*n)}</small><div class="btn ${own?"green":""}" data-l="${n}" ${own||!nx||S.money<L.cost?"disabled":""}>${lv===n?"Đang dùng":own?"Đã qua":fmt(L.cost)}</div></div>`; }).join("")}</div>
    ${lv?`<div class="line" style="margin-top:14px"><img class="face" src="hd/c1.png"><div class="fx"><b>Chú Bảy giữ xe</b><small>${S.lot.g?"Đang làm. Chú tự nhận và trả xe, bãi vẫn thu đủ tiền khi bạn đi vắng":"Thuê một lần, chú tự nhận và trả xe. Chưa có chú thì lúc bạn đi vắng bãi chỉ thu được 40%"}</small></div>${S.lot.g?`<span class="done"><img class=ic src=hd/e/check.svg></span>`:`<div class="btn green" id="lg" ${S.money<GUARD?"disabled":""}>Thuê ${fmt(GUARD)}</div>`}</div>`:""}
    <div class="note">Tiền tự thu đầy sau 60 phút. Vào bãi tự tay nhận và trả xe thì nhanh tiền hơn và có tiền boa.</div>`,{cls:"w960"});
  on("[data-l]",b=>{ const n=+b.dataset.l; S.money-=LOT[n].cost; S.lot.lv=n; sfx("up"); flash(); addLog(`Bãi giữ xe lên <b>${LOT[n].n}</b>`); gainXp(50*n); cars.forEach(c=>{ if(c.st!=="out"&&c.st!=="in") c.x=lotSlotX(c.i); }); save(); lotModal(); lotBar(); burst($("box"),26,"","50%","40%"); toast(`${LOT[n].n} đã sẵn sàng đón khách!`); });
  on("#lc",()=>{ lotCollect(); lotModal(); lotBar(); }); on("#lgo",()=>{ closeModal(); lotEnter(); }); on("#lg",()=>{ S.money-=GUARD; S.lot.g=1; sfx("lvl"); save(); lotModal(); toast("Chú Bảy đã nhận việc!"); });
}
function lotOffline(mins){ if(!S.lot||!S.lot.lv) return 0; const h=Math.max(0,Math.min(lotInc()*LOT_CAP-S.lot.acc, lotInc()*mins*0.5)); S.lot.acc+=h; return h; }

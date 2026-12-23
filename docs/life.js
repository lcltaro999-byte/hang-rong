"use strict";
// ================= LÊN XE, XUỐNG XE =================
const riding = () => S.veh>0 && S.ride!==false && zone!=="room" && zone!=="farm" && zone!=="cafe";
const PARKW = [168,171,141,212];                                    // bề ngang xe dựng (cùng cỡ lúc có người lái)
let park = null, hop = null, goRide = false;
const vehSize = v => v.img ? {w:IMG[v.img].naturalWidth/IMG[v.img].naturalHeight*v.h, h:v.h} : {w:PARKW[v.spr], h:PARKW[v.spr]*IMG["p"+v.spr].naturalHeight/IMG["p"+v.spr].naturalWidth};
const hasHelm = () => { const v=VEH[S.veh]; return v.spr>=0 && !v.img; };
let autoOff = null;                                               // đang chạy tới chỗ đậu rồi mới xuống xe
function parkSpot(x){                                              // ở khu phố: tìm chỗ trống giữa các quầy để xe không che quầy
  if(zone!=="kp"||!S.veh) return null;
  const w=vehSize(VEH[S.veh]).w, st=(S.stalls[curKp()]||[]), half=105;
  const cand=[left()+w/2+12, right()-w/2-12]; for(let i=0;i<SLOT_X.length-1;i++) cand.push((SLOT_X[i]+SLOT_X[i+1])/2);
  const cover=c=>SLOT_X.reduce((a,sx,i)=>a+(st[i]?Math.max(0,Math.min(c+w/2,sx+half)-Math.max(c-w/2,sx-half)):0),0);
  const best=cand.map(c=>({c,v:cover(c)*4+Math.abs(c-x)})).sort((a,b)=>a.v-b.v)[0].c;
  return {x:best, y:WALK_Y1};
}
function rideReset(){ hop=null; goRide=false; autoOff=null; park = S.veh>0 && S.ride===false && zone!=="room" ? {x:player.x-190, y:player.y-6, face:1} : null;
  const p=park&&parkSpot(park.x); if(p){ park.x=p.x; park.y=p.y; } rideBtn(); }
function engine(){ const c=SND.ctx; if(!c||!SND.on) return; const t=c.currentTime; for(let i=0;i<7;i++) tone(62+i*9+(i%2)*7, t+i*0.07, 0.1, "sawtooth", 0.05); tone(150,t+0.5,0.35,"sawtooth",0.035); }
function rideToggle(){
  if(!S || visit || hop || modalOpen()) return;
  if(S.veh<=0){ toast("Bạn chưa có xe, ghé cửa hàng xe nhé"); return vehicleModal(); }
  if(zone==="room") return toast("Ra ngoài rồi mới lên xe được");
  if(zone==="farm") return toast("Trong trang trại đi bộ thôi, xe để ngoài cổng");
  if(zone==="cafe") return toast("Vào quán thì đi bộ thôi, xe để ngoài cửa");
  if(riding()){                                                    // xuống xe: dựng xe tại chỗ, người bước xuống
    const ps=!autoOff&&parkSpot(player.x); if(ps&&(Math.abs(ps.x-player.x)>14||Math.abs(ps.y-player.y)>10)){ autoOff=ps; player.tx=ps.x; player.ty=ps.y; return; }   // chạy tới chỗ trống rồi mới dựng xe
    autoOff=null; S.ride=false; park={x:player.x, y:player.y, face:player.face<0?-1:1}; const x2=Math.max(left()+70,Math.min(right()-70, player.x+park.face*(vehSize(VEH[S.veh]).w/2+18)));
    hop={k:-1,t:0,x0:player.x,y0:player.y,x1:x2,y1:Math.min(WALK_Y1,player.y+14)}; sfx("pop"); player.vx=player.vy=0; player.moving=false;
  } else { if(!park || zone==="farm" || zone==="cafe") park = {x:player.x+(player.face<0?-60:60), y:player.y, face:player.face<0?-1:1}; goRide=true; player.tx=park.x-park.face*30; player.ty=Math.min(WALK_Y1,park.y+8); }
  rideBtn(); save();
}
function rideStep(dt){
  if(autoOff){ if(!riding()||player.tx!==autoOff.x||player.ty!==autoOff.y) autoOff=null; else if(Math.abs(player.x-autoOff.x)<6&&Math.abs(player.y-autoOff.y)<6){ player.x=autoOff.x; player.y=autoOff.y; rideToggle(); } }
  if(goRide && park && !hop && Math.abs(player.x-player.tx)<16 && Math.abs(player.y-player.ty)<12){ goRide=false; hop={k:1,t:0,x0:player.x,y0:player.y,x1:park.x,y1:park.y}; player.face=park.face; sfx("pop"); }
  if(!hop) return;
  hop.t+=dt/(hop.k>0?0.75:0.5); player.vx=player.vy=0; player.moving=false;
  if(hop.t>=1){ const on=hop.k>0; player.x=player.tx=on?park.x:hop.x1; player.y=player.ty=on?park.y:hop.y1; hop=null;
    if(on){ S.ride=true; park=null; engine(); for(let i=0;i<8;i++) emitDust(player,1); if(hasHelm()&&!S.helmTip){ S.helmTip=1; toast("Đội mũ bảo hiểm xong, lên đường an toàn nhé!"); } }
    rideBtn(); save(); }
}
function rideBtn(){
  const b=$("ridebtn"); if(!b) return; b.style.display="none"; return;   // bỏ nút: bấm vào người (đang đi bộ hoặc đang chạy xe) hay vào xe đang dựng để lên/xuống
  const r=riding(); b.className="mb "+(r?"ron":""); b.innerHTML=`<img src="hd/${r?"e/shoe.svg":"hm"+(S.helm||1)+".png"}"><span>${r?"Xuống xe":"Lên xe"}</span>`; b.title="Phím E";
}
addEventListener("keydown",e=>{ if((e.key==="e"||e.key==="E") && S && !modalOpen() && !/INPUT|TEXTAREA/.test(e.target.tagName)) rideToggle(); });
function drawParked(){
  const v=VEH[S.veh], z=vehSize(v), im=IMG[v.img||"p"+v.spr]; shadow(park.x,park.y+1,z.w*0.46,10);
  cx.save(); cx.translate(park.x,park.y+4); if(park.face<0) cx.scale(-1,1); cx.drawImage(im,-z.w/2,-z.h,z.w,z.h);
  if(hasHelm() && !(hop&&hop.k>0)){ const h=IMG["hm"+(S.helm||1)]; cx.drawImage(h,-30,-z.h*[.62,.63,.63,.6][v.spr]-16,38,29); }      // mũ treo trên yên
  cx.restore();
  if(!hop && !goRide && Math.abs(player.x-park.x)>170) bubble(park.x, park.y-z.h-14+Math.sin(S.t*4)*3, "Lên xe");
}
const parkHit = p => park && !visit && Math.abs(p.x-park.x)<vehSize(VEH[S.veh]).w/2 && p.y>park.y-vehSize(VEH[S.veh]).h && p.y<park.y+10;
const rideHit = p => S && S.veh>0 && !visit && zone!=="room" && !hop && (riding() ? Math.abs(p.x-player.x)<55 && p.y>player.y-165 && p.y<player.y+6 : Math.abs(p.x-player.x)<36 && p.y>player.y-150 && p.y<player.y+4);

function drawPlayer(){
  const v=VEH[S.veh], r=riding(); let top=CHAR_H+12, px=player.x, py=player.y;
  if(hop){ const p=Math.min(1,hop.t), q=p*p*(3-2*p); px=hop.x0+(hop.x1-hop.x0)*q; py=hop.y0+(hop.y1-hop.y0)*q; const up=Math.sin(Math.PI*p)*44+(hop.k>0?p:1-p)*26, f=player.face<0?-1:1, s=DSC, m=DOLL[S.sex].w1;
    shadow(px,py,34,8); cx.save(); cx.translate(px,py-up); if(f<0) cx.scale(-1,1); cx.rotate((hop.k>0?-1:1)*Math.sin(Math.PI*p)*0.12); drawDoll("w1",0,0,{s});
    if(hasHelm()){ const a=hop.k>0?Math.min(1,Math.max(0,(p-.15)/.4)):Math.min(1,Math.max(0,(.7-p)/.4)), h=IMG["hm"+(S.helm||1)]; if(a>0){ const w=166*s; cx.globalAlpha=a; cx.drawImage(h,-w*0.47,-(m.base-m.top)*s-8-(1-a)*34,w,w*130/170); cx.globalAlpha=1; } }
    cx.restore(); top=CHAR_H+14+up;
  } else {
    setAura(player,r); setOrbit(px,py,r,false);
    if(r && v.img){ drawXeTo(v,vehCv(v)||IMG[v.img],px,py+4,player.face<0,Math.hypot(player.vx,player.vy)); if(player.moving&&Math.random()<0.3) emitDust(player,1); top=v.h+16; }
    else if(r){ drawRide(v.spr, px, py+4, RIDE_H[v.spr]+6, player.face<0, S.t, Math.hypot(player.vx,player.vy)); if(player.moving && Math.random()<0.25) emitDust(player,1); top=RIDE_H[v.spr]+24; }
    else drawBody(player, S.sex==="f"?4:3, S.t, true);
    if(!(r&&hasHelm()) && S.wear.hat) top+=10;
    setOrbit(px,py,r,true);
  }
  const n=setOf(S.wear); label(px, py-top, S.name, n?SETS[n].c:"#ffe35a", 17); if(zone!=="home") drawTitles(px, py-top-20, S.tw);
}

// ---- Mũ bảo hiểm
const HELM = [{n:"Mũ cam ngôi sao",c:0},{n:"Mũ trắng sọc",c:50000},{n:"Mũ xanh lá",c:50000},{n:"Mũ hoa hồng",c:120000},{n:"Mũ tia chớp",c:200000},{n:"Mũ 3/4 có kính",c:500000}];
const HEADX = {m:[203,221,190,255], f:[201,212,196,250]};
const helmLoad = n => { const id="hm"+n; return LAYER[id] || (LAYER[id]=new Promise(ok=>{ const im=new Image(); im.onload=()=>ok(im); im.onerror=()=>ok(null); im.src=`hd/${id}.png`; })); };
function helmOn(x, im, g, k, m, P){ const s=1.0, w=170*s; x.drawImage(im, P+HEADX[g][+k[1]]-80*s, P+m.top-9-7*s, w, 130*s); }
const helmHtml = () => `<div class="hmrow"><b>Mũ bảo hiểm<small>Tự đội khi lên xe máy</small></b>${HELM.map((h,i)=>{ const own=i===0||S.helms[i+1], on=(S.helm||1)===i+1; return `<div class="hm ${on?"on":""} ${own?"":"no"}" data-h="${i+1}" title="${h.n}"><img src="hd/hm${i+1}.png"><small>${on?"Đang đội":own?"Đội":fmt(h.c)}</small></div>`; }).join("")}</div>`;
function helmPick(i){ const h=HELM[i-1]; if(i!==1&&!S.helms[i]){ if(S.money<h.c) return toast(`Còn thiếu ${fmt(h.c-S.money)}`); S.money-=h.c; S.helms[i]=1; sfx("buy"); } else sfx("pop"); S.helm=i; save(); rideBtn(); vehicleModal(); }

// ================= DANH HIỆU =================
const TTC = [null, {f:["#c9ff7a","#58e02e"],s:"#17450e",o:"#ffe35a",b:1}, {f:["#9ff0ff","#35b4ff"],s:"#0d2c5c",o:"#ffffff",b:2}, {f:["#fff06a","#ffa01f"],s:"#6b1f00",o:"#ff5a4a",b:3}, {f:["#ffd0f2","#ff3f9c"],s:"#4d0a46",o:"#ffd23f",b:5}], TTN=["","Thường","Hiếm","Sử thi","Huyền thoại"];
const TITLES = [
  {k:"tet27", t:3, x:"tet", n:"Phát Tài 2027", d:"Đổi ở Chợ Tết 2027", v:()=>S.tet&&S.tet.own.tit?1:0, m:1},
  {k:"noel", t:3, x:"noel", n:"Sứ giả mùa đông", d:"Mặc đủ bộ trang phục Giáng sinh", v:()=>setOf(S.wear)===9?1:0, m:1},
  {k:"zelda", t:4, x:"zelda", n:"Đại sứ ZELDA PHONE", d:"Mặc đủ bộ trang phục ZELDA PHONE", v:()=>setOf(S.wear)===10?1:0, m:1},
  {k:"moi", t:1, n:"Tay mơ vỉa hè", d:"Bắt đầu nghề bán hàng rong", v:()=>1, m:1},
  {k:"rao", t:1, n:"Thợ rao hàng", d:"Bán 100 món hàng", v:()=>S.sold, m:100},
  {k:"lai", t:1, n:"Tay lái lụa", d:"Mua chiếc xe đầu tiên", v:()=>Math.max(S.veh,S.vmax||0), m:1},
  {k:"chu", t:1, n:"Ông chủ nhỏ", f:"Bà chủ nhỏ", d:"Thuê 4 nhân viên", v:()=>staffCount(), m:4},
  {k:"anc", t:1, n:"An cư lạc nghiệp", d:"Xây căn nhà đầu tiên", v:()=>S.house.lvl, m:2},
  {k:"can", t:2, n:"Chăm chỉ có thừa", d:"Điểm danh liền 7 ngày", v:()=>S.day.best, m:7},
  {k:"bao", t:2, n:"Khắc tinh bảo kê", d:"Đuổi bảo kê 10 lần", v:()=>S.thug, m:10},
  {k:"tran", t:2, n:"Danh trấn khu phố", d:"Hạ 3 trùm khu phố", v:()=>Object.keys(S.boss).length, m:3},
  {k:"dep", t:2, n:"Sành điệu nhất phố", d:"Mặc đủ một bộ trang phục", v:()=>setOf(S.wear)?1:0, m:1},
  {k:"noi", t:2, n:"Bàn tay vàng nội thất", d:"Nhà đạt 100 điểm tiện nghi", v:()=>comfort(), m:100},
  {k:"pet", t:2, n:"Sen của boss", d:"Nuôi một thú cưng lên cấp 5", v:()=>Math.max(0,...Object.values(S.pets).map(p=>p.l)), m:5},
  {k:"xe", t:3, n:"Ông trùm giữ xe", f:"Bà trùm giữ xe", d:"Trả xe cho 200 khách ở bãi", v:()=>S.lot.n||0, m:200},
  {k:"vua", t:3, n:"Vua hàng rong", f:"Nữ hoàng hàng rong", d:"Bán 3.000 món hàng", v:()=>S.sold, m:3000},
  {k:"gia", t:3, n:"Đại gia vỉa hè", d:"Kiếm tổng cộng 50 triệu", v:()=>S.earned, m:5e7, mo:1},
  {k:"giam", t:3, n:"Tổng giám đốc", d:"Thuê 20 nhân viên", v:()=>staffCount(), m:20},
  {k:"dat", t:3, n:"Chúa đất", d:"Xây nhà phố 3 tầng", v:()=>S.house.lvl, m:4},
  {k:"lang", t:3, n:"Lão làng khu phố", d:"Đạt cấp 20", v:()=>S.lvl, m:20},
  {k:"quay", t:3, n:"Ông trùm quầy hàng", f:"Bà trùm quầy hàng", d:"Có 4 quầy Thượng hạng", v:()=>Object.values(S.stalls).flat().filter(s=>s&&(s.b||1)>=3).length, m:4},
  {k:"phiet", t:4, n:"Nhà tài phiệt", d:"Kiếm tổng cộng 500 triệu", v:()=>S.earned, m:5e8, mo:1},
  {k:"trum", t:4, n:"Trùm của các trùm", d:"Hạ cả 10 trùm khu phố", v:()=>Object.keys(S.boss).length, m:10},
  {k:"van", t:4, n:"Vua vận tải", f:"Nữ hoàng vận tải", d:"Sở hữu đủ các loại xe", v:()=>Math.max(S.veh,S.vmax||0), m:VEH.length-1},
  {k:"tuan1", t:4, x:"tuan", rk:1, n:"Vua kiếm tiền", f:"Nữ hoàng kiếm tiền", d:"Đứng đầu bảng xếp hạng tuần", v:()=>titleLeft("tuan1")?1:0, m:1},
  {k:"tuan3", t:3, x:"top3", rk:1, n:"Top 3 cả phố", d:"Vào top 3 bảng xếp hạng tuần", v:()=>titleLeft("tuan3")?1:0, m:1},
  {k:"ngay1", t:3, x:"ngay", rk:1, n:"Thần tài hôm nay", d:"Đứng đầu bảng xếp hạng ngày", v:()=>titleLeft("ngay1")?1:0, m:1},
  {k:"cafe1", t:3, x:"cafe", rk:1, n:"Vua quán cafe", f:"Nữ hoàng quán cafe", d:"Đứng đầu mini game quán cafe một ngày", v:()=>titleLeft("cafe1")?1:0, m:1},
  {k:"tp15", t:4, n:"Triệu phú tri thức", d:"Trả lời đúng cả 15 câu Ai là triệu phú", v:()=>S.rk&&S.rk.t.tp15||0, m:1},
  {k:"kho", t:2, n:"Gan lì có tiếng", d:"Hạ một trùm ở độ khó Khó", v:()=>Math.max(0,...Object.values(S.bossT||{})), m:2},
  {k:"dia", t:4, n:"Diêm vương khu phố", d:"Hạ một trùm ở độ khó Địa ngục", v:()=>Math.max(0,...Object.values(S.bossT||{})), m:4},
  {k:"binh", t:3, n:"Thần binh lợi khí", d:"Sở hữu một vũ khí Huyền thoại", v:()=>WPN.some((w,i)=>w&&w.r===4&&wpLv(i))?1:0, m:1},
  {k:"thoi", t:4, n:"Huyền thoại thời trang", d:"Mặc đủ bộ trang phục Huyền thoại", v:()=>SETS[setOf(S.wear)].r>=4?1:0, m:1},
];
const titleOf = k => TITLES.find(t=>t.k===k), titleName = (t,sex=S.sex) => (sex==="f"&&t.f||t.n).toUpperCase();
const titleB = () => (S.tw||[]).reduce((a,k)=>a+(titleOf(k)?TTC[titleOf(k).t].b:0),0)/100;
// danh hiệu xếp hạng chỉ giữ 24 giờ kể từ lúc nhận quà (S.tx = giờ hết hạn)
const RK24 = 864e5, titleLeft = k => TRIAL ? RK24 : Math.max(0, Math.min(RK24, ((S.tx||{})[k]||0)-Date.now()));
const titleTime = k => { const m=Math.ceil(titleLeft(k)/6e4); return m>=60?`${Math.floor(m/60)} giờ ${m%60} phút`:`${m} phút`; };
function titleExpire(quiet){
  S.tx=S.tx||{}; for(const t of TITLES) if(t.rk && S.titles[t.k]){ if(!S.tx[t.k]) S.tx[t.k]=Date.now()+RK24;
    if(!titleLeft(t.k)){ delete S.titles[t.k]; delete S.tx[t.k]; S.tw=S.tw.filter(k=>k!==t.k); if(!quiet) toast(`Danh hiệu ${titleName(t)} đã hết 24 giờ, đua hạng để lấy lại nhé!`); } }
}
function titleCheck(quiet){
  titleExpire(quiet);
  let nw=null; for(const t of TITLES) if(!S.titles[t.k] && t.v()>=t.m){ S.titles[t.k]=1; nw=t; if(!quiet) S.tnew=(S.tnew||0)+1; if(S.tw.length<(quiet?2:1) || (quiet&&S.tw.length<3)) S.tw.push(t.k); }
  if(quiet) S.tw = TITLES.filter(t=>S.titles[t.k]).sort((a,b)=>b.t-a.t).slice(0,2).map(t=>t.k);
  if(nw && !quiet){ evStrip({img:"hd/mdanh.png", title:`DANH HIỆU MỚI!`, sub:titleName(nw), tone:"gold", sfx:"lvl", burst:true}); updateBadges(); }
}
const TCV = {};
// danh hiệu không khung: chữ tô màu + viền theo độ quý, hai đầu là họa tiết Gemini vẽ (hd/tt1-4.png, đầu phải lật gương)
const TTI = [1,2,3,4].map(i=>{ const m=new Image(); m.onload=()=>{ for(const k in TCV) delete TCV[k]; }; m.src=`hd/tt${i}.png`; return m; });
const TTX = {}; for(const k of ["tet","noel","zelda","ngay","tuan","top3","cafe"]){ const m=TTX[k]=new Image(); m.onload=()=>{ for(const q in TCV) delete TCV[q]; }; m.src=`hd/tt_${k}.png`; }
const TTS = [null,
  {g:["#f4ffe8","#a6e86e"], s:"#1d4f10", o:null,      h:18, w:0},
  {g:["#ffffff","#7fd0ff"], s:"#0a2c66", o:"#cfeeff", h:20, w:0},
  {g:["#fffbd0","#ffc23a","#ff8a1a"], s:"#6e2200", o:"#ffe27a", h:23, w:10},
  {g:["#ffffff","#ff9be0","#ffd25a"], s:"#4e0848", o:"#ffe9a0", h:26, w:14}];
// màu riêng cho danh hiệu sự kiện và xếp hạng; p = kiểu hạt bay quanh
Object.assign(TTS, {
  tet:  {g:["#fff6b8","#ffd23a","#ff9d1a"], s:"#a30d12", o:"#ffd76a", gl:"#ff3b2e", h:32, w:14, p:"hoa",  pc:["#ffd93b","#ff8fb0","#ffe98a"]},
  noel: {g:["#ffffff","#e4fff0","#8ff0b4"], s:"#0b5a35", o:"#ff5a5a", gl:"#7dffc0", h:32, w:12, p:"tuyet",pc:["#ffffff","#dff6ff"]},
  zelda:{g:["#fffdf4","#ffe9b0","#f0c25e"], s:"#0b0b0d", o:"#e8bd62", gl:"#ffcf6a", h:34, w:16, p:"sao",  pc:["#ffe7ae","#d4b06a","#ffffff"]},
  ngay: {g:["#ffffff","#8fe9ff","#2f8dff"], s:"#08215e", o:"#7fe3ff", gl:"#1fa8ff", h:32, w:16, p:"lua",  pc:["#bff4ff","#4fb8ff","#2f7bff"]},
  tuan: {g:["#fff7c2","#ffd447","#ff7ad9"], s:"#3d0a78", o:"#e9b6ff", gl:"#a03bff", h:34, w:18, p:"sao",  pc:["#fff2a8","#e0a5ff","#ffffff"]},
  top3: {g:["#fff4ec","#ffbf9a","#d9703f"], s:"#54200c", o:"#f3f3f7", gl:"#ff9f6e", h:29, w:12, p:"sao",  pc:["#ffe3d2","#ffffff"]},
  cafe: {g:["#fffdf2","#a8fff0","#2cc9b8"], s:"#4a2410", o:"#ffe3b0", gl:"#3fe0cf", h:32, w:12, p:"khoi", pc:["#ffffff","#fff0d8"]}});
const titleSt = t => t.x||t.t;
function titleCv(name, t){
  const id=name+t; if(TCV[id]) return TCV[id];
  const Q=TTS[t], sp=typeof t==="string", im=sp?TTX[t]:TTI[t-1], ok=im&&im.naturalWidth, R=2.4, F=`800 ${sp?17:15}px ${FONT}`, c=document.createElement("canvas"), x=c.getContext("2d");
  x.font=F; const tw=x.measureText(name).width, oh=Q.h, ow=ok?im.naturalWidth/im.naturalHeight*oh:0, gap=4, pad=Q.w?8:3, w=Math.ceil(tw+(ow+gap)*2+pad*2), h=Math.max(oh,22)+pad;
  c.width=w*R; c.height=h*R; x.scale(R,R); x.imageSmoothingQuality="high";
  const cy=h/2;
  if(ok){ x.drawImage(im,pad,cy-oh/2,ow,oh); x.save(); x.translate(w-pad,0); x.scale(-1,1); x.drawImage(im,0,cy-oh/2,ow,oh); x.restore(); }
  x.font=F; x.textAlign="center"; x.textBaseline="middle"; x.lineJoin="round"; const ty=cy+1;
  if(Q.w){ x.shadowColor=Q.gl||Q.o; x.shadowBlur=Q.w; }
  if(Q.o){ x.lineWidth=7; x.strokeStyle=Q.o; x.strokeText(name,w/2,ty); x.shadowBlur=0; }
  x.lineWidth=Q.o?4:4.5; x.strokeStyle=Q.s; x.strokeText(name,w/2,ty); x.shadowBlur=0;
  const g=x.createLinearGradient(0,ty-8,0,ty+8); Q.g.forEach((col,i)=>g.addColorStop(i/(Q.g.length-1),col)); x.fillStyle=g; x.fillText(name,w/2,ty);
  if(sp||t>=3){ x.globalCompositeOperation="source-atop"; const sh=x.createLinearGradient(0,ty-8,0,ty); sh.addColorStop(0,"#ffffffaa"); sh.addColorStop(1,"#ffffff00"); x.fillStyle=sh; x.fillRect(w/2-tw/2,ty-9,tw,8); x.globalCompositeOperation="source-over"; }
  c._w=w; c._h=h; return TCV[id]=c;
}
const TSH = {};
// hạt bay quanh danh hiệu đặc biệt: cánh mai, tuyết, lửa xanh, khói cà phê, sao lấp lánh
function titleFx(Q, x, y, w, h, sd){
  const n=Q.p==="sao"?6:7; for(let j=0;j<n;j++){ const r=((j*0.618+sd*0.31)%1), a=(S.t*(Q.p==="sao"?0.55:0.32)+j*0.37+sd*0.2)%1, al=Math.sin(a*Math.PI), X=x+(r-0.5)*w*0.96; cx.fillStyle=Q.pc[j%Q.pc.length]; cx.globalAlpha=al*(Q.p==="khoi"?0.45:0.95);
    if(Q.p==="sao"){ const s=al*5, Y=y+(((j*0.43+sd*0.17)%1)-0.5)*h*0.9; cx.beginPath(); cx.moveTo(X,Y-s*1.5); cx.quadraticCurveTo(X,Y,X+s*1.5,Y); cx.quadraticCurveTo(X,Y,X,Y+s*1.5); cx.quadraticCurveTo(X,Y,X-s*1.5,Y); cx.quadraticCurveTo(X,Y,X,Y-s*1.5); cx.fill(); }
    else if(Q.p==="hoa"){ const X2=X+Math.sin(a*6+j)*7, Y=y-h*0.5+a*h*1.05; cx.save(); cx.translate(X2,Y); cx.rotate(a*5+j); cx.beginPath(); for(let q=0;q<5;q++){ const g=q*Math.PI*0.4; cx.moveTo(0,0); cx.arc(Math.cos(g)*2.3,Math.sin(g)*2.3,1.8,0,7); } cx.fill(); cx.restore(); }
    else if(Q.p==="tuyet"){ cx.beginPath(); cx.arc(X+Math.sin(a*5+j)*6, y-h*0.5+a*h*1.05, 1.5+(j%3)*0.6, 0, 7); cx.fill(); }
    else { const k=Q.p==="khoi", R=k?2+a*4:3.2*(1-a)+0.6; cx.beginPath(); cx.arc(X+Math.sin(a*7+j)*4, y+h*0.25-a*h*0.85, R, 0, 7); cx.fill(); } }
  cx.globalAlpha=1;
}
const titleStep = t => Math.max(22,TTS[titleSt(t)].h-1), titlesH = ks => (ks||[]).map(titleOf).filter(Boolean).reduce((a,t)=>a+titleStep(t),0);   // chiều cao mỗi hàng, đủ để không đè lên nhau
function drawTitles(x, y, ks, sex){
  let up=y+9; (ks||[]).map(titleOf).filter(Boolean).forEach((t,i)=>{ const st=titleSt(t), Q=TTS[st], c=titleCv(titleName(t,sex),st), H=titleStep(t), Y=up-H/2+Math.sin(S.t*2.2+i)*(t.t>=3?0.8:0.4); up-=H; cx.drawImage(c, x-c._w/2, Y-c._h/2, c._w, c._h);
    if(t.t>=3){ const p=(S.t*0.45+i*0.3)%1.6; if(p<1){ let s=TSH[t.k]; if(!s){ s=TSH[t.k]=document.createElement("canvas"); s.width=c.width; s.height=c.height; } if(s.width!==c.width||s.height!==c.height){ s.width=c.width; s.height=c.height; } const q=s.getContext("2d"), X=p*(c.width+120)-60; q.globalCompositeOperation="source-over"; q.clearRect(0,0,s.width,s.height); q.drawImage(c,0,0); q.globalCompositeOperation="source-in"; const g=q.createLinearGradient(X-50,0,X+50,20); g.addColorStop(0,"#fff0"); g.addColorStop(0.5,"#fff9"); g.addColorStop(1,"#fff0"); q.fillStyle=g; q.fillRect(0,0,s.width,s.height); cx.drawImage(s,x-c._w/2,Y-c._h/2,c._w,c._h); } }
    if(t.x) titleFx(Q, x, Y, c._w, Q.h, i);
  });
}
function titleModal(){
  const M=titleModal; if($("box").dataset.t!=="Danh hiệu"){ M.f="all"; M.p=0; }
  S.tnew=0; titleExpire(true); const im=t=>{ const c=titleCv(titleName(t),titleSt(t)); return `<img src="${c._u||(c._u=c.toDataURL())}" style="width:${c._w}px">`; }, own=t=>!!S.titles[t.k], pt=t=>Math.min(1,(t.v()||0)/t.m);
  const FT={all:["Tất cả",()=>true], own:["Đã có",own], no:["Chưa có",t=>!own(t)], sp:["Sự kiện, xếp hạng",t=>t.x||t.rk]}, n=TITLES.filter(own).length;
  const L=TITLES.filter(FT[M.f][1]).sort((a,b)=>own(b)-own(a)||(own(a)?S.tw.includes(b.k)-S.tw.includes(a.k)||b.t-a.t:pt(b)-pt(a)||a.t-b.t)), N=8, pages=Math.max(1,Math.ceil(L.length/N)); M.p=Math.max(0,Math.min(M.p,pages-1));
  const slot=k=>{ const t=k&&titleOf(k); return t?`<div class="tsl has" data-w="${k}">${im(t)}<i>×</i></div>`:`<div class="tsl">Chỗ trống</div>`; };
  openModal("Danh hiệu","mdanh",`<div class="xs"><div class="xl tl"><div class="tman">${[...S.tw].reverse().map(titleOf).filter(Boolean).map(im).join("")}<b>${esc(S.name)}</b>${dollImg("w1")}</div><div class="tsls"><b>Đang gắn ${S.tw.length}/3</b>${[0,1,2].map(i=>slot(S.tw[i])).join("")}</div><div class="tsum"><b>+${Math.round(titleB()*100)}%</b> giá bán</div></div>
    <div class="xr tr2"><div class="cats">${Object.keys(FT).map(k=>`<div class="${M.f===k?"on":""}" data-f="${k}">${FT[k][0]}${k==="own"?` ${n}/${TITLES.length}`:""}</div>`).join("")}</div>
    <div class="tgrid">${L.slice(M.p*N,(M.p+1)*N).map(t=>{ const o=own(t), w=S.tw.includes(t.k), v=Math.min(t.m,t.v()||0); return `<div class="tcard ${o?"":"no"} ${w?"on":""} ${t.x?"sp":""}" ${t.x?`style="--tg:${TTS[t.x].gl}"`:""}>${im(t)}<span>${t.d}</span><div class="tft"><small>${t.rk?"Xếp hạng":t.x?"Sự kiện":TTN[t.t]} · giá bán +${TTC[t.t].b}%${t.rk?`<u>${o?`Còn ${titleTime(t.k)}`:"Giữ 24 giờ"}</u>`:""}</small>${o?`<div class="btn s ${w?"gray":"green"}" data-w="${t.k}">${w?"Gỡ xuống":"Gắn lên"}</div>`:t.m>1?`<div class="tpg">${bar(v/t.m)}<em>${t.mo?fmt(v):Math.floor(v)}/${t.mo?fmt(t.m):t.m}</em></div>`:`<em>Chưa có</em>`}</div></div>`; }).join("")||`<div class="tnone">${M.f==="own"?"Bạn chưa có danh hiệu nào":"Bạn đã có đủ danh hiệu"}</div>`}</div>${trangNut(M.p,pages)}</div></div>`,{cls:"w1040"});
  on("[data-f]",b=>{ M.f=b.dataset.f; M.p=0; sfx("pop"); titleModal(); }); on("[data-pg]",b=>{ M.p=+b.dataset.pg; sfx("pop"); titleModal(); });
  on("[data-w]",b=>{ const k=b.dataset.w; if(S.tw.includes(k)){ S.tw=S.tw.filter(x=>x!==k); sfx("pop"); } else { if(S.tw.length>=3) S.tw.shift(); S.tw.push(k); sfx("lvl"); } S.tw.sort((a,b)=>titleOf(a).t-titleOf(b).t); save(); titleModal(); });
  updateBadges();
}

// ================= QUẦY HÀNG 3 BẬC =================
const BAC = [null, {n:"Bình dân",c:"#b98a5a",k:0,g:0,m:0}, {n:"Khang trang",c:"#2f8fe0",k:20,g:12,m:5,st:3}, {n:"Thượng hạng",c:"#f2a516",k:50,g:30,m:12,st:5}];
const bacCost = (s,b) => b===2 ? Math.max(300000, Math.round(STALLS[s.t].cost*1.5/10000)*10000) : Math.max(1500000, Math.round(STALLS[s.t].cost*5/10000)*10000);
const stallIm = (t, b=1) => { const im = b>1 && IMG[`s${t+1}_${b}`]; return im&&im.naturalWidth ? im : IMG["s"+(t+1)]; };
const stallUrl = (t, b=1) => `hd/s${t+1}${b>1?"_"+b:""}.png${b===3?"?v=58":""}`;
function drawStall(s,i){
  const b=s.b||1, x=SLOT_X[i], im=stallIm(s.t,b), al=police>0?0.35:1; let top=200;
  const rv=STALLS[s.t].river, fit=(h,wm)=>rv&&im.naturalWidth?Math.min(h,wm*im.naturalHeight/im.naturalWidth):h;   // ghe dài: giới hạn bề ngang
  if(b<2){ shadow(x,SLOT_Y,rv?100:84,12); drawSpr(IMG["s"+(s.t+1)], x, SLOT_Y+6, fit(190,215), false, al); }
  else { const h=fit(b===3?252:226,b===3?245:230), w=h*im.naturalWidth/im.naturalHeight, y=SLOT_Y+12; top=h+4; shadow(x,y-4,w*0.46,12); cx.globalAlpha=al; cx.drawImage(im,x-w/2,y-h,w,h); cx.globalAlpha=1;
    if(police<=0) for(let j=0;j<(b===3?5:3);j++){ const a=(S.t*0.5+j*0.37+i*0.21)%1, r=Math.sin(a*Math.PI)*(b===3?7:4.5), sx=x+Math.sin(j*2.4+i)*w*0.43, sy=y-h*(0.3+0.62*((j*0.39+i*0.17)%1)); cx.fillStyle="#fff9d0"; cx.beginPath(); cx.moveTo(sx,sy-r*1.6); cx.quadraticCurveTo(sx,sy,sx+r*1.6,sy); cx.quadraticCurveTo(sx,sy,sx,sy+r*1.6); cx.quadraticCurveTo(sx,sy,sx-r*1.6,sy); cx.quadraticCurveTo(sx,sy,sx,sy-r*1.6); cx.fill(); } }
  tetStall(x, SLOT_Y-top);
  if(!visit){ if((s.lv||1)>1) label(x, SLOT_Y+32, "★".repeat(s.lv), "#ffd23f", 16); if(!stallStockGoods(s).length) bubble(x, SLOT_Y-top, "Hết hàng!"); }
}
function bacModal(i, k=S.kp){
  const s=S.stalls[k][i]; if(!s) return; const b=s.b||1, lv=s.lv||1;
  openModal("Nâng bậc quầy hàng","n6",`<div class="bacs">${[1,2,3].map(n=>{ const B=BAC[n], st=stallSt(s.t,lv,n), c=n>1?bacCost(s,n):0, okS=lv>=(B.st||1), own=b>=n, nx=n===b+1;
    return `<div class="bac ${b===n?"on":""} ${own?"own":nx?"nx":"far"}" style="--gc:${B.c}"><div class="bt">Bậc ${n} · ${B.n}</div><div class="bp"><img src="${stallUrl(s.t,n)}"></div><div class="srs">${st.map((v,q)=>sr(STS[q][0],STS[q][1],v/(STS[q][3]*1.35),STS[q][2](v))).join("")}</div>
      ${own?`<div class="btn ${b===n?"green":"gray"}" disabled>${b===n?"Đang dùng":"Đã qua"}</div>`:`<div class="bc"><span class="${okS?"ok":""}">${okS?"✔":"✖"} Quầy ${B.st} sao (đang ${lv})</span><span class="${S.money>=c?"ok":""}">${S.money>=c?"✔":"✖"} ${fmt(c)}</span></div><div class="btn" data-b="${n}" ${!nx||!okS||S.money<c?"disabled":""}>${nx?"Nâng lên bậc "+n:"Cần bậc "+(n-1)}</div>`}</div>`; }).join('<div class="barr">➜</div>')}</div><div class="note">Lên bậc thì quầy đổi hẳn hình dáng, giữ nguyên số sao và nhân viên đang đứng bán.</div>`,{cls:"w960"});
  on("[data-b]",x=>{ const n=+x.dataset.b; S.money-=bacCost(s,n); s.b=n; gainXp(60*n); sfx("up"); flash(BAC[n].c); addLog(`Nâng <b>${STALLS[s.t].n}</b> lên bậc ${BAC[n].n}`); save(); bacModal(i,k); burst($("box"),30,"","50%","40%"); toast(`${STALLS[s.t].n} đã lên bậc ${BAC[n].n}!`); });
}

// ================= BẢN LƯU CŨ =================
function lifeMigrate(s){
  if(s.ride===undefined) s.ride=s.veh>0; s.helm=s.helm||1; s.helms=s.helms||{1:1};
  for(const k in s.stalls) s.stalls[k].forEach(x=>{ if(x&&!x.b) x.b=1; });
  s.pets=s.pets||{}; s.lot=s.lot||{lv:0,acc:0,g:0,n:0};
  const fresh=!s.titles; s.titles=s.titles||{}; s.tw=s.tw||[]; s.deco=s.deco||null; s._ft=fresh;
}
function lifeStart(){ roomMigrate(); if(S._ft) titleCheck(true); delete S._ft; }

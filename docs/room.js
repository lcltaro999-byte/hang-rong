"use strict";
// ================= TRONG NHÀ: BÀY ĐỒ TRANG TRÍ =================
// k: san (đặt dưới sàn), tuong (treo tường), tham (trải sàn), nho (đồ nhỏ, đặt được lên bàn tủ). c: điểm tiện nghi. p: giá. a: thành tựu, h1: hòm, ev: sự kiện
const DECO = [
  {id:"giuong",n:"Giường gỗ",w:250,h:151,k:"san",c:8,p:400000}, {id:"sofa",n:"Ghế sofa",w:235,h:130,k:"san",c:12,p:1200000}, {id:"ban",n:"Bàn trà",w:175,h:117,k:"san",c:4,p:250000},
  {id:"tu",n:"Tủ quần áo",w:146,h:222,k:"san",c:9,p:900000}, {id:"ke",n:"Kệ sách",w:117,h:205,k:"san",c:8,p:700000}, {id:"quat",n:"Quạt đứng",w:80,h:175,k:"san",c:4,p:200000},
  {id:"dencay",n:"Đèn cây",w:70,h:195,k:"san",c:5,p:300000}, {id:"cay",n:"Chậu cây cảnh",w:98,h:140,k:"nho",c:3,p:120000}, {id:"tulanh",n:"Tủ lạnh",w:93,h:195,k:"san",c:12,p:2000000},
  {id:"tv",n:"Tivi và kệ",w:200,h:158,k:"san",c:15,p:2500000}, {id:"beca",n:"Bể cá",w:156,h:170,k:"san",c:16,p:3000000}, {id:"loa",n:"Dàn karaoke",w:205,h:139,k:"san",c:25,p:8000000},
  {id:"tham",n:"Thảm hoa",w:290,h:94,k:"tham",c:5,p:350000}, {id:"tham2",n:"Thảm xanh",w:290,h:93,k:"tham",c:5,p:350000},
  {id:"opet",n:"Ổ thú cưng",w:128,h:78,k:"san",c:5,p:250000}, {id:"nhameo",n:"Nhà cây cho mèo",w:159,h:205,k:"san",c:9,p:900000},
  {id:"giay",n:"Kệ giày dép",w:135,h:108,k:"san",c:4,p:180000},
  {id:"cuaso",n:"Cửa sổ rèm hồng",w:205,h:161,k:"tuong",c:6,p:300000}, {id:"tranh",n:"Tranh phong cảnh",w:155,h:120,k:"tuong",c:3,p:150000}, {id:"dongho",n:"Đồng hồ treo",w:91,h:92,k:"tuong",c:3,p:180000},
  {id:"guong",n:"Gương hoa",w:103,h:132,k:"tuong",c:5,p:450000}, {id:"maylanh",n:"Máy lạnh",w:180,h:70,k:"tuong",c:16,p:3500000},
  {id:"lich",n:"Lịch đỏ",w:71,h:118,k:"tuong",c:3,a:"streak1"}, {id:"gau",n:"Gấu bông",w:84,h:105,k:"nho",c:10,a:"streak2",h1:1}, {id:"cup1",n:"Cúp Đồng",w:77,h:94,k:"nho",c:8,a:"sold2"}, {id:"cup2",n:"Cúp Bạc",w:76,h:94,k:"nho",c:14,a:"sold3"}, {id:"cup3",n:"Cúp Vàng",w:85,h:104,k:"nho",c:25,a:"sold4"},
  {id:"ketsat",n:"Két sắt",w:112,h:118,k:"san",c:12,a:"earn2",h1:2}, {id:"giaykhen",n:"Bằng khen",w:138,h:110,k:"tuong",c:8,a:"staff2"}, {id:"bando",n:"Bản đồ khu phố",w:165,h:130,k:"tuong",c:10,a:"kp2"},
  {id:"gang",n:"Găng đấm bốc",w:89,h:130,k:"tuong",c:10,a:"thug2"}, {id:"dai",n:"Đai vô địch",w:175,h:99,k:"tuong",c:20,a:"boss2"}, {id:"tranhngua",n:"Tranh mã đáo",w:205,h:138,k:"tuong",c:12,a:"house3",h1:2},
  {id:"ketreo",n:"Kệ treo xinh",w:155,h:80,k:"tuong",c:7,h1:1}, {id:"meo",n:"Mèo thần tài",w:74,h:102,k:"nho",c:18,a:"earn3",h1:2}, {id:"giuongvip",n:"Giường hoàng gia",w:240,h:262,k:"san",c:35,a:"earn4",h1:3},
  {id:"bontam",n:"Bồn tắm",w:142,h:175,k:"san",c:14,p:2200000,rm:"tam"}, {id:"lavabo",n:"Bồn rửa mặt",w:93,h:175,k:"san",c:6,p:600000,rm:"tam"}, {id:"boncau",n:"Bồn cầu",w:86,h:118,k:"san",c:5,p:500000,rm:"tam"}, {id:"maygiat",n:"Máy giặt",w:109,h:140,k:"san",c:12,p:2500000,rm:"tam"},
  {id:"bantd",n:"Bàn trang điểm",w:124,h:170,k:"san",c:10,p:1500000,rm:"ngu"}, {id:"tudg",n:"Tủ đầu giường",w:72,h:118,k:"san",c:6,p:450000,rm:"ngu"}, {id:"giuongtang",n:"Giường tầng",w:209,h:235,k:"san",c:16,p:3000000,rm:"ngu"}, {id:"ghegau",n:"Ghế gấu bông",w:128,h:140,k:"san",c:12,p:1800000,rm:"ngu"},
  {id:"bep",n:"Tủ bếp ga",w:160,h:135,k:"san",c:12,p:2400000,rm:"bep"}, {id:"banan",n:"Bàn ăn",w:147,h:135,k:"san",c:9,p:1200000,rm:"bep"}, {id:"kechen",n:"Tủ chén",w:123,h:215,k:"san",c:10,p:1600000,rm:"bep"}, {id:"noicom",n:"Nồi cơm điện",w:57,h:58,k:"nho",c:4,p:300000,rm:"bep"},
  {id:"denday",n:"Dây đèn màu",w:260,h:89,k:"tuong",c:6,ev:1,h1:1}, {id:"denlong",n:"Đèn lồng đỏ",w:89,h:150,k:"tuong",c:8,ev:1}, {id:"mai",n:"Cây mai vàng",w:159,h:225,k:"san",c:20,a:"streak3",ev:1,h1:3}, {id:"dao",n:"Cây đào",w:163,h:222,k:"san",c:20,ev:1,h1:3}, {id:"noel",n:"Cây thông Noel",w:140,h:225,k:"san",c:20,ev:1},
  {id:"mamqua",n:"Mâm ngũ quả",w:120,h:112,k:"nho",c:12,ev:1,lx:1}, {id:"banhchung",n:"Bánh chưng bánh tét",w:124,h:90,k:"nho",c:10,ev:1,lx:1}, {id:"hopmut",n:"Hộp mứt Tết",w:106,h:80,k:"nho",c:10,ev:1,lx:1},
  {id:"binhmai",n:"Bình mai vàng",w:100,h:116,k:"nho",c:12,ev:1,lx:1}, {id:"de",n:"Tượng dê Đinh Mùi",w:96,h:107,k:"nho",c:14,ev:1,lx:1}, {id:"devang",n:"Tượng dê vàng",w:110,h:154,k:"san",c:30,ev:1,lx:1},
  {id:"caudoi",n:"Câu đối đỏ",w:124,h:134,k:"tuong",c:10,ev:1,lx:1}, {id:"phao",n:"Dây pháo đỏ",w:44,h:146,k:"tuong",c:8,ev:1,lx:1}, {id:"dayphao",n:"Dây đèn lồng pháo",w:200,h:145,k:"tuong",c:12,ev:1,lx:1},
];
const SKIN = [
  {id:"w0",n:"Tường vôi kem",p:0,a1:"#fbeccb",a2:"#f1d8a4"}, {id:"w1",n:"Tường sọc xanh",p:200000,a1:"#d4ecf7",a2:"#b4d9ec"}, {id:"w2",n:"Tường hoa hồng",p:350000,a1:"#ffe3ea",a2:"#fbc7d5"}, {id:"w3",n:"Tường ốp gỗ",p:600000,a1:"#d9a468",a2:"#b97b40"}, {id:"w4",n:"Tường gạch đỏ",p:450000,a1:"#d98a66",a2:"#c06c49"}, {id:"w5",n:"Tường đêm sao",h1:3,a1:"#3d4a8c",a2:"#252a5c"},
  {id:"f0",n:"Sàn gỗ sáng",p:0,a1:"#e4b277",a2:"#cf9455"}, {id:"f1",n:"Sàn gạch bông",p:300000,a1:"#f6efe0",a2:"#8fc3c9"}, {id:"f2",n:"Sàn gỗ nâu",p:300000,a1:"#a9683a",a2:"#8a4f28"}, {id:"f3",n:"Sàn đá hoa",p:800000,a1:"#f4f4f6",a2:"#cfd6df"}, {id:"f4",n:"Sàn thảm đỏ",h1:3,a1:"#c8443c",a2:"#a52c2c"},
];
const FY = 590, ROOM_MAX = [0,0,14,24,40];                          // FY: chân tường; ROOM_MAX: số món theo cỡ nhà
const decoOf = id => DECO.find(d=>d.id===id), skinOf = id => SKIN.find(d=>d.id===id), anyOf = id => decoOf(id)||skinOf(id), decoImg = id => decoOf(id) ? `hd/d/${id}.png` : null;
// các phòng: phòng đang ở nằm trong S.deco.put/w/f, các phòng khác cất trong S.deco.rm
const ROOMS = [{id:"khach",n:"Phòng khách"}, {id:"ngu",n:"Phòng ngủ",lv:2,p:1500000,w:"w2",f:"f2"}, {id:"tam",n:"Phòng tắm",lv:2,p:2500000,w:"w1",f:"f3"}, {id:"bep",n:"Nhà bếp",lv:3,p:4000000,w:"w4",f:"f1"}];
const roomOf = id => ROOMS.find(r=>r.id===id), roomCur = () => S.deco.r||"khach";
const roomList = () => [{r:roomCur(),put:S.deco.put,w:S.deco.w,f:S.deco.f}, ...Object.keys(S.deco.rm||{}).filter(k=>k!==roomCur()).map(k=>({r:k,...S.deco.rm[k]}))];
const placed = id => roomList().reduce((a,R)=>a+R.put.filter(p=>p.i===id).length,0);
function comfort(){ if(!S.deco) return 0; const seen={}; let c=0;
  for(const R of roomList()){ for(const p of R.put){ const d=decoOf(p.i); if(!d) continue; let v=seen[p.i]?Math.round(d.c/3):d.c; if(d.rm&&d.rm===R.r) v=Math.round(v*1.5); c+=v; seen[p.i]=1; } c+=(R.w!==(roomOf(R.r).w||"w0")?5:0)+(R.f!==(roomOf(R.r).f||"f0")?5:0); }
  return c + hdecoC(); }
function roomSwitch(id){ if(id===roomCur()) return; const rm=S.deco.rm=S.deco.rm||{}; rm[roomCur()]={put:S.deco.put,w:S.deco.w,f:S.deco.f};
  const R=rm[id]||{put:[],w:roomOf(id).w||"w0",f:roomOf(id).f||"f0"}; delete rm[id]; S.deco.r=id; S.deco.put=R.put; S.deco.w=R.w; S.deco.f=R.f; rsel=rdrag=null; roomKey="";
  player.x=doorX()+20; player.y=FY+50; player.tx=doorX()+210; player.ty=FY+120; sfx("pop"); roomTool(); roomTray(); roomBar(); save(); }
function roomBuy(id, b){ const R=roomOf(id); if(S.house.lvl<R.lv) return toast(`Cần nhà cấp ${R.lv} trở lên mới có ${R.n.toLowerCase()}`);
  if(S.money<R.p) return toast(`Còn thiếu ${fmt(R.p-S.money)}`); if(!b.dataset.sure){ b.dataset.sure=1; b.innerHTML=`Mở với ${fmt(R.p)}?`; return; }
  S.money-=R.p; (S.deco.ro=S.deco.ro||{})[id]=1; sfx("build"); toast(`Đã mở ${R.n.toLowerCase()}, bày đồ thôi!`); hudUpdate(); roomSwitch(id); }
const roomB = () => Math.min(0.6, comfort()*0.002);                 // tiện nghi tăng tiền thuê, tối đa 60%
function roomMigrate(){
  if(S.deco){ if(S.deco.v!==2){ S.deco.v=2; S.deco.put.forEach(itemFix); } return; } S.deco={own:{w0:1,f0:1}, put:[], w:"w0", f:"f0", sl:0, v:2};
  for(const d of DECO) if(d.a){ const k=d.a.slice(0,-1), n=+d.a.slice(-1); if((S.ach[k]||0)>=n){ S.deco.own[d.id]=1; S.deco.nw=1; } }       // thành tựu đã nhận từ trước
}
function fromText(d){ const o=[]; if(d.a) o.push(`Thành tựu ${ACH.find(x=>x.k===d.a.slice(0,-1)).n} ${d.a.slice(-1)} sao`); if(d.h1) o.push("Mở "+CHEST[d.h1].n); if(d.lx) o.push("Chợ Tết 2027"); else if(d.ev) o.push("Sự kiện trên phố"); return o.join(", "); }
function giveDeco(id, quiet){ const d=anyOf(id); S.deco.own[id]=(S.deco.own[id]||0)+1; S.deco.nw=1; addLog(`Nhận đồ trang trí <b>${d.n}</b>`); if(!quiet) toast(`Nhận được ${d.n}, vào nhà để bày nhé!`); }
const achDeco = (k,n) => DECO.find(d=>d.a===k+n);
// mở hòm: thêm cơ hội ra đồ trang trí
const DECO_P = [0,0.3,0.45,0.7];
function decoRoll(c, R=Math.random){ if(R()>DECO_P[c]) return null; const L=[...DECO,...SKIN].filter(d=>d.h1 && (c===3?d.h1>=2:d.h1<=c)), f=L.filter(d=>!S.deco.own[d.id]), A=f.length&&R()<0.75?f:L; return A[Math.floor(R()*A.length)].id; }
function decoChest(id){ const d=anyOf(id), img=decoImg(id)||swatch(id); if((S.deco.own[id]||0)>=(decoOf(id)?3:1)){ const m=(d.c||15)*20000; addMoney(m); return {i:img,t:d.n,s:`Đã có đủ, đổi ${fmt(m)}`,c:"#ffc933"}; } giveDeco(id,true); return {i:img,t:d.n,s:"Đồ trang trí nhà",c:"#ff9dc4"}; }
// sự kiện trên phố: hàng xóm tặng đồ theo mùa
function decoEvent(){
  const m=new Date().getMonth()+1;
  if(m===12 && (HAVE.uni[4]||[]).length && !S.uniU[4]){ S.uniU[4]=1; addLog("Nhận đồng phục <b>Ông già Noel</b> cho nhân viên");
    evStrip({img:`hd/w${HAVE.uni[4][0]}u4_1.png`, title:"QUÀ GIÁNG SINH!", sub:"Mở đồng phục Ông già Noel cho mọi nhân viên, vào Nhân viên để thay đồ", tone:"gold", sfx:"lvl", burst:true}); return true; }
  const L=(m===12?["noel","noel","denday"]:m<=2?["mai","dao","denlong"]:["denlong","denday","mai","dao"]).filter(x=>(S.deco.own[x]||0)<3); if(!L.length) return false; const id=pick(L);
  const t=m===12?["QUÀ GIÁNG SINH!","Hàng xóm tặng bạn "]:m<=2?["QUÀ TẾT!","Cô Sáu biếu bạn "]:["HỘI CHỢ KHU PHỐ!","Bạn trúng thưởng "]; giveDeco(id,true);
  evStrip({img:decoImg(id), title:t[0], sub:t[1]+decoOf(id).n.toLowerCase()+", vào nhà bày thử nhé", tone:"gold", sfx:"lvl", burst:true}); return true;
}

// ---- Vẽ tường và sàn (vẽ sẵn một lần)
const roomC=document.createElement("canvas"); let roomKey="";
// hoa văn vẽ tay: lật gương 2x2 cho liền mạch
const TX = {};
function texTile(id){ if(TX[id]) return TX[id]; const im=IMG["tx_"+id], w=im.naturalWidth, h=im.naturalHeight, c=document.createElement("canvas"); c.width=w*2; c.height=h*2; const x=c.getContext("2d"); for(const i of [0,1]) for(const j of [0,1]){ x.save(); x.translate(i?w*2:0,j?h*2:0); x.scale(i?-1:1,j?-1:1); x.drawImage(im,0,0); x.restore(); } return TX[id]=c; }
function wallPaint(c, id, x0, y0, w, h){
  const t=texTile(id), tw={w0:640,w1:720,w2:680,w3:820,w4:760,w5:740}[id]||700, th=tw*t.height/t.width; c.save(); c.beginPath(); c.rect(x0,y0,w,h); c.clip();
  for(let x=W/2-tw*Math.ceil((W/2-x0)/tw);x<x0+w;x+=tw) for(let y=y0;y<y0+h;y+=th) c.drawImage(t,x,y,tw+0.5,th+0.5);
  const g=c.createLinearGradient(0,y0,0,y0+h); g.addColorStop(0,"#3d201233"); g.addColorStop(0.22,"#3d201200"); g.addColorStop(0.75,"#3d201200"); g.addColorStop(1,"#3d20121f"); c.fillStyle=g; c.fillRect(x0,y0,w,h); c.restore();
}
// sàn: kéo hoa văn theo phối cảnh, từng hàng ngang một
function floorPaint(c, id, x0, y0, w, h){
  const t=texTile(id), mid=x0+w/2, tw={f0:760,f1:980,f2:760,f3:860,f4:620}[id]||680, k=t.width/tw, step=0.5, sc=y=>1+(y-y0)/h*0.75, n=Math.ceil(w/2/tw)+1; c.save(); c.beginPath(); c.rect(x0,y0,w,h); c.clip();
  for(let y=y0;y<y0+h;y+=step){ const s=sc(y), v=((y-y0)*2.1/s*k)%t.height, sh=Math.min(Math.max(1,2.1/s/s*step*k),t.height-v); for(let i=-n;i<n;i++) c.drawImage(t,0,v,t.width,sh,mid+i*tw*s,y,tw*s+0.6,step+0.6); }
  const g=c.createLinearGradient(0,y0,0,y0+h); g.addColorStop(0,"#2a140a70"); g.addColorStop(0.16,"#2a140a20"); g.addColorStop(0.5,"#2a140a00"); g.addColorStop(1,"#2a140a22"); c.fillStyle=g; c.fillRect(x0,y0,w,h); c.restore();
}
const swatch = id => `hd/tx/${id}.jpg`;
const doorX = () => left()+Math.max(130,OX*0.35);
const RD = () => visit&&visit.dk || S.deco;                       // phòng đang vẽ: của mình hoặc của bạn đang ghé
function roomBg(){
  const id=[RD().w,RD().f,cv.width,cv.height].join("|");
  if(id!==roomKey){ roomKey=id; roomC.width=cv.width; roomC.height=cv.height; const c=roomC.getContext("2d"); c.setTransform(Q,0,0,Q,OX*Q,-OY*Q); const x0=left()-4, w=VW+8;
    wallPaint(c,RD().w,x0,OY-4,w,FY-OY+4); const v=c.createLinearGradient(x0,0,x0+w,0); v.addColorStop(0,"#00000030"); v.addColorStop(.18,"#00000000"); v.addColorStop(.82,"#00000000"); v.addColorStop(1,"#00000030"); c.fillStyle=v; c.fillRect(x0,OY-4,w,FY-OY);
    floorPaint(c,RD().f,x0,FY,w,H+OY-FY+4);
    const sk=c.createLinearGradient(0,FY-24,0,FY); sk.addColorStop(0,"#c98a4c"); sk.addColorStop(1,"#8a4f22"); c.fillStyle=sk; c.strokeStyle="#3d2012"; c.lineWidth=3.5; c.beginPath(); c.rect(x0-4,FY-24,w+8,24); c.fill(); c.stroke();
    c.fillStyle="#a5622c"; c.beginPath(); c.rect(x0-4,OY-4,w+8,16); c.fill(); c.stroke();
    const dx=doorX(); c.save(); c.shadowColor="#00000066"; c.shadowBlur=10*Q; c.drawImage(IMG.d_cua,dx-80,FY-264,160,266); c.restore(); c.drawImage(IMG.d_thamcua,dx-76,FY+6,152,31);
  }
  cx.setTransform(1,0,0,1,0,0); cx.drawImage(roomC,0,0); world();
}

// ---- Đồ đã bày
let redit=false, rsel=null, rdrag=null, rtab=0, rnight=false, rtake=null, rhold=null;   // rhold: chạm vào món đồ khi chưa bấm Trang trí, kéo đi là tự vào chế độ trang trí
const clampX = x => Math.max(left()+50,Math.min(right()-50,x));
const itemBox = p => { const d=decoOf(p.i), x=clampX(p.x); return {x0:x-d.w/2,x1:x+d.w/2,y0:p.y-d.h,y1:p.y,d,x}; };
// đồ nhỏ nằm trong khung của món lớn phía sau thì vẽ đè lên món đó
const itemZ = p => { const d=decoOf(p.i); if(d.k==="tuong") return -1e4+p.y; if(d.k==="tham") return 200+p.y*0.01; let z=p.y; if(d.k==="nho") for(const o of RD().put){ if(o===p) continue; const b=itemBox(o), x=clampX(p.x); if(b.d.k==="san"&&x>b.x0&&x<b.x1&&p.y>=b.y0-4&&p.y<=b.y1) z=Math.max(z,o.y+0.5); } return z; };
const TOPY = {tudg:52,bep:30,banan:34,kechen:6,ban:47,tu:6,ke:30,tulanh:5,ketsat:8,giuong:56,giuongvip:176,sofa:78,tv:94,beca:6};        // mặt bàn, nóc tủ: cách đỉnh hình bao nhiêu
function itemFix(p){                                                 // tranh trên tường, tủ dưới sàn, đồ nhỏ đặt lên mặt bàn tủ hoặc rơi xuống sàn
  const d=decoOf(p.i); p.x=clampX(p.x);
  if(d.k==="tuong"){ p.y=Math.max(OY+20+d.h,Math.min(FY-30,p.y)); return; }
  if(d.k==="tham"){ p.y=Math.max(FY+d.h+6,Math.min(H+OY-30,p.y)); return; }
  if(d.k==="nho"){ const on=S.deco.put.filter(o=>o!==p).map(itemBox).filter(b=>b.d.k==="san"&&TOPY[b.d.id]&&p.x>b.x0+8&&p.x<b.x1-8&&p.y>=b.y0-60&&p.y<b.y0+TOPY[b.d.id]+45).sort((a,b)=>b.y1-a.y1)[0]; if(on){ p.y=on.y0+TOPY[on.d.id]; return; } }
  p.y=Math.max(FY+12,Math.min(H+OY-20,p.y));
}
function roomItems(items){
  for(const p of RD().put){ const d=decoOf(p.i), im=IMG["d_"+p.i]; if(!d||!im) continue;
    items.push({y:itemZ(p), f:()=>{ const x=clampX(p.x), drag=rdrag&&rdrag.p===p; if(d.k==="san"||d.k==="nho"&&p.y>=FY+12) shadow(x,p.y-3,d.w*0.44,8);
      cx.save(); cx.translate(x,p.y); if(drag) cx.scale(1.05,1.05); if(p.f) cx.scale(-1,1); if(d.id==="denlong"){ cx.translate(0,-d.h); cx.rotate(Math.sin(S.t*1.6+p.x)*0.05); cx.translate(0,d.h); }
      if(redit&&rsel===p){ cx.shadowColor="#ffd23f"; cx.shadowBlur=22*Q; } else if(d.k==="tuong"){ cx.shadowColor="#00000055"; cx.shadowBlur=7*Q; cx.shadowOffsetY=4*Q; } cx.drawImage(im,-d.w/2,-d.h,d.w,d.h); cx.restore(); }}); }
}
function roomNight(){                                                // tắt đèn: phòng tối, chỉ còn quầng sáng quanh các loại đèn
  if(rnight){ cx.fillStyle="#101a4a78"; cx.fillRect(left()-5,0,VW+10,H+OY+5); }
  cx.save(); cx.globalCompositeOperation="lighter";
  for(const p of RD().put){ const r={dencay:170,denday:110,noel:110,denlong:100}[p.i]; if(!r) continue; const d=decoOf(p.i), x=clampX(p.x), y=p.y-d.h*(p.i==="dencay"?.82:.55), a=(rnight?0.55:0.15)*(0.85+0.15*Math.sin(S.t*3+p.x)), g=cx.createRadialGradient(x,y,5,x,y,r); g.addColorStop(0,`rgba(255,214,120,${a})`); g.addColorStop(1,"rgba(255,214,120,0)"); cx.fillStyle=g; cx.fillRect(x-r,y-r,r*2,r*2); }
  cx.restore();
}

// ---- Bấm trong phòng
const roomHit = p => [...S.deco.put].sort((a,b)=>itemZ(b)-itemZ(a)).find(o=>{ const b=itemBox(o); return p.x>b.x0&&p.x<b.x1&&p.y>b.y0&&p.y<b.y1; });
function roomDown(p){
  const o=roomHit(p);
  if(redit){ rsel=o||null; if(o){ rdrag={p:o,dx:clampX(o.x)-p.x,dy:o.y-p.y}; sfx("pop"); } roomTool(); return; }
  rhold = o ? {o,x:p.x,y:p.y} : null;
  if(!o && Math.abs(p.x-doorX())<74 && p.y>FY-262 && p.y<FY+10) return roomExit();
  if(o && /^giuong/.test(o.i)) return roomSleep(o);
  if(o && o.i==="dencay"){ rnight=!rnight; sfx("pop"); return; }
  if(o && o.i==="loa"){ sfx("lvl"); for(let i=0;i<6;i++) floatText(o.x+rnd(-80,80),o.y-120-rnd(0,50),pick(["♪","♫"]),pick(["#ffd23f","#ff9dc4","#8fe0ff"])); return; }
  if(o && o.i==="bontam") return roomBath(o);
  if(o && (o.i==="bep"||o.i==="noicom")){ sfx("pop"); floatText(o.x,o.y-decoOf(o.i).h-10,pick(["Thơm phức!","Cơm chín rồi!","Nấu canh chua nè!"]),"#ffd23f"); return; }
  if(o && o.i==="meo"){ sfx("coin"); floatText(o.x,o.y-110,pick(["Tiền vô như nước!","Mua may bán đắt!","Phát tài phát lộc!"])); return; }
  player.tx=clampX(p.x); player.ty=Math.max(FY+44,Math.min(FY+236,p.y)); floatText(player.tx,player.ty-6,"•","#fff");
}
function roomBath(o){ const m=Math.ceil(((S.deco.bt||0)+18e5-Date.now())/60000); if(m>0) return toast(`Mới tắm xong, ${m} phút nữa tắm tiếp nhé`); const x=10+Math.round(comfort()*0.4); S.deco.bt=Date.now(); sfx("lvl"); gainXp(x); for(let i=0;i<6;i++) floatText(o.x+rnd(-50,50),o.y-120-rnd(0,40),"○","#bfe8ff"); floatText(o.x,o.y-170,`Tắm mát quá! +${x} KN`,"#b9f5a0"); save(); hudUpdate(); }
function roomSleep(o){ const m=Math.ceil((S.deco.sl+18e5-Date.now())/60000); if(m>0) return toast(`Chưa buồn ngủ, ${m} phút nữa ngủ tiếp nhé`); const x=15+Math.round(comfort()*0.6); S.deco.sl=Date.now(); flash("#101a4a"); sfx("lvl"); gainXp(x); floatText(o.x,o.y-150,`Ngủ ngon quá! +${x} KN`,"#b9f5a0"); save(); hudUpdate(); }
addEventListener("pointermove",e=>{
  if(rtake){ const dx=e.clientX-rtake.x, dy=rtake.y-e.clientY;                     // kéo ngang: lướt khay đồ, kéo lên (kể cả chéo): lấy món ra
    if(rtake.pan || Math.abs(dx)>10 && dy<Math.abs(dx)*0.45){ rtake.pan=1; rtake.el._drag=true; rtake.l.scrollLeft=rtake.sl-dx*(rtake.l.offsetWidth/(rtake.l.getBoundingClientRect().width||1)); return; } }
  if(rtake && rtake.y-e.clientY>14){ const {id,el}=rtake, d=decoOf(id); rtake=null; if(d && (S.deco.own[id]||0)>placed(id)){ el._drag=true; const p=stagePos(e), o=putItem(id,p.x,p.y+d.h/2,true); if(o) rdrag={p:o,dx:0,dy:d.h/2}; } }
  if(rhold && !rdrag && zone==="room" && !visit){ const h=stagePos(e), o=rhold.o; if(Math.hypot(h.x-rhold.x,h.y-rhold.y)>16){ const {x,y}=rhold; rhold=null; if(S.deco.put.includes(o)){ roomEdit(true); rsel=o; $("stagein").classList.add("rdg"); rdrag={p:o,dx:clampX(o.x)-x,dy:o.y-y}; } } }
  if(!rdrag) return; $("stagein").classList.add("rdg"); const p=stagePos(e), q=rdrag.p, d=decoOf(q.i); q.x=p.x+rdrag.dx; q.y=p.y+rdrag.dy; if(d.k==="tuong") q.y=Math.max(OY+20+d.h,Math.min(FY-30,q.y)); else if(d.k!=="nho") q.y=Math.max(FY+12,q.y); roomTool();
});
addEventListener("pointerup",()=>{ $("stagein").classList.remove("rdg"); rtake=rhold=null; if(!rdrag) return; itemFix(rdrag.p); rdrag=null; roomTool(); roomTray(); roomBar(); save(); });
addEventListener("pointercancel",()=>{ $("stagein").classList.remove("rdg"); rtake=rhold=null; if(rdrag){ itemFix(rdrag.p); rdrag=null; roomTool(); roomTray(); save(); } });

// ---- Thanh bày đồ
const RTAB = [["Nội thất",d=>d.k==="san"||d.k==="tham"],["Treo tường",d=>d.k==="tuong"],["Đồ nhỏ",d=>d.k==="nho"],["Tường, sàn"]];
const freeOf = id => (S.deco.own[id]||0)-(decoOf(id)?placed(id):0);
function roomTray(){
  const t=$("tray"); if(!redit){ t.style.display="none"; return; } t.style.display="flex"; const old=t.querySelector(".tlist"), sc=old&&+t.dataset.tab===rtab?old.scrollLeft:0; t.dataset.tab=rtab;
  const sk=rtab===3, rank=d=>(freeOf(d.id)>0?0:d.p!=null?2:4)+(d.rm&&d.rm!==roomCur()?1:0), L=(sk?SKIN.map(d=>d):DECO.filter(RTAB[rtab][1])); if(!sk) L.sort((a,b)=>rank(a)-rank(b));
  t.innerHTML=`<div class="ttabs">${RTAB.map((r,i)=>`<div class="${i===rtab?"on":""}" data-t="${i}">${r[0]}</div>`).join("")}</div><div class="tlist">${L.map(d=>{ const own=S.deco.own[d.id]||0, f=freeOf(d.id), use=S.deco.w===d.id||S.deco.f===d.id;
      return `<div class="tit ${f>0?"has":d.p!=null?"buy":"lockd"} ${use?"use":""}" data-i="${d.id}" title="${d.n}${d.p==null?": "+fromText(d):""}"><img draggable="false" src="${sk?swatch(d.id):decoImg(d.id)}"><b>${d.n}</b><span>${sk?(use?"Đang dùng":own?"Dùng":d.p!=null?fmt(d.p):"Cách nhận"):f>0?`Bày (còn ${f})`:d.p!=null?fmt(d.p):own?"Đã bày hết":"Cách nhận"}</span>${d.c?`<i>+${d.c}</i>`:""}</div>`; }).join("")}</div><div class="tend"><small>Đã bày<b>${S.deco.put.length}/${roomMax()||0}</b></small><div class="btn green" id="tdone">Xong</div></div>`;
  const l=t.querySelector(".tlist"); l.scrollLeft=sc; l.onwheel=e=>{ l.scrollLeft+=e.deltaY||e.deltaX; e.preventDefault(); };
  t.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{ rtab=+b.dataset.t; sfx("pop"); roomTray(); });
  t.querySelectorAll("[data-i]").forEach(b=>{ b.onpointerdown=e=>{ b._drag=false; rtake={id:b.dataset.i,x:e.clientX,y:e.clientY,el:b,l:b.parentNode,sl:b.parentNode.scrollLeft}; }; b.onclick=()=>{ if(!b._drag) trayClick(b.dataset.i); }; });
  $("tdone").onclick=()=>roomEdit(false);
}
function putItem(id,x,y,drag){ const M=roomMax(); if(S.deco.put.length>=M){ toast(`Nhà này bày tối đa ${M} món, xây nhà lớn hơn để bày thêm`); return null; } const o={i:id,x,y,f:0}; S.deco.put.push(o); rsel=o; sfx("buy"); if(!drag){ itemFix(o); roomTray(); save(); } roomTool(); return o; }
function trayClick(id){
  const d=anyOf(id), own=S.deco.own[id]||0, from="Nhận từ: "+fromText(d);
  if(!decoOf(id)){ if(!own){ if(d.p==null) return toast(from,4000); if(S.money<d.p) return toast(`Còn thiếu ${fmt(d.p-S.money)}`); S.money-=d.p; S.deco.own[id]=1; sfx("buy"); } else sfx("pop"); S.deco[id[0]]=id; roomTray(); roomBar(); hudUpdate(); return save(); }
  if(S.deco.put.length>=roomMax()) return putItem(id);
  if(freeOf(id)<=0){ if(d.p==null) return toast(own?`${d.n} đã bày rồi. ${from}`:from,4000); if(S.money<d.p) return toast(`Còn thiếu ${fmt(d.p-S.money)}`); S.money-=d.p; S.deco.own[id]=own+1; hudUpdate(); }
  const G=k=>k==="nho"?"san":k, same=S.deco.put.filter(o=>G(decoOf(o.i).k)===G(d.k)); let x=W/2; for(let j=0;j<15;j++){ const q=W/2+(j%2?-1:1)*Math.ceil(j/2)*95; if(!same.some(o=>Math.abs(o.x-q)<(d.w+decoOf(o.i).w)*0.46)){ x=q; break; } }
  putItem(id,x,d.k==="tuong"?FY-210:d.k==="tham"?FY+150:d.k==="nho"?FY+90:FY+40); roomBar();
}
function roomTool(){                                                 // nút Lật, Cất trên món đang chọn
  const t=$("dtool"); if(!redit||!rsel||rdrag||!S.deco.put.includes(rsel)){ t.style.display="none"; return; } const b=itemBox(rsel); t.style.display="flex"; t.style.left=Math.max(90,Math.min(VW-90,b.x+OX))+"px"; t.style.top=Math.max(84,b.y0-OY-50)+"px";
  if(!t.innerHTML){ t.innerHTML=`<div class="btn blue s" id="dflip">Lật</div><div class="btn red s" id="dback">Cất</div>`; $("dflip").onclick=()=>{ rsel.f=rsel.f?0:1; sfx("pop"); save(); }; $("dback").onclick=()=>{ S.deco.put=S.deco.put.filter(o=>o!==rsel); rsel=null; sfx("pop"); roomTool(); roomTray(); roomBar(); save(); }; }
}
function roomEdit(v){ redit=v; rsel=rdrag=null; if(v){ S.deco.nw=0; rnight=false; } $("stagein").classList.toggle("redit",v); roomTool(); roomTray(); roomBar(); hudUpdate(); save(); }
function roomBar(){ $("rbar").innerHTML=`<div class="rtabs">${ROOMS.map(R=>{ const own=R.id==="khach"||(S.deco.ro||{})[R.id]; return `<div class="${R.id===roomCur()?"on":""} ${own?"":"lk"}" data-rm="${R.id}">${R.n}${own?"":`<small>${S.house.lvl<R.lv?`Nhà cấp ${R.lv}`:fmt(R.p)}</small>`}</div>`; }).join("")}</div><div class="rinfo"><b>${roomOf(roomCur()).n}</b><span><img class=ic src=hd/e/dep.svg> Tiện nghi ${comfort()}</span><span><img class=ic src=hd/e/coin.svg> Tiền thuê +${Math.round(roomB()*100)}%</span></div><div class="btn blue" id="rb3">Phân hủy</div><div class="btn green" id="rb1">${redit?"Xong":"Trang trí"}</div><div class="btn" id="rb2">Ra ngoài</div>`; $("rb1").onclick=()=>roomEdit(!redit); $("rb2").onclick=roomExit; $("rb3").onclick=()=>crafModal(0);
  document.querySelectorAll("#rbar [data-rm]").forEach(b=>b.onclick=()=>{ const id=b.dataset.rm; if(id==="khach"||(S.deco.ro||{})[id]) roomSwitch(id); else roomBuy(id,b); }); }
function roomEnter(){ if(S.house.lvl<2) return toast("Xây nhà trước đã rồi mới vào ở được"); if(zone==="lot") lotLeave(); zone="room"; npcs=[]; floats=[]; resetPlayer(); player.x=doorX()+20; player.y=FY+50; player.tx=doorX()+210; player.ty=FY+120; petReset(); $("stagein").classList.add("inroom"); sfx("pop"); rideReset(); roomEdit(false); if(!S.deco.put.length) toast("Nhà còn trống trơn, bấm nút Trang trí để sắm đồ nhé",4000); }
function roomExit(){ setZone("home"); }
function roomLeave(){ redit=false; rsel=rdrag=null; $("stagein").classList.remove("inroom","redit"); $("tray").style.display="none"; $("dtool").style.display="none"; }

"use strict";
// ================= DỮ LIỆU =================
const W = 1152, H = 864;                 // khung gốc; trục x của thế giới luôn lấy 576 làm giữa
let VW = 1152, OX = 0, Q = 1, SC = 1, PH = false, TXS = 1;            // bề ngang thật của sân khấu, lề trái, số điểm ảnh trên 1 đơn vị
const OY = 56;                           // đẩy cảnh lên để lòng đường không bị thanh dưới che
const left = () => -OX, right = () => W+OX;
const WALK_Y0 = 690, WALK_Y1 = 792, SLOT_Y = 706, ROAD_Y = 834;
let SLOT_X = [170, 400, 740, 970];
const CHAR_H = 150;
const FONT = "'Baloo 2',system-ui,'Segoe UI',Roboto,Arial,sans-serif";
const NUMF = new Intl.NumberFormat("vi-VN"), fmt = n => NUMF.format(Math.round(n)) + "đ";   // tạo bộ định dạng một lần: toLocaleString mỗi lần gọi rất chậm

const GOODS = [
  {n:"Bánh mì", p:5000},{n:"Nước mía", p:8000},{n:"Hoa hồng", p:25000},{n:"Chuối", p:12000},
  {n:"Cam", p:18000},{n:"Xoài", p:22000},{n:"Gấu bông", p:40000},{n:"Áo thun", p:35000},
  {n:"Quần jean", p:45000},{n:"Dép", p:20000},{n:"Nón lá", p:15000},{n:"Tô phở", p:30000},
  {n:"Nước ngọt", p:10000},{n:"Rau", p:8000},{n:"Kẹo", p:6000},{n:"Dưa hấu", p:25000},
  {n:"Bắp nướng", p:12000},{n:"Xôi gà", p:22000},{n:"Chè ba màu", p:16000},{n:"Trà sữa", p:28000},
  {n:"Cà phê sữa đá", p:18000},{n:"Dừa tươi", p:20000},{n:"Bánh bao", p:14000},{n:"Hột vịt lộn", p:9000},
  {n:"Gỏi cuốn", p:15000},{n:"Bánh tráng trộn", p:20000},{n:"Kem ốc quế", p:12000},{n:"Cá viên chiên", p:17000},
  {n:"Cơm tấm", p:42000},{n:"Bún bò", p:45000},{n:"Chả giò", p:18000},{n:"Bánh xèo", p:32000},
  {n:"Thanh long", p:28000},{n:"Sầu riêng", p:95000},{n:"Nho", p:52000},{n:"Dâu tây", p:68000},
  {n:"Hoa hướng dương", p:32000},{n:"Hoa sen", p:38000},{n:"Chậu xương rồng", p:48000},{n:"Bong bóng", p:15000},
  {n:"Xe đồ chơi", p:65000},{n:"Trái banh", p:55000},{n:"Lồng đèn ông sao", p:36000},{n:"Kính mát", p:75000},
  {n:"Ba lô", p:120000},{n:"Đồng hồ", p:160000},{n:"Giày thể thao", p:180000},{n:"Tai nghe", p:140000},
].slice(0,HAVE.goods);
const STALLS = [
  // s: [thu hút, được giá %, bán chạy %]
  {n:"Xe bánh mì", cost:100000, g:[0,12], s:[14,2,8]},
  {n:"Xe nước mía", cost:80000, g:[1,12], s:[18,0,6]},
  {n:"Quầy hoa", cost:150000, g:[2,36,37,38], s:[12,6,2]},
  {n:"Xe trái cây", cost:200000, g:[3,4,5,15], s:[12,3,8]},
  {n:"Gánh hàng rong", cost:30000, g:[13,10,14,9], s:[8,0,4]},
  {n:"Quầy đồ chơi", cost:260000, g:[6,14,39,40,41,42], s:[20,3,3]},
  {n:"Sạp quần áo", cost:320000, g:[7,8,9,10], s:[10,7,5]},
  {n:"Xe phở", cost:400000, g:[11,12], s:[18,5,6]},
  {n:"Xe cà phê trà sữa", cost:520000, lv:3, g:[19,20], s:[26,3,9]},
  {n:"Xe chè và kem", cost:600000, lv:4, g:[18,26], s:[28,2,12]},
  {n:"Xe đồ nướng", cost:750000, lv:5, g:[16,27], s:[24,4,14]},
  {n:"Xe bánh bao", cost:900000, lv:6, g:[22,23,17], s:[18,6,14]},
  {n:"Xe ăn vặt", cost:1200000, lv:8, g:[24,25,30], s:[30,4,12]},
  {n:"Quán cơm bún", cost:1800000, lv:10, g:[28,29,31,12], s:[24,9,8]},
  {n:"Sạp trái cây xịn", cost:2600000, lv:12, g:[21,32,33,34,35], s:[20,12,8]},
  {n:"Quầy phụ kiện", cost:4000000, lv:15, g:[43,44,45,46,47], s:[22,16,5]},
].slice(0,HAVE.stalls);
// quầy miền sông nước: chỉ đặt được ở KP11 "Phố Sông Nước" (hình hd/s17..s20.png)
const RIVER0 = STALLS.length;
STALLS.push(
  {n:"Ghe trái cây", cost:3000000, lv:21, g:[3,5,15,32,33], s:[24,12,10], river:1},
  {n:"Ghe hủ tiếu", cost:3500000, lv:21, g:[11,29,30,31], s:[28,10,10], river:1},
  {n:"Xe dừa tươi", cost:2800000, lv:21, g:[21,1,12,20], s:[26,8,14], river:1},
  {n:"Ghe bông", cost:4200000, lv:23, g:[37,2,36,10], s:[22,16,8], river:1});
const KPN = 11, KP_RIVER = 11, kpList = () => Array.from({length:KPN},(_,i)=>i+1);
const stallOk = (t,k) => !!STALLS[t].river === (k===KP_RIVER);
STALLS.forEach(t=>t.g=t.g.filter(g=>g<GOODS.length));
// hut: nổi bật, thêm khách ghé (%), si: mua sỉ rẻ hơn (%)
const VEH = [
  {n:"Đi bộ + gánh", cap:20, speed:92, cost:0, spr:-1, hut:0, si:0},
  {n:"Xe Wave", cap:50, speed:128, cost:800000, spr:0, hut:1, si:1},
  {n:"Xe tay ga hồng", cap:90, speed:148, cost:2500000, spr:2, hut:4, si:2},
  {n:"Xe ba gác", cap:200, speed:136, cost:6000000, spr:3, hut:2, si:6},
  {n:"Mô tô thể thao", cap:130, speed:185, cost:12000000, spr:1, hut:9, si:3},
  {n:"Xe lam", cap:300, speed:140, cost:20000000, spr:9, img:"v1", h:176, hut:6, si:8},
  {n:"Xe bán tải", cap:380, speed:160, cost:28000000, spr:9, img:"v2", h:172, hut:8, si:8},
  {n:"Xe tải nhỏ", cap:520, speed:150, cost:42000000, spr:9, img:"v3", h:196, hut:5, si:12},
  {n:"Xe bán hàng lưu động", cap:700, speed:158, cost:80000000, spr:9, img:"v4", h:200, hut:14, si:10},
].slice(0,5+HAVE.veh);
const VEH_MAX = 5, vlv = i => (S.vlv&&S.vlv[i])||1;
function vst(i=S.veh, l=vlv(i)){ const v=VEH[i], u=l-1; return {cap:Math.round(v.cap*(1+0.1*u)), speed:Math.round(v.speed*(1+0.025*u)), hut:v.hut+u, si:v.si+u*0.5}; }
const vehUp = i => Math.round(VEH[i].cost*0.25*Math.pow(vlv(i),1.6)/10000)*10000;
const FRIENDS = [
  {n:"Hà Tôn", c:2, lv:12}, {n:"Pine", c:3, lv:20}, {n:"Il Tu", c:4, lv:8},
  {n:"Đỗ Đạt", c:0, lv:15}, {n:"Tấm", c:5, lv:6}, {n:"Nguyên", c:1, lv:25},
  {n:"Hà REM", c:6, lv:18}, {n:"Trâm", c:7, lv:10},
];
const OLD_CLOTHES = [60000,90000,120000,80000,150000,200000,120000,70000,140000,180000,40000,250000];   // giá đồ cũ, để hoàn tiền
const HOUSE = [
  {n:"Mảnh đất", cost:1500000, cap:0, inc:0, d:"Mua đất để bắt đầu xây nhà"},
  {n:"Nhà tạm", cost:3000000, cap:10, inc:3000, d:"Chứa +10 hàng, thu 3.000đ/phút"},
  {n:"Nhà cấp 4", cost:12000000, cap:30, inc:15000, d:"Chứa +30 hàng, thu 15.000đ/phút"},
  {n:"Nhà phố 3 tầng", cost:40000000, cap:80, inc:60000, d:"Chứa +80 hàng, thu 60.000đ/phút"},
];
// Nhân viên
// tên theo đúng người trong hình: nam/nữ và tuổi
const STAFF_N = {1:["Anh Tèo","Chú Bảy","Anh Phát","Chú Năm"], 2:["Chị Lan","Chị Mận","Chị Đào","Dì Tư"], 3:["Anh Khoa","Cậu Bi","Cậu Lộc","Anh Tí"], 4:["Cô Thảo","Chị My","Cô Vy","Chị Trúc"],
  9:["Anh Tuấn","Cậu Hưng","Anh Kiệt","Anh Duy"], 10:["Chị Hân","Chị Ngọc","Chị Thư","Cô Linh"], 11:["Bếp Long","Chú Thành","Chú Hòa","Bếp Dũng"], 12:["Cô Năm","Dì Bảy","Cô Lài","Dì Hồng"],
  5:["Bác Hai","Ông Tư","Bác Sáu","Ông Chín"], 6:["Dì Sáu","Cô Ba","Dì Út","Bà Tám"], 7:["Cu Tí","Nhóc Bo","Cu Bin","Nhóc Tôm"], 8:["Bé Na","Bé Su","Bé Bơ","Bé Mít"]};
const STAFF_CH = [1,2,3,4,5,6,9,10,11,12];                                       // người có thể thuê
function staffName(c, skip=[]){ const used=Object.values(S.staff).flat().filter(Boolean).map(x=>x.n).concat(skip), l=STAFF_N[c]; return pick(l.filter(n=>!used.includes(n)).length?l.filter(n=>!used.includes(n)):l); }
const staffPic = (c,i=0) => `<span class="hawk" style="--d:${-i*0.9}s"><img class="me" src="hd/w${c}_${c>8||(""+c).includes("u")?5:1}.png"><i></i><i></i><i></i></span>`;
// câu rao theo từng loại quầy
const CRY = [["Bánh mì nóng giòn đây!","Bánh mì đặc ruột thơm bơ!"],["Nước mía mát lạnh đây!","Một ly cho đã khát nè!"],["Hoa tươi mới cắt đây!","Mua hoa tặng người thương!"],["Trái cây ngọt lịm đây!","Cam xoài chuối, ngon rẻ!"],
  ["Ai mua gì hông, ghé xem!","Rau sạch, kẹo ngọt đây!"],["Đồ chơi cho bé đây!","Gấu bông mềm ơi là mềm!"],["Áo quần mẫu mới đây!","Xả hàng, đẹp mà rẻ!"],["Phở nóng hổi vừa thổi vừa ăn!","Phở bò thơm lừng đây!"],
  ["Cà phê sữa đá đây!","Trà sữa trân châu nè!"],["Chè ba màu mát lạnh!","Kem đây, kem đây!"],["Bắp nướng mỡ hành đây!","Cá viên chiên nóng hổi!"],["Bánh bao nóng đây!","Bánh bao, hột vịt lộn đây!"],
  ["Gỏi cuốn tôm tươi nè!","Bánh tráng trộn cay cay!"],["Cơm tấm sườn nướng đây!","Bún bò cay thơm lừng!"],["Sầu riêng chín cây đây!","Dâu tây, nho tươi nè!"],["Ba lô, giày xịn giá mềm!","Đồng hồ, tai nghe đây!"]];
const SKILL = {
  moi:{n:"Mời khách", i:"<img class=ic src=hd/e/moi.svg>", d:"Kéo thêm khách tới quầy"},
  le:{n:"Lanh lẹ", i:"<img class=ic src=hd/e/bolt.svg>", d:"Bán nhanh hơn khi bạn ở khu khác"},
  tay:{n:"Mát tay", i:"<img class=ic src=hd/e/tay.svg>", d:"Bán được giá cao hơn 8%"},
  can:{n:"Cẩn thận", i:"<img class=ic src=hd/e/can.svg>", d:"Không bao giờ để khách quỵt"},
};
// chỉ số nhân viên: mỗi người một khác, đào tạo thì tăng
const SS = {duyen:["<img class=ic src=hd/e/moi.svg>","Duyên","moi",v=>`Khách chọn quầy này +${v*5}%`], nhanh:["<img class=ic src=hd/e/bolt.svg>","Nhanh tay","le",v=>`Tự bán nhanh hơn ${v}%`], kheo:["<img class=ic src=hd/e/tay.svg>","Khéo miệng","tay",v=>`Giá bán +${(v*0.4).toFixed(1).replace(".",",")}%`], ky:["<img class=ic src=hd/e/can.svg>","Kỹ tính","can",v=>`Giảm khách quỵt ${50+Math.min(50,v*1.5)}%`]}, SS_MAX = 25;
function rollStaff(st, R=Math.random){ st.s={}; for(const k in SS) st.s[k]=3+Math.floor(R()*6)+(SS[k][2]===st.sk?5:0); for(let i=1;i<(st.lv||1);i++) trainStaff(st); return st; }
function trainStaff(st){ for(const k in SS) st.s[k]+=SS[k][2]===st.sk?3:2; }
// đồng phục: hình hd/w{người}u{bộ}_1 (đứng), _5 (rao); HAVE.uni = người đã có hình
const UNI = [{n:"Đồ của mình",c:"#e0c79a"},{n:"Đồng phục quầy",p:300000,lv:3,b:3,c:"#4aa3ea"},{n:"Áo gấm Tết",p:1800000,lv:10,b:7,c:"#ff5148"},{n:"Quản lý sang trọng",p:8000000,lv:20,b:12,c:"#ffc933"},
  {n:"Ông già Noel",b:12,c:"#e8343a",ev:"noel",how:"Quà sự kiện Giáng sinh trên phố (tháng 12)"},{n:"Áo dài khăn đóng",b:15,c:"#2f6fd6",a:"staff",how:"Đạt thành tựu Ông chủ 3 sao"},
  {n:"Áo dài Tết 2027",b:10,c:"#ff3b30",ev:"tet",how:"Đổi bằng lì xì ở Chợ Tết 2027"}];
const uniOpen = n => { const u=UNI[n]; return !!(S.uniU&&S.uniU[n]) || !!(u.a && (S.ach[u.a]||0)>=3); };   // đồ chỉ mở bằng thành tựu / sự kiện: mặc được cho mọi nhân viên
const stC = st => st.o&&(HAVE.uni[st.o]||[]).includes(st.c) ? st.c+"u"+st.o : st.c;
const sts = (st,k) => st.s[k]+(st.o?UNI[st.o].b:0);
const STS = [["<img class=ic src=hd/e/moi.svg>","Thu hút",v=>`+${v}%`,60],["<img class=ic src=hd/e/coin.svg>","Được giá",v=>`+${v}%`,50],["<img class=ic src=hd/e/fire.svg>","Bán chạy",v=>`+${v}%`,30]];
const stallSt = (t,lv=1,b=1) => [Math.round(STALLS[t].s[0]*(1+0.2*(lv-1)))+BAC[b].k, STALLS[t].s[1]+8*(lv-1)+BAC[b].g, Math.round(STALLS[t].s[2]*(1+0.2*(lv-1)))+BAC[b].m];
const STAFF_FEE = 0.1, STAFF_MAX = 5, STALL_MAX = 5;
const hireCost = k => 60000 + (k-1)*60000;
const staffUp = (k,st) => Math.round(90000*Math.pow(st.lv,1.4)*(1+(k-1)*0.3)/1000)*1000;
const stallUp = (s,k=S.kp) => Math.round(STALLS[s.t].cost*(0.8+0.9*(s.lv||1))*(1+0.3*(k-1))/1000)*1000;   // khu phố càng xa càng đắt
// Điểm danh 7 ngày
const DAILY = [{m:50000},{m:80000},{m:120000,ch:1},{m:160000,pt:1},{m:220000,ch:2},{m:300000},{m:600000,pt:3,ch:3}];
// Thành tựu
const ACH = [
  {k:"sold", n:"Tay buôn", ic:"i1", t:[50,300,1500,6000], d:n=>`Bán ${n.toLocaleString("vi-VN")} món hàng`, v:()=>S.sold, r:[60000,250000,1000000,4000000]},
  {k:"earn", n:"Đại gia vỉa hè", ic:"ui10", t:[1e6,1e7,6e7,3e8], d:n=>`Kiếm tổng cộng ${fmt(n)}`, v:()=>S.earned, r:[80000,400000,2000000,8000000]},
  {k:"staff", n:"Ông chủ", ic:"n1", t:[1,4,12,40], d:n=>`Thuê ${n} nhân viên`, v:()=>staffCount(), r:[80000,300000,1500000,8000000]},
  {k:"kp", n:"Phủ sóng khu phố", ic:"n6", t:[2,4,7,10], d:n=>`Có quầy ở ${n} khu phố`, v:()=>Object.values(S.stalls).filter(a=>a.some(Boolean)).length, r:[100000,400000,1500000,6000000]},
  {k:"house", n:"An cư", ic:"ui8", t:[1,2,3,4], d:n=>`Nhà đất đạt bậc ${n}: ${HOUSE[n-1].n}`, v:()=>S.house.lvl, r:[200000,400000,1500000,5000000]},
  {k:"est", n:"Ông trùm nhà đất", ic:"ho4", t:[1,2,4,6], d:n=>`Mua ${n} căn nhà cho thuê`, v:()=>estN(), r:[300000,1000000,6000000,30000000]},
  {k:"thug", n:"Không sợ bảo kê", ic:"cl2", t:[1,5,20], d:n=>`Đuổi bảo kê ${n} lần`, v:()=>S.thug, r:[100000,500000,2000000]},
  {k:"boss", n:"Trùm của các trùm", ic:"thug", t:[1,4,7,10], d:n=>`Hạ ${n} trùm khu phố`, v:()=>Object.keys(S.boss).length, r:[200000,800000,3000000,10000000]},
  {k:"streak", n:"Chăm chỉ", ic:"n2", t:[3,7,30], d:n=>`Điểm danh liền ${n} ngày`, v:()=>S.day.best, r:[150000,500000,3000000]},
];

// ================= ẢNH =================
const IMG = {};
function loadImgs(cb){
  const list = {bgm:"bgm.jpg", bghome:"bghome.jpg", ...(HAVE.est?{bgst:"bgst.jpg",shed1:"shed1.png",shed2:"shed2.png",shed3:"shed3.png",shed4:"shed4.png"}:{}), p5:"p5.png", ms1:"ms1.png", ms2:"ms2.png", ms3:"ms3.png", ms4:"ms4.png"};
  for(let k=1;k<=KPN;k++) list["bg"+k]=`bg${k}.jpg`; for(let i=RIVER0+1;i<=STALLS.length;i++) list["s"+i]=`s${i}.png`;
  for(let i=9;i<=HAVE.stalls;i++) list["s"+i]=`s${i}.png`; for(let i=1;i<=HAVE.veh;i++) { list["v"+i]=`v${i}.png`; list["v"+i+"w"]=`v${i}w.png`; }
  for(const u in HAVE.uni) for(const c of HAVE.uni[u]) for(const k of [1,5]) list[`w${c}u${u}_${k}`]=`w${c}u${u}_${k}.png`;
  for(let i=9;i<=12;i++){ list["c"+i]=`c${i}.png`; list[`w${i}_1`]=`w${i}_1.png`; list[`w${i}_5`]=`w${i}_5.png`; }
  for(let i=1;i<=8;i++){ list["c"+i]=`c${i}.png`; list["s"+i]=`s${i}.png`; for(let k=1;k<=4;k++) list[`w${i}_${k}`]=`w${i}_${k}.png`; for(let k=0;k<4;k++) list[`r${i}_${k}`]=`r${i}_${k}.png`; }
  for(let i=0;i<4;i++) list["p"+i]=`p${i}.png`; for(let i=1;i<=6;i++) list["hm"+i]=`hm${i}.png`; for(let i=1;i<=STALLS.length;i++) for(const b of [2,3]) list[`s${i}_${b}`]=`s${i}_${b}.png`; for(const d of DECO) list["d_"+d.id]=`d/${d.id}.png`; for(const k of ["cua","thamcua"]) list["d_"+k]=`d/${k}.png`; for(const d of SKIN) list["tx_"+d.id]=`tx/${d.id}.jpg`; for(const p of PETS) for(const k of ["sit","walk","sleep"]) list[`pt_${p.id}_${k}`]=`pt/${p.id}_${k}.png`;
  for(let k=1;k<=4;k++) list[`x1_${k}`]=`x1_${k}.png`;
  for(let i=1;i<=HAVE.goods;i++) list["i"+i]=`i${i}.png`;
  for(let i=1;i<=4;i++) list["ho"+i]=`ho${i}.png`;
  for(let i=1;i<=6;i++) for(const b of ["","b"]) if(HAVE.est) list["en"+i+b]=`en${i}${b}.png`;
  const keys = Object.keys(list), bar = document.getElementById("loadbar"); let done = 0;
  for(const k of keys){ const im=new Image(); im.onload=im.onerror=()=>{ done++; if(bar) bar.style.width=done/keys.length*100+"%"; if(done===keys.length) cb(); }; im.src="hd/"+list[k]+(/^(s\d+_3|shed[34])$/.test(k)?"?v=58":""); IMG[k]=im; }
}

// ================= ÂM THANH (tự tạo, không bản quyền) =================
const SND = { ctx:null, on:true, musicOn:false, step:0, timer:null };
function sndInit(){ if(BGM.paused) bgmPlay(); if(SND.ctx) return; try{ SND.ctx = new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} if(SND.ctx){ for(const k in SFXB) sfxBuf(k); startMusic(); } }
function tone(f, t0, dur, type="sine", vol=0.12){
  const c=SND.ctx; if(!c||!SND.on) return;
  const o=c.createOscillator(), g=c.createGain(); o.type=type; o.frequency.value=f;
  g.gain.setValueAtTime(0.0001,t0); g.gain.exponentialRampToValueAtTime(vol,t0+0.01); g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0+dur+0.02);
}
// tiếng "ting" kiểu chuông nhỏ: vài bồi âm lệch nhau, ngân dài, đi qua bộ vang
function reverb(c){
  if(c._rev) return c._rev;
  const n=Math.floor(c.sampleRate*1.7), b=c.createBuffer(2,n,c.sampleRate); for(let ch=0;ch<2;ch++){ const d=b.getChannelData(ch); for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2); }
  const v=c.createConvolver(), hp=c.createBiquadFilter(), w=c.createGain(), l=c.createDynamicsCompressor(); v.buffer=b; hp.type="highpass"; hp.frequency.value=700; w.gain.value=0.55; l.threshold.value=-14; l.ratio.value=6;
  v.connect(hp); hp.connect(w); w.connect(l); l.connect(c.destination); return c._rev={wet:v, dry:l};
}
function ting(f, t0, vol=0.16, dur=0.9, c=SND.ctx){
  if(!c||!SND.on) return; const r=reverb(c);
  [[1,1,1],[2.01,0.42,0.6],[2.98,0.22,0.38],[5.2,0.1,0.16]].forEach(([m,a,d])=>{ const o=c.createOscillator(), g=c.createGain(); o.type="sine"; o.frequency.value=f*m;
    g.gain.setValueAtTime(0.0001,t0); g.gain.exponentialRampToValueAtTime(vol*a,t0+0.004); g.gain.exponentialRampToValueAtTime(0.0001,t0+dur*d); o.connect(g); g.connect(r.dry); g.connect(r.wet); o.start(t0); o.stop(t0+dur*d+0.02); });
}
const SFXV = {levelup:0.8,coin:0.5,buy:0.6,pop:0.55,open:0.45,up:0.7,lvl:0.65,build:0.75,cash:0.6}, SFXB = {}, sfxLast = {}; let sfxAt = 0;   // tiếng tạo bằng ElevenLabs, chưa tải xong thì dùng tiếng tự tạo
function loadSfx(){ for(const k in SFXV) fetch(`audio/${k}.mp3`).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(a=>SFXB[k]=a).catch(()=>{}); }
function sfxBuf(k){ const b=SFXB[k]; if(!b) return null; if(b instanceof ArrayBuffer){ SFXB[k]=0; SND.ctx.decodeAudioData(b).then(d=>SFXB[k]=d,()=>delete SFXB[k]); return null; } return b; }
function sfxPlay(k){ const c=SND.ctx; if(!c||!SND.on) return false; const B=sfxBuf(k), t=c.currentTime; if(!B) return false; if(t-(sfxLast[k]??-1)<0.06) return true; sfxLast[k]=t;
  const s=c.createBufferSource(), g=c.createGain(); s.buffer=B; s.playbackRate.value=k==="coin"||k==="pop"?0.96+Math.random()*0.08:1; g.gain.value=SFXV[k]; s.connect(g); g.connect(c.destination); s.start(); return true; }
function sfx(k){
  sfxAt = performance.now(); if(sfxPlay(k)) return; k = {levelup:"lvl",cash:"coin",up:"lvl",build:"lvl",open:"pop"}[k]||k;
  const c=SND.ctx; if(!c||!SND.on) return; const t=c.currentTime;
  if(k==="coin"){ ting(1568,t,0.13,0.7); ting(2093,t+0.09,0.16,1.1); }                       // bán, nhận tiền: ting ting đi lên
  else if(k==="pop"){ tone(520,t,0.07,"triangle",0.12); }
  else if(k==="bad"){ tone(180,t,0.25,"sawtooth",0.08); tone(130,t+0.12,0.3,"sawtooth",0.08); }
  else if(k==="lvl"){ [1047,1319,1568,2093].forEach((f,i)=>ting(f,t+i*0.09,i===3?0.17:0.11,i===3?1.4:0.6)); }   // nhận quà, lên cấp
  else if(k==="buy"){ ting(1760,t,0.17,1.1); tone(880,t,0.05,"triangle",0.05); }                             // mua: một tiếng ting trong
}
// Cài đặt riêng của máy này (không đi theo tài khoản): m = bài đang chọn ("all" = phát lần lượt), mv = âm lượng nhạc
const CFGK = "hangrong_caidat"+(new URLSearchParams(location.search).get("test")??"");
const CFG = {m:"all", mv:0.35, mus:true, sfx:true}; try{ Object.assign(CFG, JSON.parse(localStorage.getItem(CFGK)||"{}")); }catch(e){}
const cfgSave = () => { try{ localStorage.setItem(CFGK, JSON.stringify(CFG)); }catch(e){} };
const TRACKS = [{id:"b1",n:"Nhạc nền 1",s:"Bài bạn gửi",u:"audio/bgm.mp3"},{id:"b2",n:"Nhạc nền 2",u:"audio/bgm2.mp3"},{id:"b3",n:"Nhạc nền 3",u:"audio/bgm3.mp3"}];
let trk = Math.max(0,TRACKS.findIndex(t=>t.id===CFG.m));
const BGM = new Audio(TRACKS[trk].u); BGM.volume = CFG.mv;
let bgHide = false;      // đang thoát ra ngoài (đa nhiệm, tắt màn hình): im lặng hết
const bgmPlay = () => { if(CFG.mus&&SND.musicOn&&!BTL.on&&!bgHide) BGM.play().catch(()=>{}); };
function audioHide(h){ bgHide=h; if(h){ BGM.pause(); try{ SND.ctx&&SND.ctx.suspend(); }catch(e){} } else { try{ SND.ctx&&SND.ctx.resume(); }catch(e){} bgmPlay(); } }
document.addEventListener("visibilitychange",()=>audioHide(document.hidden)); addEventListener("pagehide",()=>audioHide(true)); addEventListener("pageshow",()=>{ if(!document.hidden) audioHide(false); });
function bgmSet(i){ trk=i; BGM.src=TRACKS[i].u; bgmPlay(); }
BGM.onended = ()=>bgmSet(CFG.m==="all"?(trk+1)%TRACKS.length:trk);
BGM.onerror = ()=>{ if(!TRACKS[trk].own) return; toast("Không phát được bài này, đổi sang bài khác"); CFG.m="all"; cfgSave(); bgmSet(0); };
// nhạc người chơi tự thêm: cất trong trình duyệt của máy (IndexedDB)
const musDb = (mode,f) => new Promise((ok,no)=>{ const o=indexedDB.open(CFGK,1); o.onupgradeneeded=()=>o.result.createObjectStore("nhac",{keyPath:"id"}); o.onerror=()=>no(o.error);
  o.onsuccess=()=>{ const t=o.result.transaction("nhac",mode), r=f(t.objectStore("nhac")); t.oncomplete=()=>{ o.result.close(); ok(r.result); }; t.onerror=t.onabort=()=>{ o.result.close(); no(t.error); }; }; });
const musAdd = x => TRACKS.push({id:x.id,n:x.n,s:"Nhạc của bạn",u:URL.createObjectURL(x.f),own:1});
const musReady = musDb("readonly",s=>s.getAll()).then(a=>{ a.forEach(musAdd); const i=TRACKS.findIndex(t=>t.id===CFG.m); if(i>=0&&TRACKS[i].own) bgmSet(i); }).catch(()=>{});
// nút nào chưa tự phát tiếng thì phát tiếng bấm chung
document.addEventListener("click",e=>{ if(performance.now()-sfxAt>80 && e.target.closest(".btn:not([disabled]),.mb,.lnk,.xbtn,.rb,#sys>div,#goal,#hud,#box [data-t],#box [data-g],#box [data-k],#box [data-p]")) sfx("pop"); });
function startMusic(){ SND.musicOn = true; bgmPlay(); }
function cfgApply(){ SND.on=CFG.sfx; BGM.volume=CFG.mv; if(CFG.mus) bgmPlay(); else BGM.pause(); document.getElementById("snd").style.opacity=CFG.sfx||CFG.mus?1:0.5; }

// ================= TRẠNG THÁI =================
let S = null;
// bản trải nghiệm mở hết mọi thứ: lưu riêng, không đăng nhập, không lên bảng xếp hạng
const TRIAL = !!window.HR_TRIAL;                                   // chỉ app riêng của chủ game có cờ này (app/trial, build-apk.mjs --thu); bản chính luôn là false
const SAVE = TRIAL ? "hangrong_trai_nghiem"+(/[?&]test=/.test(location.search)?"_z":"") : (t=>t==null?"hangrong_save_v2":/^[a-z]+$/.test(t)?"hangrong_test_"+t:"hangrong_test")(new URLSearchParams(location.search).get("test"));
function newState(name, sex){
  const stalls = {}; for(let k=1;k<=KPN;k++) stalls[k]=[null,null,null,null];
  stalls[1][0] = {t:4};
  return { name, sex, wear:plain(), wlv:{}, money:300000, xp:0, lvl:1, free:0, st:{dep:0,khon:0,khoe:0}, veh:0, inv:{13:10,14:10},
    kp:1, stalls, log:[], sold:0, mk:GOODS.map(()=>1), t:0, house:{lvl:0,acc:0}, q:null, mute:false, last:Date.now() };
}
// bổ sung các mục mới cho bản lưu cũ
function migrate(s){
  if(!s.sex){ // bản lưu cũ: 8 ngoại hình -> nam/nữ, hoàn tiền đồ và ngoại hình đã mua
    try{ localStorage.setItem(SAVE+"_truoc_tudo", JSON.stringify(s)); }catch(e){}
    s.sex = [2,4,6,8].includes(s.ch) ? "f" : "m";
    s.refund = ((s.ownCh||[1]).length-1)*150000 + (s.own||[]).reduce((a,i)=>a+(OLD_CLOTHES[i]||0),0); s.money += s.refund;
    delete s.ch; delete s.ownCh; delete s.own; delete s.eq;
  }
  s.boss = s.boss || {}; s.bossDay = s.bossDay || {}; s.bossCd = s.bossCd || {}; s.chest = s.chest || {1:1,2:0,3:0}; s.pity = s.pity || 0;
  s.wear = s.wear || plain(); s.wlv = s.wlv || {};
  s.staff = s.staff || {}; for(let k=1;k<=KPN;k++){ s.staff[k] = s.staff[k] || [null,null,null,null]; s.stalls[k] = s.stalls[k] || [null,null,null,null]; }
  s.dem = GOODS.map((g,i)=>(s.dem||[])[i]||1); s.mk = GOODS.map((g,i)=>(s.mk||[])[i]||1); s.vlv = s.vlv || {};
  for(const k in s.staff) s.staff[k].forEach((x,i)=>{ if(x&&!x.s){ let h=(x.c*97+k*31+i*7+x.n.length*13)%997+1; rollStaff(x,()=>(h=(h*16807)%2147483647)/2147483647); } });
  s.hot = s.hot || {g:Math.floor(Math.random()*GOODS.length), t:240};
  s.day = s.day || {last:"", n:0, best:0};
  s.ach = s.ach || {}; s.earned = s.earned || 0; s.thug = s.thug || 0; s.help = s.help || {day:"", n:0};
  for(const k in s.staff) s.staff[k].forEach(x=>{ if(x && STAFF_N[x.c] && !STAFF_N[x.c].includes(x.n)){ const u=Object.values(s.staff).flat().filter(Boolean).map(y=>y.n); x.n = STAFF_N[x.c].find(n=>!u.includes(n)) || STAFF_N[x.c][0]; } });   // đổi tên cho đúng nam nữ
  for(const k in s.stalls) s.stalls[k].forEach(x=>{ if(x && !x.lv) x.lv=1; });
  lifeMigrate(s); s.est = s.est || {}; farmMig(s); s.uniU = s.uniU || {}; s.hd = s.hd || {bg:"bgst", own:{}, put:{}}; rkMig(s); cfMig(s); wpMig(s); crMig(s); tetMig(s);
  return s;
}
function save(){ if(!S) return; S.last=Date.now(); try{localStorage.setItem(SAVE, JSON.stringify(S));}catch(e){} }
function load(){ try{ const s=localStorage.getItem(SAVE); return s?JSON.parse(s):TRIAL?fullState():null; }catch(e){ return null; } }

const eqB = k => wearB(k);
const stat = k => S.st[k] + eqB(k);
const houseCap = () => HOUSE.slice(0,S.house.lvl).reduce((a,h)=>a+h.cap,0)+estCap();
const houseInc = () => Math.round((HOUSE.slice(0,S.house.lvl).reduce((a,h)=>a+h.inc,0)*hstMul()+estInc())*(1+roomB()+petB("thue")));
const cap = () => vst().cap + stat("khoe")*2 + houseCap() + wearCap() + (typeof farmCap==="function"?farmCap():0);
const soft = (x,max,half) => max*x/(x+half);                 // càng nhiều điểm càng tăng chậm, không bao giờ vượt max
const khonBonus = () => 1 + soft(stat("khon"), 0.9, 45);
const depBonus = () => soft(stat("dep"), 0.35, 35);
const isHot = g => S.hot && S.hot.g===g;
const staffCount = () => Object.values(S.staff).flat().filter(Boolean).length;
const buyPrice = i => Math.round(GOODS[i].p*0.55*S.mk[i]*(1-vst().si/100)/100)*100;
// cân bằng: các phần thưởng giá cộng dồn quá gấp 1,8 lần thì phần vượt chỉ tính 55% (tránh lạm phát cuối game)
const softMul = m => m<=1.8 ? m : 1.8+(m-1.8)*0.55;
function sellPrice(g, k, s, st){
  let m = khonBonus()*kpBonus(k)*(1+cfB("gia"))*(1+titleB()+petB("gia"));
  if(s) m *= 1+stallSt(s.t,s.lv||1,s.b||1)[1]/100;
  if(st) m *= (st.sk==="tay"?1.08:1)*(1+sts(st,"kheo")*0.004);
  let p = GOODS[g].p*1.45*S.dem[g]*softMul(m);
  if(isHot(g)) p *= 1.5;
  if(rush>0 && k===S.kp) p *= 1.3;
  return Math.round(p/100)*100;
}
// phần thưởng tiền: ít nhất bằng vài phút thu nhập hiện tại, để cấp cao vẫn có giá trị
const rwd = (m, min) => Math.max(m, Math.round((S.ipm||0)*min/1000)*1000);
const speedMul = () => 1 + wearSpd() + cfB("spd");
const invCount = () => Object.values(S.inv).reduce((a,b)=>a+b,0);
const kpReq = k => (k-1)*2+1;
const kpBonus = k => k===KP_RIVER ? 1.5 : 1 + (k-1)*0.04 + (S.boss&&S.boss[k]?0.05:0);     // đã hạ trùm khu này thì +5%
const need = () => 80*S.lvl;

// ================= NHIỆM VỤ HẰNG NGÀY =================
const QT = [
  {k:"sell", t:n=>`Bán ${n} món hàng`, n:l=>10+l*2, rm:l=>30000+l*8000, rx:l=>30},
  {k:"earn", t:n=>`Kiếm ${fmt(n)} từ bán hàng`, n:l=>100000+l*30000, rm:l=>40000+l*10000, rx:l=>40},
  {k:"buy", t:n=>`Nhập ${n} món ở chợ đầu mối`, n:l=>15+l*3, rm:l=>25000+l*6000, rx:l=>25},
  {k:"visit", t:n=>`Ghé thăm ${n} người bạn`, n:l=>2, rm:l=>30000, rx:l=>35},
  {k:"gift", t:n=>`Tặng quà cho bạn ${n} lần`, n:l=>2, rm:l=>25000, rx:l=>30},
  {k:"steal", t:n=>`Trộm thành công ${n} lần`, n:l=>1, rm:l=>50000, rx:l=>45},
];
const QI = {sell:"i1", earn:"ui10", buy:"ui1", visit:"ui2", gift:"ui11", steal:"ui5"};
function dayKey(){ const d=new Date(); return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate(); }
function ensureQuests(){
  if(S.q && S.q.day===dayKey()) return;
  const idx = [0,1,2,3,4,5].sort(()=>Math.random()-0.5).slice(0,4);
  S.q = {day:dayKey(), list: idx.map(i=>{ const q=QT[i]; return {k:q.k, n:q.n(S.lvl), p:0, claimed:false, rm:q.rm(S.lvl), rx:q.rx(S.lvl)}; })};
}
function qAdd(kind, amt=1){ tetQ(kind,amt); ensureQuests(); S.q.list.forEach(q=>{ if(q.k===kind && q.p<q.n){ q.p=Math.min(q.n,q.p+amt); if(q.p>=q.n) toast("Hoàn thành nhiệm vụ! Vào Nhiệm vụ để nhận thưởng"); } }); updateBadges(); }
function qDoneCount(){ ensureQuests(); return S.q.list.filter(q=>q.p>=q.n && !q.claimed).length; }

// ================= SCENE =================
const cv = document.getElementById("cv"), cx = cv.getContext("2d");
let player, npcs = [], floats = [], vehicles = [], visit = null, spawnT = 0, vehT = 3, eventT = 40, police = 0, rush = 0, saveT = 0, mkT = 0;
const rnd = (a,b)=>a+Math.random()*(b-a);
const pick = a => a[Math.floor(Math.random()*a.length)];

function mkBody(x,y){ return {x, y, vx:0, vy:0, face:1, phase:0, sq:0, sqv:0, moving:false, tilt:0}; }
function resetPlayer(){ player = mkBody(W/2, 752); player.tx=W/2; player.ty=752; dust=[]; sparks=[]; vehicles=[]; }
function friendTitle(f){ return [f.lv>=20?"lang":f.lv>=12?"tran":f.lv>=6?"rao":"moi"]; }
function setZone(z){ says=[]; if(zone==="cafe"){ cfPeople=[]; cnStop(); } if(zone==="room") roomLeave(); if(zone==="lot") lotLeave(); if(zone==="farm") farmOut(); zone=z; npcs=[]; floats=[]; resetPlayer(); if(z==="home"){ player.x=player.tx=W/2+homeSp()/2; player.y=player.ty=786; } else if(z!=="lot"&&z!=="farm"&&z!=="cafe"){ for(let i=0;i<3;i++) spawnNpc(true); } rideReset(); petReset(); if(z==="farm") farmIn(); if(z==="cafe") cfIn(); hudUpdate(); }
let zone = "kp";   // kp = khu phố bán hàng, home = khu nhà, market = khu chợ đầu mối
function curSlots(){ return zone==="farm"||zone==="cafe"||visit&&zone==="room" ? [null,null,null,null] : visit ? visit.stalls : (zone==="kp" ? S.stalls[S.kp] : [null,null,null,null]); }
function curKp(){ return visit ? visit.kp : S.kp; }

function toast(msg, ms=2600){ const t=document.getElementById("toast"); t.textContent=msg; t.style.display="block"; clearTimeout(toast.h); toast.h=setTimeout(()=>t.style.display="none", ms); }
function addLog(txt, extra){ S.log.unshift({t:txt, x:extra==null?null:extra, ts:Date.now()}); if(S.log.length>40) S.log.pop(); }
function floatText(x,y,txt,col="#ffe35a"){ floats.push({x,y,txt,col,t:0}); }
function gainXp(n){ S.xp+=Math.round(n*(1+petB("kn")+cfB("kn"))); let up=0; while(S.xp>=need()){ S.xp-=need(); S.lvl++; S.free+=3; up+=3; } if(up){ levelUp(S.lvl, up); toast(`Lên cấp ${S.lvl}! +${up} điểm tiềm năng`); } }

function makeFriend(f, i){
  const kp = 1 + (f.lv>>1) % 10;
  const rs = (i*7+3);
  const stalls = [0,1,2,3].map(j => ((rs+j*3)%5<4) ? {t:(rs+j*3)%STALLS.length, b:f.lv>=14?3:f.lv>=7?2:1} : null);
  return { id:i, name:f.n, ch:f.c+1, lv:f.lv, kp:Math.min(kp,10), stalls, money:50000+f.lv*40000 };
}
let friends = [];

// ================= NPC KHÁCH =================
function spawnNpc(mid){
  if(npcs.length >= Math.round(9*VW/W)) return;
  const fromLeft = Math.random()<0.5;
  const n = Object.assign(mkBody(mid?rnd(left()+140,right()-140):(fromLeft?left()-60:right()+60), rnd(WALK_Y0+28, WALK_Y1)), { spr:pick([1,2,3,4,5,6,7,8]), spd:rnd(26,40)*(fromLeft?1:-1),
    state:"walk", t:0, say:null, sayT:0, tx:null, stall:null });
  n.face = fromLeft?1:-1;
  const cand = [], wt = [];
  if(visit || zone==="kp") curSlots().forEach((s,i)=>{ if(s){ const st=!visit&&S.staff[S.kp][i]; cand.push(i); wt.push(visit?1:(1+stallSt(s.t,s.lv||1,s.b||1)[0]/100)*(1+(st?sts(st,"duyen")*0.05+(st.sk==="moi"?0.5:0):0))); } });
  const helpers = visit||zone!=="kp" ? 0 : S.staff[S.kp].filter((x,i)=>x&&S.stalls[S.kp][i]).length;
  if(!mid && cand.length && !police && Math.random() < (visit?0.5:0.52+depBonus()+vst().hut/100+petB("khach")+(wt.length?wt.reduce((a,b)=>a+b,0)/wt.length-1:0)*0.08+helpers*0.03+(rush>0?0.25:0))){
    let r=Math.random()*wt.reduce((a,b)=>a+b,0), q=0; while(q<wt.length-1&&(r-=wt[q])>0) q++; const i = cand[q]; n.stall = i; n.tx = SLOT_X[i] + rnd(-34,34);
    if(Math.random()<0.8){ const L = SLOT_X[i]<W/2; n.x = L?left()-60:right()+60; n.face = L?1:-1; n.spd = Math.abs(n.spd)*n.face; }   // thường vào từ phía gần quầy
  } else if(!mid && npcs.filter(x=>x.stall==null).length >= Math.round(4*VW/W)) return;      // phố không quá đông người qua lại
  npcs.push(n);
}
function stallStockGoods(s){ return STALLS[s.t].g.filter(g => (S.inv[g]||0) > 0); }
function addMoney(a){ S.money += a; S.earned += a; }
function doSale(n){
  const k = S.kp, s = S.stalls[k][n.stall]; if(!s) return;
  const st = S.staff[k][n.stall], fx = SLOT_X[n.stall], gs = stallStockGoods(s);
  if(!gs.length){ n.say="Hết hàng rồi!"; n.sayT=2; floatText(fx, SLOT_Y-200, "Hết hàng!", "#ff8a8a"); return; }
  const g = pick(gs); let quyt = Math.max(0.02, 0.13 - stat("khon")*0.003); if(st) quyt *= st.sk==="can"?0:0.5*(1-Math.min(1,sts(st,"ky")*0.03));
  const many = Math.min(S.inv[g], Math.random()<(st?st.lv*0.09:0)+stallSt(s.t,s.lv||1,s.b||1)[2]/100 ? 2 : 1);          // nhân viên giỏi mời khách mua thêm
  const fr = Math.min(many, S.fresh&&S.fresh[g]||0), price = sellPrice(g,k,s,st)*(1+(freshK()-1)*fr/many); if(fr) S.fresh[g]-=fr;
  S.inv[g]-=many; if(S.inv[g]<=0) delete S.inv[g];
  if(Math.random()<quyt){
    n.say="Hehe, quỵt nè!"; n.sayT=2.5; n.run=2.2; sfx("bad");
    floatText(fx, SLOT_Y-200, "Bị quỵt!", "#ff6a6a");
    addLog(`Một vị khách đã <b>quỵt</b> ${GOODS[g].n} (-${fmt(buyPrice(g)*many)})`);
  } else {
    const got = Math.round(price*many*(st?1-STAFF_FEE:1));
    addMoney(got); earnAdd(got); S.sold+=many; gainXp(Math.round(4*kpBonus(k))*many); sfx("coin"); qAdd("sell",many); qAdd("earn",got);
    S.dem[g] = Math.max(0.55, S.dem[g]-0.03*many); if(st) st.e=(st.e||0)+got;
    floatText(fx, SLOT_Y-200, (many>1?"x2 ":"")+"+"+fmt(got), isHot(g)?"#ffb03a":"#ffe35a"); coinPop(fx, SLOT_Y-120);
    n.say = isHot(g)&&Math.random()<0.4?"Đúng món đang hot!":trend("camon"); n.sayT=2; staffReply(n.stall);
  }
  hudUpdate();
}
// Nhân viên tự bán ở các khu phố khác khi chủ vắng mặt
const staffWait = st => (20-2*st.lv)*(st.sk==="le"?0.75:1)*(1-Math.min(0.4,sts(st,"nhanh")*0.01));
function staffSell(k, i){
  const s = S.stalls[k][i], st = S.staff[k][i]; if(!s||!st) return 0;
  const gs = stallStockGoods(s); if(!gs.length) return 0;
  const g = pick(gs), fr = S.fresh&&S.fresh[g]>0, got = Math.round(sellPrice(g,k,s,st)*(fr?freshK():1)*(1-STAFF_FEE)); if(fr) S.fresh[g]--;
  S.inv[g]--; if(S.inv[g]<=0) delete S.inv[g];
  addMoney(got); earnAdd(got); S.sold++; st.e=(st.e||0)+got; S.dem[g]=Math.max(0.55,S.dem[g]-0.03);
  return got;
}
function staffTick(dt){
  for(let k=1;k<=KPN;k++){
    if(k===S.kp && !visit && zone==="kp") continue;
    S.staff[k].forEach((st,i)=>{ if(!st||!S.stalls[k][i]) return; st.w=(st.w==null?staffWait(st):st.w)-dt;
      if(st.w<=0){ st.w=staffWait(st)*rnd(0.8,1.2); const got=staffSell(k,i); if(got){ qAdd("sell",1); qAdd("earn",got); gainXp(2); } } });
  }
}

// ================= VÒNG LẶP =================
let last = performance.now();
function loop(now){
  const dt = Math.min(0.05, (now-last)/1000); last = now;
  if(S && !modalOpen()) update(dt); else if(S) evStep(dt);
  if(S) draw();
  requestAnimationFrame(loop);
}
// Chuyển động tự nhiên: tăng tốc/giảm tốc mượt, nhún bước, nghiêng người, quay đầu mượt
function stepBody(b, dt, dvx, dvy, maxSp){
  const k = Math.min(1, dt*7);
  b.vx += (dvx-b.vx)*k; b.vy += (dvy-b.vy)*k;
  const sp = Math.hypot(b.vx,b.vy);
  b.x += b.vx*dt; b.y += b.vy*dt;
  const wasMoving = b.moving; b.moving = sp>14;
  if(wasMoving && !b.moving) b.sqv = -3.2;           // dừng lại: nhún xuống rồi bật lên
  if(!wasMoving && b.moving) b.sqv = 2.4;            // xuất phát: vươn người
  if(b.moving) b.phase += sp*dt/50;
  else b.phase *= 0.9;
  if(Math.abs(b.vx)>8) b.face += ((b.vx>0?1:-1)-b.face)*Math.min(1,dt*9);   // quay đầu mượt (lật qua 0)
  b.tilt += ((b.moving? Math.max(-1,Math.min(1,b.vx/(maxSp||150)))*0.13 : 0) - b.tilt)*Math.min(1,dt*9);
  b.sqv += (-b.sq*140 - b.sqv*11)*dt; b.sq += b.sqv*dt;
}
function update(dt){
  S.t += dt; autoStep(dt);
  const sp = vst(riding()?S.veh:0).speed*speedMul();
  const dx = player.tx-player.x, dy = player.ty-player.y, d = Math.hypot(dx,dy);
  const arrive = Math.min(1, d/70), want = d>3 ? sp*arrive : 0;
  stepBody(player, dt, d>3?dx/d*want:0, d>3?dy/d*want:0, sp); rideStep(dt); petStep(dt); lotStep(dt); farmTick(dt); rankTick(dt); cafeTick(dt);
  spawnT -= dt;
  if(spawnT<=0 && zone!=="farm" && zone!=="cafe" && (visit&&zone!=="room"||(zone!=="home"&&zone!=="room"&&zone!=="lot"))){ spawnNpc(); spawnT = Math.max(1.2, rnd(2.6,3.8) - (visit?0:S.kp*0.1))*(rush>0?0.55:1); }
  for(const n of npcs){
    n.t += dt;
    if(n.sayT>0) n.sayT-=dt; else n.say=null;
    let dvx = n.spd*(n.run||1);
    if(n.state==="walk"){
      if(n.tx!=null){
        const dd = n.tx-n.x; dvx = Math.sign(dd)*Math.min(Math.abs(n.spd), Math.abs(dd)*3+8);
        if(Math.abs(dd)<6){ n.state="buy"; n.t=0; n.say=trend("mua"); n.sayT=1.5; }
      }
    } else if(n.state==="buy"){
      dvx = 0;
      if(n.t>1.5){ if(!visit) doSale(n); n.state="leave"; n.spd=(n.x<W/2?-1:1)*(Math.random()<.8?1:-1)*rnd(34,46); n.tx=null; }
    }
    stepBody(n, dt, dvx, 0, 60);
  }
  npcs = npcs.filter(n => n.x>left()-120 && n.x<right()+120);
  if(!visit && !riding() && !hop){ if(Math.random()<(player.moving?dt*28:dt*7)) emitSparks(player,1); }
  for(const f of floats){ f.t+=dt; f.y-=30*dt; } floats = floats.filter(f=>f.t<1.6);
  vehT -= dt;
  if(vehT<=0 && zone!=="farm" && zone!=="cafe" && (visit&&zone!=="room"||zone==="kp")){ vehT = rnd(7,14); const bus = Math.random()<0.18, r = Math.random()<0.5, spr = pick([1,2,3,4,5,6,7,8].filter(i=>IMG[`r${i}_0`].naturalWidth));
    vehicles.push({k: bus?4:pick([0,1,2,3]), x: r?left()-220:right()+220, v:(r?1:-1)*rnd(95,150), y: ROAD_Y, r:spr, s:Math.random()*6}); }
  for(const v of vehicles) v.x += v.v*dt;
  vehicles = vehicles.filter(v=>v.x>left()-300 && v.x<right()+300);
  if(police>0) police-=dt;
  if(rush>0){ rush-=dt; if(rush<=0) toast("Hết giờ cao điểm rồi, phố thưa khách lại."); }
  if(!visit && zone==="kp"){ eventT -= dt; if(eventT<=0){ eventT = rnd(60,100); randomEvent(); } }
  mkT -= dt; if(mkT<=0){ mkT = 40; S.mk = S.mk.map(m => Math.min(1.5, Math.max(0.7, m + rnd(-0.18,0.18)))); }
  S.dem = S.dem.map(d => Math.min(1, d+dt*0.006));
  S.hot.t -= dt; if(S.hot.t<=0){ S.hot = {g:Math.floor(Math.random()*GOODS.length), t:240}; toast(`Món đang hot: ${GOODS[S.hot.g].n}! Bán được giá gấp rưỡi`); }
  { const inc=houseInc(); S.house.acc = Math.min(inc*60, S.house.acc + inc/60*dt); }
  staffTick(dt); evStep(dt); talkStep(dt);
  saveT += dt; if(saveT>5){ saveT=0; save(); titleCheck(); updateBadges(); rescue(); }
  hudLight(dt);
}

// ================= VẼ =================
function drawSpr(im, x, y, h, flip=false, alpha=1){
  if(!im||!im.naturalWidth) return;
  const w = im.naturalWidth/im.naturalHeight*h;
  cx.save(); cx.globalAlpha=alpha; cx.translate(x,y);
  if(flip) cx.scale(-1,1);
  cx.drawImage(im, -w/2, -h, w, h); cx.restore();
}
// nền: vẽ sẵn một lần đúng độ phân giải màn hình; màn hình rộng thì nối thêm hai bên bằng hình soi gương nên không hở
let bgC = document.createElement("canvas"), bgKey = "";
function drawBg(key){
  const im = IMG[key], id = key+"|"+cv.width+"x"+cv.height;
  if(bgKey!==id && im && im.naturalWidth){
    bgKey = id; bgC.width = cv.width; bgC.height = cv.height; const c = bgC.getContext("2d"); c.imageSmoothingQuality="high";
    c.fillStyle="#3d4147"; c.fillRect(0,0,bgC.width,bgC.height);
    const st = key[2]>="0"&&key[2]<="9", h = (st?H:H+OY)*Q, w = im.naturalWidth/im.naturalHeight*h, x0 = (OX+W/2)*Q - w/2, y = -OY*Q;
    if(key==="bgm") drawMarketBg(c);
    else for(let i=-3;i<=3;i++){ const x = x0+i*w; if(x>bgC.width||x+w<0) continue; c.save(); c.translate(x+(i%2?w:0), y); if(i%2) c.scale(-1,1); c.drawImage(im,0,0,w+1,h); if(st) c.drawImage(im,0,im.naturalHeight-6,im.naturalWidth,4,0,h-2,w+1,OY*Q+4); c.restore(); }
  }
  cx.setTransform(1,0,0,1,0,0); cx.drawImage(bgC,0,0); world();
}
function world(){ cx.setTransform(Q,0,0,Q,OX*Q,-OY*Q); }
function drawBody(b, spr, t, me){
  const id = (b.x*0.013 + (b.seed||(b.seed=Math.random()*6.28)));      // mỗi người một nhịp riêng
  let bob=0, sy, sx, rot;
  if(b.moving){
    const ph = b.phase*Math.PI;                       // mỗi bước: nảy lên rồi tiếp đất
    const hop = Math.abs(Math.sin(ph));
    bob = 3 * (1 + Math.sin(b.phase*2*Math.PI));   // nhấc nhẹ khi bước, hạ thấp lúc chụm chân
    sy = 1 + hop*0.012 + b.sq*0.07; sx = 1 - (sy-1)*0.8;
    rot = b.tilt + Math.sin(ph)*0.025;                 // lắc qua lại theo bước
  } else {
    // đứng yên như clip: thở nhún nhẹ, đầu nghiêng lắc chậm, thỉnh thoảng nhún mạnh hơn
    const br = Math.sin(t*2.1+id), sw = Math.sin(t*0.9+id*1.7), pulse = Math.max(0,Math.sin(t*0.5+id))**6;
    sy = 1 + br*0.014 + pulse*0.03 + b.sq*0.07; sx = 1 - (sy-1)*0.8;
    rot = sw*0.03 + b.tilt; bob = pulse*3;
  }
  { const rx=38-bob*1.3, ry=10-bob*0.35, g=cx.createRadialGradient(b.x,b.y,2,b.x,b.y,rx);
    g.addColorStop(0,"#00000066"); g.addColorStop(0.6,"#00000038"); g.addColorStop(1,"#00000000");
    cx.fillStyle=g; cx.save(); cx.translate(0,b.y); cx.scale(1,ry/rx); cx.beginPath(); cx.arc(b.x,0,rx,0,7); cx.fill(); cx.restore(); }
  // chu kỳ bước đi: hòa trộn mượt giữa các khung hình liền nhau
  const seq = SEQ[spr] || [`w${spr}_2`,`w${spr}_3`,`w${spr}_4`,`w${spr}_3`];
  const meK = me && (b.moving ? ["w2","w3","w4","w3"][Math.floor(b.phase*2)%4] : "w1");
  const get = k => { const m = IMG[k]; return (m&&m.naturalWidth) ? m : IMG["c"+spr]; };
  const n = seq.length, pos = b.phase*n/2, i0 = Math.floor(pos)%n, fr = pos-Math.floor(pos);
  let imA, imB = null, mixB = 0;
  if(b.moving){ imA = get(seq[i0]); imB = null; mixB = 0; }
  else imA = get(`w${spr}_1`);
  if(!imA||!imA.naturalWidth) return;
  const h = CHAR_H, w = imA.naturalWidth/imA.naturalHeight*h;
  if(b.moving && (i0===0||i0===n/2) && b.lastFi!==i0) emitDust(b, 3);
  b.lastFi = b.moving ? i0 : -1;
  const drawPair = (a)=>{ cx.globalAlpha=a; cx.drawImage(imA,-w/2,-h,w,h); if(imB){ const wb=imB.naturalWidth/imB.naturalHeight*h; cx.globalAlpha=a*mixB; cx.drawImage(imB,-wb/2,-h,wb,h); } };
  cx.save(); cx.translate(b.x, b.y-bob); cx.rotate(rot);
  cx.scale((b.face<0?-1:1)*sx, sy); if(me) wpHand(b, meK, 0); if(!meK || !drawDoll(meK,0,0,{s:DSC})) drawPair(1); if(me) wpHand(b, meK, 1);
  cx.restore(); cx.globalAlpha = 1;
}
const SEQ = { 1:["w1_2","x1_1","x1_2","w1_4","x1_3","x1_4"] };
// bụi nhỏ mỗi bước chân chạm đất
let dust = [];
function emitDust(b, n){ for(let i=0;i<n;i++) dust.push({x:b.x+rnd(-18,18)-Math.sign(b.vx||1)*14, y:b.y+rnd(-2,3), vx:rnd(-14,14)-b.vx*0.12, vy:rnd(-16,-5), t:0, life:rnd(0.35,0.6), r:rnd(2.5,4.5)}); }
function drawDust(dt){
  for(const p of dust){ p.t+=dt; p.x+=p.vx*dt; p.y+=p.vy*dt; }
  dust = dust.filter(p=>p.t<p.life);
  for(const p of dust){ const k=p.t/p.life; cx.globalAlpha=0.5*(1-k); cx.fillStyle="#e9dcc4"; cx.beginPath(); cx.arc(p.x,p.y,p.r*(1+k*1.6),0,7); cx.fill(); }
  cx.globalAlpha=1;
}
// hạt sáng hồng/xanh quanh chân như clip gốc
let sparks = [];
function emitSparks(b, n){ for(let i=0;i<n;i++) sparks.push({x:b.x+rnd(-26,26), y:b.y+rnd(-6,4), vx:rnd(-20,20)-b.vx*0.15, vy:rnd(-45,-10), t:0, life:rnd(0.6,1.1), c:Math.random()<0.5?"#ff7ae8":"#9dff4a", r:rnd(1.5,3.6)}); }
function drawSparks(dt){
  for(const p of sparks){ p.t+=dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=14*dt; }
  sparks = sparks.filter(p=>p.t<p.life);
  for(const p of sparks){ cx.globalAlpha=Math.max(0,1-p.t/p.life)*0.9; cx.fillStyle=p.c; cx.beginPath(); cx.arc(p.x,p.y,p.r,0,7); cx.fill(); }
  cx.globalAlpha=1;
}
function shadow(x,y,rx,ry){ cx.fillStyle="#00000038"; cx.beginPath(); cx.ellipse(x,y,rx,ry,0,0,7); cx.fill(); }
// người ngồi trên xe: xe rung nhẹ theo máy, nghiêng khi tăng tốc
function drawRider(ch, k, x, y, h, flip, t, sp){
  const im = IMG[`r${ch}_${k}`]; if(!im||!im.naturalWidth) return false;
  const go = Math.min(1,sp/60), w = im.naturalWidth/im.naturalHeight*h, b = Math.sin(t*(14+go*10))*(0.5+go*0.7);
  shadow(x, y-3, w*0.42, 9);
  cx.save(); cx.translate(x, y+b); if(flip) cx.scale(-1,1); cx.rotate(-0.02*go+Math.sin(t*3)*0.006); cx.drawImage(im,-w/2,-h,w,h); cx.restore();
  return true;
}
const RIDE_H = [172,166,172,182];      // Wave, mô tô, tay ga, ba gác
function draw(){
  const home = zone==="home"&&!visit, market = zone==="market"&&!visit;
  const room = zone==="room"&&(!visit||visit.dk);
  const lot = zone==="lot"&&!visit, farm = zone==="farm", cafe = zone==="cafe"&&!visit;
  if(room) roomBg(); else if(lot) lotBg(); else if(farm) drawBg(farmBgKey()); else if(cafe) drawBg("bgcafe"); else drawBg(home?(HAVE.est?hbgKey():"bghome"):market?"bgm":"bg"+curKp());
  tetSky(); lvAura(0.016);
  const items = [], sl = curSlots();
  sl.forEach((s,i)=>{ if(s){ items.push({y:SLOT_Y, f:()=>drawStall(s,i)}); const st=!visit&&zone==="kp"&&S.staff[S.kp][i]; if(st) items.push({y:SLOT_Y+1, f:()=>drawStaff(st,i)}); } });
  if(home) items.push({y:SLOT_Y-20, f:drawHomeZone}); tetStreet(items);
  if(market){ MARKET_CATS.forEach((c,i)=>items.push({y:SLOT_Y, f:()=>drawVendor(c,i)})); items.push({y:STATUE.y, f:drawStatue}); }
  if(cafe) cafeItems(items);
  if(room) roomItems(items); if(lot) lotItems(items); if(farm) farmItems(items); if(!visit) petItems(items);
  if(park&&!visit&&(zone!=="farm"&&zone!=="cafe"||hop||goRide)) items.push({y:park.y-0.5, f:drawParked});
  for(const n of npcs) items.push({y:n.y, f:()=>{ drawBody(n,n.spr,n.t); }});
  if(!visit) items.push({y:player.y, f:()=>drawPlayer()});
  else { const fb = visit.body || (visit.body = mkBody(576,752)), vx = farm?205:room?290:576, vy = farm?720:room?800:752; fb.x=vx; fb.y=vy; items.push({y:vy, f:()=>{ drawFriend(fb, visit); bubble(vx, vy-CHAR_H-10, visit.name+" (Lv "+visit.lv+")"); drawTitles(vx, vy-CHAR_H-46, friendTitle(visit), "m"); }}); }
  items.sort((a,b)=>a.y-b.y).forEach(o=>o.f()); if(room) roomNight(); if(farm) farmOver(); if(cafe) cafeOver();
  drawDust(0.016); drawSparks(0.016); drawMotes(0.016); drawCoins(0.016);
  for(const [x,y,t,p] of cries){ cx.save(); cx.translate(Math.max(left()+150,Math.min(right()-150,x)),y); cx.scale(0.6+0.4*p,0.6+0.4*p); cx.globalAlpha=p; bubble(0,0,t); cx.restore(); } cries=[];
  for(const n of npcs) if(n.say) bubble(n.x, n.y-CHAR_H-10, n.say);      // thoại nằm trên người và đồng xu
  if(!visit) drawSays();
  for(const v of vehicles){ if(v.sayT>0) bubble(v.x,v.y-RIDE_H[v.k]-14,v.say); if(v.k===4){ shadow(v.x,v.y-4,150,12); drawSpr(IMG.p5, v.x, v.y+Math.sin(S.t*16+v.s)*0.6, 205, v.v<0); } else drawRider(v.r, v.k, v.x, v.y, RIDE_H[v.k], v.v<0, S.t+v.s, 100); }
  for(const f of floats){ const k=f.t/1.6, z=Math.min(1,f.t*7); cx.globalAlpha=Math.max(0,1-k*k); cx.save(); cx.translate(f.x,f.y); cx.scale(0.6+0.4*z,0.6+0.4*z); cx.font="800 28px "+FONT; cx.textAlign="center"; cx.lineJoin="round"; cx.lineWidth=7; cx.strokeStyle="#4a2108"; cx.strokeText(f.txt,0,0); cx.fillStyle=f.col; cx.fillText(f.txt,0,0); cx.restore(); cx.globalAlpha=1; }
  if(!visit && zone==="kp") sl.forEach((s,i)=>{ if(!s) drawEmptySlot(i); });
  if(police>0) tag("Công an đang dẹp vỉa hè: "+Math.ceil(police)+"s", "#d62f2f");
  else if(rush>0) tag("Giờ cao điểm! Đông khách, giá +30%: "+Math.ceil(rush)+"s", "#e8730c");
}
function tag(t,col){ cx.font="800 22px "+FONT; const w=cx.measureText(t).width+44, x=W/2, y=OY+150; cx.fillStyle=col; cx.strokeStyle="#fff"; cx.lineWidth=4; cx.beginPath(); cx.roundRect(x-w/2,y-22,w,44,22); cx.fill(); cx.stroke(); cx.fillStyle="#fff"; cx.textAlign="center"; cx.fillText(t,x,y+8); }
function drawEmptySlot(i){
  const x=SLOT_X[i], y=SLOT_Y-8, p=1+Math.sin(S.t*3+i)*0.05;
  cx.save(); cx.translate(x,y); cx.setLineDash([12,9]); cx.lineDashOffset=-S.t*14; cx.strokeStyle="#fff"; cx.lineWidth=4; cx.beginPath(); cx.ellipse(0,6,76,20,0,0,7); cx.fillStyle="#ffffff30"; cx.fill(); cx.stroke(); cx.setLineDash([]);
  cx.translate(0,-34); cx.scale(p,p); cx.fillStyle="#ff9322"; cx.strokeStyle="#fff"; cx.lineWidth=4; cx.beginPath(); cx.arc(0,0,23,0,7); cx.fill(); cx.stroke();
  cx.strokeStyle="#fff"; cx.lineWidth=6; cx.lineCap="round"; cx.beginPath(); cx.moveTo(-10,0); cx.lineTo(10,0); cx.moveTo(0,-10); cx.lineTo(0,10); cx.stroke(); cx.restore();
  label(x, y+38, "Đặt quầy");
}
function label(x,y,t,fill="#fff",size=15){ size*=TXS; cx.font=`700 ${size}px `+FONT; cx.textAlign="center"; cx.lineJoin="round"; cx.lineWidth=5; cx.strokeStyle="#3a1c08"; cx.strokeText(t,x,y); cx.fillStyle=fill; cx.fillText(t,x,y); }
// xu bật lên khi bán được hàng
let coins = [];
function coinPop(x,y){ for(let i=0;i<5;i++) coins.push({x:x+rnd(-14,14), y, vx:rnd(-70,70), vy:rnd(-230,-140), t:0, r:rnd(7,10), p:rnd(0,6)}); }
function drawCoins(dt){
  coins = coins.filter(c=>c.t<0.9);
  for(const c of coins){ c.t+=dt; c.x+=c.vx*dt; c.y+=c.vy*dt; c.vy+=520*dt; cx.globalAlpha=Math.min(1,(0.9-c.t)*4); cx.save(); cx.translate(c.x,c.y); cx.scale(Math.max(0.25,Math.abs(Math.cos(c.p+c.t*9))),1); cx.fillStyle="#ffcf3f"; cx.strokeStyle="#b36b0a"; cx.lineWidth=2; cx.beginPath(); cx.arc(0,0,c.r,0,7); cx.fill(); cx.stroke(); cx.restore(); }
  cx.globalAlpha=1;
}
const MARKET_CATS = [
  {n:"Đồ ăn", icon:"i1", ch:6, s:1, g:[0,1,11,12,14,...Array.from({length:16},(_,i)=>16+i).filter(i=>i!==21)]},
  {n:"Trái cây & rau", icon:"i4", ch:2, s:4, g:[3,4,5,15,13,21,32,33,34,35]},
  {n:"Hoa & quà", icon:"i3", ch:8, s:3, g:[2,6,36,37,38,39,40,41,42]},
  {n:"Quần áo & đồ dùng", icon:"i8", ch:5, s:7, g:[7,8,9,10,43,44,45,46,47]},
];
MARKET_CATS.forEach(c=>c.g=c.g.filter(g=>g<GOODS.length));
function signBoard(x, y, title, sub, icon){
  cx.save(); cx.translate(x,y);
  cx.font="800 21px "+FONT; const tw=cx.measureText(title).width; cx.font="600 15px "+FONT; const sw=cx.measureText(sub).width;
  const ic = icon?58:0, w = Math.max(176, Math.max(tw,sw)+ic+44), h=78;
  shadow(0,4,w*0.5,11);
  cx.fillStyle="#6b3a14"; cx.fillRect(-w/2+20,-26,11,30); cx.fillRect(w/2-31,-26,11,30);
  const g=cx.createLinearGradient(0,-h-20,0,-20); g.addColorStop(0,"#fff3cf"); g.addColorStop(1,"#ffd88a");
  cx.fillStyle=g; cx.strokeStyle="#8a4f1f"; cx.lineWidth=5; cx.beginPath(); cx.roundRect(-w/2,-h-20,w,h,16); cx.fill(); cx.stroke();
  if(icon&&IMG[icon]) { const im=IMG[icon], s=Math.min(54/im.naturalWidth,54/im.naturalHeight), iw=im.naturalWidth*s, ih=im.naturalHeight*s; cx.drawImage(im,-w/2+16+(54-iw)/2,-h/2-20-ih/2,iw,ih); }
  const tx = ic/2; cx.textAlign="center"; cx.fillStyle="#4a2a12"; cx.font="800 21px "+FONT; cx.fillText(title,tx,-62);
  cx.fillStyle="#c0561a"; cx.font="600 15px "+FONT; cx.fillText(sub,tx,-38);
  cx.restore();
}
let cries = [];                           // câu rao, vẽ sau cùng để không bị che
const stand = {};                         // người đứng yên: nhân viên, chủ sạp
function drawStand(id, ch, x, y, face){ const b = stand[id] || (stand[id]=mkBody(x,y)); b.x=x; b.y=y; b.face=face; drawBody(b, ch, S.t); }
// mỗi sạp chợ: chủ sạp, quầy đúng mặt hàng, biển treo trên đầu quầy
function drawVendor(c,i){
  const x=SLOT_X[i], y=SLOT_Y+6, ms=IMG["ms"+(i+1)], big=ms&&ms.naturalWidth, im=big?ms:IMG["s"+c.s], h=big?Math.min(248,236*im.naturalHeight/im.naturalWidth):Math.min(250, 226*im.naturalHeight/im.naturalWidth), d=i<2?-1:1;   // quầy sỉ vẽ riêng (ms1-4)
  drawStand("v"+i, c.ch, x+d*(big?34:96), SLOT_Y-(big?40:24), -d); shadow(x,y-4,big?124:112,15); drawSpr(im, x, y, h); bayBoard(x, 318, i===3?"Quần áo":c.n, c.icon, BAY[i].c[0]);
}
// nhân viên lần lượt rao hàng: lấy hơi, nhún người, sóng tiếng và câu rao
function drawStaff(st,i){
  const x=SLOT_X[i]+(i<2?-98:98), y=SLOT_Y+8, f=i<2?1:-1, id="s"+i, b=stand[id]||(stand[id]=mkBody(x,y)), T=9, t=(S.t+i*T/4)%T, on=police<=0&&t<2.3; b.x=x; b.y=y;
  if(!on){ b.face=t>6?-f:f; drawBody(b, stC(st), S.t); }
  else { const k=t/2.3, hop=Math.abs(Math.sin(t*6.8))*7, lean=f*(k<0.12?-0.09*k/0.12:0.07+Math.sin(t*13)*0.025), im=IMG[`w${stC(st)}_5`]&&IMG[`w${stC(st)}_5`].naturalWidth?IMG[`w${stC(st)}_5`]:IMG[`w${stC(st)}_1`]; shadow(x,y,34-hop,9);
    cx.save(); cx.translate(x,y-hop); cx.rotate(lean); const sq=1+Math.sin(t*13.6)*0.03; cx.scale(f*(2-sq),sq); const w=im.naturalWidth/im.naturalHeight*CHAR_H; cx.drawImage(im,-w/2,-CHAR_H,w,CHAR_H); cx.restore();
    cx.save(); cx.translate(x+f*36,y-CHAR_H*0.6-hop); cx.scale(f,1); cx.lineCap="round"; for(let j=0;j<3;j++){ const r=(t*1.5+j/3)%1; cx.globalAlpha=(1-r)*Math.min(1,(1-k)*6); cx.strokeStyle="#fff"; cx.lineWidth=5; cx.beginPath(); cx.arc(0,0,14+r*40,-0.55,0.55); cx.stroke(); cx.strokeStyle="#ff9322"; cx.lineWidth=2.5; cx.stroke(); } cx.restore();
    const sl=curSlots()[i], l=sl&&CRY[sl.t]; if(l){ const p=Math.min(1,t*6)*Math.min(1,(1-k)*8); cries.push([x, y-CHAR_H-34, l[Math.floor((S.t+i*T/4)/T)%l.length], p]); } }
  label(x, SLOT_Y-CHAR_H-12, st.n+" ★"+st.lv, "#b9f5a0", 14); }
function drawRide(k, x, y, h, flip, t, sp){
  const go = Math.min(1,sp/60), m = DOLL[S.sex]["r"+k], b = Math.sin(t*(14+go*10))*(0.5+go*0.7);
  shadow(x, y-3, 88, 9);
  cx.save(); cx.translate(x, y+b); if(flip) cx.scale(-1,1); cx.rotate(-0.02*go+Math.sin(t*3)*0.006); drawDoll("r"+k,0,0,{s:h/(m.base-m.top)}); cx.restore();
}
function bubble(x,y,txt){
  cx.font="700 16px "+FONT; const w = cx.measureText(txt).width+26;
  cx.fillStyle="#fff"; cx.strokeStyle="#7a4a1a"; cx.lineWidth=3; const bx=x-w/2, by=y-28;
  cx.beginPath(); cx.roundRect(bx,by,w,28,14); cx.fill(); cx.stroke();
  cx.beginPath(); cx.moveTo(x-6,by+27); cx.lineTo(x,by+37); cx.lineTo(x+6,by+27); cx.fill();
  cx.fillStyle="#4a2a12"; cx.textAlign="center"; cx.fillText(txt,x,by+19);
}

// ================= ĐIỀU KHIỂN =================
function stagePos(e){ const r = cv.getBoundingClientRect(); return {x:(e.clientX-r.left)/r.width*VW-OX, y:(e.clientY-r.top)/r.height*H+OY}; }
cv.addEventListener("pointerdown", e=>{
  if(!S || modalOpen()) return;
  sndInit(); if(SND.ctx&&SND.ctx.state==="suspended") SND.ctx.resume();
  const p = stagePos(e);
  if(!visit && zone==="lot"){ const h=lotHit(p); if(h) return h.st==="wait"?lotTake(h,true):lotPay(h,true); }
  if(!visit && !redit && petHit(p)){ const ok=petStroke(); floatText(pet.x,pet.y-90,ok?"+6 KN thú cưng":pick(petOf(S.pet).say),"#ff9dc4"); return; }
  if(!visit && zone==="room") return roomDown(p);
  if(hop) return;
  if(zone==="farm"&&!rideHit(p)) return farmDown(p);
  if(zone==="cafe"&&!visit&&!rideHit(p)) return cafeDown(p);
  if(statueHit(p)){ sfx("pop"); return rankModal(1); }
  if(parkHit(p)||rideHit(p)) return rideToggle();
  goRide=false;
  if(!visit && zone==="lot") return lotDown(p);
  if(!visit && zone==="home" && homeClick(p)) return sfx("pop");
  if(!visit && zone==="market"){                    // bấm vào sạp sỉ: mở bảng nhập đúng loại hàng
    for(let i=0;i<4;i++) if(Math.abs(p.x-SLOT_X[i])<118 && p.y>SLOT_Y-250 && p.y<SLOT_Y+20){ player.tx=SLOT_X[i]; player.ty=SLOT_Y+42; sfx("pop"); marketModal(MARKET_CATS[i]); return; }
  }
  if(!visit && zone==="kp"){
    for(let i=0;i<4;i++){
      if(Math.abs(p.x-SLOT_X[i])<100 && p.y>SLOT_Y-210 && p.y<SLOT_Y+20){
        player.tx = SLOT_X[i]+ (i<2?95:-95); player.ty = SLOT_Y+42; sfx("pop");
        slotMenu(i); return;
      }
    }
  }
  if(!visit){
    player.tx = Math.max(left()+60,Math.min(right()-60,p.x)); player.ty = Math.max(WALK_Y0+28,Math.min(WALK_Y1,p.y));
    floatText(player.tx, player.ty-6, "•", "#fff");
  }
});


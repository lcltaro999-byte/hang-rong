// ================= KHUNG ẢNH ĐẠI DIỆN: CHỈ MỞ TRONG DỊP ĐẶC BIỆT =================
// Hình hd/kh/*.webp tạo bằng tools/khung.py từ tranh Gemini: ô avatar rộng 1 đơn vị ở giữa, cả khung rộng 1,8 đơn vị.
// d: các đợt mỗi năm [tháng,ngày,tháng,ngày] (giờ Việt Nam). am: ngày âm lịch đổi ra dương lịch theo năm, mở trước và sau 7 ngày.
// S.kh = {own:{mã:1}, on:mã đang đeo, at:{mã:{w:đợt, s:số món đã bán lúc đợt bắt đầu, r:đã báo xong}}}
const KH_N = 150, KH_AM = {tet:{2027:[2,6],2028:[1,26],2029:[2,13],2030:[2,2],2031:[1,23]}, trang:{2027:[9,15],2028:[10,3],2029:[9,22],2030:[9,12],2031:[10,1]}};
const KHUNG = [
  {k:"noel", n:"Chuông Tuyết", dip:"Giáng sinh",   c:"#bfe9ff", c2:"#ff5a4a", r:.66, d:[[12,18,12,31]], sp:[[-.13,.71],[.13,.71],[0,-.64],[-.62,-.66]]},
  {k:"tet",  n:"Rồng Vàng Khai Xuân", dip:"Tết", c:"#ffcf3a", c2:"#ff4a2e", r:.66, am:1, sp:[[-.3,-.55],[-.31,.58],[.5,.49],[-.39,.37]]},
  {k:"yeu",  n:"Trái Tim Pha Lê", dip:"Lễ Tình nhân", c:"#ff8fb8", c2:"#ff3f6e", r:.6, d:[[2,10,2,16]], sp:[[0,-.56],[-.53,0],[.53,0],[0,.53]]},
  {k:"hoa",  n:"Trăm Hoa Khoe Sắc", dip:"8/3 và 20/10", c:"#ffb3dc", c2:"#b9f27a", r:.6, d:[[3,4,3,10],[10,16,10,22]], sp:[[-.47,-.49],[-.44,.42],[.44,.44],[.54,-.59]]},
  {k:"sao",  n:"Sao Vàng", dip:"30/4 và 2/9", c:"#ffd23a", c2:"#ff4a2e", r:.66, d:[[4,28,5,3],[8,30,9,4]], sp:[[0,-.59],[-.51,-.52],[.51,-.52]]},
  {k:"trang",n:"Thỏ Ngọc Đêm Rằm", dip:"Trung thu", c:"#ffe08a", c2:"#ff7a3a", r:.6, am:1, sp:[[.52,-.23],[-.5,-.6],[0,.53]]},
  {k:"ma",   n:"Đêm Bí Ngô", dip:"Halloween", c:"#ff9a2e", c2:"#8dff5a", r:.6, d:[[10,24,11,2]], sp:[[-.46,.43],[.46,.43]]},
  {k:"zelda",n:"Vương Miện ZELDA", dip:"Ngày hội ZELDA PHONE", c:"#ffd98a", c2:"#4ff0ff", r:.66, ev:"zelda", sp:[[0,-.61],[-.53,-.54],[.54,-.54],[-.53,.53],[.54,.53],[0,.53]]}];
const khGet = k => KHUNG.find(x=>x.k===k), khUrl = k => `hd/kh/${k}.webp`;
const khS = () => S.kh || (S.kh={own:{},on:"",at:{}}), khHas = k => TET_THU || !!khS().own[k];
const khOn = () => { const k=S&&khS().on; return k&&khGet(k)&&khHas(k)?k:""; };
const khVN = (y,m,d) => Date.UTC(y,m-1,d)-7*3600e3;
// đợt đang mở hoặc đợt sắp tới gần nhất: {a, b, on}; null = chưa có lịch
function khWin(K, now=Date.now()){
  const L=[], y=new Date(now+7*3600e3).getUTCFullYear();
  for(const q of [y-1,y,y+1]){ for(const [m,d,m2,d2] of K.d||[]) L.push([khVN(q,m,d),khVN(q,m2,d2)+864e5]); if(K.am&&KH_AM[K.k][q]){ const t=khVN(q,...KH_AM[K.k][q]); L.push([t-7*864e5,t+8*864e5]); } }
  if(K.k==="tet") L.push([TET_A,TET_B]); if(K.ev&&EVDAY[K.ev]) L.push(EVDAY[K.ev].map(Number));
  const w=L.filter(x=>x[1]>now).sort((a,b)=>a[0]-b[0])[0]; return w?{a:w[0],b:w[1],on:now>=w[0]}:null;
}
const khDay = t => { const d=new Date(t+7*3600e3); return d.getUTCDate()+"/"+(d.getUTCMonth()+1); }, khYear = t => new Date(t+7*3600e3).getUTCFullYear();
function khProg(K, w=khWin(K)){                                        // số món đã bán trong đợt này
  if(!w||!w.on) return 0; const A=khS().at; let o=A[K.k]; if(!o||o.w!==w.a) o=A[K.k]={w:w.a, s:S.sold}; return Math.max(0,Math.min(KH_N,S.sold-o.s));
}
const khReady = K => !khHas(K.k) && khProg(K)>=KH_N;

// ---- khối ảnh có khung; fx: có lớp hiệu ứng động
const khBox = (img, k, s, fx=1) => `<span class="khb" style="--s:${s}px">${fx?`<canvas class="khv" data-k="${k}"></canvas>`:""}<span class="kha">${img}</span><img class="khf" src="${khUrl(k)}" alt="">${fx?`<canvas class="khv" data-k="${k}" data-f="1"></canvas>`:""}</span>`;
function khHud(){
  const k=khOn(), w=$("hpf"); if(!w||w.dataset.k===k) return; w.dataset.k=k; w.classList.toggle("kf",!!k);
  $("hkh").innerHTML = k ? `<canvas class="khv" data-k="${k}"></canvas><img class="khf" src="${khUrl(k)}" alt=""><canvas class="khv" data-k="${k}" data-f="1"></canvas>` : "";
}

// ---- báo dịp mới mở và báo khi đủ điều kiện
setInterval(()=>{
  if(!S||!S.sex||!$("bkh")) return; let n=0, busy=modalOpen()||visit;
  for(const K of KHUNG){ if(khHas(K.k)) continue; const w=khWin(K); if(!w||!w.on) continue; const p=khProg(K,w), o=khS().at[K.k]; if(p>=KH_N) n++; if(busy) continue;
    if(p>=KH_N&&!o.r){ o.r=o.i=1; evStrip({img:khUrl(K.k), title:"ĐỦ ĐIỀU KIỆN!", sub:`Bấm ảnh đại diện để nhận khung`, tone:"gold", sfx:"lvl", burst:true}); }
    else if(!o.i){ o.i=1; evStrip({img:khUrl(K.k), title:`KHUNG ${K.dip.toUpperCase()}`, sub:`Bán ${KH_N} món trước hết ngày ${khDay(w.b-1)}`, tone:"gold", sfx:"pop"}); } }
  badge("bkh",n);
}, 3000);

// ---- trang Khung trong Hồ sơ
let khPick = null;
const khStat = K => { if(khHas(K.k)) return khOn()===K.k?"Đang đeo":"Đã có"; const w=khWin(K); return !w?"Chưa có lịch":!w.on?`Mở ${khDay(w.a)}${khYear(w.a)>khYear(Date.now())?"/"+khYear(w.a):""}`:khReady(K)?"Nhận ngay!":`Bán ${khProg(K)}/${KH_N}`; };
function khLeft(){                                                      // cột trái: tên, điều kiện, nút
  const K=khGet(khPick); if(!K) return `<div class="khi"><b>Không dùng khung</b><small>Chọn một khung bên phải để xem hiệu ứng.</small></div>${khOn()?`<div class="btn green" id="khgo">Tháo khung</div>`:`<div class="btn gray" disabled>Đang dùng</div>`}`;
  const w=khWin(K), has=khHas(K.k), p=khProg(K,w), rd=khReady(K);
  return `<div class="khi"><b>${K.n}</b><small>Khung ${K.dip}</small>${has?`<small>Của bạn mãi mãi. Người chơi khác cũng thấy trên bảng xếp hạng.</small>`:!w?`<small>Chỉ mở vào ngày hội, chờ thông báo nhé!</small>`:!w.on?`<small>Chỉ mở từ <u>${khDay(w.a)}</u> tới hết <u>${khDay(w.b-1)}/${khYear(w.b-1)}</u>. Bán ${KH_N} món trong dịp này để nhận.</small>`:`<div class="khp"><i style="width:${p/KH_N*100}%"></i><u>${p}/${KH_N} món</u></div><small>${rd?"Đã đủ, bấm nhận nhé!":`Bán ${KH_N} món trước hết ngày ${khDay(w.b-1)}`}</small>`}</div>
  ${has?(khOn()===K.k?`<div class="btn gray" disabled>Đang đeo</div>`:`<div class="btn green" id="khgo">Đeo khung này</div>`):rd?`<div class="btn green" id="khgo">Nhận khung</div>`:`<div class="btn gray" disabled>${w&&w.on?"Chưa đủ":"Chưa tới dịp"}</div>`}`;
}
const khGrid = face => `<div class="khg"><div class="khc ${khPick===""?"on":""}" data-kh=""><span class="kh0">${face}</span><b>Không khung</b><small>${khOn()?"":"Đang dùng"}</small></div>${KHUNG.map(K=>{ const has=khHas(K.k), w=khWin(K); return `<div class="khc ${khPick===K.k?"on":""} ${has?"own":w&&w.on?"now":"lk"}" data-kh="${K.k}">${khBox(face,K.k,58,0)}<b>${K.n}</b><small>${khStat(K)}</small>${!has&&!(w&&w.on)?`<i><img class=ic src=hd/e/lock.svg></i>`:""}</div>`; }).join("")}</div>`;
function khBind(){
  on("[data-kh]",b=>{ khPick=b.dataset.kh; sfx("pop"); hsModal(); });
  on("#khgo",()=>{ const K=khGet(khPick), nw=K&&!khHas(K.k); if(nw){ if(!khReady(K)) return; khS().own[K.k]=1; } khS().on=khPick; hudKey=""; hsDone(!K?"Đã tháo khung":nw?`Nhận khung ${K.n}!`:`Đã đeo khung ${K.n}`); if(nw){ sfx("lvl"); const h=document.querySelector(".hsl"); if(h) burst(h,22,"","50%","90px"); } });
}

// ---- HIỆU ỨNG: vẽ trên hai lớp canvas trước và sau khung, gốc tọa độ ở tâm, 1 đơn vị = bề rộng ô avatar
const KHO = document.createElement("canvas");
const khRing = (a,h) => { const x=Math.cos(a), y=Math.sin(a), q=Math.pow(x**6+y**6,-1/6); return [x*q*h,y*q*h]; };   // chạy quanh hình vuông bo góc
const khLoop = (t,i,sp) => { const T=t*sp+vRnd(i*7.3+2); return [T%1, Math.floor(T)*13+i]; };                  // [tuổi 0..1, số ngẫu nhiên của lượt này]
function khHeart(c,x,y,r,rot){ c.save(); c.translate(x,y); c.rotate(rot); c.beginPath(); c.moveTo(0,r*.9); c.bezierCurveTo(-r*1.5,-r*.2,-r*.8,-r*1.2,0,-r*.4); c.bezierCurveTo(r*.8,-r*1.2,r*1.5,-r*.2,0,r*.9); c.fill(); c.restore(); }
function khBat(c,x,y,r,fl){ c.save(); c.translate(x,y); c.fillStyle="#2a1b3a"; for(const s of [1,-1]){ c.save(); c.scale(s,1); c.rotate(-.5*fl); c.beginPath(); c.moveTo(0,-r*.2); c.quadraticCurveTo(r*.7,-r,r*1.7,-r*.5); c.quadraticCurveTo(r*1.3,-r*.1,r*1.2,r*.3); c.quadraticCurveTo(r*.9,0,r*.7,r*.4); c.quadraticCurveTo(r*.4,0,0,r*.5); c.fill(); c.restore(); } c.beginPath(); c.ellipse(0,0,r*.25,r*.5,0,0,7); c.fill(); c.restore(); }
const KHFX = {
  noel(c,t,f){ if(!f) return; for(let i=0;i<13;i++){ const [a,s]=khLoop(t,i,.16+.05*(i%3)), x=(vRnd(s)-.5)*1.75+Math.sin(a*5+i)*.06, y=-.95+a*1.9, al=Math.sin(a*Math.PI), r=.018+vRnd(s+3)*.022; vGlow(c,"#9fdcff",x,y,r*2.6,al*.8); c.globalAlpha=al; if(i%4===0){ c.lineWidth=.01; vFlake2(c,x,y,r*2.2,t+i); } else { c.fillStyle="#fff"; c.beginPath(); c.arc(x,y,r,0,7); c.fill(); } }
    const b=Math.max(0,Math.sin(t*2.2)); for(const x of [-.13,.13]) vGlow(c,"#ffd76a",x,.7,.2,.25+b*.5); },
  tet(c,t,f){ if(!f){ for(let b=0;b<3;b++){ const [a,s]=khLoop(t,b,.42), x=(vRnd(s)-.5)*1.5, y=-.45-vRnd(s+5)*.35, cl=["#ffd23a","#ff5a3a","#ff9ad0"][s%3]; if(a<.12) vGlow(c,"#ffffff",x,y,.25,1-a/.12); for(let j=0;j<12;j++){ const g=j*Math.PI/6, d=.42*(1-Math.pow(1-a,3)); for(let m=0;m<3;m++) vGlow(c,cl,x+Math.cos(g)*d*(1-m*.14),y+Math.sin(g)*d*(1-m*.14)+a*a*.12,.075-m*.016,(1-a)*(1.1-m*.3)); } } return; }
    for(let i=0;i<8;i++){ const [a,s]=khLoop(t,i,.15), x=(vRnd(s)-.5)*1.7+Math.sin(a*6+i)*.1, y=-.95+a*1.9; c.globalAlpha=Math.sin(a*Math.PI); vPetal(c,i%3?"#ffd83a":"#ff8a7a",x,y,.05,t*1.6+i*2); }
    vGlow(c,"#ff7a3a",-.31,.58,.26,.45+.25*Math.sin(t*3.1)); vGlow(c,"#fff2a8",-.3,-.55,.12,.5+.5*Math.sin(t*2)); },
  sao(c,t,f){ if(!f){ c.save(); c.translate(0,-.59); c.rotate(t*.35); c.globalAlpha=.75; c.drawImage(vRays("#ffc22a"),-.8,-.8,1.6,1.6); c.restore(); return; }
    vGlow(c,"#ffe88a",0,-.59,.34,.4+.3*Math.sin(t*2.6)); for(let i=0;i<9;i++){ const [a,s]=khLoop(t,i,.28), g=vRnd(s)*Math.PI*2, d=.12+a*.85; c.globalAlpha=Math.sin(a*Math.PI); khStar5(c,"#ffd23a",Math.cos(g)*d,-.59+Math.sin(g)*d*.9+a*a*.35,.062*(1.2-a*.5),t*2+i); } },
  yeu(c,t,f){ for(let i=f?0:7;i<(f?7:13);i++){ const [a,s]=khLoop(t,i,.2), x=(vRnd(s)<.5?-1:1)*(f?.45+vRnd(s+2)*.4:vRnd(s+2)*.8)+Math.sin(a*6+i)*.05, y=.85-a*1.75, r=.035+vRnd(s+4)*.04; vGlow(c,"#ff7fae",x,y,r*2.4,Math.sin(a*Math.PI)*.6); c.globalAlpha=Math.sin(a*Math.PI); c.fillStyle=i%2?"#ff4f86":"#ff9cc2"; khHeart(c,x,y,r,Math.sin(t*2+i)*.35); }
    if(f){ const b=Math.pow(Math.max(0,Math.sin(t*4)),4)+.6*Math.pow(Math.max(0,Math.sin(t*4+.9)),4); vGlow(c,"#ff5a86",0,-.55,.32,.25+b*.6); } },
  hoa(c,t,f){ if(!f) return; for(let i=0;i<10;i++){ const [a,s]=khLoop(t,i,.13), x=(vRnd(s)-.5)*1.7+Math.sin(a*7+i)*.12, y=-.9+a*1.8; c.globalAlpha=Math.sin(a*Math.PI)*.95; vPetal(c,["#ff9ccf","#ffd0e8","#d9a0ff"][i%3],x,y,.045,t*1.4+i*2); }
    for(let i=0;i<2;i++){ const a=t*.7+i*3.1, [x,y]=khRing(a,.72+.06*Math.sin(t*2+i)), fl=.35+.65*Math.abs(Math.sin(t*9+i)), col=i?"#c98bff":"#ffc23a"; vGlow(c,col,x,y,.12,.7); c.globalAlpha=1; c.fillStyle=col; for(const s of [1,-1]){ c.beginPath(); c.ellipse(x+s*.035*fl,y-.02,.036*fl,.042,s*.5,0,7); c.ellipse(x+s*.028*fl,y+.03,.026*fl,.03,-s*.5,0,7); c.fill(); } c.fillStyle="#5a3416"; c.fillRect(x-.006,y-.04,.012,.08); } },
  trang(c,t,f){ if(!f){ vGlow(c,"#ffe9a0",-.4,-.45,.75,.65+.2*Math.sin(t*1.4)); return; }
    vGlow(c,"#fff3c0",-.4,-.45,.36,.28+.14*Math.sin(t*1.4)); vGlow(c,"#ff7a3a",.52,-.23,.3,.4+.3*Math.sin(t*3.3)); for(let i=0;i<9;i++){ const p=vRnd(i)*6.3, x=Math.sin(t*.35+p)*.85*(.5+.5*vRnd(i+4))+Math.sin(t*.9+p*2)*.1, y=Math.cos(t*.28+p*1.7)*.85, al=.5+.5*Math.sin(t*2+p*3); vGlow(c,"#ffd44a",x,y,.075,al); vGlow(c,"#ffffff",x,y,.025,al); } },
  ma(c,t,f){ if(!f){ for(let i=0;i<9;i++){ const [a,s]=khLoop(t,i,.22); vGlow(c,i%3?"#8dff5a":"#a35aff",(vRnd(s)-.5)*1.5,.75-a*1.3,.16+a*.16,Math.sin(a*Math.PI)*.5); } return; }
    for(const [x,p] of [[-.46,0],[.46,2]]) vGlow(c,"#ffae2e",x,.43,.3,.42+.2*Math.sin(t*7+p)+.14*Math.sin(t*13+p)); for(let i=0;i<4;i++){ const [a,s]=khLoop(t,i,.2), d=s%2?1:-1; c.globalAlpha=Math.min(1,Math.sin(a*Math.PI)*2); khBat(c,d*(-1+a*2),-.75+vRnd(s)*.9+Math.sin(a*9)*.1,.055+vRnd(s+2)*.025,Math.sin(t*14+i)); } },
  zelda(c,t,f){ if(!f){ for(const s of [1,-1]){ c.save(); c.rotate(t*.25*s); c.globalAlpha=.5; c.drawImage(vRays(s>0?"#ffcf6a":"#2ad8ff"),-1,-1,2,2); c.restore(); } return; }
    for(let j=0;j<4;j++) for(let q=0;q<9;q++){ const [x,y]=khRing(-t*1.5+j*Math.PI/2-q*.05,.59); vGlow(c,"#39e6ff",x,y,.075*(1-q/11),1-q/9); } for(let i=0;i<8;i++){ const [a,s]=khLoop(t,i,.3); c.globalAlpha=Math.sin(a*Math.PI); vStar(c,"#ffe6a0",(vRnd(s)-.5)*1.6,.8-a*1.6,.03); } vGlow(c,"#ffe6a0",0,-.61,.3,.35+.25*Math.sin(t*2.2)); }
};
function vFlake2(c,x,y,r,rot){ c.save(); c.translate(x,y); c.rotate(rot); c.strokeStyle="#eefaff"; c.lineWidth=r*.2; c.lineCap="round"; c.beginPath(); for(let i=0;i<6;i++){ c.rotate(Math.PI/3); c.moveTo(0,0); c.lineTo(0,-r); c.moveTo(-r*.28,-r*.85); c.lineTo(0,-r*.55); c.lineTo(r*.28,-r*.85); } c.stroke(); c.restore(); }
function khStar5(c,col,x,y,r,rot){ c.fillStyle=col; c.beginPath(); for(let i=0;i<10;i++){ const a=rot+i*Math.PI/5, q=i%2?r*.45:r; c.lineTo(x+Math.sin(a)*q,y-Math.cos(a)*q); } c.fill(); }
function khDraw(cv, t){
  const K=khGet(cv.dataset.k); if(!K) return; const w=cv.offsetWidth, d=Math.min(2,(window.devicePixelRatio||1)*(typeof UISC==="number"?UISC:1)), W=Math.max(40,Math.min(560,Math.round(w*Math.max(1.3,d)))); if(cv.width!==W) cv.width=cv.height=W;
  const c=cv.getContext("2d"), f=!!cv.dataset.f, u=W/2; c.setTransform(1,0,0,1,0,0); c.globalAlpha=1; c.clearRect(0,0,W,W); c.setTransform(u,0,0,u,u,u);      // canvas rộng 2 đơn vị
  if(!f) { const b=.8+.2*Math.sin(t*2); vGlow(c,K.c,0,0,1,b); vGlow(c,K.c2,0,0,.95,b*.45); }
  KHFX[K.k](c,t,f); if(!f) return;
  for(let s=0;s<2;s++) for(let q=11;q>=0;q--){ const [x,y]=khRing(t*1.35+s*Math.PI-q*.075,K.r-.06); vGlow(c,s?K.c2:K.c,x,y,.085*(1-q/14),.9*(1-q/12)); if(!q) vGlow(c,"#ffffff",x,y,.05,1); }   // hai đốm sáng chạy quanh khung
  K.sp.forEach(([x,y],i)=>{ const a=Math.pow(Math.max(0,Math.sin(t*1.7+i*2.1)),6); if(a<.02) return; vGlow(c,"#ffffff",x,y,.13*a,a*.8); c.globalAlpha=a; vStar(c,"#fff",x,y,.085*a); });
  const im=vImg(khUrl(K.k)), g=(t*.32)%1; if(im&&g<.5){                    // vệt bóng loáng quét qua mặt khung
    if(KHO.width!==W) KHO.width=KHO.height=W; const o=KHO.getContext("2d"); o.setTransform(1,0,0,1,0,0); o.globalCompositeOperation="source-over"; o.clearRect(0,0,W,W); const p=(g*2*2.6-.3)*W, G=o.createLinearGradient(p-W*.16,0,p+W*.02,W*.18); G.addColorStop(0,"#fff0"); G.addColorStop(.5,"#ffffffb8"); G.addColorStop(1,"#fff0"); o.fillStyle=G; o.fillRect(0,0,W,W); o.globalCompositeOperation="destination-in"; o.drawImage(im,W*.05,W*.05,W*.9,W*.9);
    c.setTransform(1,0,0,1,0,0); c.globalAlpha=1; c.drawImage(KHO,0,0); }
}
let khLast=0;
(function khRun(now){ requestAnimationFrame(khRun); if(document.hidden||now-khLast<33) return; khLast=now; const L=document.getElementsByClassName("khv"); for(let i=0;i<L.length;i++) if(L[i].offsetWidth) khDraw(L[i],now/1000); })(0);

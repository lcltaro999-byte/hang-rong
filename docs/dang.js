"use strict";
// ================= DÁNG ĐI: tách người thành đầu, thân, hai tay, hai chân rồi cử động từng khớp; xe chạy có nhún phuộc, bánh quay, khói, đèn =================
// tọa độ khớp theo phần nghìn (ngang, dọc) của hình đứng: dau = đường cằm, t/p = tay trái/phải (đa giác), vt/vp = khớp vai, cat = ngang hông, tach = khe giữa hai chân, vay = gấu váy
const DANG = {
  1:{dau:[[0,420],[300,420],[420,430],[550,440],[700,430],[800,400],[1000,400]], t:[[200,500],[300,455],[345,500],[345,600],[325,660],[315,780],[150,780],[150,550]], vt:[310,485], p:[[700,470],[800,520],[850,620],[850,780],[715,780],[700,660],[705,600]], vp:[710,495], cat:765, tach:502},
  2:{dau:[[0,420],[250,415],[400,405],[520,410],[700,405],[1000,400]], t:[[260,500],[330,455],[365,500],[345,580],[340,655],[310,660],[310,740],[180,740],[180,600]], vt:[335,485], p:[[700,480],[780,520],[950,700],[950,880],[690,880],[695,720],[710,660],[700,580]], vp:[715,495], cat:760, tach:530, op:.55},
  3:{dau:[[0,430],[240,432],[320,452],[420,468],[550,472],[680,460],[800,435],[1000,420]], t:[[150,560],[230,500],[300,530],[310,600],[285,660],[275,715],[250,730],[250,790],[100,790],[100,620]], vt:[265,535], p:[[660,520],[760,560],[820,660],[820,790],[690,790],[685,720],[690,660],[675,600]], vp:[690,535], cat:768, tach:485},
  4:{dau:[[0,500],[300,492],[340,468],[420,455],[500,452],[620,460],[750,450],[800,480],[830,492],[1000,500]], t:[[270,540],[360,500],[410,530],[400,585],[375,620],[345,690],[335,780],[200,780],[200,650]], vt:[370,525], p:[[680,505],[750,540],[800,660],[810,780],[715,780],[705,680],[685,600],[680,555]], vp:[695,525], cat:765, tach:532},
  5:{dau:[[0,420],[250,425],[330,435],[420,448],[550,457],[680,452],[800,430],[1000,420]], t:null, giu:[[40,660],[480,690],[480,860],[40,800]], va:[[305,740,190,135,"#6b584d"]], p:[[770,500],[840,560],[880,700],[880,780],[785,780],[790,700],[785,620],[775,560]], vp:[775,525], cat:770, tach:537},
  6:{dau:[[0,425],[300,430],[400,428],[480,437],[580,442],[700,432],[800,425],[1000,420]], t:[[190,540],[270,480],[360,520],[365,585],[330,600],[335,660],[305,730],[300,780],[180,780],[180,600]], vt:[300,505], p:null, giu:[[715,560],[1000,560],[1000,860],[715,860]], va:[[690,740,75,125,"#7d6a6a"]], cat:768, tach:515},
  7:{dau:[[0,440],[280,435],[350,452],[450,468],[600,474],[700,463],[730,470],[740,500],[800,500],[810,440],[1000,420]], t:[[200,550],[280,490],[390,510],[390,590],[325,605],[315,700],[315,780],[170,780],[170,650]], vt:[320,515], p:[[730,490],[800,530],[830,600],[880,720],[880,780],[785,780],[785,700],[765,610],[745,560]], vp:[755,515], cat:775, tach:540},
  8:{dau:[[0,620],[280,610],[290,550],[360,530],[370,508],[470,512],[600,518],[720,513],[780,530],[800,550],[900,600],[1000,620]], t:[[200,600],[300,565],[375,600],[365,660],[325,720],[310,745],[300,800],[150,800],[150,620]], vt:[330,585], p:[[765,565],[820,580],[870,680],[870,800],[790,800],[790,735],[770,700],[785,640]], vp:[775,585], cat:800, tach:537, vay:833, ot:.7},
  m:{dau:[[0,250],[180,249],[200,252],[220,257],[240,259],[262,257],[285,252],[486,245]], t:[[160,300],[180,275],[200,265],[206,285],[204,320],[193,330],[190,360],[189,392],[155,392],[155,330]], vt:[195,280], p:[[278,268],[295,290],[305,320],[308,392],[282,392],[281,360],[280,335],[274,318],[276,290]], vp:[281,280], cat:380, tach:240},
  f:{dau:[[0,268],[195,266],[215,256],[235,252],[265,252],[285,256],[300,266],[486,268]], t:[[180,300],[200,275],[217,265],[224,285],[220,310],[211,325],[208,350],[203,384],[170,384],[170,340]], vt:[213,280], p:[[284,268],[300,285],[310,320],[320,384],[294,384],[293,350],[291,330],[287,310],[284,290]], vp:[288,280], cat:380, tach:250},
};
const dgCv = (w,h) => { const c=document.createElement("canvas"); c.width=w; c.height=h; return c; };
// mọi mảnh tay chân nằm chung một tấm lớn: card đồ họa vẽ một lượt, khỏi đổi hình liên tục
const TAM={c:null,x:0,y:0,h:0,n:2048};
function xepTam(nguon,w,h){ if(!TAM.c||TAM.y+Math.max(TAM.h,h)+2>TAM.n&&TAM.x+w+2>TAM.n||TAM.y+h+2>TAM.n){ TAM.c=dgCv(TAM.n,TAM.n); TAM.x=1; TAM.y=1; TAM.h=0; }
  if(TAM.x+w+2>TAM.n){ TAM.x=1; TAM.y+=TAM.h+2; TAM.h=0; if(TAM.y+h+2>TAM.n) return xepTam(nguon,w,h); }
  const o={c:TAM.c,u:TAM.x,v:TAM.y,w,h}; TAM.c.getContext("2d").drawImage(nguon,o.u,o.v); TAM.x+=w+2; TAM.h=Math.max(TAM.h,h); return o; }
const KHOP = new WeakMap();                       // hình → các mảnh đã cắt (tự dọn khi hình không còn dùng)
function khopOf(im, id, vay){
  let R = KHOP.get(im); if(R!==undefined) return R; KHOP.set(im,null);
  const W0=im.naturalWidth||im.width, H0=im.naturalHeight||im.height; let D=DANG[id]; if(id==="f"&&vay&&vay<415) D={...D,t:[[180,300],[200,275],[217,265],[224,285],[220,310],[207,325],[202,348],[196,384],[165,384],[165,340]],p:[[284,268],[300,285],[312,320],[324,384],[303,384],[299,350],[294,330],[287,310],[284,290]]}; if(!D||!W0) return null;
  const q = typeof id==="string" ? [1,1] : [W0/1000,H0/1000], P = a=>[a[0]*q[0],a[1]*q[1]], k=H0/300;
  const cat=D.cat*q[1], tach=D.tach*q[0], hem=vay||(D.vay?D.vay*q[1]:0), chan=hem||cat-6*k, vt=P(D.vt||[0,0]), vp=P(D.vp||[0,0]);
  const poly=(c,L)=>{ c.beginPath(); L.forEach((a,i)=>{ const [x,y]=P(a); i?c.lineTo(x,y):c.moveTo(x,y); }); c.closePath(); };
  const dau=c=>{ c.beginPath(); c.moveTo(0,0); D.dau.forEach(a=>{ const [x,y]=P(a); c.lineTo(x,y); }); c.lineTo(W0,0); c.closePath(); };
  // cắt một mảnh; mép cắt được tô nét viền nâu cho liền nét vẽ (chỉ trong lòng hình gốc, dưới khớp vien.y)
  // bỏ các vệt mảnh còn sót cạnh đường cắt (mép tay, quai giỏ): co hình vào rồi nở ra, phần nào không mọc lại được thì xóa
  const gon=(x,tu)=>{ const im=x.getImageData(0,0,W0,H0), d=im.data, r=Math.max(2,Math.round(2.6*k)), n=W0*H0; let A=new Uint8Array(n); for(let i=0;i<n;i++) A[i]=d[i*4+3]>60?1:0;
    const loc=(A,r,gt)=>{ const B=new Uint8Array(n), C=new Uint8Array(n); for(let y=0;y<H0;y++){ let c=0; for(let X=-r;X<W0;X++){ if(X+r<W0) c+=A[y*W0+X+r]===gt; if(X-r-1>=0) c-=A[y*W0+X-r-1]===gt; if(X>=0) B[y*W0+X]=c?gt:1-gt; } } for(let X=0;X<W0;X++){ let c=0; for(let y=-r;y<H0;y++){ if(y+r<H0) c+=B[(y+r)*W0+X]===gt; if(y-r-1>=0) c-=B[(y-r-1)*W0+X]===gt; if(y>=0) C[y*W0+X]=c?gt:1-gt; } } return C; };
    A=loc(loc(A,r,0),r+Math.max(1,Math.round(k)),1); for(let i=Math.round(tu)*W0;i<n;i++) if(!A[i]) d[i*4+3]=0; x.putImageData(im,0,0); };
  const manh=(giu, bo, vienY, them, vienD)=>{
    const c=dgCv(W0,H0), x=c.getContext("2d"); x.save(); giu(x); x.clip(); x.drawImage(im,0,0); x.restore(); x.globalCompositeOperation="destination-out"; x.fillStyle="#000"; for(const f of bo||[]){ f(x); x.fill(); } x.globalCompositeOperation="source-over"; if(bo&&bo.length) gon(x,bo.length>1?0:vienY+26*k); if(them) them(x);
    let out=c; if(vienY!=null){ const t=dgCv(W0,H0), a=t.getContext("2d"), r=1.5*k; for(let i=0;i<8;i++) a.drawImage(c,Math.cos(i*Math.PI/4)*r,Math.sin(i*Math.PI/4)*r); a.globalCompositeOperation="source-in"; a.fillStyle="#2e1a12"; a.fillRect(0,0,W0,H0); a.globalCompositeOperation="destination-in"; a.drawImage(im,0,0); a.clearRect(0,0,W0,vienY); if(vienD) a.clearRect(0,vienD,W0,H0); a.globalCompositeOperation="source-over"; a.drawImage(c,0,0); out=t; }
    const d=out.getContext("2d").getImageData(0,0,W0,H0).data; let x0=W0,y0=H0,x1=-1,y1=-1; for(let y=0;y<H0;y+=1) for(let X=0;X<W0;X+=1) if(d[(y*W0+X)*4+3]>8){ if(X<x0)x0=X; if(X>x1)x1=X; if(y<y0)y0=y; if(y>y1)y1=y; }
    if(x1<0) return null; const w=x1-x0+1, h=y1-y0+1; let g=dgCv(w,h); g.getContext("2d").drawImage(out,-x0,-y0); let ta=0,tb=0; for(let y=y1-Math.max(2,Math.round(h*0.14))+1;y<=y1;y++) for(let X=x0;X<=x1;X++) if(d[(y*W0+X)*4+3]>60){ ta+=X; tb++; }
    return {...xepTam(g,w,h),g,x:x0,y:y0,tx:tb?ta/tb:null}; };
  const all=c=>{ c.beginPath(); c.rect(0,0,W0,H0); }, tay=[D.t,D.p].filter(Boolean).map(L=>c=>poly(c,L)), giuL=D.giu?[c=>poly(c,D.giu)]:[];
  const va=x=>{ if(!D.va) return; x.globalCompositeOperation="destination-over"; for(const [a,b,w,h,m] of D.va){ x.fillStyle=m; x.fillRect(a*q[0],b*q[1],w*q[0],h*q[1]); } x.globalCompositeOperation="source-over"; };
  try {
    R = {W:W0,H:H0,cat,tach,vt,vp,co:P(D.dau[Math.floor(D.dau.length/2)]),ot:D.ot||1,op:D.op||1,
      dau: manh(dau,[],null),
      // thân: chừa lại phần tròn ở vai để tay vung không hở, và nối thêm cổ lên phía sau cằm
      than: manh(all,[dau,c=>{ c.beginPath(); c.rect(0,hem||cat,W0,H0); }].concat(tay), vt[1]+10*k, x=>{ x.save(); x.beginPath(); for(const [on,v] of [[D.t,vt],[D.p,vp]]) if(on){ x.moveTo(v[0],v[1]); x.arc(v[0],v[1],10*k,0,7); } x.clip(); x.drawImage(im,0,0); x.restore(); if(D.giu){ x.save(); poly(x,D.giu); x.clip(); x.drawImage(im,0,0); x.restore(); }
        x.globalCompositeOperation="destination-out"; dau(x); x.fill(); x.globalCompositeOperation="destination-over"; x.drawImage(x.canvas,0,-5*k); x.globalCompositeOperation="source-over"; }, hem?0:cat-2*k),
      c1: manh(c=>{ c.beginPath(); c.rect(0,chan,tach,H0); }, tay.concat(giuL), chan+9*k, va), c2: manh(c=>{ c.beginPath(); c.rect(tach,chan,W0,H0); }, tay.concat(giuL), chan+9*k, va),
      t1: D.t&&manh(c=>poly(c,D.t),[dau],vt[1]+12*k), t2: D.p&&manh(c=>poly(c,D.p),[dau],vp[1]+12*k)};
    // chân đế: đáy thấp nhất của mỗi chân
    if(!R.c1||!R.c2||!R.than||!R.dau) R=null; else { const m=R.c2, c=dgCv(m.w,m.h), x=c.getContext('2d'); x.drawImage(m.g,0,0); x.globalCompositeOperation='multiply'; { const q=x.createLinearGradient(0,0,0,m.h*0.6); q.addColorStop(0,'#fff'); q.addColorStop(0.12,'#fff'); q.addColorStop(1,'#c9aeb4'); x.fillStyle=q; } x.fillRect(0,0,m.w,m.h); x.globalCompositeOperation='destination-in'; x.drawImage(m.g,0,0); R.x2={...m,...xepTam(c,m.w,m.h)}; for(const k of ['dau','than','c1','c2','t1','t2','x2']) if(R[k]) delete R[k].g; }
  } catch(e){ R=null; }
  KHOP.set(im,R); return R;
}
// váy, áo dài: chân chỉ cử động từ gấu trở xuống
const VAYF=[2,3,4,7,9,10];
function khopDoll(d){ const f=d&&d.ok&&d.f.w1; if(!f) return null; let R=KHOP.get(f.c); if(R!==undefined) return R; const s=d.key[0], so=i=>parseInt(d.key[i+1],36)||0, top=so(PARTK.indexOf("top")), bot=so(PARTK.indexOf("bottom")); let hem=0;
  if(top===8||(s==="f"&&VAYF.includes(bot))) hem = top===8?(s==="m"?424:430):({2:410,3:410,4:420,7:406,9:394,10:406})[bot]||410;
  return khopOf(f.c,s,hem); }
const NET=/Android|iPhone|iPad/.test(navigator.userAgent)&&!/[?&]net=1/.test(location.search);   // điện thoại: ít lát hơn cho nhẹ máy
// một bước: trả về [vị trí bàn chân trước/sau -1..1, độ nhấc 0..1, góc bàn chân] theo u 0..1 (0 = gót chạm đất phía trước)
const TRU=0.58, muot=x=>{ x=Math.max(0,Math.min(1,x)); return x*x*(3-2*x); };
function buocChan(u){ u=((u%1)+1)%1;
  if(u<TRU){ const p=u/TRU; return [1-2*p,0,-0.26*(1-muot(p/0.22))+0.5*muot((p-0.66)/0.34)]; }
  const p=(u-TRU)/(1-TRU); return [-1+2*muot(p),Math.sin(Math.PI*Math.pow(p,0.8)),0.5*(1-muot(p/0.6))-0.26*muot((p-0.55)/0.45)]; }
// vẽ một chân có đùi, gối, cổ chân: cắt hình chân thành lát mỏng rồi xếp theo đường xương đã gập (không hở, không méo bàn chân)
function veChan(m, s, ax, ay, hy, dai, ha, bx, nang, goc, wk){
  const x0=(m.x+m.w/2-ax)*s, ft=dai*0.3, L=(dai-ft)/2, y0=(m.y-ay)*s-hy, w=m.w*s; goc*=wk;
  const mui=w*0.28, Fx=bx, Fy=dai-nang-Math.abs(Math.sin(goc))*mui, cx1=Fx+Math.sin(goc)*ft, cy1=Fy-Math.cos(goc)*ft;           // cổ chân
  let dx=cx1, dy=cy1-ha, d=Math.hypot(dx,dy), Lx=Math.max(d/2+0.01,Math.min(L,d/2/0.88)), a=Math.atan2(dx,dy), g=Math.acos(Math.min(1,d/2/Lx)), a1=a+g, a2=a-g;
  // các lát nằm ngang nối mép nhau theo đường xương nên ống quần cong liền, không rách; vài lát cuối nghiêng dần theo bàn chân
  const kn=Lx/L, N=NET?11:20, D1=dai-ft, hD=(D1-y0)/N, vt=D=>{ const q=L*0.8, t=Math.max(0,Math.min(1,(D-L)/q+0.5)); return (a1+(a2-a1)*muot(t))*muot(D/(L*0.7)+0.35); }, C=[]; let px=0, py=ha;
  const di=(tu,den,n)=>{ const h=(den-tu)/n; for(let i=0;i<n;i++){ const A=vt(tu+h*(i+0.5)), kk=tu+h*(i+0.5)<0?1:kn; px+=Math.sin(A)*h*kk; py+=Math.cos(A)*h*kk; } }; di(0,y0,6);
  for(let i=0;i<=N;i++){ C.push([px,py]); if(i<N) di(y0+hD*i,y0+hD*(i+1),2); }
  const ex=cx1-C[N][0], ey=cy1-C[N][1], sh=hD/s; for(let i=0;i<=N;i++){ const g=i/N; C[i][0]+=ex*g; C[i][1]+=ey*g; }
  const ng=i=>goc*0.4*muot((i/N-0.6)/0.4);
  for(let i=0;i<N;i++){ const [X,Y]=C[i], [X2,Y2]=C[i+1], q=ng(i+0.5), sy=sh*i, he=Math.min(m.h-sy,sh+0.8/s), rong=1/Math.max(0.8,Math.cos(Math.atan2(X2-X,Math.max(0.1,Y2-Y))));
    cx.save(); cx.transform(Math.cos(q)*rong,Math.sin(q)*rong,(X2-X)/hD,(Y2-Y)/hD,x0+X,Y); cx.drawImage(m.c,m.u,m.v+sy,m.w,he,-w/2,0,w,he*s); cx.restore(); }
  const sy=Math.max(0,sh*N-0.6/s), he=m.h-sy; cx.save(); cx.translate(x0+cx1,cy1); cx.rotate(goc); cx.drawImage(m.c,m.u,m.v+sy,m.w,he,-w/2,sy*s+y0-D1,w,he*s); cx.restore(); }
// vẽ một tay có khuỷu: g = góc bắp tay, k = góc gập thêm ở khuỷu (âm = đưa ra trước); f = vẽ thêm trong hệ tọa độ bàn tay (vũ khí)
const tamTay=(m,v)=>m.tx==null?v[0]:m.tx;
function veTay(m, v, s, ax, ay, g, k, f){ if(!m) return; const N=NET?7:12, y1=m.y+m.h, hx=tamTay(m,v), X=y=>(v[0]+(hx-v[0])*Math.max(0,Math.min(1,(y-v[1])/(y1-v[1])))-ax)*s, Y=y=>(y-ay)*s;
  const goc=q=>g+k*muot((q-0.3)/0.36); let px=X(v[1]), py=Y(v[1]), yA=v[1]; const H=(y1-v[1])/N;
  for(let i=0;i<N;i++){ const A=goc((i+0.5)/N), y0=i?yA:m.y, y2=i===N-1?y1:yA+H, sy=Math.max(0,y0-m.y-(i?0.7/s:0)), he=Math.min(m.h-sy,y2-m.y-sy+(i<N-1?0.7/s:0)), jx=X(yA), jy=Y(yA);
    cx.save(); cx.translate(px,py); cx.rotate(A); cx.translate(-jx,-jy); cx.drawImage(m.c,m.u,m.v+sy,m.w,he,(m.x-ax)*s,(m.y+sy-ay)*s,m.w*s,he*s); if(f&&i===N-1) f(A); cx.restore();
    const dx=X(yA+H)-jx, dy=H*s, c=Math.cos(A), n=Math.sin(A); px+=c*dx-n*dy; py+=n*dx+c*dy; yA+=H; } }
// vẽ một người bằng các mảnh: gốc tọa độ ở chân, s = tỉ lệ, ax/ay = điểm chân trong hình
function veKhop(R, s, ax, ay, b, t, o={}){
  const wk=b.wk||0, id=b.seed||0, u=b.phase*0.5, dai=(ay-R.cat)*s, A=(b.buoc||13)*wk;
  const nh=Math.abs(Math.cos(b.phase*Math.PI)), xuong=nh*2.6*wk, tho=Math.sin(t*2.1+id), hop=o.hop||0;      // hông hạ lúc hai chân dang, nhô lên lúc chụm chân
  const put=(m,dx=0,dy=0)=>cx.drawImage(m.c,m.u,m.v,m.w,m.h,(m.x-ax)*s+dx,(m.y-ay)*s+dy,m.w*s,m.h*s), hy=(R.cat-ay)*s, base=cx.globalAlpha;
  // hai chân: chân trụ bám đất, chân kia gập gối nhấc lên rồi đưa tới
  if(wk<0.02){ put(R.c1); put(R.c2); }
  // chân phía xa (bên phải hình) vẽ trước, sậm hơn và cao hơn một chút; chân phía gần vẽ đè lên: mắt mới thấy đúng là đang đi tới
  else for(const [m,lech,xa] of [[R.x2||R.c2,0,1],[R.c1,0.5,0]]){ const [fx,n,g]=buocChan(u+lech), x0=(m.x+m.w/2-ax)*s; cx.save(); cx.translate(-x0*0.18*wk,hy-xa*2.2*wk); veChan(m,s,ax,ay,hy,dai,xuong,fx*A,n*dai*0.25*wk,g*0.8,wk); cx.restore(); }
  cx.save(); cx.translate(0,xuong-hop); const v=Math.sin(b.phase*Math.PI+0.9)*wk, sy=1+tho*0.012*(1-wk)+(b.sq||0)*0.05;
  cx.translate(0,hy); cx.rotate((b.tilt||0)*0.55+v*0.012); cx.scale(2-sy,sy); cx.translate(0,-hy);
  // hai tay vung ngược chân cùng bên: đưa ra trước thì gập khuỷu, ra sau thì duỗi; đang cầm vũ khí thì tay co lại giữ trước người
  const nghi=Math.sin(t*1.5+id*1.7)*0.035*(1-wk), sg=Math.sin(b.phase*Math.PI+1.25), kg=(b.vung||0.42)/0.38, cam=o.cam?1:0;
  const tay=(m,p,q,tr,sa,he,co,f)=>{ const l=q>0?q*tr:q*sa; veTay(m,p,s,ax,ay,-l*kg*he*wk+(co<0?nghi:-nghi*0.8),-(0.10+0.55*Math.max(0,q+0.25)*kg*he)*wk*(co<0?1:1-cam*0.75)-(co>0?cam*(0.32+0.12*wk):0),f); };
  put(R.than); tay(R.t1,R.vt,sg,0.26,0.44,R.ot,-1); tay(R.t2,R.vp,-sg,cam?0.16:0.32,cam?0.10:0.20,R.op,1,o.tay);
  // đầu: trễ hơn thân một chút, gật nhẹ theo bước
  const X=(R.co[0]-ax)*s, Y=(R.co[1]-ay)*s; cx.save(); cx.translate(X,Y+(nh-0.5)*0.9*wk+tho*0.35*(1-wk)); cx.rotate(-(b.tilt||0)*0.3+Math.sin(b.phase*Math.PI+0.2)*0.022*wk+Math.sin(t*0.9+id*1.7)*0.022*(1-wk)); cx.translate(-X,-Y); put(R.dau); cx.restore();
  cx.restore(); cx.globalAlpha=base;
}
const matNguoi = b => { const f=b.face, a=Math.max(0.22,Math.min(1,Math.abs(f)*1.15)); return f<0?-a:a; };   // xoay người như lật tờ giấy thay vì giật
function bongNguoi(b, hop=0){ const rx=36-hop, ry=9.5-hop*0.2, k=b.wk||0, ng=Math.max(0,Math.min(1,window.N3&&N3.bat?N3.nang:0.5)); cx.save(); cx.translate(b.x,b.y);
  const g=cx.createRadialGradient(0,0,2,0,0,rx); g.addColorStop(0,"#00000070"); g.addColorStop(0.6,"#0000003a"); g.addColorStop(1,"#00000000"); cx.scale(1+Math.abs(Math.cos(b.phase*Math.PI))*0.1*k,ry/rx); cx.fillStyle=g; cx.beginPath(); cx.arc(0,0,rx,0,7); cx.fill();
  if(ng>0.05){ cx.globalAlpha*=ng; cx.transform(1,0,-0.9,1,0,0); const h=cx.createRadialGradient(26,-14,2,26,-14,40); h.addColorStop(0,"#1a102a44"); h.addColorStop(1,"#1a102a00"); cx.fillStyle=h; cx.beginPath(); cx.arc(26,-14,40,0,7); cx.fill(); } cx.restore(); }
// bước chân ăn khớp quãng đường: hai chân không trượt trên mặt đất
const stepBody0 = stepBody;
stepBody = function(b, dt, dvx, dvy, maxSp){ const ph=b.phase; stepBody0(b,dt,dvx,dvy,maxSp); const sp=Math.hypot(b.vx,b.vy); if(!b.seed) b.seed=Math.random()*6.28;
  b.buoc=Math.min(17.5,9.8+sp*0.055); b.vung=Math.min(0.6,0.26+sp*0.0022);
  if(b.moving) b.phase=ph+sp*dt/(b.buoc/TRU); else b.phase=ph;
  b.wk=(b.wk||0)+((b.moving?1:0)-(b.wk||0))*Math.min(1,dt*(b.moving?9:7)); };
const drawBody0 = drawBody;
drawBody = function(b, spr, t, me){
  if(b.x<left()-90||b.x>right()+90) return;
  const im=me?null:IMG[`w${spr}_1`], d=me&&drawDollReady(), R=me?khopDoll(d):(im&&im.naturalWidth&&khopOf(im,spr)); if(!R) return drawBody0(b,spr,t,me);
  if(!b.seed) b.seed=Math.random()*6.28; bongNguoi(b); const n=Math.floor(b.phase); if(b.moving&&n!==b.lastFi) emitDust(b,2); b.lastFi=n;
  cx.save(); cx.translate(b.x,b.y); cx.scale(matNguoi(b),1);
  if(me){ const f=d.f.w1, m=f.m; if(f.g) veQuang(f,DSC,b.wk||0); veKhop(R,DSC,f.P+m.cx,f.P+m.base,b,t,{cam:S.wp&&S.wp.on,tay:A=>wpHand(b,"w1",1,-A*0.55)}); }
  else veKhop(R,CHAR_H/R.H,R.W/2,R.H,b,t);
  cx.restore(); cx.globalAlpha=1; };
const drawDollReady = () => { const d=doll(myKey()); if(d.ok) drawDoll.last=d; return d.ok?d:drawDoll.last; };
function veQuang(f,s,wk){ const m=f.m, X=-(f.P+m.cx)*s, Y=-(f.P+m.base)*s, w=f.c.width*s, h=f.c.height*s, lv=setLv(), p=0.5+0.5*Math.sin(S.t*3.2), al=cx.globalAlpha;
  cx.save(); cx.globalCompositeOperation="lighter"; cx.globalAlpha=al*(0.45+0.3*p+lv*0.04); cx.drawImage(f.g.aura,X,Y,w,h); cx.globalCompositeOperation="source-over"; cx.globalAlpha=al*(0.7+0.3*p)*(1-wk); if(wk<0.98) cx.drawImage(f.g.line,X,Y,w,h); cx.restore(); }
// người chơi khác (bạn bè, quán cafe): cùng bộ khớp
function drawKhopDoll(b, d, t, o){ const R=khopDoll(d); if(!R) return false; const f=d.f.w1, m=f.m; if(!b.seed) b.seed=Math.random()*6.28; if(f.g&&!(o&&o.bare)) veQuang(f,DSC,b.wk||0); veKhop(R,DSC,f.P+m.cx,f.P+m.base,b,t,o); return true; }

// ================= XE =================
// b: các bánh [x, y, rx, ry, kiểu] theo phần 20 của hình (kiểu 1 = quay cả mâm, 0 = vẽ nan hoa lướt), den: đèn trước, kh: ống xả
const XE = [
  {b:[[16.75,16.7,2.0,2.35,0]], den:[14.6,8.8], kh:[1.6,16.2], d:1.0},
  {b:[[17.15,16.3,1.75,2.35,0]], den:[17.6,10.6], kh:[1.4,13.6], d:1.0},
  {b:[[17.1,17.3,1.7,1.75,0]], den:[14.4,8.1], kh:[1.4,16.8], d:1.0},
  {b:[[17.4,16.75,1.5,2.0,0],[3.45,16.6,1.2,1.55,0]], den:[16.7,10.4], kh:[8.6,17.2], d:1.0},
  {b:[[10.65,17.0,0.85,1.45,0],[3.5,16.4,0.7,1.2,0]], den:[18.6,14.6], kh:[1.0,17.6], d:0.5},
  {im:"v1", h:176, b:[[5,17.85,0.95,1.3,1],[18.2,17.9,0.75,1.0,1]], den:[18.4,12.2], kh:[1.2,17], d:0.7},
  {im:"v2", h:158, b:[[4.8,17.05,1.0,1.75,1],[16.65,17.05,1.0,1.75,1]], den:[19.2,12.4], kh:[0.8,18], d:0.7},
  {im:"v3", h:190, b:[[5.3,17.5,1.05,1.5,1],[15.4,17.5,1.05,1.5,1]], den:[19.4,13.2], kh:[1.4,18], d:0.7},
  {im:"v4", h:190, b:[[4.7,17.4,1.0,1.45,1],[16.75,17.4,1.0,1.45,1]], den:[19.2,13.2], kh:[0.8,18], d:0.6},
];
// vẽ một xe: im = hình, X = thông số, t giờ, sp tốc độ, di = quãng đường đã đi (để quay bánh)
function veXe(im, X, x, y, h, flip, t, sp, di, ga=0){
  const iw=im.naturalWidth||im.width, ih=im.naturalHeight||im.height, w=iw/ih*h, go=Math.min(1,sp/60), u=v=>-w/2+v/20*w, z=v=>-h+v/20*h, toi=window.N3&&N3.bat?N3.toi:0;
  const goc=Math.sin(di*0.021)*0.55+Math.sin(di*0.047+1)*0.45, nay=1+(goc*0.011*go+Math.sin(t*(15+go*12))*0.0028)*X.d;             // nhún phuộc theo mặt đường + rung máy
  shadow(x,y-3,w*0.43,w>200?12:9);
  cx.save(); cx.translate(x,y); if(flip) cx.scale(-1,1);
  // thân xe: chân bánh bám đất, phần trên nhún và ngả theo ga, thắng
  const nga=(Math.sin(di*0.021+0.9)*0.008*go-ga*0.03)*X.d; cx.save(); cx.transform(1,0,nga,nay,0,0); cx.drawImage(im,-w/2,-h,w,h);
  for(const [bx,by,rx,ry,k] of X.b){ const X0=u(bx),Y0=z(by),RX=rx/20*w,RY=ry/20*h,g=di/Math.max(8,RY*(k?1.5:1.25)), nh=Math.min(1,sp/170);
    if(k){ cx.save(); cx.beginPath(); cx.ellipse(X0,Y0,RX,RY,0,0,7); cx.clip(); cx.translate(X0,Y0); cx.rotate(g); cx.drawImage(im,-w/2-X0,-h-Y0,w,h); cx.restore(); }
    if(sp<4) continue;
    cx.save(); cx.translate(X0,Y0); cx.scale(RX/RY,1); cx.globalAlpha*=k?0.22:0.5; cx.fillStyle=`rgba(150,155,165,${k?0:0.30*nh})`; cx.beginPath(); cx.arc(0,0,RY,0,7); cx.fill(); cx.rotate(g); cx.lineCap="round";
    for(let i=0;i<3;i++){ const a=i*2.094; cx.strokeStyle="#f2f6ff"; cx.lineWidth=RY*0.13; cx.beginPath(); cx.arc(0,0,RY*0.82,a,a+0.5+nh*0.6); cx.stroke(); cx.lineWidth=RY*0.09; cx.globalAlpha*=0.98; cx.beginPath(); cx.moveTo(Math.cos(a)*RY*0.3,Math.sin(a)*RY*0.3); cx.lineTo(Math.cos(a)*RY*0.82,Math.sin(a)*RY*0.82); cx.stroke(); } cx.restore(); }
  cx.restore();
  cx.restore();
  if(toi>0.05) DENXE.push({x,y,flip,w,h,toi,t,X0:u(X.den[0]),Y0:z(X.den[1]),HX:-w/2+4,HY:z(X.kh[1])-h*0.22,to:w>200});
  if(sp>20&&Math.random()<0.10+0.25*Math.max(0,ga)) khoi(x+(flip?-1:1)*u(X.kh[0]), y+z(X.kh[1]), flip?1:-1);
}
// đèn pha, đèn hậu: vẽ sau lớp phủ màu trời tối nên vẫn sáng
let DENXE=[];
function veDen(){ for(const o of DENXE){ const {X0,Y0,HX,HY}=o, L=o.to?260:210; cx.save(); cx.translate(o.x,o.y); if(o.flip) cx.scale(-1,1); cx.globalCompositeOperation="lighter"; cx.globalAlpha=o.toi*(0.92+0.08*Math.sin(o.t*31));
  const g=cx.createLinearGradient(X0,0,X0+L,0); g.addColorStop(0,"rgba(255,232,170,.42)"); g.addColorStop(1,"rgba(255,220,140,0)"); cx.fillStyle=g; cx.beginPath(); cx.moveTo(X0,Y0-5); cx.lineTo(X0+L,-30); cx.lineTo(X0+L,10); cx.lineTo(X0,Y0+7); cx.closePath(); cx.fill();
  const q=cx.createRadialGradient(X0,Y0,1,X0,Y0,26); q.addColorStop(0,"rgba(255,248,215,.95)"); q.addColorStop(0.3,"rgba(255,220,130,.5)"); q.addColorStop(1,"rgba(255,200,100,0)"); cx.fillStyle=q; cx.fillRect(X0-26,Y0-26,52,52);
  const r=cx.createRadialGradient(HX,HY,1,HX,HY,17); r.addColorStop(0,"rgba(255,60,40,.85)"); r.addColorStop(1,"rgba(255,30,20,0)"); cx.fillStyle=r; cx.fillRect(HX-17,HY-17,34,34); cx.restore(); } DENXE=[]; }
let khois=[];
function khoi(x,y,d){ if(khois.length<40) khois.push({x,y,vx:d*rnd(14,34),vy:rnd(-20,-7),t:0,l:rnd(0.6,1.1),r:rnd(2.5,4.5)}); }
function drawKhoi(dt){ khois=khois.filter(p=>(p.t+=dt)<p.l); for(const p of khois){ p.x+=p.vx*dt; p.y+=p.vy*dt; const k=p.t/p.l; cx.globalAlpha=0.32*(1-k); cx.fillStyle="#c9ccd2"; cx.beginPath(); cx.arc(p.x,p.y,p.r*(1+k*2.6),0,7); cx.fill(); } cx.globalAlpha=1; }
const DI={};                                           // quãng đường của xe không có trạng thái riêng
const diOf=(id,sp)=>{ const o=DI[id]||(DI[id]={d:0,t:S.t,v:0}), dt=Math.max(0,Math.min(0.1,S.t-o.t)); o.t=S.t; const a=dt>0?(sp-o.v)/dt:0; o.v=sp; o.d+=sp*dt; o.a=(o.a||0)+(Math.max(-1,Math.min(1,a/260))-(o.a||0))*Math.min(1,dt*6); return o; };
drawRider = function(ch,k,x,y,h,flip,t,sp){ const im=IMG[`r${ch}_${k}`]; if(!im||!im.naturalWidth) return false; veXe(im,XE[k],x,y,h,flip,t,sp,sp>0?t*sp+x:0); return true; };
drawRide = function(k,x,y,h,flip,t,sp){ const d=doll(myKey()), D=d.ok?d:drawDoll.last, f=D&&D.f["r"+k]; if(!f) return; const m=f.m, o=diOf("toi",sp), s=h/(m.base-m.top), n=XE[k];
  const im=f.x2||(f.x2=(()=>{ const c=dgCv(m.w,m.base-m.top); c.getContext("2d").drawImage(f.c,-f.P,-f.P-m.top); const D2=c.getContext("2d").getImageData(0,Math.floor(c.height*.4),c.width,Math.floor(c.height*.6)).data; let a=c.width,b=0; for(let i=3;i<D2.length;i+=4) if(D2[i]>20){ const q=(i>>2)%c.width; if(q<a)a=q; if(q>b)b=q; } c.l=a; c.r=b; return c; })());
  const W1=im.width*s; if(f.g){ cx.save(); cx.translate(x,y); if(flip) cx.scale(-1,1); veQuang({...f},s,0); cx.restore(); }
  const w0=(im.r-im.l)/20, X=f.X2||(f.X2={...n,b:n.b.map(b=>[(im.l+b[0]*w0)/im.width*20,b[1],b[2]*w0/im.width*20,b[3],b[4]]),den:[(im.l+n.den[0]*w0)/im.width*20,n.den[1]],kh:[(im.l+n.kh[0]*w0)/im.width*20,n.kh[1]]});
  veXe(im,X,x+(flip?-1:1)*(im.width/2-(m.cx))*s,y,h,flip,t,sp,o.d,o.a); };
// xe lớn của người chơi (xe lam, bán tải, tải nhỏ, bán hàng lưu động)
function drawXeTo(v,im,x,y,flip,sp){ const o=diOf("toi",sp), X=XE.find(q=>q.im===v.img)||XE[5]; veXe(im,X,x,y,v.h,flip,S.t,sp,o.d,o.a); }

// ---- dòng xe trên đường: mỗi chiều một làn, xe sau giữ khoảng cách, chạy nhanh chậm khác nhau
function themXe(){
  const r=Math.random()<0.5, spr=pick([1,2,3,4,5,6,7,8].filter(i=>IMG[`r${i}_0`].naturalWidth)), to=XE.map((q,i)=>i).filter(i=>i>4&&IMG[XE[i].im]&&IMG[XE[i].im].naturalWidth), z=Math.random();
  const k=z<0.13?4:z<0.33&&to.length?pick(to):pick([0,0,1,2,2,3]), max=k===4?rnd(80,100):k>4?rnd(85,120):k===3?rnd(80,105):rnd(105,175);
  vehicles.push({k, x:r?left()-240:right()+240, v:(r?1:-1)*max, max, y:ROAD_Y+(r?8:-9), r:spr, s:Math.random()*6, d:Math.random()*400, a:0, nh:Math.random()*9});
  if(k<3&&Math.random()<0.28){ const q=vehicles[vehicles.length-1]; vehicles.push({...q,k:pick([0,1,2]),r:pick([1,2,3,4,5,6,7,8]),x:q.x-(r?1:-1)*rnd(210,270),s:Math.random()*6,d:0}); } }
function chayXe(dt){
  for(const v of vehicles){ const h=Math.sign(v.v)||1; let muon=v.max*(1+0.07*Math.sin(S.t*0.6+v.s)); for(const o of vehicles) if(o!==v&&Math.sign(o.v)===h){ const kc=(o.x-v.x)*h; if(kc>0&&kc<260) muon=Math.min(muon,Math.max(30,Math.abs(o.v)*(kc<190?0.8:1))); }
    const c=Math.abs(v.v), a=Math.max(-150,Math.min(70,(muon-c)*2)); v.v=h*(c+a*dt); v.a+=(a/130-v.a)*Math.min(1,dt*5); v.x+=v.v*dt; v.d+=Math.abs(v.v)*dt; }
  vehicles=vehicles.filter(v=>v.x>left()-460&&v.x<right()+460); }
const caoXe = v => v.k===4?205:v.k>4?XE[v.k].h:RIDE_H[v.k];
function veDongXe(){ for(const v of [...vehicles].sort((a,b)=>a.y-b.y)){ const X=XE[v.k], im=v.k===4?IMG.p5:v.k>4?IMG[X.im]:IMG[`r${v.r}_${v.k}`]; if(im&&im.naturalWidth) veXe(im,X,v.x,v.y,caoXe(v),v.v<0,S.t+v.s,Math.abs(v.v),v.d,v.a); } }

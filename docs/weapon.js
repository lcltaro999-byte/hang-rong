"use strict";
// ================= VŨ KHÍ (hình Gemini hd/wp/1..8.png) =================
// r: độ hiếm 1..4, a: tăng sức mạnh (cấp 1), x: tài lẻ riêng khi đánh trùm
const WPN = [null,
  {n:"Chổi Chà",        r:1, a:0.06, x:null,          d:"Quét bay bảo kê khỏi vỉa hè"},
  {n:"Dép Tổ Ong",      r:1, a:0.08, x:null,          d:"Món tủ của mọi bà mẹ Việt"},
  {n:"Quạt Nan",        r:2, a:0.14, x:["ne",0.06],   d:"Phẩy một cái, né đòn dễ hơn"},
  {n:"Chảo Gang",       r:2, a:0.18, x:["cm",0.06],   d:"Kêu \"boong\" rất đã tai"},
  {n:"Búa Gỗ Tím",      r:3, a:0.30, x:["cm",0.08],   d:"Gõ đâu trùm xỉu đó"},
  {n:"Đòn Gánh Vàng",   r:3, a:0.34, x:["mau",0.15],  d:"Gánh cả khu phố trên vai"},
  {n:"Quạt Ba Tiêu",    r:4, a:0.50, x:["ne",0.12],   d:"Quạt một phát, trùm bay về nước"},
  {n:"Búa Thần Sấm",    r:4, a:0.62, x:["cm",0.15],   d:"Sấm sét giáng xuống đầu kẻ ác"}];
const WP_MAX = 5, WP_COL = [null,"#7cc96a","#3fa2ff","#b45cff","#ff9a1a"], WP_X = {ne:"né đòn",cm:"chí mạng",mau:"máu"};
const WP_ODD = [null, {p:0.10, t:[85,15,0,0]}, {p:0.22, t:[45,40,13,2]}, {p:0.40, t:[8,40,40,12]}];   // theo loại hòm
const WPI = [null,1,2,3,4,5,6,7,8].map(i=>{ if(!i) return null; const m=new Image(); m.src=`hd/wp/${i}.png`; return m; });
function wpMig(s){ s.wp = s.wp || {own:{}, on:0}; }
const wpLv = n => S.wp.own[n]||0;
const wpMul = l => l<=5 ? 1+0.25*(l-1) : 2+0.15*(l-5);                // cấp 6-10 rèn ở lò rèn
const wpAtk = () => { const n=S&&S.wp&&S.wp.on; return n&&wpLv(n) ? WPN[n].a*wpMul(wpLv(n)) : 0; };
const wpX = k => { const n=S&&S.wp&&S.wp.on, w=n&&WPN[n]; return w&&w.x&&w.x[0]===k&&wpLv(n) ? w.x[1]*(1+0.2*(wpLv(n)-1)) : 0; };
function wpRoll(c, R=Math.random){
  const o=WP_ODD[c]; if(!o||R()>=o.p) return null;
  let r=R()*o.t.reduce((a,b)=>a+b,0), t=0; while(r>=o.t[t]) r-=o.t[t++];
  const list=WPN.map((w,i)=>w&&w.r===t+1?i:0).filter(Boolean); return {k:"wp", n:list[Math.floor(R()*list.length)]};
}
function wpGive(o){
  const w=WPN[o.n], l=wpLv(o.n), r={i:`hd/wp/${o.n}.png`, t:w.n, c:WP_COL[w.r], big:w.r>=3, w:1, wp:o.n};
  if(!l){ S.wp.own[o.n]=1; r.s=`Vũ khí mới · ${RARE[w.r]}`; r.nw=1; if(!S.wp.on) S.wp.on=o.n; }
  else if(l<WP_MAX){ S.wp.own[o.n]=l+1; r.s=`Trùng, lên cấp ${l+1}`; }
  else { const m=[0,30000,90000,300000,1000000][w.r]*(1+S.lvl/10); addMoney(Math.round(m)); r.s=`Đã tối đa, đổi ${fmt(Math.round(m))}`; }
  return r;
}
const wpStat = n => { const w=WPN[n], l=Math.max(1,wpLv(n)); return `+${Math.round(w.a*wpMul(l)*100)}% sức mạnh${w.x?` · +${Math.round(w.x[1]*(1+0.2*(l-1))*100)}% ${WP_X[w.x[0]]}`:""}`; };
function wpModal(){
  const own=Object.keys(S.wp.own).length;
  openModal("Vũ khí","wp/8.png",`<div class="note top">Vũ khí rơi ra khi mở hòm quà: Hòm Gỗ ${WP_ODD[1].p*100}%, Hòm Bạc ${WP_ODD[2].p*100}%, Hòm Vàng ${WP_ODD[3].p*100}%. Hòm càng xịn càng dễ ra đồ hiếm. Trùng món thì lên cấp (tối đa ${WP_MAX}), rèn ở <b>Lò rèn</b> lên tới cấp ${WP_FORGE}. <span class="btn s" id="wforge">Lò rèn</span> Đã có <b>${own}/8</b> · Sức mạnh hiện tại <b><img class=ic src=hd/e/bolt.svg> ${power().toLocaleString("vi-VN")}</b></div>
    <div class="wpgrid">${WPN.map((w,i)=>{ if(!w) return ""; const l=wpLv(i), on=S.wp.on===i;
      return `<div class="wcard ${l?"":"no"} ${on?"on":""}" style="--gc:${WP_COL[w.r]}"><small>${RARE[w.r]}</small>${l?`<em>${l>WP_MAX?`Cấp ${l}`:"★".repeat(l)+`<i>${"★".repeat(WP_MAX-l)}</i>`}</em>`:""}<img src="hd/wp/${i}.png"><b>${w.n}</b><span>${wpStat(i)}</span><p>${w.d}</p>${l?`<div class="btn s ${on?"gray":"green"}" data-wp="${i}">${on?"Cất đi":"Cầm lên"}</div>`:`<div class="btn s" disabled>Chưa có</div>`}</div>`; }).join("")}</div>`,{cls:"w960"});
  on("#wforge",()=>crafModal(1));
  on("[data-wp]",b=>{ const n=+b.dataset.wp; S.wp.on=S.wp.on===n?0:n; sfx("pop"); save(); hudUpdate(); wpModal(); });
}
// cầm trên tay (vẽ trong khung đã lật/nghiêng của nhân vật: gốc ở chân, hướng mặt là +x)
const WP_HAND = {s:40, fr:4.6, w1:[21,-35,0.18], w2:[30,-40,-0.02], w3:[19,-33,0.1], w4:[30,-40,-0.02],
  f:{w1:[20.5,-46,0.18], w2:[27,-47,-0.02], w3:[23.5,-42.5,0.1], w4:[27,-47.5,-0.02]}};   // nữ: tay cao hơn   // tay cầm theo từng khung bước: x, y, góc
function wpHand(b, fk="w1", pass=0, xoay=0){                         // pass 1 (sau khi vẽ người): vũ khí ở trước, rồi vẽ lại nắm tay đè lên cán
  const n=S.wp&&S.wp.on, im=n&&WPI[n]; if(!pass||!im||!im.naturalWidth||!wpLv(n)) return;
  const H=WP_HAND, s=H.s+WPN[n].r*2, F=(S.sex==="f"&&H.f[fk])||H[fk]||H.w1;
  cx.save(); cx.globalAlpha=1; cx.translate(F[0],F[1]); cx.rotate(F[2]+xoay);
  if(WPN[n].r>=3){ cx.shadowColor=WP_COL[WPN[n].r]; cx.shadowBlur=8+Math.sin(S.t*3)*3; }
  cx.drawImage(im,-s*0.2,-s*0.8,s,s); cx.restore();
  const d=drawDoll.last, fr=d&&d.ok&&d.f[fk]; if(!fr) return;       // vẽ lại riêng bàn tay (tô loang từ giữa nắm tay, dừng ở nét viền) đè lên cán
  const k=d.key+fk+S.sex, hm=WP_HM[k]||(WP_HM[k]=wpHandMask(fr,F)), m=fr.m, sc=DSC;
  if(hm) cx.drawImage(hm,-(fr.P+m.cx)*sc,-(fr.P+m.base)*sc,fr.c.width*sc,fr.c.height*sc);
}
const WP_HM = {};
function wpHandMask(fr,F){
  const c=fr.c, w=c.width, h=c.height, src=c.getContext("2d").getImageData(0,0,w,h).data, m=fr.m, sc=DSC;
  const cx0=Math.round(F[0]/sc+fr.P+m.cx), cy0=Math.round(F[1]/sc+fr.P+m.base), R=WP_HAND.fr/sc, R2=R*R;
  const lum=i=>src[i*4+3]>200?(src[i*4]+src[i*4+1]+src[i*4+2])/3:-1, seen=new Uint8Array(w*h), q=[];
  let st=-1; for(let r=0;r<R&&st<0;r++) for(let a=0;a<16&&st<0;a++){ const x=Math.round(cx0+r*Math.cos(a*0.39)), y=Math.round(cy0+r*Math.sin(a*0.39)); if(x>=0&&y>=0&&x<w&&y<h&&lum(y*w+x)>90) st=y*w+x; }
  if(st<0) return null; q.push(st); seen[st]=1;
  while(q.length){ const i=q.pop(), x=i%w, y=(i-x)/w; for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const X=x+dx, Y=y+dy; if(X<0||Y<0||X>=w||Y>=h) continue; const j=Y*w+X; if(seen[j]||(X-cx0)**2+(Y-cy0)**2>R2) continue; if(lum(j)>70){ seen[j]=1; q.push(j); } } }
  const out=document.createElement("canvas"); out.width=w; out.height=h; const o=out.getContext("2d"), img=o.createImageData(w,h), D=img.data;
  for(let y=1;y<h-1;y++) for(let x=1;x<w-1;x++){ const i=y*w+x; let on=seen[i]; if(!on&&src[i*4+3]>0) for(let dy=-2;dy<=2&&!on;dy++) for(let dx=-2;dx<=2;dx++) if(seen[i+dy*w+dx]){ on=1; break; } if(on) for(let c2=0;c2<4;c2++) D[i*4+c2]=src[i*4+c2]; }
  o.putImageData(img,0,0); return out;
}

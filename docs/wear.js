"use strict";
// ================= GIỚI TÍNH + TRANG PHỤC =================
// Mỗi bộ vẽ cho cả 8 dáng (4 dáng đi, 4 dáng ngồi xe); nón/áo/quần/giày là lớp riêng nên phối đồ kiểu nào nhân vật cũng đổi theo.
const PARTN = {hat:"Nón", top:"Áo", bottom:"Quần", shoes:"Giày"}, PARTK = ["hat","top","bottom","shoes"];
const SETS = [
  {m:"Đồ thường", f:"Đồ thường"},
  {m:"Gánh Hàng Rong", f:"Cô Ba Chợ Nổi", lv:1, c:"#63e06a", all:2, spd:0.03,
    hat:{m:"Nón lá", f:"Nón lá quai hồng", p:40000, b:{khon:1}}, top:{m:"Áo bà ba nâu", f:"Áo bà ba hồng", p:70000, b:{dep:1}}, bottom:{m:"Quần lửng đen", f:"Quần lụa đen", p:60000, b:{khoe:1}, cap:5}, shoes:{m:"Dép cao su", f:"Guốc mộc", p:40000, b:{khoe:1}, spd:0.02}},
  {m:"Năng Động", f:"Cô Nàng Năng Động", lv:6, c:"#3fb8ff", all:5, spd:0.05,
    hat:{m:"Nón lưỡi trai", f:"Nón kết trắng", p:250000, b:{khon:3}}, top:{m:"Áo hoodie xanh", f:"Áo khoác thể thao", p:400000, b:{dep:4}}, bottom:{m:"Quần jogger", f:"Váy xếp ly", p:350000, b:{khoe:3}, cap:12}, shoes:{m:"Giày vải", f:"Giày đế bằng", p:300000, b:{khoe:2}, spd:0.05}},
  {m:"Ông Chủ Nhỏ", f:"Tiểu Thư", lv:14, c:"#c070ff", all:9, spd:0.08,
    hat:{m:"Nón phớt", f:"Mũ nồi nơ", p:1500000, b:{khon:7}}, top:{m:"Áo vest", f:"Áo lụa tiểu thư", p:2400000, b:{dep:8}}, bottom:{m:"Quần tây", f:"Chân váy tím", p:2000000, b:{khoe:6}, cap:25}, shoes:{m:"Giày da", f:"Giày búp bê", p:1600000, b:{khoe:5}, spd:0.08}},
  {m:"Long Bào Hoàng Kim", f:"Phượng Hoàng Lửa", lv:24, c:"#ffc933", all:16, spd:0.12,
    hat:{m:"Khăn đóng rồng", f:"Mấn phượng", p:8000000, b:{khon:13}}, top:{m:"Áo gấm rồng vàng", f:"Áo gấm phượng đỏ", p:12000000, b:{dep:15}}, bottom:{m:"Quần gấm", f:"Váy gấm vàng", p:10000000, b:{khoe:12}, cap:50}, shoes:{m:"Hài rồng", f:"Hài phượng", p:8000000, b:{khoe:10}, spd:0.12}},
  {m:"Bếp Trưởng Nhí", f:"Cô Thợ Bánh", lv:10, r:2, c:"#ff9a5c", all:7, spd:0.065,
    hat:{m:"Mũ đầu bếp", f:"Mũ bếp thắt nơ", p:700000, b:{khon:5}}, top:{m:"Áo bếp trắng", f:"Áo bếp hồng", p:1100000, b:{dep:6}}, bottom:{m:"Quần ca rô", f:"Quần chấm bi", p:900000, b:{khoe:5}, cap:18}, shoes:{m:"Giày bếp đen", f:"Giày nơ hồng", p:750000, b:{khoe:3}, spd:0.06}},
  {m:"Cầu Thủ Làng", f:"Nữ Cầu Thủ", lv:19, r:3, c:"#ff5148", all:12, spd:0.11,
    hat:{m:"Băng trán sao vàng", f:"Băng đô sao vàng", p:3500000, b:{khon:10}}, top:{m:"Áo đấu đỏ", f:"Áo đấu đỏ", p:5500000, b:{dep:11}}, bottom:{m:"Quần đùi trắng", f:"Quần đùi trắng", p:4500000, b:{khoe:9}, cap:36}, shoes:{m:"Giày đinh vàng", f:"Giày đinh vàng", p:3800000, b:{khoe:8}, spd:0.14}},
  {m:"Siêu Sao Sân Khấu", f:"Nữ Hoàng Sân Khấu", lv:30, r:5, c:"#ff6bf0", all:22, spd:0.15,
    hat:{m:"Nón phớt kim sa", f:"Vương miện đá tím", p:20000000, b:{khon:18}}, top:{m:"Áo khoác kim sa", f:"Áo diễn kim sa", p:30000000, b:{dep:21}}, bottom:{m:"Quần diễn sọc bạc", f:"Váy xòe lấp lánh", p:25000000, b:{khoe:16}, cap:70}, shoes:{m:"Giày bạc cổ cao", f:"Bốt bạc", p:20000000, b:{khoe:14}, spd:0.16}},
  {m:"Áo Dài Tết 2027", f:"Áo Dài Xuân 2027", lv:1, r:4, c:"#ff3b30", all:10, spd:0.08, ev:1,
    hat:{m:"Khăn đóng Tết", f:"Khăn mấn hoa mai", p:2500000, b:{khon:8}}, top:{m:"Áo dài gấm đỏ", f:"Áo dài đỏ hoa mai", p:3500000, b:{dep:9}}, bottom:{m:"Quần lụa trắng", f:"Quần lụa trắng", p:3000000, b:{khoe:7}, cap:30}, shoes:{m:"Giày vải đen", f:"Hài thêu đỏ", p:2500000, b:{khoe:6}, spd:0.08}},
  {m:"Giáng Sinh An Lành", f:"Công Chúa Tuyết", lv:1, r:4, c:"#2fbf6b", all:10, spd:0.08, ev:"noel",
    hat:{m:"Nón ông già Noel", f:"Nón len Noel", p:2500000, b:{khon:8}}, top:{m:"Áo khoác Noel", f:"Áo choàng Noel", p:3500000, b:{dep:9}}, bottom:{m:"Quần nhung xanh", f:"Váy Noel viền bông", p:3000000, b:{khoe:7}, cap:30}, shoes:{m:"Ủng lông đen", f:"Ủng lông đen", p:2500000, b:{khoe:6}, spd:0.08}},
  {m:"ZELDA PHONE", f:"ZELDA PHONE", lv:1, r:4, c:"#d4b06a", all:10, spd:0.08, ev:"zelda",
    hat:{m:"Nón ZELDA PHONE", f:"Nón ZELDA PHONE", p:2500000, b:{khon:8}}, top:{m:"Áo polo viền vàng", f:"Áo polo viền vàng", p:3500000, b:{dep:9}}, bottom:{m:"Quần jean xám", f:"Váy xếp ly đen", p:3000000, b:{khoe:7}, cap:30}, shoes:{m:"Giày trắng sọc vàng", f:"Giày trắng sọc vàng", p:2500000, b:{khoe:6}, spd:0.08}},
];
// lịch mở bán đồ sự kiện: [ngày bắt đầu, ngày kết thúc] dạng new Date(năm, tháng-1, ngày); null = chưa mở (bản thử thì luôn mở)
const EVDAY = {noel:null, zelda:null};
const evOpen = st => { if(!st.ev) return true; if(st.ev===1) return tetOn(); if(TET_THU) return true; const d=EVDAY[st.ev], t=Date.now(); return !!d && t>=+d[0] && t<+d[1]; };
SETS.forEach((s,i)=>{ if(s.r===undefined) s.r=i; });                    // r: độ hiếm
const SORD = SETS.map((s,i)=>i).slice(1).sort((a,b)=>SETS[a].lv-SETS[b].lv), SDESC = [...SORD].reverse();   // thứ tự theo cấp mở
const WMAX = 5;
const plain = () => ({hat:0, top:0, bottom:0, shoes:0});
const wkey = (n,p) => n+p, wlv = (n,p) => n ? (S.wlv[wkey(n,p)]||0) : 0;
const wmul = l => 1 + 0.15*(l-1);
const wstat = (n,p,k,l) => { const b=SETS[n][p].b[k]||0; return b && b + (l-1)*Math.max(1,Math.round(b*0.2)); };   // mỗi cấp ít nhất +1
const wup = (n,p) => Math.round(SETS[n][p].p*0.4*wlv(n,p)/1000)*1000;
const worn = () => PARTK.filter(p=>S.wear[p]).map(p=>[S.wear[p],p,wlv(S.wear[p],p)]);
const setOf = w => w.hat && PARTK.every(p=>w[p]===w.hat) ? w.hat : 0;  // đủ 4 món cùng bộ
const setLv = () => setOf(S.wear) ? Math.min(...worn().map(a=>a[2])) : 0;
const setAll = (n,l) => Math.round(SETS[n].all*wmul(l));
const wearB = k => { if(!S.wear) return 0; const n=setOf(S.wear); return worn().reduce((a,[t,p,l])=>a+wstat(t,p,k,l),0) + (n?setAll(n,setLv()):0) + gemB(k); };
const wearCap = () => S.wear && S.wear.bottom ? Math.round(SETS[S.wear.bottom].bottom.cap*wmul(wlv(S.wear.bottom,"bottom"))) : 0;
const wearSpd = () => { if(!S.wear) return 0; const n=setOf(S.wear); return (S.wear.shoes?SETS[S.wear.shoes].shoes.spd:0) + (n?SETS[n].spd:0); };

// ---- Ghép hình
const LAYER = {}, DOLLS = {}; let dollUse = 0;
function layer(g,n,p){
  const id = p==="veh" ? `o_${g}_veh` : `o_${g}${n}_${p}`;
  return LAYER[id] || (LAYER[id] = new Promise(ok=>{ const im=new Image(); im.onload=()=>ok(im); im.onerror=()=>{ delete LAYER[id]; ok(n&&p!=="veh" ? layer(g,0,p) : null); }; im.src=`hd/${id}.png`; }));
}
const dkey = (g,w) => g+PARTK.map(p=>(+w[p]||0).toString(36)).join("")+(S&&S.helm||1);
const myKey = () => dkey(S.sex,S.wear);
function doll(key){
  let d = DOLLS[key];
  if(!d){
    d = DOLLS[key] = {key, f:{}, url:{}, ok:false};
    const g = key[0], w = {}; PARTK.forEach((p,i)=>w[p]=parseInt(key[i+1],36)||0);
    d.set = setOf(w);
    d.wait = Promise.all([layer(g,0,"veh"), ...["bottom","shoes","top","hat"].map(p=>layer(g,w[p],p)), layer(g,0,"hat"), helmLoad(key[5]||1)]).then(ls=>{
      for(const k in DOLL[g]){ if(key[6]&&k[0]!=="w") continue; const m = DOLL[g][k], c = document.createElement("canvas"), P = 26; c.width=m.w+P*2; c.height=m.h+P*2; const x=c.getContext("2d");
        const rd=k[0]==="r"; ls.forEach((im,i)=>{ if(!im||i===(rd?4:5)) return; if(i===6){ if(rd) helmOn(x,im,g,k,m,P); return; } if(i===0){ if(k[0]==="r") x.drawImage(im,m.x,m.y-500,m.w,m.h,P,P,m.w,m.h); } else x.drawImage(im,m.x,m.y,m.w,m.h,P,P,m.w,m.h); });
        d.f[k] = {c, m, P}; if(d.set) d.f[k].g = glowOf(c, SETS[d.set].c); }
      d.ok = true;
      document.querySelectorAll(`img[data-dk^="${key}|"]`).forEach(e=>e.src=dollUrl(d,e.dataset.dk.split("|")[1]));
    });
  }
  d.use = ++dollUse;
  const ks = Object.keys(DOLLS).filter(k=>!k[6]); if(!key[6]&&ks.length>7){ const old = ks.filter(k=>DOLLS[k].ok&&k!==key&&(!S||!S.wear||k!==myKey())).sort((a,b)=>DOLLS[a].use-DOLLS[b].use)[0]; if(old) delete DOLLS[old]; }
  return d;
}
// viền sáng: nét viền màu quanh người + quầng mờ phía ngoài, tính sẵn một lần cho mỗi dáng
function glowOf(src, col){
  const mk=()=>{ const c=document.createElement("canvas"); c.width=src.width; c.height=src.height; return c; };
  const t=mk(), a=t.getContext("2d"); a.drawImage(src,0,0); a.globalCompositeOperation="source-in"; a.fillStyle=col; a.fillRect(0,0,t.width,t.height);
  const line=mk(), b=line.getContext("2d"); for(let i=0;i<16;i++) b.drawImage(t, Math.cos(i*Math.PI/8)*6, Math.sin(i*Math.PI/8)*6);
  const aura=mk(), e=aura.getContext("2d"); e.filter="blur(9px)"; for(let i=0;i<3;i++) e.drawImage(line,0,0);
  return {line, aura};
}
function dollUrl(d,k){
  if(d.url[k]) return d.url[k];
  const face = k==="face", fr = d.f[face?"w1":k], m = fr.m, c = document.createElement("canvas"), x = c.getContext("2d");
  if(face){ c.width=c.height=230; x.drawImage(fr.c, fr.P+m.cx-115, fr.P+Math.max(0,m.top-18), 230,230, 0,0,230,230); }
  else if(k[0]==="w"){ c.width=300; c.height=m.base+4; x.drawImage(fr.c, fr.P+m.cx-150, fr.P, 300,c.height, 0,0,300,c.height); }
  else { c.width=m.w; c.height=m.base+4; x.drawImage(fr.c, fr.P, fr.P, m.w,c.height, 0,0,m.w,c.height); }
  return d.url[k] = c.toDataURL("image/png");
}
const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
function dollImg(k, o){
  o=o||{}; const key = dkey(o.sex||S.sex, o.wear||S.wear), d = doll(key), n = o.glow===false?0:d.set;
  return `<img ${o.id?`id="${o.id}"`:""} class="${o.cls||""} ${n?"setglow":""}" ${n?`style="--gc:${SETS[n].c}"`:""} data-dk="${key}|${k}" src="${d.ok?dollUrl(d,k):BLANK}">`;
}
const DSC = 150/424;                                                // cùng cỡ với người qua đường
function drawDoll(k, x, y, o){                                      // vẽ ở gốc tọa độ hiện tại: chân tại (x,y)
  const d = doll(myKey()); if(!d.ok) return drawDoll.last ? drawDoll.put(drawDoll.last,k,x,y,o) : false;
  drawDoll.last = d; return drawDoll.put(d,k,x,y,o);
}
drawDoll.put = (d,k,x,y,o)=>{
  const fr=d.f[k], m=fr.m, s=o.s, X=x-(fr.P+m.cx)*s, Y=y-(fr.P+m.base)*s, w=fr.c.width*s, h=fr.c.height*s;
  if(fr.g&&!o.bare){ const lv=setLv(), p=0.5+0.5*Math.sin(S.t*3.2), al=cx.globalAlpha;
    cx.save(); cx.globalCompositeOperation="lighter"; cx.globalAlpha=al*(0.45+0.3*p+lv*0.04); cx.drawImage(fr.g.aura,X,Y,w,h);
    cx.globalCompositeOperation="source-over"; cx.globalAlpha=al*(0.7+0.3*p); cx.drawImage(fr.g.line,X,Y,w,h); cx.restore(); }
  cx.drawImage(fr.c,X,Y,w,h); return true;
};
// vòng sáng dưới chân + hạt lấp lánh bay lên khi mặc đủ bộ
let motes = [];
function setAura(b, riding){
  const n=setOf(S.wear); if(!n||VFX[n]) return; const col=SETS[n].c, lv=setLv(), rx=(riding?78:46)+Math.sin(S.t*2.4)*3;
  cx.save(); cx.translate(b.x,b.y-2); cx.scale(1,0.27); cx.globalCompositeOperation="lighter";
  const g=cx.createRadialGradient(0,0,rx*0.35,0,0,rx*1.15); g.addColorStop(0,col+"00"); g.addColorStop(0.75,col+"77"); g.addColorStop(1,col+"00"); cx.fillStyle=g; cx.beginPath(); cx.arc(0,0,rx*1.15,0,7); cx.fill();
  if(SETS[n].r>=3||lv>=WMAX){ cx.strokeStyle=col; cx.lineWidth=4; cx.setLineDash([rx*0.5,rx*0.28]); cx.lineDashOffset=-S.t*46; cx.beginPath(); cx.arc(0,0,rx,0,7); cx.stroke(); }
  cx.restore();
  if(Math.random()<0.05*SETS[n].r+lv*0.016) motes.push({x:b.x+rnd(-1,1)*rx*0.9, y:b.y-rnd(0,60), vy:-rnd(22,48), t:0, l:rnd(0.8,1.5), r:rnd(3,5.5)+SETS[n].r*0.5, c:col, s:rnd(0,6)});
}
// bộ đắt tiền (Sử thi trở lên) mặc đủ: dải khói sáng và sao lấp lánh xoay vòng quanh người
// front=false vẽ nửa sau lưng (trước khi vẽ người), front=true vẽ nửa trước mặt
function setOrbit(x, y, riding, front){
  const n=setOf(S.wear); if(!n) return; if(VFX[n]) return setVfx(cx,n,x,y,CHAR_H,S.t,front,riding); const r=SETS[n].r; if(r<3) return;
  const col=SETS[n].c, N=r>=5?3:r>=4?2:1, R=riding?88:58, H=riding?150:CHAR_H, T=S.t, sp=r>=5?2.6:2.1;
  cx.save(); cx.globalCompositeOperation="lighter";
  for(let s=0;s<N;s++){
    const c=s&&r>=5?(s===1?"#ffffff":"#7ad8ff"):col;
    for(let k=13;k>=0;k--){                                        // đuôi khói phía sau đầu sao
      const a=T*sp+s*Math.PI*2/N-k*0.2, z=Math.sin(a); if((z>0)!==front) continue;
      const h=H*(0.48+0.36*Math.sin(T*0.8+s*2.1-k*0.05)), px=x+Math.cos(a)*R*(1-k*0.012), py=y-h+z*R*0.26, f=1-k/14;
      if(k){ const rr=8+k*1.7, g=cx.createRadialGradient(px,py,0,px,py,rr); g.addColorStop(0,c+(f>0.5?"cc":"88")); g.addColorStop(1,c+"00"); cx.fillStyle=g; cx.beginPath(); cx.arc(px,py,rr,0,7); cx.fill(); }
      else { const q=10+Math.sin(T*9+s)*2.5+(r-3)*1.5; cx.fillStyle=c; cx.beginPath(); cx.moveTo(px,py-q*1.9); cx.quadraticCurveTo(px,py,px+q*1.9,py); cx.quadraticCurveTo(px,py,px,py+q*1.9); cx.quadraticCurveTo(px,py,px-q*1.9,py); cx.quadraticCurveTo(px,py,px,py-q*1.9); cx.fill();
        cx.fillStyle="#fff"; cx.beginPath(); cx.arc(px,py,q*0.45,0,7); cx.fill();
        if(Math.random()<0.6) motes.push({x:px, y:py, vy:-rnd(8,26), t:0, l:rnd(0.4,0.8), r:rnd(2,3.5), c, s:rnd(0,6)}); }
    }
  }
  cx.restore();
}
function drawMotes(dt){
  cx.save(); cx.globalCompositeOperation="lighter";
  for(const p of motes){ p.t+=dt; p.y+=p.vy*dt; const k=p.t/p.l, r=p.r*Math.sin(Math.min(1,k)*Math.PI), x=p.x+Math.sin(S.t*3+p.s)*5; if(r<=0) continue;
    cx.fillStyle=p.c; cx.beginPath(); cx.moveTo(x,p.y-r*1.7); cx.quadraticCurveTo(x,p.y,x+r*1.7,p.y); cx.quadraticCurveTo(x,p.y,x,p.y+r*1.7); cx.quadraticCurveTo(x,p.y,x-r*1.7,p.y); cx.quadraticCurveTo(x,p.y,x,p.y-r*1.7); cx.fill();
    cx.fillStyle="#fff"; cx.beginPath(); cx.arc(x,p.y,r*0.4,0,7); cx.fill(); }
  cx.restore(); motes=motes.filter(p=>p.t<p.l);
}

// ---- Xe có cabin: người chơi ngồi sau ô cửa, mặc gì thấy nấy
const VWIN = {1: [0.649, 0.325, 0.525], 2: [0.58, 0.228, 0.432], 3: [0.775, 0.256, 0.519], 4: [0.718, 0.287, 0.5]}, VC = {};
function vehCv(v){
  const d=doll(myKey()), k=v.img+myKey(); if(VC[k]) return VC[k]; if(!d.ok) return null;
  const im=IMG[v.img], wm=IMG[v.img+"w"]; if(!im||!im.naturalWidth||!wm||!wm.naturalWidth) return null;
  const c=document.createElement("canvas"), x=c.getContext("2d"), W=c.width=im.naturalWidth, H=c.height=im.naturalHeight, [cx0,y0,y1]=VWIN[v.img[1]], f=d.f.w1, m=f.m, h=(y1-y0)*H, s=h*1.3/230;
  x.drawImage(wm,0,0); x.globalCompositeOperation="source-atop"; x.drawImage(f.c, cx0*W-(f.P+m.cx)*s, y0*H+h*0.04-(f.P+m.top)*s, f.c.width*s, f.c.height*s); x.globalCompositeOperation="source-over"; x.drawImage(im,0,0);
  for(const q in VC) if(!q.endsWith(myKey())) delete VC[q]; return VC[k]=c;
}
function vehUrl(v){ const c=vehCv(v); return c?(c._u||(c._u=c.toDataURL())):`hd/${v.img}.png`; }

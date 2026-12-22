// ================= HIỆU ỨNG KHI MẶC ĐỦ BỘ =================
// setVfx vẽ được lên cảnh game lẫn ô xem thử trong bảng: (x,y) = chân nhân vật, h = chiều cao nhân vật, front = lớp trước mặt
// Bộ đặc biệt (Tết, Noel, ZELDA PHONE) có cánh, vòng phép và vật bay riêng. Hình cánh hd/wg_*.png tạo bằng tools/title_av.py từ tranh Gemini
const VFX = {
  8:{wing:"tet",  cols:["#ff4a2e","#ffd23a","#ffb03a"], ring:"#ffd23a", ray:"#ff5a2e", item:"hd/tet/lixi.png"},
  9:{wing:"noel", cols:["#7dffc0","#bff4ff","#ffffff"], ring:"#bff4ff", ray:"#4fe0a0", item:null},
  10:{wing:"zelda",cols:["#ffcf6a","#fff0c4","#d4a24a"], ring:"#ffd98a", ray:"#d4a24a", item:null}};
const VIMG = {}, VGL = {}, VRAY = {};
const vImg = u => { let m=VIMG[u]; if(!m){ m=VIMG[u]=new Image(); m.src=u; } return m.naturalWidth?m:null; };
function vGlow(c, col, x, y, r, a=1){                                 // đốm sáng mềm, vẽ sẵn một lần cho nhẹ máy
  let s=VGL[col]; if(!s){ s=VGL[col]=document.createElement("canvas"); s.width=s.height=64; const q=s.getContext("2d"), g=q.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0,col); g.addColorStop(0.35,col+"99"); g.addColorStop(1,col+"00"); q.fillStyle=g; q.fillRect(0,0,64,64); }
  if(r<=0||a<=0) return; c.globalAlpha=Math.min(1,a); c.drawImage(s,x-r,y-r,r*2,r*2);
}
function vRays(col){ let s=VRAY[col]; if(!s){ s=VRAY[col]=document.createElement("canvas"); s.width=s.height=256; const q=s.getContext("2d"), g=q.createRadialGradient(128,128,10,128,128,126); g.addColorStop(0,col+"dd"); g.addColorStop(1,col+"00"); q.fillStyle=g; q.translate(128,128); for(let i=0;i<14;i++){ q.rotate(Math.PI/7); q.beginPath(); q.moveTo(0,0); q.lineTo(126,-(i%2?9:15)); q.lineTo(126,(i%2?9:15)); q.fill(); } } return s; }
function vStar(c, col, x, y, r){ c.fillStyle=col; c.beginPath(); c.moveTo(x,y-r*1.8); c.quadraticCurveTo(x,y,x+r*1.8,y); c.quadraticCurveTo(x,y,x,y+r*1.8); c.quadraticCurveTo(x,y,x-r*1.8,y); c.quadraticCurveTo(x,y,x,y-r*1.8); c.fill(); }
function vFlake(c, x, y, r, rot){ c.save(); c.translate(x,y); c.rotate(rot); c.strokeStyle="#fff"; c.lineWidth=Math.max(1,r*0.16); c.lineCap="round"; c.beginPath(); for(let i=0;i<6;i++){ c.rotate(Math.PI/3); c.moveTo(0,0); c.lineTo(0,-r); c.moveTo(-r*0.3,-r*0.85); c.lineTo(0,-r*0.58); c.lineTo(r*0.3,-r*0.85); } c.stroke(); c.restore(); }
function vPetal(c, col, x, y, r, rot){ c.save(); c.translate(x,y); c.rotate(rot); c.scale(1,0.55+0.45*Math.sin(rot*1.7)); c.fillStyle=col; c.beginPath(); for(let i=0;i<5;i++){ const a=i*Math.PI*0.4; c.moveTo(0,0); c.arc(Math.cos(a)*r*0.6,Math.sin(a)*r*0.6,r*0.48,0,7); } c.fill(); c.fillStyle="#c9301c"; c.beginPath(); c.arc(0,0,r*0.22,0,7); c.fill(); c.restore(); }
const vRnd = i => { const s=Math.sin(i*127.1+3.7)*43758.5; return s-Math.floor(s); };

// vòng phép dưới chân
function vRing(c, col, x, y, R, t){
  c.save(); c.translate(x,y-2); c.scale(1,0.28); c.strokeStyle=col; c.fillStyle=col;
  c.globalAlpha=0.9; c.lineWidth=3; c.beginPath(); c.arc(0,0,R,0,7); c.stroke(); c.globalAlpha=0.7; c.lineWidth=5; c.setLineDash([R*0.42,R*0.2]); c.lineDashOffset=-t*40; c.beginPath(); c.arc(0,0,R*0.82,0,7); c.stroke(); c.setLineDash([]);
  c.rotate(t*0.7); c.globalAlpha=0.65; c.lineWidth=2.5; for(let k=0;k<2;k++){ c.rotate(Math.PI/3); c.beginPath(); for(let i=0;i<3;i++){ const a=i*Math.PI*2/3; c[i?"lineTo":"moveTo"](Math.cos(a)*R*0.8,Math.sin(a)*R*0.8); } c.closePath(); c.stroke(); }
  c.restore();
}
// dải sáng xoắn quanh người
function vComet(c, col, x, y, H, R, a0, hy, front, len=15){
  for(let k=len;k>=0;k--){ const a=a0-k*0.17, z=Math.sin(a); if((z>0)!==front) continue; const f=1-k/(len+1), px=x+Math.cos(a)*R, py=y-hy(k)+z*R*0.26; vGlow(c,col,px,py,(4+f*9)*H/150,f*0.85); if(!k){ vGlow(c,"#ffffff",px,py,9*H/150,1); vStar(c,"#fff",px,py,(6+Math.sin(a*5)*1.5)*H/150); } }
}
function setVfx(c, n, x, y, h, t, front, ride){
  const st=SETS[n]; if(!st) return; const V=VFX[n], k=h/150, R=(ride?88:V?66:56)*k, col=V?V.cols[0]:st.c;
  c.save(); c.globalCompositeOperation="lighter";
  if(!V){                                                             // bộ thường: vòng sáng, dải khói theo độ hiếm, sao bay lên
    if(!front){ vGlow(c,col,x,y-h*0.5,h*0.75,0.3+0.1*Math.sin(t*2.4)); c.globalAlpha=1; c.save(); c.translate(x,y-2); c.scale(1,0.27); c.strokeStyle=col; c.lineWidth=5*k; c.globalAlpha=0.85; if(st.r>=3){ c.setLineDash([R*0.5,R*0.28]); c.lineDashOffset=-t*46; } c.beginPath(); c.arc(0,0,R*0.9,0,7); c.stroke(); c.restore(); }
    const N=st.r>=5?3:st.r>=4?2:st.r>=3?1:0; for(let s=0;s<N;s++) vComet(c,s===1?"#ffffff":s===2?"#7ad8ff":col,x,y,h,R,t*2.3+s*Math.PI*2/N,q=>h*(0.48+0.36*Math.sin(t*0.8+s*2.1-q*0.05)),front);
    if(front) for(let i=0;i<4+st.r*2;i++){ const a=(t*0.45+vRnd(i))%1; c.globalAlpha=Math.sin(a*Math.PI); vStar(c,i%3?col:"#fff",x+(vRnd(i+9)-0.5)*R*2,y-a*h*1.05,(1.6+vRnd(i+5)*2.4)*k); }
    return c.restore();
  }
  if(!front){
    const p=0.5+0.5*Math.sin(t*2.2); vGlow(c,V.ray,x,y-h*0.52,h*(0.95+p*0.08),0.5);
    c.save(); c.translate(x,y-h*0.52); c.rotate(t*0.22); c.globalAlpha=0.34+p*0.12; const q=h*2.05; c.drawImage(vRays(V.ray),-q/2,-q/2,q,q); c.restore();
    if(n===8) for(let b=0;b<3;b++){                                    // pháo hoa nổ sau lưng
      const T=t*0.55+b/3, i=Math.floor(T), a=T-i, sd=i*3+b, bx=x+(vRnd(sd)-0.5)*h*1.7, by=y-h*(0.75+vRnd(sd+50)*0.45), cl=V.cols[(sd)%3]; if(a<0.12){ vGlow(c,"#ffffff",bx,by,h*0.2*(1-a/0.12),1); }
      for(let j=0;j<14;j++){ const g=j*Math.PI/7, d=h*0.3*(1-Math.pow(1-a,3)); for(let m=0;m<3;m++) vGlow(c,cl,bx+Math.cos(g)*d*(1-m*0.13),by+Math.sin(g)*d*(1-m*0.13)+a*a*h*0.1,(4-m)*k,(1-a)*(1-m*0.3)); } }
    if(n===9) for(let j=0;j<9;j++){ const a=j/8-0.5, w=Math.sin(t*0.9+j*0.7); vGlow(c,["#3fe89a","#5fd8ff","#c79bff"][j%3],x+a*h*1.6,y-h*(0.92+w*0.1),h*0.34,0.34+0.12*w); }   // cực quang
    if(!ride){                                                         // đôi cánh vỗ nhẹ
      const im=vImg(`hd/wg_${V.wing}.png`); if(im){ const w=h*0.92, H=w*im.naturalHeight/im.naturalWidth, fl=Math.sin(t*2.6); c.globalCompositeOperation="source-over"; c.globalAlpha=1;
        for(const s of [1,-1]){ c.save(); c.translate(x-s*h*0.04,y-h*0.42); c.scale(s*(0.93+0.07*fl),1); c.rotate(0.42+0.1*fl); c.drawImage(im,-w,-H*0.62,w,H); c.globalCompositeOperation="lighter"; c.globalAlpha=0.22+0.2*p; c.drawImage(im,-w,-H*0.62,w,H); c.restore(); }
        c.globalCompositeOperation="lighter"; } }
    vGlow(c,V.ring,x,y-4,R*0.9,0.35); vRing(c,V.ring,x,y,R*1.08,t);
  }
  // dải sáng xoắn
  const N=n===10?2:n===8?2:1; for(let s=0;s<N;s++) vComet(c,V.cols[s%3],x,y,h,R,(s?-1:1)*0+t*2.4+s*Math.PI,q=>n===10?h*(0.5+0.44*Math.sin(t*1.1+s*Math.PI-q*0.07)):h*(0.32+0.2*Math.sin(t*0.9+s*2-q*0.05)),front,n===10?20:14);
  // vật bay quanh người
  for(let j=0;j<3;j++){ const a=t*1.25+j*Math.PI*2/3, z=Math.sin(a); if(n===10||(z>0)!==front) continue; const px=x+Math.cos(a)*R*1.16, py=y-h*(0.62+0.05*Math.sin(t*2+j))+z*R*0.24, s=(0.82+z*0.2)*k;
    if(n===8){ const im=vImg(V.item); if(!im) continue; vGlow(c,"#ffb03a",px,py,24*s,0.7); c.globalCompositeOperation="source-over"; c.globalAlpha=1; const H=30*s, w=H*im.naturalWidth/im.naturalHeight; c.save(); c.translate(px,py); c.rotate(Math.sin(t*2+j)*0.25); c.scale(Math.cos(t*1.7+j*2)*0.25+0.75,1); c.drawImage(im,-w/2,-H/2,w,H); c.restore(); c.globalCompositeOperation="lighter"; }
    else { vGlow(c,"#8fe9ff",px,py,22*s,0.75); c.globalAlpha=1; vFlake(c,px,py,14*s,t*1.2+j); } }
  if(n===10){                                                          // vòng quét vàng chạy dọc người + mảnh vàng bay lên
    const a=(t*0.42)%1, yy=y-a*h*1.02, al=Math.sin(a*Math.PI); c.globalAlpha=al; c.strokeStyle="#ffe6a8"; c.lineWidth=2.6*k; c.shadowColor="#ffcf6a"; c.shadowBlur=10; c.beginPath(); c.ellipse(x,yy,R*0.78,R*0.2,0,front?0:Math.PI,front?Math.PI:Math.PI*2); c.stroke(); c.shadowBlur=0;
    if(front) for(let i=0;i<14;i++){ const b=(t*0.38+vRnd(i))%1, px=x+(vRnd(i+20)-0.5)*R*2.5, py=y-b*h*1.15, s=(2+vRnd(i+7)*3)*k; c.globalAlpha=Math.sin(b*Math.PI); c.save(); c.translate(px,py); c.rotate(t*1.5+i); c.scale(1,Math.abs(Math.sin(t*2.4+i))*0.8+0.2); c.fillStyle=i%3?"#ffcf6a":"#fff6d8"; c.fillRect(-s*0.7,-s,s*1.4,s*2); c.restore(); }
  }
  if(front){
    if(n===8){ c.globalCompositeOperation="source-over"; for(let i=0;i<13;i++){ const a=(t*0.2+vRnd(i))%1, g=a*7+i*1.7; c.globalAlpha=Math.min(1,Math.sin(a*Math.PI)*1.6); vPetal(c,i%2?"#ffd93b":"#ff9dbd",x+Math.cos(g)*R*(0.65+vRnd(i+3)*0.8),y-h*1.2+a*h*1.2,(4+vRnd(i+8)*2.5)*k,g*1.3); } }
    if(n===9) for(let i=0;i<20;i++){ const a=(t*(0.16+vRnd(i)*0.12)+vRnd(i+4))%1, px=x+(vRnd(i+11)-0.5)*R*2.8+Math.sin(t*1.4+i)*7*k, py=y-h*1.25+a*h*1.25; c.globalAlpha=Math.sin(a*Math.PI); if(i%4) vGlow(c,"#ffffff",px,py,(3+vRnd(i+2)*3)*k,Math.sin(a*Math.PI)); else vFlake(c,px,py,(5+vRnd(i)*3)*k,t+i); }
    for(let i=0;i<7;i++){ const a=(t*0.8+vRnd(i+31))%1; c.globalAlpha=Math.sin(a*Math.PI); vStar(c,"#fff",x+(vRnd(i+Math.floor(t*0.8+vRnd(i+31))*7)-0.5)*R*2.4,y-h*vRnd(i*3+Math.floor(t*0.8+vRnd(i+31))*5),3.4*k*Math.sin(a*Math.PI)); }
  }
  c.restore();
}

// ---- ô xem hiệu ứng trong bảng: 1 lớp sau, 1 lớp trước hình nhân vật
function fxStage(el, n){
  const im=el&&el.querySelector("img[data-dk]"); if(!im||!n) return; const mk=z=>{ const c=document.createElement("canvas"); c.className="fxc"; c.style.zIndex=z; el.appendChild(c); return c; }, A=mk(0), B=mk(3); im.style.position="relative"; im.style.zIndex=1;
  const t0=performance.now(); let last=0; (function run(now){ if(!A.isConnected) return; requestAnimationFrame(run); if(now-last<24||!el.offsetWidth) return; last=now;
    const w=el.clientWidth, h=el.clientHeight, d=Math.min(2,(window.devicePixelRatio||1)*1.5); if(A.width!==Math.round(w*d)||A.height!==Math.round(h*d)) for(const c of [A,B]){ c.width=Math.round(w*d); c.height=Math.round(h*d); }
    let x=im.offsetWidth/2, y=im.offsetHeight; for(let e=im;e&&e!==el;e=e.offsetParent){ x+=e.offsetLeft; y+=e.offsetTop; } const H=im.offsetHeight*0.86, t=(now-t0)/1000+3;
    [[A,false],[B,true]].forEach(([c,f])=>{ const q=c.getContext("2d"); q.setTransform(d,0,0,d,0,0); q.clearRect(0,0,w,h); setVfx(q,n,x,y-im.offsetHeight*0.05,H,t,f); }); })(t0);
}

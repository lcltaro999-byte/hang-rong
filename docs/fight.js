"use strict";
// ================= VÕ THUẬT: TIẾNG ĐÁNH, NHẠC ĐÁNH TRÙM, HIỆU ỨNG =================
// ---- Tiếng đòn đánh (tự tạo)
function nbuf(c){ if(c._nb) return c._nb; const b=c.createBuffer(1,c.sampleRate,c.sampleRate), d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; return c._nb=b; }
function noise(c,out,t,dur,vol,type,f0,f1,q=1){ const s=c.createBufferSource(), fl=c.createBiquadFilter(), g=c.createGain(); s.buffer=nbuf(c); fl.type=type; fl.Q.value=q; fl.frequency.setValueAtTime(f0,t); fl.frequency.exponentialRampToValueAtTime(f1,t+dur); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.0001,t+dur); s.connect(fl); fl.connect(g); g.connect(out); s.start(t,Math.random()*0.5); s.stop(t+dur+0.02); }
function drop(c,out,t,f0,f1,dur,vol,type="sine"){ const o=c.createOscillator(), g=c.createGain(); o.type=type; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(f1,t+dur*0.7); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.0001,t+dur); o.connect(g); g.connect(out); o.start(t); o.stop(t+dur+0.02); }
function fsfx(k){
  const c=SND.ctx; if(!c||!SND.on) return; const t=c.currentTime, r=reverb(c), o=r.dry;
  if(k==="whoosh") noise(c,o,t,0.2,0.22,"bandpass",500,3200,1.4);
  else if(k==="jab"){ drop(c,o,t,210,60,0.16,0.5); noise(c,o,t,0.08,0.4,"lowpass",3800,500); }
  else if(k==="hook"){ drop(c,o,t,170,45,0.26,0.7); noise(c,o,t,0.14,0.5,"lowpass",3000,260); noise(c,r.wet,t,0.1,0.2,"highpass",1500,900); }
  else if(k==="boom"){ drop(c,o,t,140,28,0.7,0.95); drop(c,o,t,300,50,0.22,0.4,"square"); noise(c,o,t,0.45,0.6,"lowpass",2600,90); noise(c,r.wet,t,0.3,0.35,"lowpass",1800,200); }
  else if(k==="charge"){ drop(c,o,t,90,420,0.62,0.16,"sawtooth"); noise(c,o,t,0.6,0.12,"bandpass",300,2600,3); }
  else if(k==="gong"){ [110,163,221,297,402].forEach((f,i)=>drop(c,i?r.wet:o,t,f,f*0.985,1.8-i*0.25,0.16)); }
}

// ---- Nhạc đánh trùm: trống dồn, bass gằn, giai điệu ngũ cung; máu thấp thì dồn dập hơn
const BTL = {on:false, h:null, step:0, next:0, g:null, hot:false};
const BASS = [38,38,38,41, 38,38,43,41, 34,34,34,36, 36,36,41,40], LEAD = [
  [74,0,77,0,79,77,74,0, 72,0,74,0,69,0,0,0],[74,0,77,0,79,0,81,0, 84,81,79,77,79,0,0,0],[70,0,74,0,77,0,74,70, 77,0,79,0,81,0,79,0],[72,0,76,0,79,0,84,0, 81,79,76,72,74,0,76,0]];
const mf = m => 440*Math.pow(2,(m-69)/12);
function battleBus(c){ const g=c.createGain(), sh=c.createWaveShaper(), dr=c.createGain(), cp=c.createDynamicsCompressor(), lp=c.createBiquadFilter(), n=1024, cv2=new Float32Array(n); for(let i=0;i<n;i++){ const x=i/(n-1)*2-1; cv2[i]=Math.tanh(x*4.5)*0.7; }
  sh.curve=cv2; lp.type="lowpass"; lp.frequency.value=2400; dr.connect(sh); sh.connect(lp); lp.connect(g); cp.threshold.value=-18; cp.ratio.value=8; g.connect(cp); cp.connect(c.destination); return {g,drive:dr,cp}; }
function note(c,out,t,m,dur,vol,type){ const o=c.createOscillator(), g=c.createGain(); o.type=type; o.frequency.value=mf(m); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+0.008); g.gain.setValueAtTime(vol,t+dur*0.6); g.gain.exponentialRampToValueAtTime(0.0001,t+dur); o.connect(g); g.connect(out); o.start(t); o.stop(t+dur+0.02); }
function battleStep(c,b,s,t,d,hot){
  const bar=Math.floor(s/16)%16, q=s%16, sec=Math.floor(bar/4)%4, root=BASS[(bar%4)*4+Math.floor(q/4)], full=s>=32;
  if([0,3,6,8,11,14].includes(q)) { drop(c,b.g,t,150,42,0.28,0.95); }                                         // trống cái
  if(q===4||q===12){ noise(c,b.g,t,0.17,0.5,"highpass",1400,900); drop(c,b.g,t,230,120,0.12,0.35,"triangle"); }  // trống lẻ
  if(q%2===0||hot) noise(c,b.g,t,q%4===2?0.07:0.035,0.13,"highpass",8000,7000);
  if(bar%4===3&&q>=12) drop(c,b.g,t,260-(q-12)*38,80,0.2,0.6);                                                // dồn trống cuối câu
  if(s%64===0){ noise(c,b.g,t,1.1,0.26,"highpass",5000,3000); }
  if(q%2===0||q%4===3){ note(c,b.drive,t,root,d*0.95,0.26,"sawtooth"); note(c,b.drive,t,root+12,d*0.8,0.12,"square"); }
  if(full&&(q===0||q===6||q===12)){ [12,19,24].forEach(i=>note(c,b.drive,t,root+i,d*(q===0?4.5:3),0.1,"sawtooth")); }
  const m=LEAD[bar%4][q]; if(m&&(full||bar>=1)){ note(c,b.g,t,m,d*1.9,0.15,"square"); note(c,b.g,t,m+0.09,d*1.9,0.11,"sawtooth"); if(sec>=2||hot) note(c,b.g,t,m+12,d*1.4,0.05,"square"); }
}
function battleStart(){
  sndInit(); const c=SND.ctx; if(!c||BTL.on) return; BTL.on=true; BTL.hot=false; BTL.step=0; BTL.next=c.currentTime+0.12; BGM.pause();
  BTL.b=battleBus(c); BTL.b.g.gain.value=CFG.mus?CFG.mv*1.15:0; fsfx("gong");
  BTL.h=setInterval(()=>{ if(!BTL.on) return; BTL.b.g.gain.value=CFG.mus?CFG.mv*1.15:0; if(BTL.next<c.currentTime) BTL.next=c.currentTime+0.05;
    while(BTL.next<c.currentTime+0.25){ const d=60/(BTL.hot?168:152)/4; if(CFG.mus) battleStep(c,BTL.b,BTL.step,BTL.next,d,BTL.hot); BTL.step++; BTL.next+=d; } },60);
}
function battleStop(){ if(!BTL.on) return; BTL.on=false; clearInterval(BTL.h); const c=SND.ctx, b=BTL.b; b.g.gain.cancelScheduledValues(c.currentTime); b.g.gain.setTargetAtTime(0.0001,c.currentTime,0.12); setTimeout(()=>b.cp.disconnect(),900); setTimeout(bgmPlay,700); }

// ---- Hiệu ứng vẽ chồng lên trận đấu
const FX = {a:[], c:null, x:null, t:0};
function fxOpen(){ const cvs=$("fx"); if(!cvs) return; FX.c=cvs; FX.x=cvs.getContext("2d"); FX.a=[]; FX.t=performance.now(); requestAnimationFrame(fxLoop); }
function fxLoop(n){ if(!document.body.contains(FX.c)) return; const dt=Math.min(0.05,(n-FX.t)/1000), x=FX.x; FX.t=n; x.clearRect(0,0,960,600);
  FX.a=FX.a.filter(p=>(p.t+=dt)<p.l); for(const p of FX.a){ if(p.t<0) continue; x.save(); p.f(x,p.t/p.l,p); x.restore(); } requestAnimationFrame(fxLoop); }
const fxAdd=(l,f,delay=0,o={})=>FX.a.push(Object.assign({t:-delay,l,f},o));
const ease=k=>1-Math.pow(1-k,3);
function fxStar(x,X,Y,r,n,rot){ x.beginPath(); for(let i=0;i<n*2;i++){ const a=rot+i*Math.PI/n, q=i%2?r*0.45:r*(i%4?0.8:1); x.lineTo(X+Math.cos(a)*q,Y+Math.sin(a)*q); } x.closePath(); }
function fxHit(X,Y,s=1,col="#ffb31a"){                                    // va chạm: sao nổ, vòng sóng, tia lửa
  const rot=Math.random()*3; fxAdd(0.26,(x,k)=>{ x.globalAlpha=1-k*k; fxStar(x,X,Y,(40+95*ease(k))*s,9,rot); x.fillStyle=col; x.fill(); x.lineWidth=5; x.strokeStyle="#fff"; x.stroke(); fxStar(x,X,Y,(20+55*ease(k))*s,9,rot+0.3); x.fillStyle="#fffbe0"; x.fill(); });
  fxAdd(0.42,(x,k)=>{ x.globalAlpha=1-k; x.strokeStyle="#fff"; x.lineWidth=12*(1-k)*s; x.beginPath(); x.arc(X,Y,(30+150*ease(k))*s,0,7); x.stroke(); });
  for(let i=0;i<14*s;i++){ const a=Math.random()*6.3, v=(150+Math.random()*380)*s; fxAdd(0.3+Math.random()*0.3,(x,k)=>{ const d=v*0.5*ease(k); x.globalAlpha=1-k; x.strokeStyle=i%3?col:"#fff"; x.lineWidth=5*(1-k)+1; x.lineCap="round"; x.beginPath(); x.moveTo(X+Math.cos(a)*d,Y+Math.sin(a)*d+60*k*k); x.lineTo(X+Math.cos(a)*(d+26*(1-k)),Y+Math.sin(a)*(d+26*(1-k))+60*k*k); x.stroke(); }); }
}
function fxSlash(X,Y,r,a0,a1,col,w=30){ fxAdd(0.3,(x,k)=>{ const e=ease(Math.min(1,k*1.7)), s=a0+(a1-a0)*Math.max(0,k*1.5-0.5), z=a0+(a1-a0)*e; x.globalAlpha=1-k*k; x.lineCap="round"; for(const [c,q] of [[col,w],["#fff",w*0.42]]){ x.strokeStyle=c; for(let i=0;i<9;i++){ const u=i/9, b=s+(z-s)*u; x.lineWidth=Math.max(1,q*(0.15+u*0.85)*(1-k*0.6)); x.beginPath(); x.arc(X,Y,r,b,b+(z-s)/8,a1<a0); x.stroke(); } } }); }
const FIST=new Image(); FIST.src="hd/e/hit.svg";
function fxFist(x0,y0,x1,y1,s,col,l=0.16){                                // nắm đấm khí lao tới
  fxAdd(l,(x,k)=>{ const e=ease(k), X=x0+(x1-x0)*e, Y=y0+(y1-y0)*e, a=Math.atan2(y1-y0,x1-x0); x.translate(X,Y); x.rotate(a); x.globalAlpha=0.9; const g=x.createLinearGradient(-190*s,0,0,0); g.addColorStop(0,col+"00"); g.addColorStop(1,col); x.fillStyle=g; x.beginPath(); x.moveTo(0,-34*s); x.lineTo(-200*s,0); x.lineTo(0,34*s); x.fill();
    x.rotate(-a); x.scale(x1<x0?-s:s,s); x.drawImage(FIST,-46,-46,92,92); });
}
function fxLines(dir,col="#ffffff"){ for(let i=0;i<22;i++){ const y=60+Math.random()*420, w=140+Math.random()*320, s=Math.random()*960; fxAdd(0.28,(x,k)=>{ x.globalAlpha=0.55*(1-k); x.fillStyle=col; x.fillRect(s+dir*700*k-w/2,y,w,2+i%4); },Math.random()*0.1); } }
function fxCharge(X,Y,col,l=0.6){ for(let i=0;i<34;i++){ const a=Math.random()*6.3, d=130+Math.random()*120; fxAdd(0.36,(x,k)=>{ const r=d*(1-ease(k)); x.globalAlpha=k; x.fillStyle=i%3?col:"#fff"; x.beginPath(); x.arc(X+Math.cos(a+k)*r,Y+Math.sin(a+k)*r*0.9,3+4*(1-k),0,7); x.fill(); },Math.random()*(l-0.3)); }
  fxAdd(l+0.1,(x,k)=>{ x.globalCompositeOperation="lighter"; x.globalAlpha=0.75*Math.min(1,k*3)*(1-Math.max(0,k-0.8)*5); const g=x.createRadialGradient(X,Y,10,X,Y,190); g.addColorStop(0,col); g.addColorStop(1,col+"00"); x.fillStyle=g; for(let i=0;i<7;i++){ const u=(i-3)*34, h=170+60*Math.sin(k*40+i*2); x.beginPath(); x.moveTo(X+u-28,Y+120); x.quadraticCurveTo(X+u*0.7,Y-40,X+u*0.9,Y+60-h); x.quadraticCurveTo(X+u*0.9+14,Y,X+u+28,Y+120); x.fill(); } }); }
function fxQuake(X,Y,col="#ff5a2a"){ for(let j=0;j<3;j++) fxAdd(0.5,(x,k)=>{ x.translate(X,Y); x.scale(1,0.25); x.globalAlpha=1-k; x.strokeStyle=j?"#ffe08a":col; x.lineWidth=20*(1-k); x.beginPath(); x.arc(0,0,40+330*ease(k),0,7); x.stroke(); },j*0.07);
  for(let i=0;i<18;i++){ const vx=(Math.random()-0.5)*620, vy=-240-Math.random()*320, r=6+Math.random()*12; fxAdd(0.75,(x,k,p)=>{ const t=k*p.l; x.translate(X+vx*t,Y+vy*t+760*t*t); x.rotate(k*9); x.globalAlpha=1-k*k; x.fillStyle=i%2?"#7a4a2a":"#b57a44"; x.fillRect(-r/2,-r/2,r,r); }); } }
function fxHearts(X,Y){ for(let i=0;i<16;i++){ const x0=X+(Math.random()-0.5)*190, r=9+Math.random()*10; fxAdd(0.95,(x,k)=>{ x.translate(x0+Math.sin(k*7+i)*12,Y+80-190*k); x.globalAlpha=Math.sin(k*3.14); x.scale(r/10,r/10); x.fillStyle=i%3?"#7dff6a":"#ff7aa8"; x.beginPath(); x.moveTo(0,9); x.bezierCurveTo(-16,-3,-8,-14,0,-5); x.bezierCurveTo(8,-14,16,-3,0,9); x.fill(); },Math.random()*0.4); } }
// bóng mờ kéo theo khi lao tới
function ghost(el,n=4,gap=45){ for(let i=0;i<n;i++) setTimeout(()=>{ if(!el.isConnected) return; const r=el.cloneNode(true), cs=getComputedStyle(el); r.removeAttribute("id"); r.classList.add("ghost"); r.style.transform=cs.transform; r.style.animation="none"; el.parentNode.insertBefore(r,el); setTimeout(()=>r.remove(),260); },i*gap); }
// vào trận thay võ phục: 8 thế võ vẽ riêng cho nam và nữ
const POSE = {stance:1,punch:2,kick:3,hurt:4,dodge:5,win:6,upper:7,call:8};
function fightPre(){ for(let i=1;i<=8;i++) new Image().src=`hd/f_${S.sex}${i}.png`; }
function myPose(el,p){ el.dataset.dk=""; el.src=`hd/f_${S.sex}${POSE[p]}.png`; el.classList.add("fp"); if(el.classList.contains("setglow")) el.classList.replace("setglow","fgl"); for(const q in POSE) el.classList.remove("p-"+q); void el.offsetWidth; el.classList.add("p-"+p); }
function bsPose(el,p){ for(const q of ["stance","punch","smash","hurt","fly"]) el.classList.remove("b-"+q); void el.offsetWidth; el.classList.add("b-"+p); const im=el.firstChild, k=+el.dataset.k; if(HAVE.bossb.includes(k)) im.src=`hd/boss${k}${p==="punch"||p==="smash"?"b":""}.png`; }

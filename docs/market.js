"use strict";
// ================= NHÀ LỒNG CHỢ ĐẦU MỐI: nền vẽ theo đúng chỗ 4 quầy, nét ở mọi cỡ màn =================
const BAY = [{c:["#e8503a","#fff4dc"],w:"#f6dfb4"},{c:["#3fa34a","#fff4dc"],w:"#e4edc2"},{c:["#ec6a98","#fff4dc"],w:"#fbdcdc"},{c:["#3f8fd6","#fff4dc"],w:"#d6e6f0"}];
const INK = "#4a2410";
function mkRnd(s){ return ()=>(s=(s*16807)%2147483647)/2147483647; }
function drawMarketBg(c){
  const L=left()-4, R=right()+4, T=OY, B=H+OY, FL=640, rn=mkRnd(77), lg=(y0,y1,...s)=>{ const g=c.createLinearGradient(0,y0,0,y1); s.forEach((v,i)=>g.addColorStop(i/(s.length-1),v)); return g; };
  const box=(x,y,w,h,f,r=0,lw=3)=>{ c.beginPath(); r?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h); c.fillStyle=f; c.fill(); if(lw){ c.lineWidth=lw; c.strokeStyle=INK; c.stroke(); } };
  c.save(); c.setTransform(Q,0,0,Q,OX*Q,-OY*Q); c.lineJoin="round"; c.lineCap="round";
  // tường gạch
  c.fillStyle=lg(T,FL,"#d9a066","#f0c890"); c.fillRect(L,T,R-L,FL-T);
  for(let y=T,j=0;y<FL;y+=22,j++) for(let x=Math.floor(L/58)*58-(j%2)*29;x<R;x+=58){ c.fillStyle=`rgba(${rn()<0.5?"150,80,30":"255,232,190"},${0.05+rn()*0.13})`; c.fillRect(x+1.5,y+1.5,55,19); } 
  c.strokeStyle="#a8693555"; c.lineWidth=1.5; for(let y=T;y<FL;y+=22){ c.beginPath(); c.moveTo(L,y); c.lineTo(R,y); c.stroke(); }
  // mái tôn, ô lấy sáng
  c.fillStyle=lg(T,206,"#5d7480","#8fa8ae"); c.fillRect(L,T,R-L,150);
  const mid=W/2; for(let x=mid-Math.ceil((mid-L)/26)*26,k=0;x<R;x+=26,k++){ const u=(v)=>mid+(v-mid)*1.16, n=Math.round((x-mid)/26), sky=((n%13)+13)%13, s=sky===4||sky===5||sky===6; c.beginPath(); c.moveTo(u(x),T); c.lineTo(u(x+26),T); c.lineTo(x+26,206); c.lineTo(x,206); c.closePath(); c.fillStyle=s?(n%2?"#fff3c4":"#ffe9a6"):(n%2?"#ffffff14":"#1c2c3420"); c.fill(); c.strokeStyle="#34485055"; c.lineWidth=1.5; c.stroke(); }
  for(const [y,h] of [[92,12],[142,15]]) box(L,y,R-L,h,lg(y,y+h,"#4c8a6c","#2f6049"),0,2.5);
  box(L,196,R-L,24,lg(196,220,"#58a07c","#2f6a4e"),0,3.5);
  // cột và giàn
  const posts=[]; const add=x=>posts.push(x); const g0=SLOT_X[0]-122, g3=SLOT_X[3]+122; add((SLOT_X[0]+SLOT_X[1])/2); add((SLOT_X[2]+SLOT_X[3])/2); add(SLOT_X[1]+122); add(SLOT_X[2]-122); add(g0); add(g3); for(let x=g0-250;x>L-40;x-=250) add(x); for(let x=g3+250;x<R+40;x+=250) add(x); posts.sort((a,b)=>a-b);
  // gian hàng phía sau quầy
  const shelf=(x,w,items,pal,wall)=>{ const y0=300,x0=x-w/2;
    box(x0,y0,w,FL-y0,wall,0,3); c.fillStyle="#3a1c0a24"; c.fillRect(x0,y0+86,w,30);
    for(let r=0;r<3;r++){ const sy=446+r*74; const n=Math.max(3,Math.floor(w/52)); for(let i=0;i<n;i++){ const im=IMG[items[(i+r*n)%items.length]]; if(!im||!im.naturalWidth) continue; const s=Math.min(50/im.naturalWidth,50/im.naturalHeight), iw=im.naturalWidth*s, ih=im.naturalHeight*s, ix=x0+(i+0.5)*w/n; c.fillStyle="#3a1c0a2b"; c.beginPath(); c.ellipse(ix,sy-1,iw*0.42,4,0,0,7); c.fill(); c.drawImage(im,ix-iw/2,sy-ih,iw,ih); }
      box(x0+3,sy,w-6,11,lg(sy,sy+11,"#d99a55","#a3622c"),3,2.5); }
    };   // mái bạt nằm trên quầy sỉ vẽ riêng (hd/ms1-4) nên tường sau không vẽ mái nữa

  SLOT_X.forEach((x,i)=>shelf(x,224,MARKET_CATS[i].g.map(g=>"i"+(g+1)),BAY[i].c,lg(300,FL,BAY[i].w,"#c99a63")));
  // gian đóng cửa hai bên và cổng vào ở giữa
  const shut=(x0,w,k)=>{ if(w<40) return; box(x0,300,w,FL-300,lg(300,FL,k%2?"#8fb6b8":"#b8a7c9",k%2?"#5e8a90":"#85739c"),0,3); c.strokeStyle="#2c1a3038"; c.lineWidth=2.5; for(let y=316;y<FL-8;y+=15){ c.beginPath(); c.moveTo(x0+4,y); c.lineTo(x0+w-4,y); c.stroke(); } box(x0-4,288,w+8,20,"#e2b36a",5,3); box(x0+w/2-17,FL-40,34,9,"#4a3a30",4,2);
    const bx=x0+w/2; [[-72,62,56,"#d9a866"],[-12,74,62,"#c98f4e"],[-50,46,40,"#e4bd82",56]].forEach(([dx,bw,bh,f,up=0])=>{ if(w<170) return; const y=FL+22-bh-up; box(bx+dx,y,bw,bh,f,4,3); c.fillStyle="#fff2c888"; c.fillRect(bx+dx+bw/2-5,y+2,10,bh-4); }); };
  for(let i=0;i<posts.length-1;i++){ const a=posts[i], b=posts[i+1]; if(b<=g0+1||a>=g3-1) shut(a+8,b-a-16,i); }
  const ga=SLOT_X[1]+122, gb=SLOT_X[2]-122, gm=(ga+gb)/2, gw=gb-ga-18; if(gw>50){ c.save(); c.beginPath(); c.moveTo(gm-gw/2,FL); c.lineTo(gm-gw/2,400); c.quadraticCurveTo(gm,300,gm+gw/2,400); c.lineTo(gm+gw/2,FL); c.closePath(); c.save(); c.clip(); const im=IMG.bg1; c.fillStyle=lg(330,FL,"#8fd0f5","#dff3e2"); c.fillRect(gm-gw/2,300,gw,FL-300); if(im&&im.naturalWidth){ const h=FL-296, s=im.naturalHeight/h*0.8; c.drawImage(im,im.naturalWidth*0.5-gw*s/2,im.naturalHeight*0.02,gw*s,h*s,gm-gw/2,300,gw,h); } c.fillStyle="#fff6d640"; c.fillRect(gm-gw/2,300,gw,FL-300); c.restore(); c.lineWidth=13; c.strokeStyle=INK; c.stroke(); c.lineWidth=7; c.strokeStyle="#e2b36a"; c.stroke(); c.restore(); }
  for(const x of posts){ box(x-8,206,16,FL-200,lg(206,FL,"#58a07c","#2f6a4e"),0,3); c.fillStyle="#ffffff2e"; c.fillRect(x-5,222,4,FL-222); box(x-13,FL-10,26,20,"#a9a396",4,3); for(const d of [-1,1]){ c.beginPath(); c.moveTo(x+d*8,268); c.lineTo(x+d*46,220); c.lineWidth=11; c.strokeStyle=INK; c.stroke(); c.lineWidth=6; c.strokeStyle="#3f7d5f"; c.stroke(); } }
  // nền gạch theo phối cảnh
  c.fillStyle=lg(FL,B,"#b9a58c","#d9c6a6","#c4ad89"); c.fillRect(L,FL+8,R-L,B-FL); const rows=[FL+8,664,688,718,756,804,862,B+2];
  for(let r=0;r<rows.length-1;r++){ const y0=rows[r], y1=rows[r+1], f=y=>0.75+(y-FL)/(B-FL)*0.75, sz=96; for(let k=-Math.ceil((mid-L)/sz/0.75)-1;k*sz*0.75<(R-mid)+sz;k++){ const X=(u,y)=>mid+u*sz*f(y); c.beginPath(); c.moveTo(X(k,y0),y0); c.lineTo(X(k+1,y0),y0); c.lineTo(X(k+1,y1),y1); c.lineTo(X(k,y1),y1); c.closePath(); c.fillStyle=(k+r)&1?`rgba(255,246,222,${0.16+rn()*0.14})`:`rgba(120,80,40,${0.07+rn()*0.1})`; c.fill(); c.strokeStyle="#7d664844"; c.lineWidth=2; c.stroke(); } }
  c.fillStyle=lg(FL+8,FL+44,"#3a1c0a66","#3a1c0a00"); c.fillRect(L,FL+8,R-L,36);
  // dây đèn
  for(let i=0;i<posts.length-1;i++){ const a=posts[i], b=posts[i+1], m=(a+b)/2; c.beginPath(); c.moveTo(a,236); c.quadraticCurveTo(m,276,b,236); c.lineWidth=2.5; c.strokeStyle="#3a2a20"; c.stroke(); for(const t of [0.25,0.75]){ const x=a+(b-a)*t, y=236+40*2*t*(1-t)+6; const g=c.createRadialGradient(x,y+6,2,x,y+6,40); g.addColorStop(0,"#fff0a8cc"); g.addColorStop(1,"#fff0a800"); c.fillStyle=g; c.fillRect(x-40,y-34,80,80); c.beginPath(); c.arc(x,y+7,7,0,7); c.fillStyle="#fff6c2"; c.fill(); c.lineWidth=2; c.strokeStyle=INK; c.stroke(); box(x-4,y-4,8,6,"#5a4a40",1,1.5); } }
  c.fillStyle=lg(T,B,"#2a180a30","#2a180a00","#2a180a00","#2a180a1c"); c.fillRect(L,T,R-L,B-T); c.restore();
}
// biển gắn trên mái từng gian
function bayBoard(x,y,title,icon,col){
  cx.save(); cx.translate(x,y); cx.lineJoin="round"; cx.font="800 21px "+FONT; const tw=cx.measureText(title).width, w=Math.max(150,tw+74), h=52;
  for(const d of [-1,1]){ cx.beginPath(); cx.moveTo(d*w*0.34,-h/2); cx.lineTo(d*w*0.34,-h/2-34); cx.lineWidth=5; cx.strokeStyle=INK; cx.stroke(); cx.lineWidth=2; cx.strokeStyle="#d9b070"; cx.stroke(); }
  cx.beginPath(); cx.roundRect(-w/2,-h/2,w,h,14); cx.fillStyle=col; cx.fill(); cx.lineWidth=4; cx.strokeStyle=INK; cx.stroke(); cx.beginPath(); cx.roundRect(-w/2+6,-h/2+6,w-12,h-12,9); const g=cx.createLinearGradient(0,-h/2,0,h/2); g.addColorStop(0,"#fff8e2"); g.addColorStop(1,"#ffe2a6"); cx.fillStyle=g; cx.fill();
  const im=IMG[icon]; if(im&&im.naturalWidth){ const s=40/Math.max(im.naturalWidth,im.naturalHeight); cx.drawImage(im,-w/2+32-im.naturalWidth*s/2,-im.naturalHeight*s/2,im.naturalWidth*s,im.naturalHeight*s); }
  cx.textAlign="center"; cx.fillStyle=INK; cx.fillText(title,22,7); cx.restore();
}

"use strict";
// ================= TRÙM KHU PHỐ + HÒM QUÀ =================
const BOSS_ART = HAVE.boss;                                                // các trùm đã có hình riêng hd/boss{k}.png
const BOSS = [null,
  {n:"Tí Sún", p:130, s:"Ê nhóc, hẻm này của tao!"}, {n:"Bảy Thẹo", p:260, s:"Thấy vết sẹo này chưa?"},
  {n:"Hùng Heo", p:430, s:"Đưa đồ ăn đây rồi nói chuyện!"}, {n:"Tám Mập", p:630, s:"Tao ngồi lên là xẹp lép!"},
  {get n(){ return BOSS_ART.includes(5)?"Chị Đại Mai":"Năm Lựu Đạn"; }, p:860, get s(){ return BOSS_ART.includes(5)?"Cưng biết chị là ai không?":"Đụng vô tao là nổ!"; }}, {n:"Sáu Búa", p:1120, s:"Để búa này trả lời mày!"},
  {n:"Cường Xe Ôm", p:1420, s:"Đua không? Thua thì dẹp tiệm!"}, {n:"Long Đầu Bạc", p:1770, s:"Ba mươi năm tao chưa thua ai."},
  {n:"Ba Rồng Xanh", p:2170, s:"Rồng trên vai tao đang đói."}, {n:"Ông Trùm Đại Hổ", p:2650, s:"Cả thành phố này là của ta."}];
const bossImg = k => BOSS_ART.includes(k) ? `hd/boss${k}.png` : "hd/thug.png";
const bossOpen = k => S.lvl>=kpReq(k), bossDone = k => !!S.boss[k];
const bossToday = k => bossDone(k) && S.bossDay[k]===dayKey();       // mỗi trùm đã hạ được đấu lại 1 lần mỗi ngày
const bossRest = k => Math.max(0, Math.ceil(((S.bossCd[k]||0)-Date.now())/1000));
const BOSS_N = 3, bossLeft = () => { const d=dayKey(); if(!S.bossN||S.bossN.d!==d) S.bossN={d,n:0}; return Math.max(0,BOSS_N-S.bossN.n); };   // mỗi ngày đánh trùm tối đa 3 lượt
const bossReady = () => !bossLeft() ? 0 : BOSS.filter((b,k)=>k&&bossOpen(k)&&!bossRest(k)&&bossTop(k)<BT.length-1&&power()>=b.p*BT[bossTop(k)+1].m*0.95).length;
// ---- Độ khó: hạ được bậc này mới mở bậc sau. m: nhân sức mạnh trùm và tiền thưởng
const BT = [null, {n:"Thường",m:1,c:"#58b84a"}, {n:"Khó",m:1.6,c:"#2f8fe8"}, {n:"Ác mộng",m:2.4,c:"#a24be0"}, {n:"Địa ngục",m:3.5,c:"#e8402c"}, {n:"Thần thoại",m:5,c:"#ff9a1a"}];
const BT_TIP = [null,"Trùm đánh bình thường","Gồng đòn nặng mỗi 3 lượt","Thêm: dưới 35% máu thì nổi điên, đánh đau hơn","Thêm: tự hồi máu 1 lần khi còn nửa máu","Thêm: đòn nặng đánh liền 2 phát"];
const bossTop = k => Math.max(bossDone(k)?1:0, (S.bossT||{})[k]||0);   // bậc cao nhất đã hạ
const bSel = {};
const bossTier = k => Math.min(BT.length-1, bSel[k] || Math.min(BT.length-1, bossTop(k)+1));

// ---- Luật đánh (tách riêng để thử cân bằng)
const SK = {hit:["<img src=hd/sk_hit.png>","Đánh",0], big:["<img src=hd/sk_big.png>","Cú đấm thép",3], dodge:["<img src=hd/sk_dodge.png>","Né rồi phản đòn",3], heal:["<img src=hd/sk_heal.png>","Gọi bà con",4]};
const softN = (x,max,half) => max*x/(x+half);
function fightNew(P,B,st,t=1){ const H=Math.round(P*(1+wpX("mau"))); return {P,B,st,t,pa:typeof petAtk==="function"?petAtk():0,me:H,mm:H,bo:Math.round(B*1.3),bm:Math.round(B*1.3),cd:{big:0,dodge:0,heal:0},turn:0,charge:false,healed:false}; }
function fightAct(f,k,R=Math.random){
  const o={k}, v=()=>0.85+R()*0.3; let mul={hit:1,big:1.5+softN(f.st.khoe,0.6,50),dodge:0.8,heal:0}[k];
  for(const c in f.cd) if(f.cd[c]>0) f.cd[c]--; if(SK[k][2]) f.cd[k]=SK[k][2];
  if(mul){ o.crit=R()<0.1+wpX("cm"); o.dmg=Math.round(f.P*0.17*mul*v()*(o.crit?1.6:1)*(1+(f.pa||0))); f.bo=Math.max(0,f.bo-o.dmg); }
  if(k==="heal"){ o.heal=Math.round(Math.min(f.mm-f.me, f.mm*(0.24+softN(f.st.dep,0.2,50)))); f.me+=o.heal; }
  if(f.bo<=0){ o.win=true; return o; }
  if(f.t>=4 && !f.healed && f.bo<f.bm*0.5){ f.healed=true; o.bheal=Math.round(f.bm*0.22); f.bo=Math.min(f.bm,f.bo+o.bheal); }
  o.rage=f.t>=3 && f.bo<f.bm*0.35;
  o.heavy=f.charge; const miss=k==="dodge" && R()<0.75+softN(f.st.khon,0.23,30)+wpX("ne");
  f.turn++; const next=f.t>=2 ? f.turn%3===2 : f.turn%4===3; o.hurt=miss?0:Math.round(f.B*0.175*(o.heavy?(f.t>=5?2.9:2.1):next?0.4:1)*(o.rage?1.3:1)*v()); o.miss=miss; f.charge=next; o.charge=next;
  f.me=Math.max(0,f.me-o.hurt); if(f.me<=0) o.lose=true; return o;
}
const fightAuto = f => f.me<f.mm*0.45&&!f.cd.heal ? "heal" : !f.cd.big ? "big" : !f.cd.dodge ? "dodge" : "hit";          // tự đánh không biết canh đòn gồng, tự bấm lợi hơn

// ---- Danh sách trùm
function bossModal(){
  const P=power(), won=BOSS.filter((b,k)=>k&&bossDone(k)).length, stars=BOSS.reduce((a,b,k)=>a+(k?bossTop(k):0),0);
  openModal("Trùm khu phố","mboss",`<div class="note top"><span class="nlong">Hạ trùm để khu phố thuộc về bạn: giá bán ở đó +5%, bảo kê ít quấy rầy. </span>Lượt đánh hôm nay: <b class="${bossLeft()?"":"rd"}">${bossLeft()}/${BOSS_N}</b> <span class="nlong">(qua ngày mới tự hồi lại)</span> · Sức mạnh của bạn: <b><img class=ic src=hd/e/bolt.svg> ${P.toLocaleString("vi-VN")}</b> · Đã hạ <b>${won}/10</b> · Sao độ khó <b>${stars}/${10*(BT.length-1)}</b><span class="nlong">. Hạ trùm xong sẽ mở độ khó cao hơn, thưởng lớn hơn và nhiều Hòm Vàng (dễ ra vũ khí).</span></div><div class="bgrid">${BOSS.map((b,k)=>{ if(!k) return ""; const op=bossOpen(k), top=bossTop(k), t=bossTier(k), bp=Math.round(b.p*BT[t].m), rep=t<=top, td=rep&&bossToday(k), cd=bossRest(k), r=P/bp, nl=!bossLeft();
    return `<div class="bcard ${op?"":"lock"} ${top?"dn":""}" style="--tc:${BT[t].c}"><small>KP${k}</small>${top?`<em style="background:${BT[top].c}">${BT[top].n}</em>`:""}<img src="${bossImg(k)}"><b>${b.n}</b><div class="btier">${BT.map((x,i)=>i?`<i data-bt="${k}_${i}" class="${i===t?"on":""} ${i>top+1?"lk":""}" style="--c:${x.c}" title="${x.n}">${i<=top?"★":i===top+1?"☆":"<img class=lkic src=hd/sk_lock.png>"}</i>`:"").join("")}</div><u class="btn2" style="color:${BT[t].c}">${BT[t].n}</u><span class="${r>=1?"up":r>=0.85?"mid":"dn"}"><img class=ic src=hd/e/bolt.svg> ${bp.toLocaleString("vi-VN")}</span><div class="btn s ${!op||td||cd||nl?"":rep?"blue":"red"}" data-b="${k}" ${!op||td||cd||nl?"disabled":""}>${!op||td||cd||nl?"":"<img class=vsic src=hd/sk_vs.png>"}${!op?`Cấp ${kpReq(k)}`:td?"Mai đấu lại":nl?"Hết lượt hôm nay":cd?`Nghỉ ${Math.ceil(cd/60)} phút`:rep?"Đấu lại":r>=1?"Thách đấu":r>=0.85?"Thử sức":"Khó lắm"}</div></div>`; }).join("")}</div><div class="note nlong">${BT.map((x,i)=>i?`<b style="color:${x.c}">${x.n}</b>: ${BT_TIP[i]}`:"").filter(Boolean).join(" · ")}</div>`,{cls:"w960"});
  on("[data-b]",b=>bossFight(+b.dataset.b));
  on("[data-bt]",e=>{ const [k,i]=e.dataset.bt.split("_").map(Number); if(i>bossTop(k)+1) return toast(`Hạ độ khó ${BT[i-1].n} trước đã`); bSel[k]=i; sfx("pop"); bossModal(); });
}

// ---- Trận đấu
function bossFight(k){
  if(!bossLeft()) return toast(`Hôm nay đã đánh đủ ${BOSS_N} lượt trùm, mai quay lại nhé`); S.bossN.n++; save();
  const b=BOSS[k], T=bossTier(k), again=T<=bossTop(k), f=fightNew(power(),Math.round(b.p*BT[T].m),{khoe:stat("khoe"),khon:stat("khon"),dep:stat("dep")},T); let busy=true, auto=false, over=false;
  openModal("","",`<div class="duel bduel" id="duel"><div class="rays"></div>
    <div class="bhp l"><b>${S.name}</b><div class="hpb me"><i id="hme"></i><u id="tme"></u></div></div><div class="bhp r"><b>${b.n} · <span style="color:${BT[T].c}">${BT[T].n}</span></b><div class="hpb"><i id="hbo"></i><u id="tbo"></u></div></div><div class="bvs">VS</div>
    ${dollImg("w1",{id:"dme",cls:"dme"})}<div class="dth" id="dth" data-k="${k}"><img src="${bossImg(k)}"></div><canvas id="fx" width="960" height="600"></canvas>
    <div class="dsay" id="dsay">${b.s}</div><div class="dpow" id="dpow"></div><div class="dbtn" id="dbtn"></div></div>`,{lock:true,cls:"duelbox"});
  fightPre(); battleStart(); fxOpen(); if(HAVE.bossb.includes(k)) new Image().src=`hd/boss${k}b.png`; setTimeout(shake,420);
  const live=()=>!!$("hme");
  const say=t=>{ const d=$("dsay"); d.innerHTML=t; d.classList.remove("pop"); void d.offsetWidth; d.classList.add("pop"); };
  const pow=t=>{ const d=$("dpow"); d.textContent=t; d.classList.remove("go"); void d.offsetWidth; d.classList.add("go"); };
  const num=(side,t,c="")=>{ const d=document.createElement("div"); d.className=`dnum ${side} ${c}`; d.textContent=t; $("duel").appendChild(d); setTimeout(()=>d.remove(),1100); };
  const hp=()=>{ $("hme").style.width=f.me/f.mm*100+"%"; $("hbo").style.width=f.bo/f.bm*100+"%"; $("tme").textContent=f.me; $("tbo").textContent=f.bo; $("dth").classList.toggle("gong",f.charge); };
  const btns=()=>{ $("dbtn").innerHTML=Object.keys(SK).map(s=>{ const c=f.cd[s]||0; return `<div class="sk ${s} ${f.charge&&s==="dodge"&&!c?"tip":""}" data-k="${s}" ${c||busy?"disabled":""}><i>${SK[s][0]}</i><b>${SK[s][1]}</b>${c?`<u>${c}</u>`:""}</div>`; }).join("")+`<div class="sk mini ${auto?"on":""}" id="bau"><i><img src=hd/sk_auto.png></i><b>${auto?"Đang tự đánh":"Tự đánh"}</b></div><div class="sk mini" id="brun"><i><img src=hd/sk_run.png></i><b>Bỏ chạy</b></div>`;
    on("[data-k]",x=>go(x.dataset.k)); $("bau").onclick=()=>{ auto=!auto; btns(); if(auto&&!busy) go(fightAuto(f)); }; $("brun").onclick=()=>{ if(over) return; over=true; closeModal(); toast("Chạy là thượng sách!"); }; };
  const at=(el,x,y=0)=>{ el.style.translate=`${x}px ${y}px`; const w=el.id==="dme"&&$("dwp"); if(w){ w.style.translate=`${x}px ${y}px`; w.classList.toggle("sw",x>100); } }, ok=async ms=>{ await wait(ms); return !over&&live(); };
  // đòn của mình: trả về false nếu trận đã đóng
  async function myHit(s,o){
    const me=$("dme"), bo=$("dth"), end=(t,c)=>{ pow(t); num("r","−"+o.dmg,c||(o.crit?"crit":"")); hp(); };
    if(s==="big"){
      myPose(me,"stance"); fsfx("charge"); fxCharge(235,330,"#ffb31a"); say("Hây… YAAA!"); if(!await ok(640)) return false;
      fsfx("whoosh"); fxLines(1,"#ffe9a8"); at(me,400,-10); myPose(me,"upper"); ghost(me,5,30); fxFist(380,400,735,250,1.5,"#ff8a1a",0.18); if(!await ok(170)) return false;
      fsfx("boom"); fxHit(745,255,1.9,"#ff7a1a"); fxQuake(770,465); fxSlash(690,330,170,2.2,-1.0,"#ffb31a",44); flash("#fff3c4"); shake(); bsPose(bo,"fly"); $("duel").classList.add("zoom"); end("BÙM!"); if(!await ok(520)) return false; $("duel").classList.remove("zoom");
    } else if(s==="dodge"){
      fsfx("whoosh"); at(me,410,-30); myPose(me,"kick"); ghost(me,4,30); fxSlash(660,300,150,2.6,-0.6,"#5cc8ff",36); if(!await ok(150)) return false;
      fsfx("hook"); fxHit(735,285,1.25,"#3fb8ff"); shake(); bsPose(bo,"hurt"); end("PHẢN ĐÒN!"); if(!await ok(330)) return false;
    } else {
      const seq=pick([["punch","kick"],["punch","punch","kick"],["kick","punch"]]); at(me,350); fsfx("whoosh"); ghost(me,3,35); if(!await ok(130)) return false;
      for(let i=0;i<seq.length;i++){ const last=i===seq.length-1, k=seq[i]==="kick", y=k?330:265+i*22; myPose(me,seq[i]); at(me,390+i*8,k?-14:0); if(k) fxSlash(650,310,135,2.3,-0.5,"#ffcf3f",28); else fxFist(520,300,712,y,0.85,"#ff9322",0.12); if(!await ok(105)) return false;
        fsfx(last?"hook":"jab"); fxHit(725,y,last?(o.crit?1.7:1.15):0.7,o.crit?"#ff4a2a":"#ffb31a"); bsPose(bo,"hurt"); if(last){ if(o.crit) flash("#ffe9a8"); shake(); end(o.crit?"CHÍ MẠNG!":pick(["BỐP!","BỤP!","CHÁT!"])); } if(!await ok(last?270:130)) return false; }
    }
    at(me,0); myPose(me,"stance"); if(!o.win) bsPose(bo,"stance"); return ok(160);
  }
  async function bossHit(o){
    const me=$("dme"), bo=$("dth"), hv=o.heavy; if(hv){ fsfx("charge"); fxCharge(785,300,"#ff3a1a",0.5); if(!await ok(430)) return false; }
    fsfx("whoosh"); at(bo,hv?-420:-380,hv?-40:0); bsPose(bo,hv?"smash":"punch"); if(hv) fxLines(-1,"#ffb0a0"); else fxFist(600,300,o.miss?120:300,310,1.05,"#e0332c",0.17);
    if(o.miss){ await wait(60); if(over||!live()) return false; ghost(me,4,30); at(me,-70,0); myPose(me,"dodge"); } if(!await ok(hv?190:140)) return false;
    if(hv){ fsfx("boom"); fxQuake(330,465); shake(); }
    if(o.miss){ num("l","NÉ!","heal"); }
    else { fsfx(hv?"boom":"hook"); fxHit(265,310,hv?1.8:1.05,"#ff4a3a"); if(hv) flash("#e03e3e"); shake(); at(me,hv?-60:-25); myPose(me,"hurt"); num("l","−"+o.hurt,hv?"crit":""); }
    $("hme").style.width=f.me/f.mm*100+"%"; $("tme").textContent=f.me; if(!await ok(300)) return false;
    at(bo,0); bsPose(bo,"stance"); if(!o.miss){ at(me,0); myPose(me,"stance"); } return ok(150);
  }
  async function go(s){
    if(busy||over) return; busy=true; btns();
    const o=fightAct(f,s), me=$("dme"), bo=$("dth");
    if(o.heal!=null){ myPose(me,"call"); say("Bà con ơi, phụ một tay!"); sfx("buy"); fxHearts(235,320); for(const [i,c] of [6,2,5].entries()){ const h=document.createElement("img"); h.className="helper"; h.src=`hd/w${c}_1.png`; h.style.cssText=`left:${14+i*82}px;animation-delay:${i*0.09}s`; $("duel").appendChild(h); setTimeout(()=>h.remove(),1500); } num("l","+"+o.heal,"heal"); hp(); if(!await ok(950)) return; myPose(me,"stance"); }
    if(s==="dodge"){ if(!o.win&&!await bossHit(o)) return; if(o.me!==0&&!o.lose&&!await myHit(s,o)) return; }
    else { if(o.dmg&&!await myHit(s,o)) return; if(!o.win&&!await bossHit(o)) return; }
    if(o.bheal){ say("Hừ… chưa xong đâu! (hồi máu)"); num("r","+"+o.bheal,"heal"); sfx("buy"); hp(); if(!await ok(700)) return; }
    if(o.rage&&!f.rg){ f.rg=1; say("GRÀO! Tao nổi điên rồi!"); $("dth").classList.add("rage"); flash("#e03e3e"); }
    BTL.hot=Math.min(f.me/f.mm,f.bo/f.bm)<0.4; hp(); if(o.win||o.lose){ over=true; return done(o.win); }
    if(o.charge) say("Grừ… coi đòn này nè!"); else if(o.miss) say("Ủa, đâu rồi?"); else if(Math.random()<0.25) say(pick(["Đau chưa con?","Ngon thì nhào vô!","Hết hơi chưa?","Mày được đó!"]));
    await wait(auto?260:80); if(over||!live()) return; busy=false; btns(); if(auto) go(fightAuto(f));
  }
  function done(win){
    const me=$("dme"), bo=$("dth"); bo.classList.remove("gong"); at(me,0); at(bo,0); battleStop(); let h;
    if(win){ const L=S.lvl, M=BT[T].m, m=rwd(Math.round((again?0.25:1)*M*(60000*k+k*k*22000)/1000)*1000,(again?1:3)*M), x=Math.round(((again?15:60)+k*(again?4:20))*Math.sqrt(M)), c=T>=2?3:again?(k<=5?1:2):(k<=4?2:3), cn=again?1:T>=2?T-1:1;
      S.boss[k]=(S.boss[k]||0)+1; S.bossT=S.bossT||{}; S.bossT[k]=Math.max(bossTop(k),T); delete bSel[k]; S.bossDay[k]=dayKey(); S.thug++; tetQ("boss"); addMoney(m); gainXp(x); S.chest[c]+=cn; flash(); if(!BOSS_ART.includes(k)) bo.firstChild.src="hd/thugcry.png"; bsPose(bo,"stance"); bo.classList.remove("b-stance"); bo.classList.add("flee"); myPose(me,"win"); fsfx("gong"); sfx("lvl"); burst($("duel"),28,"","60%","45%"); say("Thua rồi, khu này của đại ca!");
      addLog(`Hạ trùm <b>${b.n}</b> (${BT[T].n}) ở KP${k}, nhận ${fmt(m)} và ${cn} ${CHEST[c].n}`);
      h=`<div class="dres good"><b>${again?"LẠI THẮNG!":T>1?`HẠ ${BT[T].n.toUpperCase()}!`:`KP${k} LÀ CỦA BẠN!`}</b><span>+${fmt(m)} · +${x} KN · ${cn} ${CHEST[c].n}${again||T>1?"":" · giá bán +5%"}${!again&&T<BT.length-1?` · mở độ khó ${BT[T+1].n}`:""}</span></div><img class="dch" src="hd/ch${c}.png"><div class="btn big green" id="bch"><b>Mở ${CHEST[c].n}</b></div><div class="btn big gray" id="bx"><b>Để sau</b></div>`; chestSel=c; }
    else { S.bossCd[k]=Date.now()+180000; myPose(me,"hurt"); me.classList.remove("p-hurt"); me.classList.add("lose"); bsPose(bo,"stance"); bo.classList.remove("b-stance"); bo.classList.add("laugh"); sfx("bad"); flash("#e03e3e"); say("Về tập thêm đi con!");
      h=`<div class="dres badr"><b>Thua rồi…</b><span>Không mất gì. Nghỉ 3 phút, mặc đồ xịn hơn rồi phục thù</span></div><div class="btn big blue" id="bgr"><b>Xem tủ đồ</b></div><div class="btn big gray" id="bx"><b>Đóng</b></div>`; }
    save(); hudUpdate(); setTimeout(()=>{ if(!$("dbtn")) return; $("dbtn").innerHTML=h; $("bx").onclick=()=>{ closeModal(); bossModal(); }; if($("bch")) $("bch").onclick=()=>{ closeModal(); chestModal(); }; if($("bgr")) $("bgr").onclick=()=>{ closeModal(); csel=null; charModal(); }; },900);
  }
  hp(); btns(); setTimeout(()=>{ if(over||!live()) return; myPose($("dme"),"stance"); bsPose($("dth"),"stance"); busy=false; btns(); },900);
}

// ---- Hòm quà. w: tỉ lệ ra đồ; t: tỉ trọng độ hiếm 1..4
const CHEST = [null,
  {n:"Hòm Gỗ", w:0.25, t:[72,16,0,0,12,0,0], m:[20,45], from:"Đuổi bảo kê, đấu lại trùm, điểm danh"},
  {n:"Hòm Bạc", w:0.45, t:[22,46,12,0,16,4,0], m:[90,200], from:"Hạ trùm KP1–4, xong nhiệm vụ ngày"},
  {n:"Hòm Vàng", w:0.8, t:[0,28,32,12,16,10,2], m:[350,800], from:"Hạ trùm KP5–10, điểm danh ngày 7"}];
const PITY = 4;                                                     // 4 hòm liền không ra đồ thì hòm sau chắc chắn ra
let chestSel = 1, chestBusy = false;
const chestN = () => S.chest[1]+S.chest[2]+S.chest[3];
function chestRoll(c, R=Math.random){
  const C=CHEST[c], out=[], mul=1+S.lvl*0.1, m=Math.round((C.m[0]+R()*(C.m[1]-C.m[0]))*mul)*1000; out.push({k:"m",a:m});
  const art=ART[S.sex], ok=C.t.map((w,i)=>art.includes(i+1)?w:0), sum=ok.reduce((a,b)=>a+b,0);
  if(sum && (R()<C.w || S.pity>=PITY)){ let r=R()*sum, n=0; while(r>=ok[n]) r-=ok[n++]; const p=PARTK[Math.floor(R()*4)]; out.push({k:"w",n:n+1,p}); S.pity=0; }
  else { if(sum) S.pity++; const r=R(); if(r<0.15) out.push({k:"pt",a:c===3?2:1}); else if(r<0.6) out.push({k:"xp",a:Math.round([0,15,50,140][c]*(1+S.lvl*0.05))}); else out.push({k:"g",g:Math.floor(R()*GOODS.length),a:[0,4,9,20][c]}); }
  const dc=decoRoll(c,R); if(dc) out.push({k:"d",id:dc});
  const wr=wpRoll(c,R); if(wr) out.push(wr);
  return out;
}
function chestGive(o){
  if(o.k==="d") return decoChest(o.id);
  if(o.k==="wp") return wpGive(o);                                              // trả về phần hiển thị
  if(o.k==="m"){ addMoney(o.a); return {i:"hd/ui10.png",t:"+"+fmt(o.a),c:"#ffc933"}; }
  if(o.k==="xp"){ gainXp(o.a); return {e:"<img class=ic src=hd/e/star.svg>",t:`+${o.a} kinh nghiệm`,c:"#63e06a"}; }
  if(o.k==="pt"){ S.free+=o.a; return {e:"<img class=ic src=hd/e/gem.svg>",t:`+${o.a} điểm tiềm năng`,c:"#c070ff"}; }
  if(o.k==="g"){ const q=Math.min(o.a,Math.max(0,cap()-invCount())); if(!q){ const m=o.a*10000; addMoney(m); return {i:"hd/ui10.png",t:"+"+fmt(m),s:"Túi hàng đầy, đổi ra tiền",c:"#ffc933"}; } S.inv[o.g]=(S.inv[o.g]||0)+q; return {i:`hd/i${o.g+1}.png`,t:`${q} ${GOODS[o.g].n}`,c:"#63e06a"}; }
  const s=SETS[o.n], l=wlv(o.n,o.p), key=wkey(o.n,o.p), r={i:`hd/oi_${S.sex}${o.n}_${o.p}.png`,t:s[o.p][S.sex],c:s.c,big:s.r>=3,w:1,o};
  if(!l){ S.wlv[key]=1; r.s=`Món mới · ${RARE[s.r]}`; r.nw=1; } else if(l<WMAX){ S.wlv[key]=l+1; r.s=`Trùng, lên cấp ${l+1}`; } else { const m=Math.round(s[o.p].p/2); addMoney(m); r.s=`Đã tối đa, đổi ${fmt(m)}`; }
  return r;
}
function chestModal(){
  if(!S.chest[chestSel]) chestSel=[3,2,1].find(c=>S.chest[c])||chestSel;
  openModal("Hòm quà","mchest",`<div class="note top">Hòm chỉ nhận được khi chơi, không bán. Không ra trang phục ${PITY} hòm liền thì hòm kế chắc chắn có${S.pity?` (đang ${Math.min(S.pity,PITY)}/${PITY})`:""}.</div><div class="cgrid">${[1,2,3].map(c=>{ const C=CHEST[c], s=C.t.reduce((a,b)=>a+b,0), n=S.chest[c];
    return `<div class="ccard ${n?"":"nil"}"><span class="cq">×${n}</span><img class="${n?"wig2":""}" src="hd/ch${c}.png"><b>${C.n}</b><div class="codd"><span>Ra trang phục</span><b>${Math.round(C.w*100)}%</b>${[1,2,3,4,5].map(r=>{ const w=C.t.reduce((a,x,i)=>a+(SETS[i+1].r===r?x:0),0), q=SETS.find(x=>x.r===r); return w?`<span style="--gc:${r===5?SETS[7].c:q.c}"><i></i>${RARE[r]}</span><b>${Math.round(C.w*w/s*100)}%</b>`:""; }).join("")}<span>Ra đồ trang trí nhà</span><b>${Math.round(DECO_P[c]*100)}%</b><span>Ra vũ khí</span><b>${Math.round(WP_ODD[c].p*100)}%</b></div><small>${C.from}</small><div class="btn ${n?"green":""}" data-o="${c}" ${n?"":"disabled"}>${n?"Mở hòm":"Chưa có"}</div></div>`; }).join("")}</div>`,{cls:"w900"});
  on("[data-o]",b=>chestOpen(+b.dataset.o));
}
async function chestOpen(c){
  if(chestBusy||!S.chest[c]) return; chestBusy=true; chestSel=c; S.chest[c]--;
  const got=chestRoll(c).map(chestGive), gear1=got.find(g=>g.w); save();       // ghi quà trước, rồi mới diễn
  openModal("","",`<div class="copen" id="copen" style="--gc:${gear1?gear1.c:"#ffc933"}"><div class="rray"></div><img id="cbox" class="cbox" src="hd/ch${c}.png"><div class="cgot" id="cgot"></div><div class="acts mid" id="cact"></div></div>`,{lock:true,cls:"duelbox cobox"});
  sfx("pop"); await wait(850); if($("cbox")){ $("cbox").src=`hd/ch${c}o.png`; $("cbox").classList.add("op"); $("copen").classList.add("op"); flash(gear1?gear1.c:"#fff3c4"); sfx(gear1?"lvl":"buy"); burst($("copen"),26,"","50%","58%");
    $("cgot").innerHTML=got.map((g,i)=>`<div class="cg ${g.w?"w":""}" style="--gc:${g.c};animation-delay:${0.15+i*0.25}s">${g.i?`<img src="${g.i}">`:`<i>${g.e}</i>`}<b>${g.t}</b>${g.s?`<small>${g.s}</small>`:""}</div>`).join(""); await wait(900); }
  chestBusy=false; hudUpdate(); updateBadges(); if(!$("cact")) return;
  $("cact").innerHTML=`${S.chest[c]?`<div class="btn big green" id="cm"><b>Mở tiếp (còn ${S.chest[c]})</b></div>`:""}${gear1&&gear1.nw?`<div class="btn big blue" id="cw"><b>${gear1.wp?"Cầm ngay":"Mặc ngay"}</b></div>`:""}<div class="btn big gray" id="cx"><b>Xong</b></div>`;
  if($("cm")) $("cm").onclick=()=>chestOpen(c); $("cx").onclick=()=>{ closeModal(); chestModal(); };
  if($("cw")) $("cw").onclick=()=>{ if(gear1.wp){ S.wp.on=gear1.wp; save(); closeModal(); return wpModal(); } const {n,p}=gear1.o; closeModal(); csel=[n,p]; equipWear({...S.wear,[p]:n}); };
}

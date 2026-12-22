"use strict";
// ================= MỜI BẠN: mã mời = ID NL-xxxxxx. Người mới (dưới cấp 10) nhập mã, tới cấp 10 thì cả hai nhận quà =================
// Máy chủ giữ sổ: mỗi tài khoản nhập một lần, mỗi máy gắn một tài khoản, mỗi phần quà nhận một lần. S.rf = {by: mã đã nhập, in: đã nhận, out: {gid: 1}}
const RF_LV = 10, RF_GIFT = {m:1000000, ch:3, da:20};
let rfNet = null, rfOff = false, rfBusy = false, rfErr = "";
const rfCan = () => !!acct && !acct.pick && !TRIAL;
const rfTxt = () => `${fmt(RF_GIFT.m)}, 1 ${CHEST[RF_GIFT.ch].n}, ${RF_GIFT.da} đá mài`;
const rfHtml = () => `<span class="rfg"><img src="hd/ui10.png">${fmt(RF_GIFT.m)}</span><span class="rfg"><img src="hd/mchest.png">1 ${CHEST[RF_GIFT.ch].n}</span><span class="rfg">${RF_GIFT.da} đá mài</span>`;
function rfDev(){ const k=SAVE==="hangrong_save_v2"?"hangrong_may":SAVE+"_may"; try{ let d=localStorage.getItem(k); if(!/^[a-f0-9]{32}$/.test(d||"")){ d=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,"0")).join(""); localStorage.setItem(k,d); } return d; }catch(e){ return ""; } }
async function rfCall(b){
  const r=await clCall("/hangrong/ref",{...b,dev:rfDev()}); if(!r.ok&&/Không tìm thấy (đường dẫn )?API/.test(r.error||"")){ rfOff=true; r.error="Mời bạn sẽ mở khi máy chủ được cập nhật."; }
  if(r.ok&&Array.isArray(r.list)){ rfNet={by:r.by?{gid:String(r.by.gid||""),name:frName(r.by.name),got:!!r.by.got,lvl:frInt(r.by.lvl,1,999)}:null, max:frInt(r.max,1,999), day:frInt(r.day,1,999), list:r.list.filter(p=>/^NL-\d{6}$/.test(p&&p.gid)).map(p=>({gid:p.gid,name:frName(p.name),lv:frInt(p.lv,1,999),got:!!p.got}))};
    if(S&&rfNet.by){ S.rf=S.rf||{}; S.rf.by=rfNet.by.gid; if(rfNet.by.got) S.rf.in=1; } }
  if(S) updateBadges(); return r;
}
// cấp trong bản lưu trên máy chủ mới là cấp được tính, nên đồng bộ trước rồi mới hỏi
async function rfLoad(push){ if(!rfCan()||rfOff||!S) return {ok:false}; if(push) await clPush(); return rfCall({act:"info"}); }
const rfWait = () => { const n=rfNet; return !n||!S||!rfCan()?0:(n.by&&!n.by.got&&S.lvl>=RF_LV?1:0)+n.list.filter(p=>!p.got&&p.lv>=RF_LV).length; };
function rfGive(t){ addMoney(RF_GIFT.m); S.chest[RF_GIFT.ch]++; crMig(S); S.mat.da+=RF_GIFT.da; addLog(t); save(); hudUpdate(); updateBadges(); sfx("lvl"); evStrip({img:"hd/mchest.png",title:"QUÀ MỜI BẠN!",sub:"+"+rfTxt(),tone:"gold",burst:true}); }
async function rfDo(f){ if(rfBusy) return; rfBusy=true; rfErr=""; try{ await f(); }finally{ rfBusy=false; if(frTab===2&&modalOpen()&&$("box").dataset.t==="Bạn bè"){ const v=$("rfin")&&$("rfin").value; busModal(2); if(v&&$("rfin")) $("rfin").value=v; } } }
async function rfUse(t){
  const n=String(t||"").replace(/[^0-9]/g,""), say=m=>{ rfErr=m; if(!(frTab===2&&modalOpen()&&$("rfe"))) toast(m); }; if(n.length!==6) return say("Mã mời gồm 6 chữ số, ví dụ NL-123456."), $("rfe")&&($("rfe").textContent=rfErr);
  if(S.lvl>=RF_LV) return say(`Mã mời chỉ dành cho người mới, dưới cấp ${RF_LV}.`), $("rfe")&&($("rfe").textContent=rfErr);
  await rfDo(async()=>{ await clPush(); const r=await rfCall({act:"use",gid:"NL-"+n}); if(!r.ok) return say(r.error||"Chưa nhập được, thử lại nhé.");
    const p=r.player&&FRS().real.length<FR_MAX?frPut(r.player):null; save(); sfx("lvl"); addLog(`Nhập mã mời của <b>${rfNet.by.name}</b>`); toast(`Đã nhập mã của ${rfNet.by.name}${p?", hai bạn cũng thành bạn bè luôn":""}. Lên cấp ${RF_LV} để nhận quà nhé!`,5000); });
}
async function rfTake(gid){
  await rfDo(async()=>{ S.rf=S.rf||{}; if(!gid) await clPush(); const r=await rfCall(gid?{act:"out",gid}:{act:"in"}), o=S.rf.out=S.rf.out||{};
    if(!r.ok){ rfErr=r.error||"Chưa nhận được, thử lại nhé."; await rfLoad(); return; }
    if(gid?!o[gid]:!S.rf.in){ if(gid) o[gid]=1; else S.rf.in=1; const p=gid&&rfNet.list.find(x=>x.gid===gid); rfGive(gid?`Nhận quà mời bạn <b>${p?p.name:gid}</b>`:"Nhận quà nhập mã mời"); clPush(); }
    await rfLoad(); });
}
function rfTab(){                                                       // nội dung thẻ "Mời bạn" trong bảng Bạn bè
  if(TRIAL) return `<p class="none">Bản trải nghiệm không dùng mã mời.</p>`;
  if(!acct) return `<div class="rfw"><h3>Mời bạn chơi, cả hai cùng nhận quà</h3><div class="rfgs">${rfHtml()}</div><p>Đăng nhập để có mã mời của riêng bạn hoặc nhập mã của bạn bè.</p><div class="btn green" id="flg">Đăng nhập</div></div>`;
  if(acct.pick) return `<div class="rfw"><h3>Hãy chọn bản lưu trước</h3><p>Tài khoản đang có hai bản lưu, chọn xong mới dùng được mã mời.</p><div class="btn green" id="flg">Mở tài khoản</div></div>`;
  if(rfOff) return `<p class="none">Mời bạn sẽ mở khi máy chủ được cập nhật.</p>`;
  const n=rfNet, b=n&&n.by, got=n?n.list.filter(p=>p.got).length:0;
  const row=(p,x)=>`<div class="rfr"><b>${p.name}</b><i><u style="width:${Math.min(100,p.lv/RF_LV*100)}%"></u></i><small>${p.lv>=RF_LV?"Đã tới cấp "+RF_LV:`Cấp ${p.lv}/${RF_LV}`}</small>${x}</div>`;
  const mine=!n?"":b?row({name:"Bạn nhập mã của "+b.name,lv:S.lvl}, b.got?`<span class="done"><img class=ic src=hd/e/check.svg></span>`:`<div class="btn s ${S.lvl>=RF_LV?"green":"gray"}" ${S.lvl>=RF_LV?"":"disabled"} data-rf="">Nhận quà</div>`)
    : S.lvl<RF_LV?`<div class="frid rfi"><span>Có mã của bạn bè?</span><input id="rfin" maxlength="9" inputmode="numeric" placeholder="Nhập mã mời"><div class="btn green s" id="rfok">Xác nhận</div></div>`:"";
  return `<div class="rfc"><div class="rfm"><small>Mã mời của bạn</small><b>${frMe()}</b><div class="rfa"><div class="btn s" id="rfcp">Chép mã</div><div class="btn blue s" id="rfsh">Chép lời mời</div></div></div>
    <div class="rfn"><h3>Bạn mới lên cấp ${RF_LV}, cả hai cùng nhận</h3><div class="rfgs">${rfHtml()}</div><small>Bạn mới phải nhập mã khi dưới cấp ${RF_LV}. ${n?`Mỗi ngày nhận tối đa ${n.day} phần, đã nhận ${got}/${n.max}.`:""}</small></div></div>
    ${mine}<p class="frm" id="rfe">${esc(rfErr)}</p>
    <h4 class="fh">Bạn đã mời${n?` (${n.list.length})`:""}</h4><div class="rfl">${!n?`<p class="none">${rfErr?"":"Đang tải..."}</p>`:n.list.length?n.list.map(p=>row(p,p.got?`<span class="done"><img class=ic src=hd/e/check.svg></span>`:`<div class="btn s ${p.lv>=RF_LV?"green":"gray"}" ${p.lv>=RF_LV?"":"disabled"} data-rf="${p.gid}">Nhận quà</div>`)).join(""):`<p class="none">Chưa mời được ai. Gửi mã cho bạn bè nhé!</p>`}</div>`;
}
let rfAt = 0;
function rfBind(){
  const cp=(t,m)=>{ const ok=()=>toast(m), no=()=>toast("Mã của bạn: "+frMe(),5000); navigator.clipboard?navigator.clipboard.writeText(t).then(ok,no):no(); };
  on("#rfcp",()=>cp(frMe(),"Đã chép mã "+frMe())); on("#rfsh",()=>cp(`Chơi Phố Hàng Rong với mình nha! Vào Bạn bè > Mời bạn, nhập mã ${frMe()}. Bạn lên cấp ${RF_LV} là cả hai đều có quà: ${rfTxt()}. Tải game: https://zeldaphone.store/hangrong?ma=${frMe()}`,"Đã chép lời mời, dán vào Zalo hoặc Messenger nhé"));
  on("#rfok",()=>rfUse($("rfin").value)); on("[data-rf]",x=>rfTake(x.dataset.rf));
  if(rfCan()&&!rfOff&&!rfBusy&&Date.now()-rfAt>15000){ rfAt=Date.now(); rfDo(async()=>{ const r=await rfLoad(true); if(!r.ok) rfErr=r.error||"Chưa tải được, thử lại nhé."; }); }
}
// tự hỏi máy chủ: lúc vào game, rồi 5 phút một lần; vừa lên cấp 10 thì hỏi ngay để báo quà
let rfSaid = 0, rfLast = 0;
setInterval(async()=>{ if(!S||!rfCan()||rfOff||document.hidden||rfBusy) return; const hit=rfNet&&rfNet.by&&!rfNet.by.got&&rfNet.by.lvl<RF_LV&&S.lvl>=RF_LV; if(Date.now()-rfLast<(hit?30000:300000)) return; rfLast=Date.now(); await rfLoad(hit);
  const w=rfWait(); if(w>rfSaid&&!modalOpen()) evStrip({img:"hd/mchest.png",title:"CÓ QUÀ MỜI BẠN!",sub:"Mở Bạn bè, chọn thẻ Mời bạn để nhận",tone:"gold",sfx:"lvl"}); rfSaid=w; },8000);

"use strict";
// ================= CÂU THOẠI NGẪU NHIÊN =================
const TALK = {
  mua:["Cho một phần, nhiều nhiều nha!","Món này peak nha!","Suộc đâu mà ngon vậy?","HDPE thì ngon luôn!","Bao nhiêu vậy chủ quán?","Chốt đơn liền!","Ngon xỉu up xỉu down!","Cho em xin một vibe healing!","Rẻ vậy luôn hả trời?","Lấy liền, sợ FOMO quá!","Bớt chút đi người đẹp ơi!","Cho phần giống hôm qua nha!","Đỉnh nóc, kịch trần!","Thơm muốn xỉu!","Quán ruột của tui đó!","Ủa alo, còn hàng không?"],
  camon:["Mãi keo, mai ghé nữa!","Ngon hết nước chấm!","10 điểm không có nhưng!","Peak, quá peak!","Về kể không ai tin luôn!","Cổ điển, tôn trọng!","Cảm ơn nha, quá dữ!","Đỉnh của chóp!","U là trời, ngon dữ thần!","Phở lòng tái, phải lòng tớ!"],
  khach:["Hey Siri, tua về Chủ nhật!","Dự án ma nữa rồi trời ơi!","Cơ địa khó thất nghiệp mà!","Khê thiệt chứ!","Chan đê, ai ăn cay không?","Nhiệm vụ hệ thống: ăn sáng!","Dữ liệu không khớp server gốc!","Bạn ấy nói vậy rồi thì OK đi","Nay tui manifest trúng số!","Cảnh báo có hát nha bà con!","Ủ tê rồi, khỏi đau!","Move on thôi, đi ăn chè!","Cần người dịch cabin giùm!","Đi bộ mà thấy bá khí ghê!","Không rực rỡ cũng vui mà!","Ét o ét, đói quá!","Chữa lành bằng trà sữa!","Còn đúng cái nịt!","Nay chill phết!","Trời ơi tin được không?","Ăm chã húi đâu rồi?","Bà chã hơm, chờ anh với!","Bông hoa nào rồi cũng nở!","2016 ơi, 2026 nè!","Tới công chuyện luôn!","Phố này cháy ghê ta!","Cuối tháng rồi, ví khóc nhè!","Trưa nay ăn gì ta?","Đi lạc mà trúng quán ngon!"],
  nv:["Mại dzô, mại dzô!","Quầy này bá khí nhất phố!","Chan đê, ăn là ghiền!","Mua đi, đừng để FOMO!","Khách ơi, ghé em nè!","Hàng mới về, còn nóng hổi!","Ferrari cũ vẫn là Ferrari!","Làm hết mình, chill hết nấc!","Sếp ơi, tăng lương đi!","Nay bán đắt như tôm tươi!","Cơ địa em khó thất nghiệp!","Ai hỏi giá là có duyên đó!"],
  dap:["Dạ có liền, đợi em xíu!","Mãi keo nha khách ơi!","Cảm ơn người đẹp!","Em bỏ thêm cho nè!","Lần sau ghé em nữa nha!","Dạ ngon là chắc luôn!","8386, phát tài phát lộc!","Khách dễ thương quá trời!"],
  toi:["Manifest thành tỷ phú!","Bán xong mình đi chữa lành!","Dậy sớm để thành công!","Tiền ơi, về với ta!","Làm giàu không khó, khó là làm!","Cố xíu nữa là có nhà lầu!","Hôm nay phải peak!","Cơ địa tui khó thất nghiệp!","Nghỉ tay xíu nha bà con!","Chốt đơn, chốt đơn!"],
  nha:["Nhà là nơi để về!","Sắm thêm căn nữa không ta?","Chủ đất xin chào!","Nhà mình bá khí ghê!","Ở nhà chill là nhất!","Căn này peak quá!"],
  cho:["Hàng mới về nè bà con!","Lấy sỉ giá ngon luôn!","Không mua cũng ghé chơi!","Tươi rói, bao đổi trả!","Giá này là HDPE luôn!","Nhanh tay kẻo hết nha!"],
  xe:["Né né, shipper tới!","Đơn gấp, đơn gấp!","Kẹt xe khê thiệt!","Bíp bíp, cho qua xíu!","Đi chậm cho an toàn nha!","Nhớ đội mũ bảo hiểm nghen!"],
};
const TBAG = {}; let talkT = 2, says = [];                  // says: {at:()=>[x,y], txt, t}
function trend(k){ if((k==="mua"||k==="camon"||k==="khach")&&tetOn()&&Math.random()<0.45) return pick(TET_SAY); let b=TBAG[k]; if(!b||!b.length) b=TBAG[k]=TALK[k].map(v=>[Math.random(),v]).sort((a,c)=>a[0]-c[0]).map(a=>a[1]); return b.pop(); }   // rút hết rồi mới lặp lại
function sayAt(at,txt,t=2.6,id=""){ if(id&&says.some(s=>s.id===id)) return; says.push({at,txt,t,T:t,id}); }
const staffAt = i => () => [SLOT_X[i]+(i<2?-98:98), SLOT_Y+8-CHAR_H-34], meAt = () => [player.x, player.y-(riding()?196:CHAR_H)-36-titlesH(S.tw)];
function staffReply(i){ if(i!=null && !visit && zone==="kp" && S.staff[S.kp][i] && Math.random()<0.45) sayAt(staffAt(i),trend("dap"),2,"s"+i); }
function talkStep(dt){
  for(const s of says) s.t-=dt; says=says.filter(s=>s.t>0);
  for(const v of vehicles) if(v.sayT>0) v.sayT-=dt;
  talkT-=dt; if(talkT>0||police>0) return; talkT=rnd(2.2,4.6);
  const L=[], vis=x=>x>left()+90&&x<right()-90;
  for(const n of npcs) if(n.state==="walk"&&!n.say&&vis(n.x)&&!npcs.some(m=>m!==n&&m.say&&Math.abs(m.x-n.x)<230)) L.push(()=>{ n.say=trend("khach"); n.sayT=2.8; });
  if(zone==="kp"&&!visit) S.staff[S.kp].forEach((st,i)=>{ if(st&&S.stalls[S.kp][i]) L.push(()=>sayAt(staffAt(i),trend("nv"),2.6,"s"+i)); });
  if(zone==="market"&&!visit) MARKET_CATS.forEach((c,i)=>L.push(()=>sayAt(()=>[SLOT_X[i]+(i<2?-96:96),SLOT_Y-24-CHAR_H-12],trend("cho"),2.8,"m"+i)));
  for(const v of vehicles) if(v.k!==4&&vis(v.x)) L.push(()=>{ v.say=trend("xe"); v.sayT=2.4; });
  if(!visit&&!hop&&Math.random()<0.35) L.push(()=>sayAt(meAt,trend(zone==="home"||zone==="room"?"nha":"toi"),2.8,"me"));
  if(L.length) pick(L)();
}
function drawSays(){
  for(const s of says){
    const [x,y]=s.at(), p=Math.max(0,Math.min(1,(s.T-s.t)*6)*Math.min(1,s.t*5)); cx.font="700 16px "+FONT; const w=cx.measureText(s.txt).width/2+24;
    cx.save(); cx.globalAlpha=p; cx.translate(Math.max(left()+w,Math.min(right()-w,x)),Math.max(OY+64,y)); cx.scale(0.6+0.4*p,0.6+0.4*p); bubble(0,0,s.txt); cx.restore();
  }
}

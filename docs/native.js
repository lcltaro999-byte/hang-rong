"use strict";
// ===== Phần riêng của app Android: tự cập nhật dưới nền, nút Quay lại, lưu khi thoát, đăng nhập Google trong app =====
// Bản nhỏ (giao diện, tính năng, hình mới): tự tải ngầm những tệp đã đổi, áp dụng ở lần mở game sau.
// Bản lớn (đổi phần lõi Android): có Wi-Fi thì tải APK ngầm rồi mới hiện popup mời cài; dùng 4G/5G thì hỏi trước cho khỏi tốn dung lượng.
(function(){
  const C = window.Capacitor;
  if(!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  const UPD = "https://raw.githubusercontent.com/lcltaro999-byte/hang-rong/main/version.json";
  const reg = n => (C.Plugins && C.Plugins[n]) || (C.registerPlugin && C.registerPlugin(n));   // app không dùng bộ đóng gói: lấy plugin từ Capacitor.Plugins
  const Upd = reg("CapacitorUpdater"), Apk = reg("ApkUpdater"), AppP = reg("App"), GAuth = reg("NativeGoogleAuth");
  let build = 0, busy = false, readyWeb = null, apkGot = null, apkLater = 0, apkDl = false, apkAsk = false;      // apkAsk: đang chờ người chơi bật quyền cài đặt

  // ---- tên lớp phải bắt đầu bằng hr: trùng lớp của game (.k là nút khu phố) thì hộp thoại bị bóp thành chấm tròn
  // ---- hộp thoại nhỏ (đơn vị px thật của điện thoại, không theo sân khấu game)
  const css = document.createElement("style");
  css.textContent = `#hrup{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:#0008;font-family:'Baloo 2',sans-serif}
#hrup .hrk{background:#fff7e6;border:3px solid #fff;border-radius:18px;box-shadow:0 4px 0 #7a4a1a;max-width:min(440px,90vw);max-height:88vh;overflow:auto;padding:14px 18px;color:#4a2410;font-weight:600;font-size:15px;line-height:1.35}
#hrup h3{margin:0 0 6px;font-size:19px;color:#e8730c}#hrup ul{margin:6px 0;padding-left:20px}#hrup .hrr{display:flex;gap:8px;justify-content:flex-end;margin-top:10px}
#hrup button{font:800 15px 'Baloo 2',sans-serif;border:0;border-radius:12px;padding:7px 14px;color:#fff;background:#39b54a;box-shadow:0 3px 0 #1d6a1b}#hrup button.hrg{background:#b8a58a;box-shadow:0 3px 0 #7d6a4f}
#hrbar{position:fixed;left:50%;bottom:6px;transform:translateX(-50%);z-index:9998;background:#3a2212ee;color:#fff;border-radius:12px;padding:4px 12px;font:700 12px 'Baloo 2',sans-serif;display:none;min-width:200px;text-align:center}
#hrbar i{display:block;height:5px;border-radius:3px;background:#ffcf4a;margin-top:3px;width:0}`;
  document.head.appendChild(css);
  const esc = t => String(t ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function dlg(html, btns){
    close(); const d = document.createElement("div"); d.id = "hrup";
    d.innerHTML = `<div class="hrk">${html}<div class="hrr">${btns.map((b, i) => `<button data-i="${i}" class="${b.g ? "hrg" : ""}">${esc(b.t)}</button>`).join("")}</div></div>`;
    d.querySelectorAll("button").forEach(b => b.onclick = () => { const x = btns[+b.dataset.i]; if(!x.keep) close(); x.f && x.f(); });
    document.body.appendChild(d);
  }
  function close(){ const d = document.getElementById("hrup"); if(d) d.remove(); }
  function bar(t, p){ let b = document.getElementById("hrbar"); if(!b){ b = document.createElement("div"); b.id = "hrbar"; b.innerHTML = "<span></span><i></i>"; document.body.appendChild(b); }
    if(t === null){ b.style.display = "none"; return; } b.style.display = "block"; b.firstChild.textContent = t; b.lastChild.style.width = Math.max(0, Math.min(100, p || 0)) + "%"; }
  const notes = a => a && a.length ? `<ul>${a.map(n => `<li>${esc(n)}</li>`).join("")}</ul>` : "";
  const cmp = (a, b) => { const x = String(a).split(".").map(Number), y = String(b).split(".").map(Number); for(let i = 0; i < 3; i++){ const d = (x[i] || 0) - (y[i] || 0); if(d) return d; } return 0; };
  const saveNow = () => { try{ if(typeof S !== "undefined" && S && typeof save === "function") save(); }catch(e){} };

  // ---- kiểm tra bản mới
  const onWifi = () => { const c = navigator.connection; return !!c && (c.type === "wifi" || c.type === "ethernet"); };
  async function check(manual){
    if(window.HR_TRIAL) return;                            // app trải nghiệm: không tải bản chính đè lên
    manual = manual === true;
    if(busy || apkDl){ if(manual) say("Đang tải bản mới dưới nền, xong sẽ hiện thông báo."); return; }
    if(readyWeb){ if(manual) askWeb(); return; }
    if(apkGot){ if(manual) askInstall(apkGot); return; }
    busy = true; let found = false;
    try{
      const r = await fetch(UPD + "?t=" + Date.now(), { cache: "no-store" }); if(!r.ok) throw new Error("HTTP " + r.status);
      const v = await r.json();
      if(v.apk && +v.apk.code > build){ found = true; if(!v.apk.force && apkLater === +v.apk.code && !manual) return; if(v.apk.force || manual || !onWifi()) askApk(v.apk); else dlApk(v.apk, true); return; }
      if(v.web && cmp(v.web.version, window.HR_VER) > 0 && (+v.web.minApk || 0) <= build){ found = true; await getWeb(v.web); }
      if(manual && !found) say(`Bạn đang dùng bản mới nhất (${window.HR_VER}).`);
    }catch(e){ console.warn("[cập nhật]", e && e.message || e); if(manual) say("Chưa kiểm tra được, xem lại mạng rồi thử lại nhé."); }
    finally{ busy = false; }
  }
  const say = t => dlg(`<h3>Cập nhật</h3>${esc(t)}`, [{ t: "Đóng", g: 1 }]);
  async function getWeb(w){
    const list = await Upd.list().catch(() => ({ bundles: [] }));
    let b = (list.bundles || []).find(x => x.version === w.version && x.status !== "error");
    if(!b){
      const h = await Upd.addListener("download", e => { if(e && typeof e.percent === "number") bar(`Đang tải bản ${w.version} dưới nền… ${e.percent}%`, e.percent); });
      bar(`Đang tải bản ${w.version} dưới nền…`, 0);
      try{ b = await Upd.download({ url: UPD, version: w.version, manifest: w.manifest }); }
      finally{ h.remove(); bar(null); }
    }
    readyWeb = { id: b.id, w };
    localStorage.setItem("hangrong_app_notes", JSON.stringify({ v: w.version, n: w.notes || [] }));
    await Upd.next({ id: b.id });                         // tự áp dụng ở lần mở game sau
    askWeb();
  }
  function askWeb(){ const { id, w } = readyWeb;
    dlg(`<h3>Bản ${esc(w.version)} đã tải xong</h3>Bản mới sẽ tự dùng ở lần mở game sau. Muốn dùng ngay thì bấm Khởi động lại (tiến trình được lưu lại).${notes(w.notes)}`,
      [{ t: "Để lần sau", g: 1 }, { t: "Khởi động lại", f: () => { saveNow(); setTimeout(() => Upd.set({ id }), 300); } }]);
  }

  // ---- bản lớn: tải APK trong game
  function askApk(a){
    const b = [{ t: `Cập nhật ngay${a.size ? " (" + a.size + ")" : ""}`, f: () => dlApk(a) }];
    if(!a.force) b.unshift({ t: "Để sau", g: 1, f: () => { apkLater = +a.code; } });
    dlg(`<h3>Có phiên bản mới ${esc(a.name)}</h3>Bản này tải ngay trong game, không cần mở trình duyệt. Tiền, đồ và cửa hàng của bạn được giữ nguyên.${notes(a.notes)}`, b);
  }
  function askInstall(a){                                 // APK đã nằm sẵn trong máy, bấm là cài
    dlg(`<h3>Bản ${esc(a.name)} đã tải xong</h3>Bấm Cài đặt để dùng bản mới. Tiền, đồ và cửa hàng của bạn được giữ nguyên.${notes(a.notes)}`,
      [{ t: "Để sau", g: 1, f: () => { apkLater = +a.code; } }, { t: "Cài đặt", f: () => install(a) }]);
  }
  async function dlApk(a, quiet){
    if(apkDl) return; apkDl = true; bar(`Đang tải bản ${a.name}…`, 0);
    let sub = null;
    try{
      sub = await Apk.addListener("progress", e => { const p = typeof e.percent === "number" ? e.percent : 0; bar(`Đang tải bản ${a.name}… ${p}%${e.total ? ` (${(e.loaded / 1048576).toFixed(1)}/${(e.total / 1048576).toFixed(1)} MB)` : ""}`, p); });
      await Apk.download({ url: a.url + (a.url.includes("?") ? "&" : "?") + "v=" + a.code, tag: String(a.code) });
      apkGot = a; if(quiet) askInstall(a); else install(a);
    }catch(e){
      if(quiet) console.warn("[cập nhật]", e && e.message || e); else if(e && e.code !== "CANCELLED") dlg(`<h3>Chưa tải được bản ${esc(a.name)}</h3>Mạng bị gián đoạn. Kiểm tra Wi-Fi/4G rồi thử lại nhé.`, [{ t: "Đóng", g: 1 }, { t: "Thử lại", f: () => dlApk(a) }]);
    }finally{ sub && sub.remove(); bar(null); apkDl = false; }
  }
  async function install(a){
    let ok = true; try{ ok = (await Apk.canInstall()).allowed; }catch(e){}
    apkAsk = !ok; if(!ok){ dlg(`<h3>Cho phép cài bản cập nhật</h3>Lần đầu, Android cần bạn cho phép <b>Phố Hàng Rong</b> cài bản nâng cấp: bấm <b>Mở cài đặt</b>, bật <b>Cho phép từ nguồn này</b>, rồi quay lại game.`,
      [{ t: "Để sau", g: 1 }, { t: "Mở cài đặt", keep: 1, f: () => Apk.openInstallSettings().catch(() => {}) }]); return; }
    saveNow(); close();
    try{ await Apk.install(); }catch(e){ dlg(`<h3>Chưa mở được trình cài đặt</h3>${esc(e && e.message || e)}`, [{ t: "Đóng", g: 1 }]); }
  }

  // ---- khởi động
  (async () => {
    try{ await Upd.notifyAppReady(); }catch(e){}
    try{ const i = await AppP.getInfo(); build = +i.build || 0; }catch(e){}
    try{ const s = JSON.parse(localStorage.getItem("hangrong_app_notes") || "null");
      if(s && s.v === window.HR_VER){ localStorage.removeItem("hangrong_app_notes"); setTimeout(() => dlg(`<h3>Có gì mới · bản ${esc(s.v)}</h3>${notes(s.n)}Tiền và đồ của bạn được giữ nguyên.`, [{ t: "Vào chơi" }]), 2500); } }catch(e){}
    setTimeout(check, 5000); setInterval(() => check(), 30 * 60 * 1000); if(!window.HR_TRIAL) window.hrCheck = check;
  })();
  AppP.addListener("resume", () => { try{ audioHide(false); }catch(e){} if(apkGot && apkAsk && document.getElementById("hrup")) install(apkGot); else check(); });
  AppP.addListener("pause", () => { saveNow(); try{ audioHide(true); }catch(e){} });
  AppP.addListener("backButton", () => {
    if(document.getElementById("hrup")){ close(); return; }
    if(typeof modalOpen === "function" && modalOpen()){ const b = document.getElementById("box"); if(!(b && b.dataset.lock === "1")) closeModal(); return; }
    saveNow(); AppP.minimizeApp().catch(() => {});
  });

  // ---- đăng nhập Google bằng tài khoản có sẵn trên máy (cửa sổ bật lên của web không chạy trong app)
  window.clGoogle = async function(){
    try{
      const r = await GAuth.signIn();
      if(!r || r.cancelled) return { ok: false, error: "Bạn đã đóng hộp chọn tài khoản Google." };
      if(!r.ok) return { ok: false, error: "Chưa lấy được tài khoản Google trên máy." };
      return clCall("/google", { accessToken: r.accessToken || "", nativeAndroidAccount: !!r.nativeAndroidAccount, email: r.email || "", sub: r.sub || "", name: r.name || "", picture: r.picture || "", nativeSig: r.nativeSig || "", snapshot: snapOf({}) });
    }catch(e){ return { ok: false, error: (e && e.message) || "Máy chưa đăng nhập tài khoản Google trong Cài đặt." }; }
  };
  // Toàn màn hình: app luôn toàn màn hình, ẩn công tắc này
  document.documentElement.classList.add("app");
})();

// タッチ操作UI(iPhone / Android): 左に十字キー、右に6ボタン(P K G / P+K P+G K+G)
(function (BF) {
  'use strict';
  const T = BF.touch = {
    active: false, visible: false,
    raw: { x: 0, y: 0, P: false, K: false, G: false, mPK: false, mPG: false, mKG: false }
  };
  const root = document.getElementById('touch');
  if (!root) return;

  // ---- 十字キー ----
  const dpad = document.getElementById('dpad'), knob = document.getElementById('knob');
  let dpId = null;
  function dpUpdate(e) {
    const r = dpad.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = (e.clientX - cx) / (r.width / 2), dy = (e.clientY - cy) / (r.height / 2);
    const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; }
    // 左右は小さめの傾きで反応、上(ジャンプ)/下(しゃがみ)は大きく倒したときだけ。斜めで意図せず跳ばない
    T.raw.x = dx > 0.3 ? 1 : dx < -0.3 ? -1 : 0;
    const vy = Math.abs(dy) > 0.5 && Math.abs(dy) > 0.7 * Math.abs(dx);
    T.raw.y = vy ? (dy < 0 ? 1 : -1) : 0;
    knob.style.transform = 'translate(' + dx * 34 + 'px,' + dy * 34 + 'px)';
    arrows(true);
  }
  const AR = { u: dpad.querySelector('.u'), d: dpad.querySelector('.d'), l: dpad.querySelector('.l'), r: dpad.querySelector('.r') };
  function arrows(on) {
    AR.u.classList.toggle('on', on && T.raw.y > 0); AR.d.classList.toggle('on', on && T.raw.y < 0);
    AR.l.classList.toggle('on', on && T.raw.x < 0); AR.r.classList.toggle('on', on && T.raw.x > 0);
  }
  function dpEnd() { dpId = null; T.raw.x = 0; T.raw.y = 0; knob.style.transform = 'translate(0,0)'; arrows(false); }
  dpad.addEventListener('pointerdown', (e) => { dpId = e.pointerId; dpad.setPointerCapture(e.pointerId); dpUpdate(e); e.preventDefault(); });
  dpad.addEventListener('pointermove', (e) => { if (e.pointerId === dpId) { dpUpdate(e); e.preventDefault(); } });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => dpad.addEventListener(n, (e) => { if (e.pointerId === dpId) dpEnd(); }));

  // ---- ボタン ----
  const MAP = { bP: 'P', bK: 'K', bG: 'G', bPK: 'mPK', bPG: 'mPG', bKG: 'mKG' };
  // 軸移動ボタン: P+K+G を同時押し扱いにする(十字キーの上下と併用)
  const ax = document.getElementById('bAX');
  if (ax) {
    const on = (e) => { T.raw.P = T.raw.K = T.raw.G = true; ax.classList.add('on'); e.preventDefault(); };
    const off = () => { T.raw.P = T.raw.K = T.raw.G = false; ax.classList.remove('on'); };
    ax.addEventListener('pointerdown', on); ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => ax.addEventListener(n, off));
  }
  for (const id of Object.keys(MAP)) {
    const el = document.getElementById(id), key = MAP[id];
    const on = (e) => { T.raw[key] = true; el.classList.add('on'); if (navigator.vibrate) navigator.vibrate(8); e.preventDefault(); };
    const off = () => { T.raw[key] = false; el.classList.remove('on'); };
    el.addEventListener('pointerdown', on);
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => el.addEventListener(n, off));
  }
  root.addEventListener('contextmenu', (e) => e.preventDefault());
  // iOS Safari: ピンチ/ダブルタップ拡大を止める(user-scalable=no は iOS では無視されるため)
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((n) => document.addEventListener(n, (e) => e.preventDefault(), { passive: false }));
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  let lastEnd = 0;
  document.addEventListener('touchend', (e) => {
    const now = Date.now(), t = e.target;
    if (now - lastEnd < 350 && t && t.closest && (t.closest('#touch') || t.id === 'c')) e.preventDefault(); // 操作ボタン上の連打だけ対象
    lastEnd = now;
  }, { passive: false });

  const reset = () => { dpEnd(); for (const id of Object.keys(MAP)) { T.raw[MAP[id]] = false; document.getElementById(id).classList.remove('on'); } };
  T.show = function (v) {
    T.visible = v;
    root.style.display = (v && T.active) ? 'block' : 'none';
    if (!v) reset();
  };
  T.enable = function () {
    if (T.active) return;
    T.active = true; document.body.classList.add('touch');
    root.style.display = T.visible ? 'block' : 'none';
  };
  // 自動判定: タッチ端末、または ?touch=1
  const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  if (coarse || /[?&]touch=1/.test(location.search)) T.enable();
  window.addEventListener('touchstart', T.enable, { once: true, passive: true });
})(window.BF = window.BF || {});

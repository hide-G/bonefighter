// 入力: ゲームパッド(6ボタン)とキーボード。
// 6ボタン = P / K / G / P+K / P+G / K+G。後ろ3つは同時押しマクロ。
(function (BF) {
  'use strict';
  const ACTIONS = ['G', 'P', 'K', 'PK', 'PG', 'KG']; // 設定画面の順(下段 左→右: G P K、上段: P+K P+G K+G)
  const ACTION_LABEL = new Proxy({}, { get: (_, a) => BF.i18n.action(a) });

  const KB = {
    kb1: { // 1P用: WASD / 矢印
      left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'],
      P: ['KeyJ', 'KeyZ'], K: ['KeyK', 'KeyX'], G: ['KeyL', 'KeyC'], PK: ['KeyU', 'KeyV'], PG: ['KeyI', 'KeyB'], KG: ['KeyO', 'KeyN']
    },
    kb1wasd: {
      left: ['KeyA'], right: ['KeyD'], up: ['KeyW'], down: ['KeyS'],
      P: ['KeyJ'], K: ['KeyK'], G: ['KeyL'], PK: ['KeyU'], PG: ['KeyI'], KG: ['KeyO']
    },
    kb2: { // 2P用: 矢印 + テンキー
      left: ['ArrowLeft'], right: ['ArrowRight'], up: ['ArrowUp'], down: ['ArrowDown'],
      P: ['Numpad4', 'Comma'], K: ['Numpad5', 'Period'], G: ['Numpad6', 'Slash'], PK: ['Numpad7', 'Semicolon'], PG: ['Numpad8', 'Quote'], KG: ['Numpad9', 'BracketRight']
    }
  };

  const keys = new Set();
  window.addEventListener('keydown', (e) => {
    keys.add(e.code);
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => keys.clear());

  function loadMap(id) {
    try { const m = JSON.parse(localStorage.getItem('bf_map_' + id)); if (m) return m; } catch (e) { /* noop */ }
    // 初期値(8BitDo M30 等の標準マッピング): 下段 左→右 = A(0) B(1) C(5) = G P K、上段 = X(2) Y(3) Z(4) = P+K P+G K+G
    return { G: 0, P: 1, K: 5, PK: 2, PG: 3, KG: 4 };
  }
  function saveMap(id, m) { try { localStorage.setItem('bf_map_' + id, JSON.stringify(m)); } catch (e) { /* noop */ } }

  function pads() { const l = navigator.getGamepads ? navigator.getGamepads() : []; const o = []; for (const p of l) if (p && p.connected) o.push(p); return o; }

  function padDir(p) {
    let x = 0, y = 0;
    const b = (i) => p.buttons[i] && p.buttons[i].pressed;
    if (b(14)) x -= 1; if (b(15)) x += 1; if (b(12)) y += 1; if (b(13)) y -= 1;
    if (p.axes.length > 1) {
      if (Math.abs(p.axes[0]) > 0.5) x = Math.sign(p.axes[0]);
      if (Math.abs(p.axes[1]) > 0.5) y = -Math.sign(p.axes[1]);
    }
    // DirectInput のハットスイッチ(axes[9])
    if (p.axes.length > 9 && !p.buttons[12]) {
      const h = p.axes[9];
      if (h < 1.1) {
        const t = Math.round((h + 1) * 3.5); // 0..7 (上, 右上, 右, 右下, 下, 左下, 左, 左上)
        const table = [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]];
        if (t >= 0 && t < 8) { x = table[t][0]; y = table[t][1]; }
      }
    }
    return { x, y };
  }

  // 1フレーム分の生入力を返す
  function readDevice(dev) {
    const r = { x: 0, y: 0, P: false, K: false, G: false, mPK: false, mPG: false, mKG: false };
    if (dev.type === 'touch') {
      const t = BF.touch.raw; Object.assign(r, t); return r;
    }
    if (dev.type === 'pad') {
      const p = pads().find((q) => q.index === dev.index);
      if (!p) return r;
      const d = padDir(p); r.x = d.x; r.y = d.y;
      const m = dev.map || (dev.map = loadMap(p.id));
      const bt = (i) => !!(p.buttons[i] && p.buttons[i].pressed);
      r.P = bt(m.P); r.K = bt(m.K); r.G = bt(m.G); r.mPK = bt(m.PK); r.mPG = bt(m.PG); r.mKG = bt(m.KG);
    } else {
      const lay = KB[dev.layout];
      const h = (a) => a.some((c) => keys.has(c));
      r.x = (h(lay.right) ? 1 : 0) - (h(lay.left) ? 1 : 0);
      r.y = (h(lay.up) ? 1 : 0) - (h(lay.down) ? 1 : 0);
      r.P = h(lay.P); r.K = h(lay.K); r.G = h(lay.G); r.mPK = h(lay.PK); r.mPG = h(lay.PG); r.mKG = h(lay.KG);
    }
    return r;
  }

  // 生入力 → 同時押し判定済みのイベントに変換
  class Resolver {
    constructor() { this.prev = {}; this.pend = []; this.yPrev = 0; this.tUp = -9; this.tDown = -9; }
    update(raw, now) {
      const ev = []; const pr = this.prev;
      const edge = (k) => raw[k] && !pr[k];
      if (edge('mPK')) ev.push('PK');
      if (edge('mPG')) ev.push('PG');
      if (edge('mKG')) ev.push('KG');
      for (const b of ['P', 'K', 'G']) if (edge(b)) this.pend.push({ b, t: now });
      const out = [];
      const keep = [];
      const set = new Set(this.pend.map((p) => p.b));
      if (set.size >= 2) {
        const s = ['P', 'K', 'G'].filter((b) => set.has(b)).join('');
        ev.push(s === 'PKG' ? 'PK' : s);
        this.pend = [];
      } else {
        for (const p of this.pend) {
          if (p.b === 'P' && raw.G) { ev.push('PG'); continue; }
          if (p.b === 'K' && raw.G) { ev.push('KG'); continue; }
          if (p.b === 'G') { if (now - p.t < 0.05) keep.push(p); continue; }
          if (now - p.t >= 0.05) ev.push(p.b); else keep.push(p);
        }
        this.pend = keep;
      }
      // P+K+G(3つとも実効的に押している)= 軸移動。この間は他の攻撃イベントを出さない
      const eff = (r) => [r.P || r.mPK || r.mPG, r.K || r.mPK || r.mKG, r.G || r.mPG || r.mKG];
      const e1 = eff(raw), e0 = eff(pr);
      const pkg = !!(e1[0] && e1[1] && e1[2]), pkg0 = !!(e0[0] && e0[1] && e0[2]);
      if (pkg) { ev.length = 0; this.pend = []; if (!pkg0) ev.push('PKG'); }
      const up = raw.y > 0, down = raw.y < 0;
      const upEdge = up && this.yPrev <= 0, downEdge = down && this.yPrev >= 0;
      this.yPrev = raw.y;
      this.prev = Object.assign({}, raw);
      return { x: raw.x, y: raw.y, P: raw.P, K: raw.K, G: raw.G, pkg, events: ev, upEdge, downEdge };
    }
  }

  BF.input = { padDir, ACTIONS, ACTION_LABEL, KB, keys, readDevice, Resolver, pads, loadMap, saveMap };
})(window.BF = window.BF || {});

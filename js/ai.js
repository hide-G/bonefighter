// CPU: 人間と同じ「生入力」を生成する。level 1..3
(function (BF) {
  'use strict';
  const { M } = BF.moves;
  const rnd = (a, b) => a + Math.random() * (b - a);

  class AI {
    constructor(level) {
      this.level = level || 2;
      this.presses = []; this.holds = []; this.cool = 1.0; this.guardUntil = 0; this.seenMove = null;
      this.approachPause = 0; this.lastMoveStart = -9;
    }
    press(at, btn) { this.presses.push({ at, btn }); }
    hold(from, to, fwd, y) { this.holds.push({ from, to, fwd, y }); }

    // 戻り値: 生入力(画面基準)
    raw(f, o, G, dt) {
      const T = G.time, lv = this.level;
      const raw = { x: 0, y: 0, P: false, K: false, G: false, mPK: false, mPG: false, mKG: false };
      let fwd = 0, y = 0;
      const d = f.dist || 3;
      // 相手の技に反応
      if (o.state === 'move' && o.mv && o.mv.hits && o.mt < 0.4 && d < 2.4) {
        const key = o.mvKey + '@' + (G.moveStamp ? G.moveStamp[o.id] : 0);
        if (this.seenMove !== key) {
          this.seenMove = key;
          const p = [0, 0.35, 0.6, 0.85][lv];
          const r = Math.random();
          if (r < p) {
            const low = o.mv.hits[0].lvl === 'l';
            this.guardUntil = T + o.mv.dur * 0.85; this.guardLow = low;
          } else if (r < p + 0.12 && lv >= 2) {
            this.hold(T + 0.02, T + 0.08, 0, 1); this.hold(T + 0.14, T + 0.2, 0, 1);
          }
        }
      }
      if (T < this.guardUntil && f.state === 'idle') {
        raw.G = true; y = this.guardLow ? -1 : (o.mvKey === 'sweep' ? -1 : 0);
      } else if (f.state === 'idle' && !f.locked) {
        if (this.approachPause > 0) this.approachPause -= dt;
        if (d > 1.3 * (f.ch.reach || 1) && this.approachPause <= 0) { fwd = 1; if (Math.random() < 0.004) this.approachPause = rnd(0.2, 0.6); }
        else if (d < 0.8 * (f.ch.reach || 1) && this.cool > 0.3) fwd = -1;
        this.cool -= dt;
        if (this.cool <= 0 && d < (f.ch.id === 'ninja' ? 4 : 1.5 * (f.ch.reach || 1)) && o.state !== 'down') {
          this.cool = rnd(0.5, 1.2) / (0.6 + lv * 0.3);
          this.plan(f, o, d, T, lv);
        }
      }
      // チェーン継続
      if (f.state === 'move' && f.mv && f.mv.chain && f.contact && Math.random() < 0.05 * lv) {
        const keys = Object.keys(f.mv.chain);
        this.press(T, keys[0]);
      }
      // 予定された入力
      for (const h of this.holds) if (T >= h.from && T <= h.to) { fwd = h.fwd || fwd; y = h.y || y; }
      this.holds = this.holds.filter((h) => T <= h.to);
      for (const p of this.presses) if (T >= p.at && T <= p.at + 0.07) {
        if (p.btn === 'P') raw.P = true; else if (p.btn === 'K') raw.K = true;
        else raw['m' + p.btn] = true;
      }
      this.presses = this.presses.filter((p) => T <= p.at + 0.07);
      raw.x = fwd * (f.sign || 1); raw.y = y;
      return raw;
    }

    plan(f, o, d, T, lv) {
      const r = Math.random();
      const dirF = (t) => this.hold(T + t - 0.03, T + t + 0.1, 1, 0);
      const dirD = (t) => this.hold(T + t - 0.03, T + t + 0.1, 0, -1);
      const dirB = (t) => this.hold(T + t - 0.03, T + t + 0.1, -1, 0);
      if (o.state === 'idle' && o.lastIn && o.lastIn.G && d < 1.3 && r < 0.4) { this.press(T + 0.05, 'PG'); return; }
      if (f.ch.drunk && f.drunk < 3 && d > 1.9 && Math.random() < 0.45) { this.press(T + 0.02, 'KG'); return; }   // 酔拳: 間合いが離れたら一杯飲む
      if (f.ch.drunk && f.drunk >= 3 && d < 1.5 && Math.random() < 0.3) { this.hold(T, T + 0.1, 0, -1); this.hold(T + 0.1, T + 0.4, 1, 0); this.press(T + 0.2, 'PG'); return; }
      if (d < 1.3 * (f.ch.reach || 1)) {
        if (r < 0.2) { this.press(T + 0.02, 'P'); this.press(T + 0.2, 'P'); if (lv > 1) this.press(T + 0.4, 'K'); }
        else if (r < 0.36) { dirF(0.02); this.press(T + 0.05, 'P'); this.press(T + 0.3, 'P'); this.press(T + 0.55, 'P'); }
        else if (r < 0.40 && lv >= 2) { this.hold(T, T + 0.1, 0, -1); this.hold(T + 0.1, T + 0.4, 1, 0); this.press(T + 0.2, f.ch.alias.sp1 ? 'PG' : 'PK'); }
        else if (r < 0.46) this.press(T + 0.02, 'PG');
        else if (r < 0.56) { dirD(0.02); this.press(T + 0.06, 'K'); }
        else if (r < 0.66) this.press(T + 0.02, 'PK');
        else if (r < 0.74) this.press(T + 0.02, 'KG');
        else if (r < 0.8 && lv >= 2) { dirD(0.02); this.press(T + 0.06, 'PK'); }
        else if (r < 0.88) { dirF(0.02); this.press(T + 0.06, 'KG'); }
        else if (r < 0.94) { dirB(0.02); this.press(T + 0.06, 'PG'); }
        else this.press(T + 0.02, 'K');
      } else {
        if (f.ch.id === 'ninja' && r < 0.5) { this.press(T + 0.02, 'PK'); return; }
        if (r < 0.4) { dirF(0.02); this.press(T + 0.06, 'K'); }
        else if (r < 0.65) this.press(T + 0.02, 'K');
        else if (r < 0.8) { dirD(0.02); this.press(T + 0.06, 'K'); }
        else { dirF(0.02); this.press(T + 0.06, 'P'); this.press(T + 0.3, 'P'); }
      }
    }
  }
  BF.AI = AI;
})(window.BF = window.BF || {});

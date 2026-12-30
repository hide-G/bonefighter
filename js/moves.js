// モーション(キーフレーム)と技データ。
// 各キーは DEF(構え)との差分だけ書く。t は技開始からの秒。e はイージング(o=初速速い, i=加速, io=滑らか, l=線形)。
// 当たり判定は手足の骨の実座標(b)と相手の被弾球の距離で取る。
(function (BF) {
  'use strict';
  const { mk, lerpPose, KEYS } = BF.rig;

  const K = (t, p, e) => ({ t, p: mk(p), e: e || 'io' });
  const A = (dur, keys, extra) => Object.assign({ dur, keys }, extra || {});

  const ease = {
    io: (u) => u * u * (3 - 2 * u),
    o: (u) => 1 - Math.pow(1 - u, 3),
    i: (u) => u * u,
    l: (u) => u
  };

  // from(開始時の実ポーズ)から keys を補間してサンプリング
  function sample(anim, t, from, out) {
    const ks = anim.keys;
    if (t >= ks[ks.length - 1].t) return Object.assign(out || {}, ks[ks.length - 1].p);
    let prevT = 0, prevP = from;
    for (let i = 0; i < ks.length; i++) {
      if (t < ks[i].t) {
        const span = Math.max(1e-4, ks[i].t - prevT);
        const u = (ease[ks[i].e] || ease.io)((t - prevT) / span);
        return lerpPose(prevP, ks[i].p, u, out);
      }
      prevT = ks[i].t; prevP = ks[i].p;
    }
    return Object.assign(out || {}, ks[ks.length - 1].p);
  }

  // ---- しゃがみ脚 ----
  const CR = { lls: 75, llo: 12, llk: 125, rls: 85, rlo: 10, rlk: 130, lean: 18, sp: 15, hp: -12 };
  const crouchGuard = { lean: 18, sp: 15, hp: -12, lls: 75, llo: 12, llk: 125, rls: 85, rlo: 10, rlk: 130, las: 70, lae: 125, ras: 75, rae: 125 };

  // ---- 基本状態 ----
  const POSE = {
    stand: mk(),
    crouch: mk(CR),
    guard: mk({ las: 68, lao: 14, lae: 128, ras: 78, rao: 10, rae: 122, lean: 9, sp: 10, hp: -6 }),
    crouchGuard: mk(crouchGuard),
    jump: mk({ lls: 45, llk: 85, rls: 60, rlk: 95, las: 70, ras: 70, lean: 8 }),
    win: mk({ las: 165, lao: 30, lae: 15, ras: 170, rao: 30, rae: 15, lean: -4, twist: 0, st: 0, hy: 0, hp: -10, lls: 0, llk: 0, rls: 0, rlk: 0, llo: 8, rlo: 8 }),
    lying: mk({ lean: -90, twist: 0, st: 0, sp: 0, hp: -8, hy: 0, las: 5, lao: 22, lae: 5, ras: 5, rao: 22, rae: 5, lls: 0, llk: 0, llo: 10, rls: 0, rlk: 0, rlo: 10 }),
    dangle: mk({ lean: 0, twist: 0, st: 0, sp: 0, hp: -25, hy: 0, las: 172, lao: 14, lae: 8, ras: 172, rao: 14, rae: 8, lls: 3, llk: 0, llo: 3, rls: 3, rlk: 0, rlo: 3 })
  };

  const ANIM = {
    hitH: A(0.3, [K(0.05, { lean: -8, sp: -14, hp: 24, las: 20, lae: 70, ras: 30, rae: 70, twist: 10, rlk: 30, llk: 25 }, 'o'), K(0.3, { lean: -3, sp: -6, hp: 12 })]),
    hitM: A(0.3, [K(0.06, { lean: 30, sp: 28, hp: 20, las: 20, lae: 60, ras: 25, rae: 70, rlk: 45, llk: 40, rls: 30, lls: -12 }, 'o'), K(0.3, { lean: 24, sp: 20, hp: 14, rlk: 40, llk: 36 })]),
    hitL: A(0.3, [K(0.06, { lean: 18, sp: 20, hp: 12, rls: 45, rlk: 70, lls: -25, llk: 45, las: 40, ras: 45 }, 'o'), K(0.3, { lean: 14, sp: 14, rls: 40, rlk: 60 })]),
    block: A(0.2, [K(0.04, { las: 82, lao: 10, lae: 138, ras: 88, rao: 8, rae: 132, lean: 3, sp: 6, hp: -10, rlk: 30, llk: 22 }, 'o')]),
    blockC: A(0.2, [K(0.04, Object.assign({}, crouchGuard, { las: 85, lae: 140, ras: 90, rae: 135, lean: 12 }), 'o')]),
    fallBack: A(1, [K(0.12, { lean: -50, sp: -10, hp: -26, las: 130, lao: 45, lae: 20, ras: 125, rao: 45, rae: 20, rls: 25, rlk: 10, lls: 5, llk: 5, twist: 0, st: 0 }, 'o'), K(0.5, { lean: -80, sp: -8, hp: -28, las: 150, lao: 55, lae: 15, ras: 150, rao: 55, rae: 15, rls: 10, rlk: 5, lls: 5, llk: 5, twist: 0, st: 0, hy: 0 })]),
    launched: A(1, [K(0.15, { lean: -60, sp: -10, hp: -28, las: 140, lao: 50, lae: 20, ras: 140, rao: 50, rae: 20, rls: 30, rlk: 20, lls: 20, llk: 30, twist: 0, st: 0 }, 'o'), K(0.55, { lean: -120, sp: -12, hp: -30, las: 150, lao: 60, lae: 20, ras: 150, rao: 60, rae: 20, rls: 35, rlk: 25, lls: 30, llk: 30, twist: 0, st: 0, hy: 0 })]),
    // 投げられて落下(宙返り後)
    fallFlip: A(0.4, [K(0.25, { lean: 270, twist: 0, st: 0, sp: 0, hp: -8, hy: 0, las: 20, lao: 30, lae: 10, ras: 20, rao: 30, rae: 10, lls: 0, llk: 0, rls: 0, rlk: 0 }, 'o')]),
    getUp: A(0.6, [
      K(0.22, { lean: -35, sp: 35, hp: -5, twist: 0, st: 0, las: 70, lao: 20, lae: 40, ras: 70, rao: 20, rae: 40, rls: 90, rlk: 130, lls: 30, llk: 90 }),
      K(0.42, Object.assign({}, CR, { las: 60, lae: 100, ras: 60, rae: 100 })),
      K(0.6, {})
    ]),
    walkDummy: A(1, [K(1, {})])
  };

  // ---- 技 ----
  const M = {};

  M.jab = {
    name: 'ジャブ', cmd: 'P', dur: 0.34, trackT: 0.1,
    anim: A(0.34, [
      K(0.05, { ras: 62, rao: 8, rae: 100, lean: 9, st: -4 }),
      K(0.10, { ras: 92, rao: 3, rae: 4, lean: 14, st: 12, twist: 30, fz: 0.1, rls: 30 }, 'o'),
      K(0.19, { ras: 92, rao: 3, rae: 4, lean: 14, st: 12, twist: 30, fz: 0.1, rls: 30 }),
      K(0.34, {})
    ]),
    hits: [{ t0: 0.09, t1: 0.15, b: 'handR', r: 0.16, dmg: 5, lvl: 'h', adv: 0.08, badv: -0.04, kb: 0.25 }],
    chain: { P: { to: 'straight', t0: 0.13, t1: 0.34 } }
  };

  M.straight = {
    name: 'ストレート', cmd: 'P,P', dur: 0.44, trackT: 0.08,
    anim: A(0.44, [
      K(0.06, { las: 62, lao: 10, lae: 112, st: -26, twist: -4, lean: 10 }),
      K(0.12, { las: 92, lao: 2, lae: 2, st: -34, twist: -14, lean: 17, fz: 0.15, rls: 28, lls: -22 }, 'o'),
      K(0.24, { las: 92, lao: 2, lae: 2, st: -34, twist: -14, lean: 17, fz: 0.15, rls: 28, lls: -22 }),
      K(0.44, {})
    ]),
    hits: [{ t0: 0.11, t1: 0.17, b: 'handL', r: 0.16, dmg: 8, lvl: 'h', adv: 0.04, badv: -0.12, kb: 0.4 }],
    chain: { K: { to: 'hiKick', t0: 0.18, t1: 0.44 } }
  };

  M.hiKick = {
    name: 'ワンツーキック', cmd: 'P,P,K', dur: 0.66, trackT: 0.08, lunge: { t0: 0.1, t1: 0.2, d: 0.3 },
    anim: A(0.66, [
      K(0.12, { rls: 78, rlo: 50, rlk: 112, lean: -6, lls: -4, llk: 10, sp: -4, twist: 20, las: 50, ras: 40, rao: 40 }),
      K(0.2, { rls: 92, rlo: 22, rlk: 6, lean: -22, sp: -12, twist: 14, lls: -4, llk: 8, las: 40, lao: 45, ras: 40, rao: 45, hp: 10 }, 'o'),
      K(0.32, { rls: 92, rlo: 22, rlk: 6, lean: -22, sp: -12, twist: 14, lls: -4, llk: 8, las: 40, lao: 45, ras: 40, rao: 45, hp: 10 }),
      K(0.66, {})
    ]),
    hits: [{ t0: 0.17, t1: 0.27, b: 'footR', r: 0.17, dmg: 12, lvl: 'h', adv: 0.05, badv: -0.2, kb: 1.4, kr: 5, type: 'kd' }]
  };

  // アキラ三段へのオマージュ: 肘 → 掌底 → 体当たり
  M.elbow = {
    name: '虎砕・肘', cmd: '→P', dur: 0.5, trackT: 0.1, lunge: { t0: 0.08, t1: 0.2, d: 0.5 },
    anim: A(0.5, [
      K(0.08, { ras: 30, rao: 30, rae: 140, lean: 18, sp: 20, st: 20, twist: 40, rls: 42, rlk: 45 }),
      K(0.16, { ras: 85, rao: 0, rae: 150, lean: 26, sp: 12, st: 16, twist: 36, rls: 52, rlk: 38, lls: -30, llk: 28, las: 20, lae: 120 }, 'o'),
      K(0.28, { ras: 85, rao: 0, rae: 150, lean: 26, sp: 12, st: 16, twist: 36, rls: 52, rlk: 38, lls: -30, llk: 28, las: 20, lae: 120 }),
      K(0.5, {})
    ]),
    hits: [{ t0: 0.14, t1: 0.22, b: 'elbowR', r: 0.18, dmg: 9, lvl: 'm', adv: 0.12, badv: -0.08, kb: 0.3 }],
    chain: { P: { to: 'palm', t0: 0.2, t1: 0.5 } }
  };

  M.palm = {
    name: '虎砕・掌', cmd: '→P,P', dur: 0.5, trackT: 0.06, lunge: { t0: 0.05, t1: 0.16, d: 0.3 },
    anim: A(0.5, [
      K(0.07, { las: 38, lao: 25, lae: 125, st: -32, twist: -12, lean: 8 }),
      K(0.15, { las: 100, lao: 0, lae: 8, st: -38, twist: -18, lean: 22, rls: 8, lls: -34, llk: 20, ras: 40, rae: 110 }, 'o'),
      K(0.28, { las: 100, lao: 0, lae: 8, st: -38, twist: -18, lean: 22, rls: 8, lls: -34, llk: 20, ras: 40, rae: 110 }),
      K(0.5, {})
    ]),
    hits: [{ t0: 0.13, t1: 0.21, b: 'handL', r: 0.17, dmg: 9, lvl: 'm', adv: 0.12, badv: -0.1, kb: 0.35 }],
    chain: { P: { to: 'shoulder', t0: 0.18, t1: 0.5 } }
  };

  M.shoulder = {
    name: '虎砕・靠', cmd: '→P,P,P', dur: 0.85, trackT: 0.05, lunge: { t0: 0.1, t1: 0.26, d: 0.75 },
    anim: A(0.85, [
      K(0.14, { lean: 14, twist: -55, st: -30, sp: 12, rls: 50, rlk: 62, lls: -25, llk: 42, ras: 40, rae: 100, las: 25, lae: 100 }),
      K(0.26, { lean: 34, twist: 38, st: 26, sp: 26, rls: 72, rlk: 50, lls: -34, llk: 36, ras: 20, rao: 22, rae: 40, las: 10, lae: 30, fz: 0.3, hp: -20 }, 'o'),
      K(0.5, { lean: 34, twist: 38, st: 26, sp: 26, rls: 72, rlk: 50, lls: -34, llk: 36, ras: 20, rao: 22, rae: 40, las: 10, lae: 30, fz: 0.3, hp: -20 }),
      K(0.85, {})
    ]),
    hits: [{ t0: 0.22, t1: 0.32, b: 'shoulderR', r: 0.24, dmg: 15, lvl: 'm', adv: 0.3, badv: -0.3, kb: 2.4, kr: 4, type: 'kd' }]
  };

  M.kick = {
    name: 'ハイキック', cmd: 'K', dur: 0.46, trackT: 0.1,
    anim: A(0.46, [
      K(0.08, { rls: 76, rlk: 104, lean: -4, lls: -8, llk: 10 }),
      K(0.15, { rls: 90, rlk: 8, lean: -12, sp: -5, lls: -8, llk: 10 }, 'o'),
      K(0.26, { rls: 90, rlk: 8, lean: -12, sp: -5, lls: -8, llk: 10 }),
      K(0.46, {})
    ]),
    hits: [{ t0: 0.13, t1: 0.21, b: 'footR', r: 0.16, dmg: 7, lvl: 'h', adv: 0.04, badv: -0.1, kb: 0.4 }]
  };

  M.midKick = {
    name: '中段蹴り', cmd: '→K', dur: 0.62, trackT: 0.1, lunge: { t0: 0.1, t1: 0.22, d: 0.4 },
    anim: A(0.62, [
      K(0.12, { rls: 70, rlk: 100, lean: 6, lls: -10, llk: 20, ras: 40, las: 40 }),
      K(0.2, { rls: 78, rlk: 5, lean: -16, sp: -10, lls: -8, llk: 16, twist: 34, st: -8 }, 'o'),
      K(0.34, { rls: 78, rlk: 5, lean: -16, sp: -10, lls: -8, llk: 16, twist: 34, st: -8 }),
      K(0.62, {})
    ]),
    hits: [{ t0: 0.17, t1: 0.26, b: 'footR', r: 0.17, dmg: 12, lvl: 'm', adv: 0.1, badv: -0.18, kb: 0.8 }]
  };

  M.lowKick = {
    name: '下段蹴り', cmd: '↓K', dur: 0.4, trackT: 0.08, lunge: { t0: 0.05, t1: 0.13, d: 0.3 },
    anim: A(0.4, [
      K(0.07, Object.assign({}, CR, { rls: 60, rlk: 100, lean: 20 })),
      K(0.13, Object.assign({}, CR, { rls: 62, rlk: 10, lean: 24, lls: 85, llk: 135 }), 'o'),
      K(0.2, Object.assign({}, CR, { rls: 62, rlk: 10, lean: 24, lls: 85, llk: 135 })),
      K(0.4, CR)
    ]),
    hits: [{ t0: 0.11, t1: 0.17, b: 'footR', r: 0.16, dmg: 6, lvl: 'l', adv: 0.06, badv: -0.12, kb: 0.3 }]
  };

  M.lowPunch = {
    name: 'しゃがみ突き', cmd: '↓P', dur: 0.3, trackT: 0.08,
    anim: A(0.3, [
      K(0.04, Object.assign({}, CR, { ras: 70, rae: 100 })),
      K(0.08, Object.assign({}, CR, { ras: 82, rao: 3, rae: 5, st: 10, lean: 24 }), 'o'),
      K(0.14, Object.assign({}, CR, { ras: 82, rao: 3, rae: 5, st: 10, lean: 24 })),
      K(0.3, CR)
    ]),
    hits: [{ t0: 0.07, t1: 0.12, b: 'handR', r: 0.15, dmg: 4, lvl: 'm', adv: 0.08, badv: -0.02, kb: 0.2 }]
  };

  M.backfist = {
    name: '裏拳', cmd: '←P', dur: 0.55, trackT: 0.1,
    anim: A(0.55, [
      K(0.12, { twist: -55, st: -30, ras: 55, rao: 85, rae: 30, lean: 8 }),
      K(0.22, { twist: 38, st: 14, ras: 88, rao: 30, rae: 5, lean: 10, rls: 28 }, 'o'),
      K(0.32, { twist: 38, st: 14, ras: 88, rao: 30, rae: 5, lean: 10, rls: 28 }),
      K(0.55, {})
    ]),
    hits: [{ t0: 0.17, t1: 0.26, b: 'handR', r: 0.17, dmg: 10, lvl: 'h', adv: 0.1, badv: -0.15, kb: 0.5 }]
  };

  M.doublePalm = {
    name: '双掌打', cmd: 'P+K', dur: 0.72, trackT: 0.1, lunge: { t0: 0.12, t1: 0.24, d: 0.35 },
    anim: A(0.72, [
      K(0.16, { las: 15, lao: 25, lae: 130, ras: 15, rao: 25, rae: 130, lean: -2, rlk: 40, llk: 36, twist: 0, st: 0, hp: -2 }),
      K(0.24, { las: 90, lao: 8, lae: 5, ras: 90, rao: 8, rae: 5, lean: 22, sp: 10, twist: 8, st: 0, rls: 30, rlk: 30, lls: -28, llk: 30, hy: -4 }, 'o'),
      K(0.4, { las: 90, lao: 8, lae: 5, ras: 90, rao: 8, rae: 5, lean: 22, sp: 10, twist: 8, st: 0, rls: 30, rlk: 30, lls: -28, llk: 30, hy: -4 }),
      K(0.72, {})
    ]),
    hits: [
      { t0: 0.21, t1: 0.31, b: 'handR', r: 0.17, dmg: 14, lvl: 'm', adv: 0.2, badv: -0.25, kb: 1.8, kr: 4.5, type: 'kd', g: 1 },
      { t0: 0.21, t1: 0.31, b: 'handL', r: 0.17, dmg: 14, lvl: 'm', adv: 0.2, badv: -0.25, kb: 1.8, kr: 4.5, type: 'kd', g: 1 }
    ]
  };

  // サマーソルトキック(オマージュ): 後方宙返りの蹴り上げ
  M.summer = {
    name: '月影宙返り蹴り', cmd: '↓P+K', dur: 0.95, trackT: 0.05, free: true,
    jump: { t: 0.1, vy: 5.6, vx: -0.6 },
    anim: A(0.95, [
      K(0.1, Object.assign({}, CR, { lean: 22, las: 30, ras: 30, lae: 100, rae: 100 })),
      K(0.2, { lean: -50, y: 0, twist: 0, st: 0, sp: 0, hp: -10, las: 90, ras: 90, lao: 25, rao: 25, lae: 40, rae: 40, lls: 10, rls: 10, llk: 12, rlk: 6, llo: 6, rlo: 6 }, 'o'),
      K(0.34, { lean: -190, twist: 0, st: 0, sp: 0, hp: -10, las: 100, ras: 100, lao: 25, rao: 25, lae: 40, rae: 40, lls: 8, rls: 8, llk: 6, rlk: 3, llo: 6, rlo: 6 }, 'l'),
      K(0.5, { lean: -334, twist: 0, st: 0, sp: 5, hp: -8, las: 60, ras: 60, lao: 25, rao: 25, lae: 60, rae: 60, lls: 40, rls: 50, llk: 60, rlk: 70, llo: 8, rlo: 8 }, 'l'),
      K(0.62, { lean: -354, twist: 22, st: -8, sp: 8, hp: -4, hy: -14, lls: 30, llk: 50, rls: 40, rlk: 60 }),
      K(0.95, {})
    ]),
    hits: [
      { t0: 0.2, t1: 0.4, b: 'footR', r: 0.2, dmg: 17, lvl: 'm', adv: 0, badv: -0.5, kb: 0.6, type: 'lf', vy: 6.2, g: 1 },
      { t0: 0.2, t1: 0.4, b: 'footL', r: 0.2, dmg: 17, lvl: 'm', adv: 0, badv: -0.5, kb: 0.6, type: 'lf', vy: 6.2, g: 1 }
    ]
  };

  M.spinKick = {
    name: '旋風脚', cmd: 'K+G', dur: 0.8, trackT: 0.08,
    anim: A(0.8, [
      K(0.1, { lean: 14, rls: 32, rlk: 70, twist: 60, st: 10, las: 50, ras: 50, rlo: 20 }),
      K(0.26, { lean: -14, twist: 240, st: 0, sp: -6, rls: 82, rlk: 6, rlo: 14, lls: -4, llk: 14, las: 30, lao: 65, ras: 30, rao: 65, lae: 10, rae: 10 }, 'i'),
      K(0.36, { lean: -14, twist: 380, st: 0, sp: -6, rls: 82, rlk: 6, rlo: 14, lls: -4, llk: 14, las: 30, lao: 65, ras: 30, rao: 65, lae: 10, rae: 10 }, 'l'),
      K(0.52, { twist: 382, lean: 6 }),
      K(0.8, { twist: 382 })
    ]),
    hits: [{ t0: 0.25, t1: 0.36, b: 'footR', r: 0.18, dmg: 14, lvl: 'm', adv: 0.08, badv: -0.3, kb: 1.2, kr: 5, type: 'kd' }]
  };

  M.sweep = {
    name: '足払い', cmd: '↓K+G', dur: 0.85, trackT: 0.08, lunge: { t0: 0.1, t1: 0.26, d: 0.6 },
    anim: A(0.85, [
      K(0.12, { lean: 30, sp: 20, twist: 40, lls: 110, llk: 150, rls: 100, rlk: 140, las: 50, ras: 50, lao: 40, rao: 40 }),
      K(0.26, { lean: 30, sp: 20, twist: 250, lls: 112, llk: 150, rls: 70, rlk: 4, rlo: 12, las: 30, lao: 60, ras: 30, rao: 60 }, 'i'),
      K(0.36, { lean: 30, sp: 20, twist: 380, lls: 112, llk: 150, rls: 70, rlk: 4, rlo: 12, las: 30, lao: 60, ras: 30, rao: 60 }, 'l'),
      K(0.56, { twist: 382, lean: 18, lls: 90, llk: 130, rls: 90, rlk: 130 }),
      K(0.85, { twist: 382 })
    ]),
    hits: [{ t0: 0.24, t1: 0.36, b: 'footR', r: 0.22, dmg: 8, lvl: 'l', adv: 0, badv: -0.45, kb: 0.8, kr: 5, type: 'kd' }]
  };

  M.axeKick = {
    name: '落星踵', cmd: '→K+G', dur: 0.95, trackT: 0.15, lunge: { t0: 0.3, t1: 0.4, d: 0.3 },
    anim: A(0.95, [
      K(0.28, { rls: 150, rlk: 6, rlo: 6, lean: -22, sp: -12, lls: -4, llk: 8, las: 50, ras: 50, lao: 40, rao: 40, hp: 5 }),
      K(0.34, { rls: 150, rlk: 6, rlo: 6, lean: -22, sp: -12, lls: -4, llk: 8, las: 50, ras: 50, lao: 40, rao: 40, hp: 5 }),
      K(0.42, { rls: 24, rlk: 6, lean: 20, sp: 10, lls: -10, llk: 22 }, 'i'),
      K(0.6, { rls: 24, rlk: 6, lean: 20, sp: 10, lls: -10, llk: 22 }),
      K(0.95, {})
    ]),
    hits: [{ t0: 0.37, t1: 0.46, b: 'footR', r: 0.19, dmg: 16, lvl: 'm', adv: 0.25, badv: -0.4, kb: 1.0, kr: 5, type: 'kd' }]
  };

  M.jumpKick = {
    name: 'とび蹴り', cmd: '空中K', dur: 0.7, trackT: 0, air: true, free: true,
    anim: A(0.7, [
      K(0.06, { lls: 50, llk: 90, rls: 70, rlk: 100, lean: -10, las: 60, ras: 60 }),
      K(0.12, { rls: 82, rlk: 8, lls: 25, llk: 80, lean: -28, sp: -8, las: 30, lao: 50, ras: 30, rao: 50, hp: 8 }, 'o'),
      K(0.7, { rls: 82, rlk: 8, lls: 25, llk: 80, lean: -28, sp: -8, las: 30, lao: 50, ras: 30, rao: 50, hp: 8 })
    ]),
    hits: [{ t0: 0.1, t1: 0.7, b: 'footR', r: 0.17, dmg: 9, lvl: 'm', adv: 0.1, badv: -0.1, kb: 0.7 }]
  };


  // ---- キャラ固有技 ----
  M.lariat = {
    name: 'ラリアット', cmd: 'ラリアット', dur: 0.8, trackT: 0.1, lunge: { t0: 0.1, t1: 0.26, d: 0.6 },
    anim: A(0.8, [
      K(0.14, { twist: -60, st: -30, ras: 90, rao: 85, rae: 12, las: 50, lean: 8, rlk: 40, llk: 35, rls: 30 }),
      K(0.26, { twist: 70, st: 30, ras: 90, rao: 70, rae: 5, las: 40, lean: 14, fz: 0.25, rls: 50, rlk: 40, lls: -30, llk: 30 }, 'o'),
      K(0.5, { twist: 70, st: 30, ras: 90, rao: 70, rae: 5, las: 40, lean: 14, fz: 0.25, rls: 50, rlk: 40, lls: -30, llk: 30 }),
      K(0.8, {})
    ]),
    hits: [
      { t0: 0.2, t1: 0.32, b: 'handR', r: 0.2, dmg: 14, lvl: 'h', adv: 0.2, badv: -0.25, kb: 2.0, kr: 4.5, type: 'kd', g: 1 },
      { t0: 0.2, t1: 0.32, b: 'elbowR', r: 0.2, dmg: 14, lvl: 'h', adv: 0.2, badv: -0.25, kb: 2.0, kr: 4.5, type: 'kd', g: 1 }
    ]
  };

  M.hook = {
    name: 'フック', cmd: 'フック', dur: 0.46, trackT: 0.1, lunge: { t0: 0.06, t1: 0.15, d: 0.2 },
    anim: A(0.46, [
      K(0.08, { st: 10, twist: 25, las: 70, lao: 70, lae: 95, lean: 8 }),
      K(0.16, { st: -34, twist: -14, las: 88, lao: 30, lae: 85, lean: 14, fz: 0.12, lls: -26, rls: 30 }, 'o'),
      K(0.3, { st: -34, twist: -14, las: 88, lao: 30, lae: 85, lean: 14, fz: 0.12, lls: -26, rls: 30 }),
      K(0.46, {})
    ]),
    hits: [{ t0: 0.13, t1: 0.2, b: 'handL', r: 0.19, dmg: 9, lvl: 'h', adv: 0.1, badv: -0.08, kb: 0.5 }]
  };

  M.uppercut = {
    name: 'アッパー', cmd: 'アッパー', dur: 0.62, trackT: 0.08, lunge: { t0: 0.08, t1: 0.16, d: 0.4 },
    anim: A(0.62, [
      K(0.09, { lean: 22, sp: 18, ras: 20, rae: 125, rls: 50, rlk: 70, lls: -20, llk: 35, twist: 10 }),
      K(0.17, { lean: 4, sp: -2, ras: 100, rao: 4, rae: 70, rls: 25, rlk: 8, lls: -14, llk: 10, twist: 22, st: 8, fz: 0.25 }, 'o'),
      K(0.3, { lean: 4, sp: -2, ras: 100, rao: 4, rae: 70, rls: 25, rlk: 8, lls: -14, llk: 10, twist: 22, st: 8, fz: 0.25 }),
      K(0.62, {})
    ]),
    hits: [{ t0: 0.13, t1: 0.22, b: 'handR', r: 0.19, dmg: 12, lvl: 'm', adv: 0, badv: -0.3, kb: 0.3, type: 'lf', vy: 4.6 }]
  };

  M.knee = {
    name: '膝蹴り', cmd: '膝蹴り', dur: 0.55, trackT: 0.1, lunge: { t0: 0.06, t1: 0.18, d: 0.45 },
    anim: A(0.55, [
      K(0.1, { rls: 60, rlk: 100, lean: 6, las: 60, ras: 70, lae: 80 }),
      K(0.18, { rls: 118, rlk: 100, lean: 6, sp: 14, las: 70, ras: 70, lae: 60, rae: 60, lls: -4, llk: 6, fz: 0.2 }, 'o'),
      K(0.3, { rls: 118, rlk: 100, lean: 6, sp: 14, las: 70, ras: 70, lae: 60, rae: 60, lls: -4, llk: 6, fz: 0.2 }),
      K(0.55, {})
    ]),
    hits: [{ t0: 0.15, t1: 0.25, b: 'kneeR', r: 0.2, dmg: 11, lvl: 'm', adv: 0.1, badv: -0.15, kb: 0.6 }]
  };

  M.sideKick = {
    name: '横蹴り', cmd: '横蹴り', dur: 0.62, trackT: 0.1, lunge: { t0: 0.1, t1: 0.22, d: 0.4 },
    anim: A(0.62, [
      K(0.1, { rls: 60, rlk: 120, rlo: 30, lean: 4, twist: 70, st: 0, roll: -8, lls: -4, llk: 10, las: 60, ras: 60 }),
      K(0.18, { rls: 8, rlk: 4, rlo: 82, lean: 2, sp: 0, twist: 75, st: 0, roll: -24, lls: -4, llk: 10, las: 50, lao: 40, ras: 50, rao: 40 }, 'o'),
      K(0.32, { rls: 8, rlk: 4, rlo: 82, lean: 2, sp: 0, twist: 75, st: 0, roll: -24, lls: -4, llk: 10, las: 50, lao: 40, ras: 50, rao: 40 }),
      K(0.62, {})
    ]),
    hits: [{ t0: 0.15, t1: 0.26, b: 'footR', r: 0.17, dmg: 12, lvl: 'm', adv: 0.08, badv: -0.2, kb: 1.4, kr: 5, type: 'kd' }]
  };


  // ---- 流派ごとの必殺技 ----
  M.seiken = {
    name: '正拳突き', cmd: '必殺', special: true, dur: 0.85, trackT: 0.08, lunge: { t0: 0.12, t1: 0.26, d: 0.7 },
    anim: A(0.85, [
      K(0.16, { lean: 6, twist: -45, st: -25, ras: 25, rae: 130, rls: 40, rlk: 60, lls: -20, llk: 35, las: 50, lae: 110 }),
      K(0.26, { lean: 22, twist: 20, st: 12, ras: 92, rao: 0, rae: 3, fz: 0.3, rls: 60, rlk: 40, lls: -34, llk: 30, las: 25, lae: 130 }, 'o'),
      K(0.5, { lean: 22, twist: 20, st: 12, ras: 92, rao: 0, rae: 3, fz: 0.3, rls: 60, rlk: 40, lls: -34, llk: 30, las: 25, lae: 130 }),
      K(0.85, {})
    ]),
    hits: [{ t0: 0.22, t1: 0.32, b: 'handR', r: 0.2, dmg: 20, lvl: 'm', adv: 0.3, badv: -0.45, kb: 2.6, kr: 4.5, type: 'kd' }]
  };

  M.suiPunch = {
    name: '千鳥突き', cmd: '必殺', special: true, dur: 0.8, trackT: 0.1, lunge: { t0: 0.1, t1: 0.24, d: 0.8 },
    anim: A(0.8, [
      K(0.12, { lean: -12, roll: -14, sp: -8, ras: 150, rao: 50, rae: 30, las: 120, lao: 60, lae: 40, rls: 10, lls: -30, llk: 40, twist: -20 }),
      K(0.22, { lean: 24, roll: 6, sp: 10, twist: 22, ras: 104, rae: 5, las: 20, lao: 50, lae: 60, rls: 60, rlk: 20, lls: -40, llk: 10, fz: 0.4 }, 'o'),
      K(0.45, { lean: 24, roll: 6, sp: 10, twist: 22, ras: 104, rae: 5, las: 20, lao: 50, lae: 60, rls: 60, rlk: 20, lls: -40, llk: 10, fz: 0.4 }),
      K(0.8, {})
    ]),
    hits: [{ t0: 0.19, t1: 0.3, b: 'handR', r: 0.2, dmg: 17, lvl: 'm', adv: 0.2, badv: -0.35, kb: 1.8, kr: 4.5, type: 'kd' }]
  };

  M.kunai = {
    name: '苦無突き', cmd: '苦無', dur: 0.34, trackT: 0.08, lunge: { t0: 0.03, t1: 0.1, d: 0.45 },
    anim: A(0.34, [
      K(0.04, { ras: 70, rae: 80, lean: 14, twist: 26 }),
      K(0.09, { ras: 95, rao: 3, rae: 3, lean: 20, twist: 26, fz: 0.2, rls: 48, rlk: 35, lls: -30, llk: 32 }, 'o'),
      K(0.2, { ras: 95, rao: 3, rae: 3, lean: 20, twist: 26, fz: 0.2, rls: 48, rlk: 35, lls: -30, llk: 32 }),
      K(0.34, {})
    ]),
    hits: [{ t0: 0.07, t1: 0.13, b: 'handR', r: 0.17, dmg: 6, lvl: 'h', adv: 0.09, badv: -0.03, kb: 0.2 }]
  };

  M.shuriken = {
    name: '手裏剣', cmd: '飛び道具', dur: 0.5, trackT: 0.1,
    proj: { t: 0.17, speed: 9, dmg: 6, lvl: 'm', r: 0.15, life: 1.2, adv: 0.12, badv: -0.02, kb: 0.5 },
    anim: A(0.5, [
      K(0.1, { ras: 135, rao: 30, rae: 110, twist: -30, st: -20, lean: 4 }),
      K(0.18, { ras: 95, rao: 3, rae: 5, twist: 35, st: 15, lean: 12, rls: 30, lls: -24 }, 'o'),
      K(0.28, { ras: 95, rao: 3, rae: 5, twist: 35, st: 15, lean: 12, rls: 30, lls: -24 }),
      K(0.5, {})
    ])
  };

  // カポエイラ: 倒立して両足で蹴り、押し戻して立つ
  M.bananeira = {
    name: 'バナナイラ(倒立蹴り)', cmd: '必殺', special: true, dur: 1.0, trackT: 0.06,
    anim: A(1.0, [
      K(0.14, { lean: 60, sp: 20, las: 150, ras: 150, lae: 10, rae: 10, rls: 20, lls: 10, rlk: 20, llk: 20, twist: 0, st: 0, hp: -10 }),
      K(0.28, { lean: 172, sp: 0, las: 178, ras: 178, lae: 0, rae: 0, rls: 20, lls: -20, rlo: 12, llo: 12, rlk: 0, llk: 0, twist: 0, st: 0, hp: -25 }),
      K(0.36, { lean: 172, sp: 0, las: 178, ras: 178, lae: 0, rae: 0, rls: -75, lls: 20, rlo: 8, llo: 12, rlk: 0, llk: 0, twist: 0, st: 0, hp: -25 }, 'o'),
      K(0.46, { lean: 172, sp: 0, las: 178, ras: 178, lae: 0, rae: 0, rls: 20, lls: -75, rlo: 12, llo: 8, rlk: 0, llk: 0, twist: 0, st: 0, hp: -25 }, 'o'),
      K(0.7, { lean: 95, sp: 10, las: 150, ras: 150, lae: 10, rae: 10, rls: 30, lls: 20, rlk: 30, llk: 30, twist: 0, st: 0 }),
      K(0.86, { lean: 24, sp: 10, las: 90, ras: 90, lae: 40, rae: 40, rls: 30, lls: 20, rlk: 50, llk: 50, twist: 15 }),
      K(1.0, {})
    ]),
    hits: [
      { t0: 0.3, t1: 0.42, b: 'footR', r: 0.18, dmg: 8, lvl: 'm', adv: 0.1, badv: -0.2, kb: 0.4 },
      { t0: 0.42, t1: 0.55, b: 'footL', r: 0.18, dmg: 11, lvl: 'm', adv: 0.1, badv: -0.3, kb: 1.6, kr: 5, type: 'kd' }
    ]
  };

  // 力士: 寄り切り(まわしを掴んで押し込む)
  M.yorikiri = {
    name: '寄り切り', cmd: '必殺', special: true, dur: 0.6, trackT: 0.1, lunge: { t0: 0.06, t1: 0.16, d: 0.25 },
    grab: { t: 0.18, range: 1.15, script: 'yorikiri' },
    anim: A(0.6, [
      K(0.18, { lean: 30, sp: 20, las: 62, ras: 62, lao: 14, rao: 14, lae: 30, rae: 30, rls: 40, rlk: 60, lls: 40, llk: 60, twist: 0, st: 0, hy: 0, hp: -10 }, 'o'),
      K(0.34, { lean: 30, sp: 20, las: 62, ras: 62, lao: 14, rao: 14, lae: 30, rae: 30, rls: 40, rlk: 60, lls: 40, llk: 60, twist: 0, st: 0, hy: 0, hp: -10 }),
      K(0.6, {})
    ])
  };

  // 合気道: 小手返し(手首を極めて一回転させる)
  M.kote = {
    name: '小手返し', cmd: '必殺', special: true, dur: 0.6, trackT: 0.1,
    grab: { t: 0.14, range: 1.25, script: 'kote' },
    anim: A(0.6, [
      K(0.14, { las: 85, lao: 10, lae: 20, ras: 75, rao: 10, rae: 30, lean: 8, twist: 20 }, 'o'),
      K(0.3, { las: 85, lao: 10, lae: 20, ras: 75, rao: 10, rae: 30, lean: 8, twist: 20 }),
      K(0.6, {})
    ])
  };


  // ---- 酔拳: 酒を飲むほど強くなる ----
  // 一杯: 飲み終わり(drink の時刻)に酔いレベル +1。飲んでいる間は無防備で、攻撃されると中断(レベルは上がらない)
  M.drink = {
    name: '一杯', cmd: 'K+G', dur: 0.9, trackT: 0, drink: 0.5,
    anim: A(0.9, [
      K(0.12, { ras: 20, rao: 30, rae: 40, las: 50, lae: 90, lean: 4, hp: -4 }),
      K(0.3, { ras: 130, rao: 20, rae: 130, las: 40, lae: 100, hp: -18, lean: -10, sp: -8, rls: 16, lls: -14 }),
      K(0.55, { ras: 150, rao: 15, rae: 140, las: 40, lae: 100, hp: -34, lean: -16, sp: -12, rls: 10, lls: -10, roll: 4 }),
      K(0.75, { ras: 120, rao: 20, rae: 100, las: 40, lae: 100, hp: -8, lean: -4, twist: 30, roll: 8 }),
      K(0.9, {})
    ])
  };
  // 酔八仙乱舞(酔いレベル3で解放): 千鳥足の3連撃
  M.suiRenda = {
    name: '酔八仙乱舞', cmd: '必殺', special: true, dur: 1.05, trackT: 0.1, lunge: { t0: 0.1, t1: 0.5, d: 1.1 },
    anim: A(1.05, [
      K(0.1, { lean: -10, roll: -12, sp: -8, ras: 150, rao: 50, rae: 30, las: 120, lao: 60, lae: 40, rls: 10, lls: -30, llk: 40, twist: -20 }),
      K(0.2, { lean: 30, roll: 8, sp: 12, twist: 22, ras: 100, rae: 5, las: 30, lao: 40, lae: 70, rls: 60, rlk: 20, lls: -40, llk: 10, fz: 0.35 }, 'o'),
      K(0.32, { lean: 26, roll: -10, twist: -22, st: -10, las: 100, lae: 5, ras: 30, rae: 70, rls: 30, rlk: 30, lls: -30, llk: 20, fz: 0.5 }, 'o'),
      K(0.47, { lean: 32, roll: 10, twist: 24, ras: 104, rae: 5, las: 20, lae: 70, rls: 60, rlk: 20, lls: -40, llk: 10, fz: 0.7 }, 'o'),
      K(0.7, { lean: 32, roll: 10, twist: 24, ras: 104, rae: 5, las: 20, lae: 70, rls: 60, rlk: 20, lls: -40, llk: 10, fz: 0.7 }),
      K(1.05, {})
    ]),
    hits: [
      { t0: 0.17, t1: 0.27, b: 'handR', r: 0.2, dmg: 7, lvl: 'm', adv: 0.05, badv: -0.1, kb: 0.3 },
      { t0: 0.29, t1: 0.39, b: 'handL', r: 0.2, dmg: 7, lvl: 'm', adv: 0.05, badv: -0.1, kb: 0.3 },
      { t0: 0.43, t1: 0.55, b: 'handR', r: 0.22, dmg: 12, lvl: 'm', adv: 0.3, badv: -0.4, kb: 1.8, kr: 4.5, type: 'kd' }
    ]
  };

  // 投げ技。grab 成功で BF.throws のスクリプトへ移行
  M.giantSwing = {
    name: '大回転投げ', cmd: '↓→P+G', special: true, dur: 0.7, trackT: 0.1, lunge: { t0: 0.08, t1: 0.2, d: 0.25 },
    grab: { t: 0.2, range: 1.2, script: 'giantSwing' },
    anim: A(0.6, [
      K(0.16, { lean: 24, sp: 20, las: 78, ras: 78, lao: 12, rao: 12, lae: 25, rae: 25, rls: 38, rlk: 50, lls: -22, llk: 40, twist: 0, st: 0, hy: 0, hp: 10 }, 'o'),
      K(0.32, { lean: 24, sp: 20, las: 78, ras: 78, lao: 12, rao: 12, lae: 25, rae: 25, rls: 38, rlk: 50, lls: -22, llk: 40, twist: 0, st: 0, hy: 0, hp: 10 }),
      K(0.6, {})
    ])
  };

  M.throw = {
    name: '背負い投げ', cmd: 'P+G', dur: 0.6, trackT: 0.1,
    grab: { t: 0.16, range: 1.15, script: 'shoulderThrow' },
    anim: A(0.6, [
      K(0.16, { lean: 14, sp: 12, las: 60, ras: 80, lao: 20, rao: 20, lae: 60, rae: 40, rls: 34, rlk: 50, lls: -20, llk: 40, twist: 10 }, 'o'),
      K(0.32, { lean: 14, sp: 12, las: 60, ras: 80, lao: 20, rao: 20, lae: 60, rae: 40, rls: 34, rlk: 50, lls: -20, llk: 40, twist: 10 }),
      K(0.6, {})
    ])
  };

  // ---- 投げスクリプト(攻撃側アニメ + 被投げ側の位置・姿勢) ----
  const ss = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const THROWS = {};

  // 大回転投げ: 足首を掴んで2回転、振り回して放り投げる
  THROWS.giantSwing = {
    dur: 2.55, release: 2.15, dmg: 34,
    // 戻り値: att = 攻撃側 {pose, yaw}, vic = 被投げ側 {r, H, yaw, pose}
    eval(t, a0) {
      const lift = ss(0, 0.55, t);
      const spinU = ss(0.55, 2.15, t);
      const phi = a0 + spinU * Math.PI * 4;
      const wob = Math.sin(t * 14) * 4;
      let att;
      if (t < 2.15) {
        att = mk({
          lean: -10 - 6 * spinU, sp: -6, hp: 0, hy: 0, twist: 0, st: 0,
          las: 72 + 6 * lift, ras: 72 + 6 * lift, lao: 4, rao: 4, lae: 4, rae: 4,
          lls: 0, rls: 0, llo: 26, rlo: 26, llk: 40, rlk: 40
        });
      } else {
        const u = ss(2.15, 2.3, t);
        att = mk({ lean: 14, sp: 12, las: 72 + 22 * u, ras: 72 + 22 * u, lao: 4, rao: 4, lae: 4, rae: 4, lls: -20, rls: 30, llk: 30, rlk: 40, twist: 0, st: 0, hy: 0 });
      }
      const attYaw = t < 2.15 ? phi : phi;
      const rad = 1.0 + 0.6 * lift;
      const H = 0.95 + 0.4 * ss(0.55, 1.3, t);
      const vic = {
        r: rad, H: H, yaw: phi + Math.PI, phi,
        pose: mk({
          lean: -90 * lift, twist: 0, st: 0, sp: 0, hp: -25, hy: 0,
          las: 172, ras: 172, lao: 14 + wob, rao: 14 - wob, lae: 8, rae: 8,
          lls: 3, rls: 3, llk: 0, rlk: 0, llo: 3, rlo: 3
        })
      };
      return { att: { pose: att, yaw: attYaw }, vic };
    }
  };

  // 背負い投げ: 肩越しに振り回して背後へ叩きつける
  THROWS.shoulderThrow = {
    dur: 1.25, release: 0.95, dmg: 22,
    eval(t, a0) {
      const u = ss(0.25, 0.95, t);
      const alpha = u * Math.PI;
      const crouch = ss(0, 0.25, t) * (1 - ss(0.6, 0.95, t));
      const att = mk({
        lean: 25 * crouch + (-10) * ss(0.6, 0.95, t), sp: 20 * crouch, hp: 0, hy: 0, twist: 0, st: 0,
        las: 110 * Math.min(1, crouch + u), ras: 110 * Math.min(1, crouch + u), lao: 10, rao: 10, lae: 30, rae: 30,
        lls: 70 * crouch, rls: 70 * crouch, llk: 110 * crouch, rlk: 110 * crouch, llo: 14, rlo: 14
      });
      const vic = {
        fwdOff: 0.85 * Math.cos(alpha), H: 0.95 + 1.15 * Math.sin(alpha),
        yaw: a0 + Math.PI, leanDeg: alpha * 180 / Math.PI,
        pose: mk({
          lean: alpha * 180 / Math.PI, twist: 0, st: 0, sp: 0, hp: 0, hy: 0,
          las: 150, ras: 150, lao: 30, rao: 30, lae: 30, rae: 30, lls: 20, rls: 20, llk: 20, rlk: 20
        })
      };
      return { att: { pose: att, yaw: a0 }, vic };
    }
  };


  // 寄り切り: 相手を抱えてそのまま押し込む(場外へ押し出せる)
  THROWS.yorikiri = {
    dur: 1.7, release: 1.45, dmg: 26,
    eval(t, a0) {
      const adv = 3.2 * ss(0.25, 1.35, t);
      const crouch = ss(0, 0.25, t);
      const step = Math.sin(t * 16);
      const att = mk({
        lean: 28 * crouch, sp: 18 * crouch, hp: -10, hy: 0, twist: 0, st: 0,
        las: 62, ras: 62, lao: 14, rao: 14, lae: 30, rae: 30,
        lls: 38 + 14 * step, rls: 38 - 14 * step, llk: 62 + 10 * Math.max(0, step), rlk: 62 + 10 * Math.max(0, -step), llo: 18, rlo: 18
      });
      const vic = {
        fwdOff: 0.62, H: 1.12, yaw: a0 + Math.PI,
        pose: mk({
          lean: -22, sp: -6, hp: -20, hy: 0, twist: 0, st: 0,
          las: 70, ras: 70, lao: 40, rao: 40, lae: 50, rae: 50,
          lls: 12 + 12 * step, rls: 12 - 12 * step, llk: 20, rlk: 20
        })
      };
      return { att: { pose: att, yaw: a0, adv }, vic };
    }
  };

  // 小手返し: 手首を極めて相手を宙で一回転させ、背中から落とす
  THROWS.kote = {
    dur: 1.2, release: 0.95, dmg: 26,
    eval(t, a0) {
      const alpha = Math.PI * 2 * ss(0.15, 0.85, t);
      const th = -Math.PI / 2 + alpha;
      const att = mk({
        lean: 8 + 6 * Math.sin(alpha / 2), twist: 20 - 40 * ss(0.15, 0.85, t), sp: 6, hy: 0, st: 0,
        las: 80, ras: 70, lao: 10, rao: 10, lae: 25, rae: 30, lls: -14, rls: 24, llk: 22, rlk: 30
      });
      const vic = {
        fwdOff: 0.8 + 0.45 * Math.cos(th), H: 1.35 + 0.45 * Math.sin(th), yaw: a0 + Math.PI,
        pose: mk({ lean: alpha * 180 / Math.PI, twist: 0, st: 0, sp: 0, hp: 0, hy: 0, las: 120, ras: 120, lao: 30, rao: 30, lae: 20, rae: 20, lls: 10, rls: 10, llk: 30, rlk: 30 })
      };
      return { att: { pose: att, yaw: a0 }, vic };
    }
  };

  BF.moves = { M, ANIM, POSE, THROWS, sample, KEYS };
})(window.BF = window.BF || {});

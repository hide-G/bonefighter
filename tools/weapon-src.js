// 武器キャラの技の元データ。w = 「武器をこの位置・向きに」(座標は tools/weapon-gen.js の説明を参照)。
// node tools/weapon-gen.js で js/moves-weapon.js を生成する。
const CROUCH = { lls: 75, llo: 12, llk: 125, rls: 85, rlo: 10, rlk: 130, lean: 18, sp: 15, hp: -12 };
const STEP = { rls: 36, rlk: 32, lls: -26, llk: 28 };            // 右足を踏み込む
const hit = (t0, t1, dmg, lvl, adv, badv, kb, x) => Object.assign({ t0, t1, b: 'weapon', r: 0.14, from: 0.5, to: 1, dmg, lvl, adv, badv, kb }, x || {});

// ---------- 剣道(竹刀 1.15m) ----------
const kendo = {
  poses: {
    stand: { p: {}, w: { g: [0, 1.02, 0.3], yaw: 0, pitch: 8 } },
    guard: { p: { lean: 8 }, w: { g: [0, 1.12, 0.26], yaw: 0, pitch: 40 } },
    crouch: { p: CROUCH, w: { g: [0, 0.78, 0.3], yaw: 0, pitch: 10 } },
    crouchGuard: { p: CROUCH, w: { g: [0, 0.9, 0.28], yaw: 0, pitch: 35 } },
    win: { p: { lean: -3, twist: 0, st: 0, hy: 0, sp: 0, lls: 0, llk: 0, rls: 0, rlk: 0, llo: 8, rlo: 8 }, w: { g: [0, 1.55, 0.12], yaw: 0, pitch: 82 } }
  },
  moves: {}
};
const KM = kendo.moves;
const kote = [
  { t: 0.06, p: { lean: 6 }, w: { g: [0, 1.3, 0.2], yaw: 0, pitch: 38 } },
  { t: 0.11, p: Object.assign({ lean: 14, fz: 0.1, twist: 8 }, STEP), w: { g: [0, 1.12, 0.42], yaw: 0, pitch: -4 }, e: 'o' },
  { t: 0.22, p: Object.assign({ lean: 14, fz: 0.1, twist: 8 }, STEP), w: { g: [0, 1.12, 0.42], yaw: 0, pitch: -4 } }
];
KM.k_kote = { name: '小手', cmd: '小手', dur: 0.42, trackT: 0.1, lunge: { t0: 0.06, t1: 0.16, d: 0.35 }, keys: kote, hits: [hit(0.1, 0.17, 6, 'm', 0.07, -0.12, 0.3)] };
const menKeys = [
  { t: 0.14, p: { lean: 2, fz: -0.02, lls: -16, llk: 16, rls: 20, rlk: 20 }, w: { g: [0, 1.78, 0.05], yaw: 0, pitch: 62 } },
  { t: 0.26, p: Object.assign({ lean: 20, fz: 0.16 }, STEP, { rls: 40 }), w: { g: [0, 1.4, 0.5], yaw: 0, pitch: -12 }, e: 'o' },
  { t: 0.42, p: Object.assign({ lean: 20, fz: 0.16 }, STEP, { rls: 40 }), w: { g: [0, 1.4, 0.5], yaw: 0, pitch: -12 } }
];
KM.k_men = { name: '面', cmd: '面', dur: 0.62, trackT: 0.12, lunge: { t0: 0.16, t1: 0.28, d: 0.55 }, keys: menKeys, hits: [hit(0.2, 0.32, 12, 'h', 0.12, -0.28, 0.5)] };
KM.k_hikimen = { base: 'k_men', name: '引き面', cmd: '引き面', lunge: { t0: 0.16, t1: 0.28, d: -0.5 }, hits: [hit(0.2, 0.32, 9, 'h', 0.06, -0.22, 0.5)] };
KM.k_do = { name: '胴', cmd: '胴', dur: 0.55, trackT: 0.1, lunge: { t0: 0.12, t1: 0.24, d: 0.4 },
  keys: [
    { t: 0.12, p: { lean: 6, twist: 44, st: 20, rls: 24, rlk: 24, lls: -18, llk: 20 }, w: { g: [0.22, 1.1, 0.12], yaw: 78, pitch: 2 } },
    { t: 0.24, p: Object.assign({ lean: 14, twist: -22, st: -16, fz: 0.1 }, STEP), w: { g: [-0.02, 1.08, 0.4], yaw: -32, pitch: 0 }, e: 'o' },
    { t: 0.36, p: Object.assign({ lean: 14, twist: -22, st: -16, fz: 0.1 }, STEP), w: { g: [-0.02, 1.08, 0.4], yaw: -32, pitch: 0 } }
  ], hits: [hit(0.17, 0.29, 9, 'm', 0.1, -0.18, 0.5)] };
KM.k_tsuki = { name: '突き', cmd: '突き', dur: 0.5, trackT: 0.1, lunge: { t0: 0.1, t1: 0.22, d: 0.6 },
  keys: [
    { t: 0.1, p: { lean: 4, fz: -0.03 }, w: { g: [0, 1.22, 0.08], yaw: 0, pitch: 6 } },
    { t: 0.2, p: Object.assign({ lean: 18, fz: 0.16 }, STEP), w: { g: [0, 1.3, 0.52], yaw: 0, pitch: 3 }, e: 'o' },
    { t: 0.3, p: Object.assign({ lean: 18, fz: 0.16 }, STEP), w: { g: [0, 1.3, 0.52], yaw: 0, pitch: 3 } }
  ], hits: [hit(0.16, 0.26, 8, 'h', 0.1, -0.2, 0.7, { from: 0.7 })] };
KM.k_kotemen = { name: '小手面', cmd: '小手面', dur: 1.0, trackT: 0.1, lunge: { t0: 0.28, t1: 0.4, d: 0.5 },
  keys: [
    kote[0], kote[1],
    { t: 0.2, p: { lean: 6, fz: 0.08, lls: -18, llk: 18, rls: 24, rlk: 24 }, w: { g: [0, 1.78, 0.1], yaw: 0, pitch: 62 } },
    { t: 0.32, p: Object.assign({ lean: 22, fz: 0.22 }, STEP, { rls: 42 }), w: { g: [0, 1.4, 0.55], yaw: 0, pitch: -12 }, e: 'o' },
    { t: 0.55, p: Object.assign({ lean: 22, fz: 0.22 }, STEP, { rls: 42 }), w: { g: [0, 1.4, 0.55], yaw: 0, pitch: -12 } }
  ], hits: [hit(0.1, 0.16, 5, 'm', 0.1, -0.1, 0.2), hit(0.28, 0.4, 10, 'h', 0.12, -0.25, 0.6)] };
KM.k_menIppon = { name: '面一本', cmd: '必殺', special: true, dur: 0.95, trackT: 0.1, lunge: { t0: 0.32, t1: 0.44, d: 0.8 },
  keys: [
    { t: 0.26, p: { lean: -8, fz: -0.05, lls: -18, llk: 20, rls: 22, rlk: 22 }, w: { g: [0, 1.95, -0.1], yaw: 0, pitch: 75 } },
    { t: 0.38, p: Object.assign({ lean: 28, fz: 0.28 }, STEP, { rls: 44, rlk: 40, lls: -30, llk: 34 }), w: { g: [0, 1.42, 0.62], yaw: 0, pitch: -14 }, e: 'o' },
    { t: 0.6, p: Object.assign({ lean: 28, fz: 0.28 }, STEP, { rls: 44, rlk: 40, lls: -30, llk: 34 }), w: { g: [0, 1.42, 0.62], yaw: 0, pitch: -14 } }
  ], hits: [hit(0.34, 0.48, 22, 'h', 0.3, -0.45, 1.8, { type: 'kd', kr: 4.5 })] };

// ---------- 薙刀(1.9m) ----------
const naginata = {
  poses: {
    stand: { p: {}, w: { g: [0.06, 0.98, 0.1], yaw: 0, pitch: 25 } },
    guard: { p: { lean: 10 }, w: { g: [0.05, 1.1, 0.08], yaw: 0, pitch: 55 } },
    crouch: { p: CROUCH, w: { g: [0.06, 0.75, 0.12], yaw: 0, pitch: 22 } },
    crouchGuard: { p: CROUCH, w: { g: [0.05, 0.88, 0.1], yaw: 0, pitch: 50 } },
    win: { p: { lean: -3, twist: 0, st: 0, hy: 0, sp: 0, lls: 0, llk: 0, rls: 0, rlk: 0, llo: 8, rlo: 8 }, w: { g: [0, 1.5, 0.1], yaw: 0, pitch: 85 } }
  },
  moves: {}
};
const NM = naginata.moves;
NM.n_tsuki = { name: '突き', cmd: '突き', dur: 0.52, trackT: 0.1, lunge: { t0: 0.1, t1: 0.22, d: 0.5 },
  keys: [
    { t: 0.1, p: { lean: 4, fz: -0.04 }, w: { g: [0.05, 1.0, -0.05], yaw: 0, pitch: 14 } },
    { t: 0.2, p: Object.assign({ lean: 16, fz: 0.14 }, STEP), w: { g: [0, 1.1, 0.42], yaw: 0, pitch: 6 }, e: 'o' },
    { t: 0.3, p: Object.assign({ lean: 16, fz: 0.14 }, STEP), w: { g: [0, 1.1, 0.42], yaw: 0, pitch: 6 } }
  ], hits: [hit(0.15, 0.26, 7, 'm', 0.08, -0.15, 0.6, { from: 0.6 })] };
NM.n_men = { name: '面', cmd: '面', dur: 0.75, trackT: 0.14, lunge: { t0: 0.2, t1: 0.34, d: 0.55 },
  keys: [
    { t: 0.16, p: { lean: 0, fz: -0.03, lls: -16, llk: 16, rls: 20, rlk: 20 }, w: { g: [0, 1.72, -0.1], yaw: 0, pitch: 52 } },
    { t: 0.3, p: Object.assign({ lean: 22, fz: 0.18 }, STEP), w: { g: [0, 1.45, 0.4], yaw: 0, pitch: -18 }, e: 'o' },
    { t: 0.5, p: Object.assign({ lean: 22, fz: 0.18 }, STEP), w: { g: [0, 1.45, 0.4], yaw: 0, pitch: -18 } }
  ], hits: [hit(0.24, 0.38, 13, 'h', 0.12, -0.3, 0.6, { from: 0.55 })] };
NM.n_ishizuki = { name: '石突き', cmd: '石突き', dur: 0.42, trackT: 0.1, lunge: { t0: 0.1, t1: 0.2, d: 0.45 },
  keys: [
    { t: 0.1, p: { lean: 6, twist: -20 }, w: { g: [0.05, 1.05, 0.15], yaw: 180, pitch: 0 } },
    { t: 0.18, p: Object.assign({ lean: 16, fz: 0.12 }, STEP), w: { g: [0, 1.08, 0.5], yaw: 180, pitch: 0 }, e: 'o' },
    { t: 0.28, p: Object.assign({ lean: 16, fz: 0.12 }, STEP), w: { g: [0, 1.08, 0.5], yaw: 180, pitch: 0 } }
  ], hits: [hit(0.14, 0.24, 5, 'm', 0.1, -0.1, 0.4, { from: -0.1, to: 0.0, r: 0.15 })] };
NM.n_sune = { name: '脛', cmd: '脛', dur: 0.6, trackT: 0.1, lunge: { t0: 0.08, t1: 0.22, d: 0.75 },
  keys: [
    { t: 0.1, p: Object.assign({}, CROUCH, { lean: 20, twist: 30 }), w: { g: [0.2, 0.6, 0.1], yaw: 70, pitch: -6 } },
    { t: 0.22, p: Object.assign({}, CROUCH, { lean: 24, twist: -25, fz: 0.1 }), w: { g: [0, 0.52, 0.35], yaw: -30, pitch: -12 }, e: 'o' },
    { t: 0.34, p: Object.assign({}, CROUCH, { lean: 24, twist: -25, fz: 0.1 }), w: { g: [0, 0.52, 0.35], yaw: -30, pitch: -12 } }
  ], hits: [hit(0.12, 0.26, 7, 'l', 0.08, -0.2, 0.5, { from: 0.45 })] };
NM.n_barai = { name: '払い', cmd: '払い', dur: 0.5, trackT: 0.1, lunge: { t0: 0.1, t1: 0.22, d: 0.35 },
  keys: [
    { t: 0.1, p: { twist: -30, st: -16, lean: 6 }, w: { g: [-0.1, 1.0, 0.1], yaw: -70, pitch: 0 } },
    { t: 0.2, p: Object.assign({ twist: 34, st: 24, lean: 14, fz: 0.1 }, STEP), w: { g: [0.05, 1.0, 0.35], yaw: 40, pitch: -2 }, e: 'o' },
    { t: 0.3, p: Object.assign({ twist: 34, st: 24, lean: 14, fz: 0.1 }, STEP), w: { g: [0.05, 1.0, 0.35], yaw: 40, pitch: -2 } }
  ], hits: [hit(0.11, 0.22, 7, 'm', 0.08, -0.15, 0.6, { from: 0.4 })] };
NM.n_nagiharai = { name: '薙ぎ払い', cmd: '薙ぎ払い', dur: 0.85, trackT: 0.1, lunge: { t0: 0.2, t1: 0.36, d: 1.0 },
  keys: [
    { t: 0.24, p: { twist: -60, st: -30, lean: 6, fz: -0.04 }, w: { g: [-0.12, 1.0, 0.0], yaw: -80, pitch: 4 } },
    { t: 0.38, p: Object.assign({ twist: 50, st: 30, lean: 20, fz: 0.2 }, STEP), w: { g: [0.06, 0.98, 0.35], yaw: 50, pitch: -4 }, e: 'o' },
    { t: 0.55, p: Object.assign({ twist: 50, st: 30, lean: 20, fz: 0.2 }, STEP), w: { g: [0.06, 0.98, 0.35], yaw: 50, pitch: -4 } }
  ], hits: [hit(0.25, 0.41, 13, 'm', 0.2, -0.4, 1.8, { type: 'kd', kr: 4.5, from: 0.4 })] };
const spinLegs = { lean: 8, rls: 30, rlk: 30, lls: -22, llk: 26 };
NM.n_kaiten = { name: '回転', cmd: '回転', dur: 0.85, trackT: 0.08, lunge: { t0: 0.14, t1: 0.3, d: 0.5 },
  keys: [
    { t: 0.1, p: Object.assign({ twist: -50, st: -20 }, spinLegs), solveAs: { twist: 0, st: 0 }, w: { g: [0.0, 1.05, 0.2], yaw: -90, pitch: 0 } },
    { t: 0.62, p: Object.assign({ twist: 742, st: -20 }, spinLegs), solveAs: { twist: 0, st: 0 }, w: { g: [0.0, 1.05, 0.2], yaw: -90, pitch: 0 }, e: 'l' }
  ], hits: [hit(0.16, 0.25, 7, 'm', 0.1, -0.15, 0.6), hit(0.38, 0.47, 8, 'm', 0.1, -0.2, 1.2, { type: 'kd', kr: 4.5 })] };
NM.n_senpu = { name: '旋風', cmd: '必殺', special: true, dur: 1.2, trackT: 0.08, lunge: { t0: 0.16, t1: 0.7, d: 0.7 },
  keys: [
    { t: 0.12, p: Object.assign({ twist: -50, st: -20 }, spinLegs), solveAs: { twist: 0, st: 0 }, w: { g: [0.0, 1.05, 0.2], yaw: -90, pitch: -4 } },
    { t: 0.85, p: Object.assign({ twist: 1102, st: -20 }, spinLegs), solveAs: { twist: 0, st: 0 }, w: { g: [0.0, 1.05, 0.2], yaw: -90, pitch: -4 }, e: 'l' }
  ], hits: [hit(0.17, 0.26, 7, 'm', 0.05, -0.1, 0.4), hit(0.4, 0.49, 7, 'm', 0.05, -0.1, 0.4), hit(0.63, 0.72, 12, 'm', 0.3, -0.4, 1.8, { type: 'kd', kr: 4.5 })] };

module.exports = { kendo, naginata };

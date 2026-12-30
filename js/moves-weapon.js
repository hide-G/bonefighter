// 自動生成: tools/weapon-gen.js (元データ tools/weapon-src.js)。直接編集しない。
// 武器キャラの技。腕の角度は「武器をこの位置・向きに」から求めた値。
(function (BF) {
  'use strict';
  const { mk } = BF.rig;
  const M = BF.moves.M;
  const K = (t, p, e) => ({ t, p: mk(p), e: e || 'io' });
  const A = (dur, keys) => ({ dur, keys });
  M.k_kote = Object.assign({name:"小手",cmd:"小手",dur:0.42,trackT:0.1,lunge:{t0:0.06,t1:0.16,d:0.35},weaponMove:true,hits:[{t0:0.1,t1:0.17,b:"weapon",r:0.14,from:0.5,to:1,dmg:6,lvl:"m",adv:0.07,badv:-0.12,kb:0.3}]}, {
    anim: A(0.42, [
      K(0.06, { twist: 14, sp: 4, st: 0, hp: -2, las: -8.6, lao: -50.3, lae: 107.7, ras: 40.7, rao: -36.8, rae: 88.6, lls: -14, llo: 8, llk: 18, rlo: 6, rlk: 20 }),
      K(0.11, { lean: 14, twist: 8, sp: 4, st: 0, hp: -2, fz: 0.1, las: 10.9, lao: -37, lae: 109.1, ras: 60.3, rao: -26.1, rae: 38.3, lls: -26, llo: 8, llk: 28, rls: 36, rlo: 6, rlk: 32 }, 'o'),
      K(0.22, { lean: 14, twist: 8, sp: 4, st: 0, hp: -2, fz: 0.1, las: 10.9, lao: -37, lae: 109.1, ras: 60.3, rao: -26.1, rae: 38.3, lls: -26, llo: 8, llk: 28, rls: 36, rlo: 6, rlk: 32 }),
      K(0.42, { lean: 4, twist: 14, sp: 4, st: 0, hp: -2, las: -1.3, lao: -34.8, lae: 84.1, ras: 47.2, rao: -16.1, rae: 32.6, lls: -14, llo: 8, llk: 18, rlo: 6, rlk: 20 })
    ])
  });
  M.k_men = Object.assign({name:"面",cmd:"面",dur:0.62,trackT:0.12,lunge:{t0:0.16,t1:0.28,d:0.55},weaponMove:true,hits:[{t0:0.2,t1:0.32,b:"weapon",r:0.14,from:0.5,to:1,dmg:12,lvl:"h",adv:0.12,badv:-0.28,kb:0.5}]}, {
    anim: A(0.62, [
      K(0.14, { lean: 2, twist: 14, sp: 4, st: 0, hp: -2, las: 129.7, lao: -45.5, lae: 87.1, ras: 155.8, rao: -17.8, rae: 36.8, lls: -16, llo: 8, llk: 16, rls: 20, rlo: 6, rlk: 20 }),
      K(0.26, { lean: 20, twist: 14, sp: 4, st: 0, hp: -2, fz: 0.2, las: 59.3, lao: -50.4, lae: 127.1, ras: 75.2, rao: -35.5, rae: 71.5, lls: -26, llo: 8, llk: 28, rls: 40, rlo: 6, rlk: 32 }, 'o'),
      K(0.42, { lean: 20, twist: 14, sp: 4, st: 0, hp: -2, fz: 0.2, las: 59.3, lao: -50.4, lae: 127.1, ras: 75.2, rao: -35.5, rae: 71.5, lls: -26, llo: 8, llk: 28, rls: 40, rlo: 6, rlk: 32 }),
      K(0.62, { lean: 4, twist: 14, sp: 4, st: 0, hp: -2, las: -1.3, lao: -34.8, lae: 84.1, ras: 47.2, rao: -16.1, rae: 32.6, lls: -14, llo: 8, llk: 18, rlo: 6, rlk: 20 })
    ])
  });
  M.k_hikimen = Object.assign({name:"引き面",cmd:"引き面",dur:0.62,trackT:0.12,lunge:{t0:0.16,t1:0.28,d:-0.5},weaponMove:true,hits:[{t0:0.2,t1:0.32,b:"weapon",r:0.14,from:0.5,to:1,dmg:9,lvl:"h",adv:0.06,badv:-0.22,kb:0.5}]}, {
    anim: A(0.62, [
      K(0.14, { lean: 2, twist: 14, sp: 4, st: 0, hp: -2, las: 129.7, lao: -45.5, lae: 87.1, ras: 155.8, rao: -17.8, rae: 36.8, lls: -16, llo: 8, llk: 16, rls: 20, rlo: 6, rlk: 20 }),
      K(0.26, { lean: 20, twist: 14, sp: 4, st: 0, hp: -2, fz: 0.2, las: 59.3, lao: -50.4, lae: 127.1, ras: 75.2, rao: -35.5, rae: 71.5, lls: -26, llo: 8, llk: 28, rls: 40, rlo: 6, rlk: 32 }, 'o'),
      K(0.42, { lean: 20, twist: 14, sp: 4, st: 0, hp: -2, fz: 0.2, las: 59.3, lao: -50.4, lae: 127.1, ras: 75.2, rao: -35.5, rae: 71.5, lls: -26, llo: 8, llk: 28, rls: 40, rlo: 6, rlk: 32 }),
      K(0.62, { lean: 4, twist: 14, sp: 4, st: 0, hp: -2, las: -1.3, lao: -34.8, lae: 84.1, ras: 47.2, rao: -16.1, rae: 32.6, lls: -14, llo: 8, llk: 18, rlo: 6, rlk: 20 })
    ])
  });
  M.k_do = Object.assign({name:"胴",cmd:"胴",dur:0.55,trackT:0.1,lunge:{t0:0.12,t1:0.24,d:0.4},weaponMove:true,hits:[{t0:0.17,t1:0.29,b:"weapon",r:0.14,from:0.5,to:1,dmg:9,lvl:"m",adv:0.1,badv:-0.18,kb:0.5}]}, {
    anim: A(0.55, [
      K(0.12, { twist: 44, sp: 4, st: 20, hp: -2, las: 71.7, lao: -51.1, lae: -0.8, ras: 56, rao: -4.6, rae: 44.7, llo: 8, llk: 20, rls: 24, rlo: 6, rlk: 24 }),
      K(0.24, { lean: 14, twist: -22, sp: 4, st: -16, hp: -2, fz: 0.1, las: -18.7, lao: -31.1, lae: 107, ras: 37.9, rao: -38.9, rae: 40.1, lls: -26, llo: 8, llk: 28, rls: 36, rlo: 6, rlk: 32 }, 'o'),
      K(0.36, { lean: 14, twist: -22, sp: 4, st: -16, hp: -2, fz: 0.1, las: -18.7, lao: -31.1, lae: 107, ras: 37.9, rao: -38.9, rae: 40.1, lls: -26, llo: 8, llk: 28, rls: 36, rlo: 6, rlk: 32 }),
      K(0.55, { lean: 4, twist: 14, sp: 4, st: 0, hp: -2, las: -1.3, lao: -34.8, lae: 84.1, ras: 47.2, rao: -16.1, rae: 32.6, lls: -14, llo: 8, llk: 18, rlo: 6, rlk: 20 })
    ])
  });
  M.k_tsuki = Object.assign({name:"突き",cmd:"突き",dur:0.5,trackT:0.1,lunge:{t0:0.1,t1:0.22,d:0.6},weaponMove:true,hits:[{t0:0.16,t1:0.26,b:"weapon",r:0.14,from:0.7,to:1,dmg:8,lvl:"h",adv:0.1,badv:-0.2,kb:0.7}]}, {
    anim: A(0.5, [
      K(0.1, { lean: 4, twist: 14, sp: 4, st: 0, hp: -2, las: 10, lao: -25.3, lae: 150.8, ras: 40.6, rao: -50.3, rae: 75.7, lls: -14, llo: 8, llk: 18, rlo: 6, rlk: 20 }),
      K(0.2, { lean: 18, twist: 14, sp: 4, st: 0, hp: -2, fz: 0.2, las: 14.8, lao: -51.1, lae: 57.6, ras: 43, rao: -1.9, rae: 70.5, lls: -26, llo: 8, llk: 28, rls: 36, rlo: 6, rlk: 32 }, 'o'),
      K(0.3, { lean: 18, twist: 14, sp: 4, st: 0, hp: -2, fz: 0.2, las: 14.8, lao: -51.1, lae: 57.6, ras: 43, rao: -1.9, rae: 70.5, lls: -26, llo: 8, llk: 28, rls: 36, rlo: 6, rlk: 32 }),
      K(0.5, { lean: 4, twist: 14, sp: 4, st: 0, hp: -2, las: -1.3, lao: -34.8, lae: 84.1, ras: 47.2, rao: -16.1, rae: 32.6, lls: -14, llo: 8, llk: 18, rlo: 6, rlk: 20 })
    ])
  });
  M.k_kotemen = Object.assign({name:"小手面",cmd:"小手面",dur:1,trackT:0.1,lunge:{t0:0.28,t1:0.4,d:0.5},weaponMove:true,hits:[{t0:0.1,t1:0.16,b:"weapon",r:0.14,from:0.5,to:1,dmg:5,lvl:"m",adv:0.1,badv:-0.1,kb:0.2},{t0:0.28,t1:0.4,b:"weapon",r:0.14,from:0.5,to:1,dmg:10,lvl:"h",adv:0.12,badv:-0.25,kb:0.6}]}, {
    anim: A(1, [
      K(0.06, { twist: 14, sp: 4, st: 0, hp: -2, las: -8.6, lao: -50.3, lae: 107.7, ras: 40.7, rao: -36.8, rae: 88.6, lls: -14, llo: 8, llk: 18, rlo: 6, rlk: 20 }),
      K(0.11, { lean: 14, twist: 8, sp: 4, st: 0, hp: -2, fz: 0.1, las: 10.9, lao: -37, lae: 109.1, ras: 60.3, rao: -26.1, rae: 38.3, lls: -26, llo: 8, llk: 28, rls: 36, rlo: 6, rlk: 32 }, 'o'),
      K(0.2, { twist: 14, sp: 4, st: 0, hp: -2, fz: 0.1, las: 137.1, lao: -46.9, lae: 91.6, ras: 164.7, rao: -18.7, rae: 35.4, llo: 8, llk: 18, rls: 24, rlo: 6, rlk: 24 }),
      K(0.32, { lean: 22, twist: 14, sp: 4, st: 0, hp: -2, fz: 0.2, las: 63.5, lao: -50.3, lae: 132, ras: 74.8, rao: -39.8, rae: 75.4, lls: -26, llo: 8, llk: 28, rls: 42, rlo: 6, rlk: 32 }, 'o'),
      K(0.55, { lean: 22, twist: 14, sp: 4, st: 0, hp: -2, fz: 0.2, las: 63.5, lao: -50.3, lae: 132, ras: 74.8, rao: -39.8, rae: 75.4, lls: -26, llo: 8, llk: 28, rls: 42, rlo: 6, rlk: 32 }),
      K(1, { lean: 4, twist: 14, sp: 4, st: 0, hp: -2, las: -1.3, lao: -34.8, lae: 84.1, ras: 47.2, rao: -16.1, rae: 32.6, lls: -14, llo: 8, llk: 18, rlo: 6, rlk: 20 })
    ])
  });
  M.k_menIppon = Object.assign({name:"面一本",cmd:"必殺",special:true,dur:0.95,trackT:0.1,lunge:{t0:0.32,t1:0.44,d:0.8},weaponMove:true,hits:[{t0:0.34,t1:0.48,b:"weapon",r:0.14,from:0.5,to:1,dmg:22,lvl:"h",adv:0.3,badv:-0.45,kb:1.8,type:"kd",kr:4.5}]}, {
    anim: A(0.95, [
      K(0.26, { lean: -8, twist: 14, sp: 4, st: 0, hp: -2, fz: 0, las: 123.9, lao: -31.7, lae: 69.1, ras: 155.9, rao: -19.1, rae: 14.3, llo: 8, llk: 20, rlo: 6 }),
      K(0.38, { lean: 28, twist: 14, sp: 4, st: 0, hp: -2, fz: 0.3, las: 111.3, lao: -50.9, lae: 105.1, ras: 100.9, rao: -28.1, rae: 82.3, lls: -30, llo: 8, llk: 34, rls: 44, rlo: 6, rlk: 40 }, 'o'),
      K(0.6, { lean: 28, twist: 14, sp: 4, st: 0, hp: -2, fz: 0.3, las: 111.3, lao: -50.9, lae: 105.1, ras: 100.9, rao: -28.1, rae: 82.3, lls: -30, llo: 8, llk: 34, rls: 44, rlo: 6, rlk: 40 }),
      K(0.95, { lean: 4, twist: 14, sp: 4, st: 0, hp: -2, las: -1.3, lao: -34.8, lae: 84.1, ras: 47.2, rao: -16.1, rae: 32.6, lls: -14, llo: 8, llk: 18, rlo: 6, rlk: 20 })
    ])
  });
  M.n_tsuki = Object.assign({name:"突き",cmd:"突き",dur:0.52,trackT:0.1,lunge:{t0:0.1,t1:0.22,d:0.5},weaponMove:true,hits:[{t0:0.15,t1:0.26,b:"weapon",r:0.14,from:0.6,to:1,dmg:7,lvl:"m",adv:0.08,badv:-0.15,kb:0.6}]}, {
    anim: A(0.52, [
      K(0.1, { lean: 4, twist: 24, st: 0, hp: -3, hy: -20, las: 300.9, lao: -31.4, lae: 96.2, ras: 31, rao: -1.2, rae: 77.9, llk: 20, rls: 24 }),
      K(0.2, { lean: 16, twist: 24, st: 0, hp: -3, hy: -20, fz: 0.1, las: -21.4, lao: -50.7, lae: 102.4, ras: 80, rao: 4.3, rae: 13.9, lls: -26, llk: 28, rls: 36, rlk: 32 }, 'o'),
      K(0.3, { lean: 16, twist: 24, st: 0, hp: -3, hy: -20, fz: 0.1, las: -21.4, lao: -50.7, lae: 102.4, ras: 80, rao: 4.3, rae: 13.9, lls: -26, llk: 28, rls: 36, rlk: 32 }),
      K(0.52, { twist: 24, st: 0, hp: -3, hy: -20, las: 5.6, lao: -24.1, lae: 16.4, ras: 51.7, rao: 6, rae: 40.8, llk: 20, rls: 24 })
    ])
  });
  M.n_men = Object.assign({name:"面",cmd:"面",dur:0.75,trackT:0.14,lunge:{t0:0.2,t1:0.34,d:0.55},weaponMove:true,hits:[{t0:0.24,t1:0.38,b:"weapon",r:0.14,from:0.55,to:1,dmg:13,lvl:"h",adv:0.12,badv:-0.3,kb:0.6}]}, {
    anim: A(0.75, [
      K(0.16, { lean: 0, twist: 24, st: 0, hp: -3, hy: -20, las: 131.7, lao: -50.8, lae: 123, ras: 164.5, rao: -15.8, rae: 18.2, lls: -16, llk: 16, rls: 20, rlk: 20 }),
      K(0.3, { lean: 22, twist: 24, st: 0, hp: -3, hy: -20, fz: 0.2, las: 118, lao: -50.4, lae: 119.2, ras: 101.3, rao: 2, rae: 43.3, lls: -26, llk: 28, rls: 36, rlk: 32 }, 'o'),
      K(0.5, { lean: 22, twist: 24, st: 0, hp: -3, hy: -20, fz: 0.2, las: 118, lao: -50.4, lae: 119.2, ras: 101.3, rao: 2, rae: 43.3, lls: -26, llk: 28, rls: 36, rlk: 32 }),
      K(0.75, { twist: 24, st: 0, hp: -3, hy: -20, las: 5.6, lao: -24.1, lae: 16.4, ras: 51.7, rao: 6, rae: 40.8, llk: 20, rls: 24 })
    ])
  });
  M.n_ishizuki = Object.assign({name:"石突き",cmd:"石突き",dur:0.42,trackT:0.1,lunge:{t0:0.1,t1:0.2,d:0.45},weaponMove:true,hits:[{t0:0.14,t1:0.24,b:"weapon",r:0.15,from:-0.1,to:0,dmg:5,lvl:"m",adv:0.1,badv:-0.1,kb:0.4}]}, {
    anim: A(0.42, [
      K(0.1, { twist: -20, st: 0, hp: -3, hy: -20, las: -8.4, lao: -46.8, lae: 74.2, ras: -67.7, rao: 3.4, rae: 80.4, llk: 20, rls: 24 }),
      K(0.18, { lean: 16, twist: 24, st: 0, hp: -3, hy: -20, fz: 0.1, las: 21.3, lao: -44.9, lae: 43.8, ras: -49.9, rao: -29.6, rae: 52.6, lls: -26, llk: 28, rls: 36, rlk: 32 }, 'o'),
      K(0.28, { lean: 16, twist: 24, st: 0, hp: -3, hy: -20, fz: 0.1, las: 21.3, lao: -44.9, lae: 43.8, ras: -49.9, rao: -29.6, rae: 52.6, lls: -26, llk: 28, rls: 36, rlk: 32 }),
      K(0.42, { twist: 24, st: 0, hp: -3, hy: -20, las: 5.6, lao: -24.1, lae: 16.4, ras: 51.7, rao: 6, rae: 40.8, llk: 20, rls: 24 })
    ])
  });
  M.n_sune = Object.assign({name:"脛",cmd:"脛",dur:0.6,trackT:0.1,lunge:{t0:0.08,t1:0.22,d:0.75},weaponMove:true,hits:[{t0:0.12,t1:0.26,b:"weapon",r:0.14,from:0.45,to:1,dmg:7,lvl:"l",adv:0.08,badv:-0.2,kb:0.5}]}, {
    anim: A(0.6, [
      K(0.1, { lean: 20, twist: 30, sp: 15, st: 0, hp: -12, hy: -20, las: -41.8, lao: -50.8, lae: 102.2, ras: 44.4, rao: -47.2, rae: 22.4, lls: 75, llo: 12, llk: 125, rls: 85, rlo: 10, rlk: 130 }),
      K(0.22, { lean: 24, twist: -25, sp: 15, st: 0, hp: -12, hy: -20, fz: 0.1, las: -38.6, lao: -43.4, lae: 107.6, ras: 74.6, rao: -19.7, rae: 5.4, lls: 75, llo: 12, llk: 125, rls: 85, rlo: 10, rlk: 130 }, 'o'),
      K(0.34, { lean: 24, twist: -25, sp: 15, st: 0, hp: -12, hy: -20, fz: 0.1, las: -38.6, lao: -43.4, lae: 107.6, ras: 74.6, rao: -19.7, rae: 5.4, lls: 75, llo: 12, llk: 125, rls: 85, rlo: 10, rlk: 130 }),
      K(0.6, { twist: 24, st: 0, hp: -3, hy: -20, las: 5.6, lao: -24.1, lae: 16.4, ras: 51.7, rao: 6, rae: 40.8, llk: 20, rls: 24 })
    ])
  });
  M.n_barai = Object.assign({name:"払い",cmd:"払い",dur:0.5,trackT:0.1,lunge:{t0:0.1,t1:0.22,d:0.35},weaponMove:true,hits:[{t0:0.11,t1:0.22,b:"weapon",r:0.14,from:0.4,to:1,dmg:7,lvl:"m",adv:0.08,badv:-0.15,kb:0.6}]}, {
    anim: A(0.5, [
      K(0.1, { twist: -30, st: -16, hp: -3, hy: -20, las: -43.7, lao: -46.2, lae: 95.6, ras: 60.3, rao: 2.6, rae: 5.8, llk: 20, rls: 24 }),
      K(0.2, { lean: 14, twist: 34, st: 24, hp: -3, hy: -20, fz: 0.1, las: -33.2, lao: -51, lae: 85, ras: 64.6, rao: 5.7, rae: 12.5, lls: -26, llk: 28, rls: 36, rlk: 32 }, 'o'),
      K(0.3, { lean: 14, twist: 34, st: 24, hp: -3, hy: -20, fz: 0.1, las: -33.2, lao: -51, lae: 85, ras: 64.6, rao: 5.7, rae: 12.5, lls: -26, llk: 28, rls: 36, rlk: 32 }),
      K(0.5, { twist: 24, st: 0, hp: -3, hy: -20, las: 5.6, lao: -24.1, lae: 16.4, ras: 51.7, rao: 6, rae: 40.8, llk: 20, rls: 24 })
    ])
  });
  M.n_nagiharai = Object.assign({name:"薙ぎ払い",cmd:"薙ぎ払い",dur:0.85,trackT:0.1,lunge:{t0:0.2,t1:0.36,d:1},weaponMove:true,hits:[{t0:0.25,t1:0.41,b:"weapon",r:0.14,from:0.4,to:1,dmg:13,lvl:"m",adv:0.2,badv:-0.4,kb:1.8,type:"kd",kr:4.5}]}, {
    anim: A(0.85, [
      K(0.24, { twist: -60, st: -30, hp: -3, hy: -20, las: 293.7, lao: -50.3, lae: 121.5, ras: 64.2, rao: -32.7, rae: 8.9, llk: 20, rls: 24 }),
      K(0.38, { lean: 20, twist: 50, st: 30, hp: -3, hy: -20, fz: 0.2, las: -37.1, lao: -45.8, lae: 77.8, ras: 57.1, rao: 19, rae: 25.9, lls: -26, llk: 28, rls: 36, rlk: 32 }, 'o'),
      K(0.55, { lean: 20, twist: 50, st: 30, hp: -3, hy: -20, fz: 0.2, las: -37.1, lao: -45.8, lae: 77.8, ras: 57.1, rao: 19, rae: 25.9, lls: -26, llk: 28, rls: 36, rlk: 32 }),
      K(0.85, { twist: 24, st: 0, hp: -3, hy: -20, las: 5.6, lao: -24.1, lae: 16.4, ras: 51.7, rao: 6, rae: 40.8, llk: 20, rls: 24 })
    ])
  });
  M.n_kaiten = Object.assign({name:"回転",cmd:"回転",dur:0.85,trackT:0.08,lunge:{t0:0.14,t1:0.3,d:0.5},weaponMove:true,hits:[{t0:0.16,t1:0.25,b:"weapon",r:0.14,from:0.5,to:1,dmg:7,lvl:"m",adv:0.1,badv:-0.15,kb:0.6},{t0:0.38,t1:0.47,b:"weapon",r:0.14,from:0.5,to:1,dmg:8,lvl:"m",adv:0.1,badv:-0.2,kb:1.2,type:"kd",kr:4.5}]}, {
    anim: A(0.85, [
      K(0.1, { lean: 8, twist: -50, st: -20, hp: -3, hy: -20, las: -10.3, lao: -31.3, lae: 80.6, ras: 3.1, rao: 47.5, rae: 42.3, lls: -22, llk: 26, rls: 30, rlk: 30 }),
      K(0.62, { lean: 8, twist: 742, st: -20, hp: -3, hy: -20, las: -10.3, lao: -31.3, lae: 80.6, ras: 3.1, rao: 47.5, rae: 42.3, lls: -22, llk: 26, rls: 30, rlk: 30 }, 'l'),
      K(0.85, { twist: 24, st: 0, hp: -3, hy: -20, las: 5.6, lao: -24.1, lae: 16.4, ras: 51.7, rao: 6, rae: 40.8, llk: 20, rls: 24 })
    ])
  });
  M.n_senpu = Object.assign({name:"旋風",cmd:"必殺",special:true,dur:1.2,trackT:0.08,lunge:{t0:0.16,t1:0.7,d:0.7},weaponMove:true,hits:[{t0:0.17,t1:0.26,b:"weapon",r:0.14,from:0.5,to:1,dmg:7,lvl:"m",adv:0.05,badv:-0.1,kb:0.4},{t0:0.4,t1:0.49,b:"weapon",r:0.14,from:0.5,to:1,dmg:7,lvl:"m",adv:0.05,badv:-0.1,kb:0.4},{t0:0.63,t1:0.72,b:"weapon",r:0.14,from:0.5,to:1,dmg:12,lvl:"m",adv:0.3,badv:-0.4,kb:1.8,type:"kd",kr:4.5}]}, {
    anim: A(1.2, [
      K(0.12, { lean: 8, twist: -50, st: -20, hp: -3, hy: -20, las: -10.3, lao: -31.4, lae: 81.7, ras: 13, rao: 42.3, rae: 28, lls: -22, llk: 26, rls: 30, rlk: 30 }),
      K(0.85, { lean: 8, twist: 1102, st: -20, hp: -3, hy: -20, las: -10.3, lao: -31.4, lae: 81.7, ras: 13, rao: 42.3, rae: 28, lls: -22, llk: 26, rls: 30, rlk: 30 }, 'l'),
      K(1.2, { twist: 24, st: 0, hp: -3, hy: -20, las: 5.6, lao: -24.1, lae: 16.4, ras: 51.7, rao: 6, rae: 40.8, llk: 20, rls: 24 })
    ])
  });
  BF.weaponPoses = {"kendo":{"stand":{"las":-1.3,"lao":-34.8,"lae":84.1,"ras":47.2,"rao":-16.1,"rae":32.6},"guard":{"las":7.9,"lao":-38,"lae":54,"ras":28.1,"rao":-13.6,"rae":83},"crouch":{"las":-16.5,"lao":-50.3,"lae":100.3,"ras":29,"rao":-30.3,"rae":91.8},"crouchGuard":{"las":5.9,"lao":-51,"lae":86.7,"ras":44.9,"rao":-27.8,"rae":102.7},"win":{"las":50.4,"lao":-47.8,"lae":96.3,"ras":107.3,"rao":-25.9,"rae":52.7}},"naginata":{"stand":{"las":5.6,"lao":-24.1,"lae":16.4,"ras":51.7,"rao":6,"rae":40.8},"guard":{"las":-34.6,"lao":-38.1,"lae":97.7,"ras":73.6,"rao":-19.9,"rae":110.4},"crouch":{"las":-40.3,"lao":-38.2,"lae":99.5,"ras":58.6,"rao":2.6,"rae":100.6},"crouchGuard":{"las":-62,"lao":-38.3,"lae":143.9,"ras":121.2,"rao":-31,"rae":96.9},"win":{"las":26.6,"lao":-50.6,"lae":120.2,"ras":143.4,"rao":-23,"rae":6.1}}};
  M.taiatari = {
    name: '体当たり', cmd: 'P+G', dur: 0.62, trackT: 0.1, lunge: { t0: 0.08, t1: 0.22, d: 0.6 },
    anim: A(0.62, [
      K(0.14, { lean: 12, twist: -40, st: -20, rls: 44, rlk: 56, lls: -24, llk: 40 }),
      K(0.24, { lean: 34, twist: 36, st: 24, sp: 24, rls: 70, rlk: 48, lls: -34, llk: 36, fz: 0.3 }, 'o'),
      K(0.4, { lean: 34, twist: 36, st: 24, sp: 24, rls: 70, rlk: 48, lls: -34, llk: 36, fz: 0.3 }),
      K(0.62, {})
    ]),
    hits: [{ t0: 0.2, t1: 0.3, b: 'shoulderR', r: 0.24, dmg: 11, lvl: 'm', adv: 0.18, badv: -0.3, kb: 1.5, kr: 4.5, type: 'kd' }]
  };
})(window.BF = window.BF || {});

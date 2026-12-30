// 武器キャラのモーション生成: 「武器をこの位置・向きに」(w) から、両手が武器を握る腕の関節角を求め、js/moves-weapon.js に出力する。
//   使い方: node tools/weapon-gen.js [--check]   (--check は書き出さず誤差だけ表示)
// 座標: キャラは原点、正面が +Z、左が +X。g = 後ろ手(左手)の位置[m]、yaw(+で左)/pitch(+で上) = 武器の向き。前の手 = g + 向き × sep。
const fs = require('fs'), path = require('path');
const BF = require('./env.js');
const SRC = require('./weapon-src.js');
const R = Math.PI / 180;
const DEF = BF.rig.DEF, mk = BF.rig.mk;
const ARM = ['las', 'lao', 'lae', 'ras', 'rao', 'rae'];

const dirOf = (yaw, pitch) => [Math.sin(yaw * R) * Math.cos(pitch * R), Math.sin(pitch * R), Math.cos(yaw * R) * Math.cos(pitch * R)];

function solveArm(rig, pose, side, target) {
  const k = side === 'L' ? ['las', 'lao', 'lae'] : ['ras', 'rao', 'rae'];
  const hand = side === 'L' ? 'handL' : 'handR', v = new BF.Vec3();
  const cost = (x) => {
    pose[k[0]] = x[0]; pose[k[1]] = x[1]; pose[k[2]] = x[2];
    rig.apply(pose, 0, false); rig.pos(hand, v);
    const d2 = (v.x - target[0]) ** 2 + (v.y - target[1]) ** 2 + (v.z - target[2]) ** 2;
    const pen = (x[1] < 0 ? (x[1] ** 2) * 2e-7 : 0) + (x[1] < -50 ? (x[1] + 50) ** 2 * 1e-4 : 0) + (x[1] > 60 ? (x[1] - 60) ** 2 * 2e-6 : 0) + (x[2] < 6 ? (6 - x[2]) ** 2 * 1e-5 : 0) + (x[2] > 150 ? (x[2] - 150) ** 2 * 1e-5 : 0)
      + 2e-7 * ((x[0] - 70) ** 2 + (x[1] - 15) ** 2 + (x[2] - 70) ** 2);
    return { c: d2 + pen, d2 };
  };
  let best = null;
  const starts = [];
  for (const s of [10, 40, 70, 100, 130, 160, 180]) for (const o of [-40, -20, 0, 20, 45]) for (const e of [15, 45, 80, 115, 145]) starts.push([s, o, e]);
  const scored = starts.map((x) => ({ x, c: cost(x).c })).sort((a, b) => a.c - b.c).slice(0, 8);
  for (const st of scored) {
    let x = st.x.slice(), c = st.c, step = [20, 14, 20];
    for (let it = 0; it < 14; it++) {
      let improved = true;
      while (improved) {
        improved = false;
        for (let i = 0; i < 3; i++) for (const sg of [1, -1]) {
          const y = x.slice(); y[i] += sg * step[i]; const cy = cost(y).c;
          if (cy < c - 1e-12) { x = y; c = cy; improved = true; }
        }
      }
      step = step.map((s) => s * 0.5);
    }
    if (!best || c < best.c) best = { x, c };
  }
  const fin = cost(best.x); pose[k[0]] = best.x[0]; pose[k[1]] = best.x[1]; pose[k[2]] = best.x[2];
  return { x: best.x, err: Math.sqrt(fin.d2) };
}

// 両腕6つの関節角をまとめて探索: 武器の先端と向きを最優先、手の位置(g)は握りやすい範囲で動いてよい
function solveKey(rig, ch, key, sep) {
  const pose = mk(Object.assign({}, ch.stance, key.p));
  const sp = mk(Object.assign({}, pose, key.solveAs || {}));
  const d = dirOf(key.w.yaw || 0, key.w.pitch || 0), g = key.w.g, s = key.w.sep || sep;
  const sc = ch.spec.scale || 1, span = (ch.spec.weapon.len - ch.spec.weapon.back) * sc;
  const ptip = [g[0] + d[0] * span, g[1] + d[1] * span, g[2] + d[2] * span];
  const vl = new BF.Vec3(), vr = new BF.Vec3();
  const K6 = ['las', 'lao', 'lae', 'ras', 'rao', 'rae'];
  const measure = (x) => {
    for (let i = 0; i < 6; i++) sp[K6[i]] = x[i];
    rig.apply(sp, 0, false); rig.pos('handL', vl); rig.pos('handR', vr);
    const ax = [vr.x - vl.x, vr.y - vl.y, vr.z - vl.z], al = Math.hypot(...ax) || 1e-6;
    const dir = [ax[0] / al, ax[1] / al, ax[2] / al];
    const tip = [vl.x + dir[0] * span, vl.y + dir[1] * span, vl.z + dir[2] * span];
    const tipErr = Math.hypot(tip[0] - ptip[0], tip[1] - ptip[1], tip[2] - ptip[2]);
    const dot = dir[0] * d[0] + dir[1] * d[1] + dir[2] * d[2], ang = Math.acos(Math.max(-1, Math.min(1, dot)));
    const gripErr = Math.hypot(vl.x - g[0], vl.y - g[1], vl.z - g[2]);
    return { al, tipErr, ang, gripErr };
  };
  const pen = (x) => {
    let p = 0;
    for (const o of [x[1], x[4]]) { if (o < 0) p += o * o * 2e-7; if (o < -50) p += (o + 50) ** 2 * 1e-4; if (o > 60) p += (o - 60) ** 2 * 2e-6; }
    for (const e of [x[2], x[5]]) { if (e < 6) p += (6 - e) ** 2 * 1e-5; if (e > 150) p += (e - 150) ** 2 * 1e-5; }
    for (const i of [0, 3]) p += 2e-7 * (x[i] - 70) ** 2;
    return p + 2e-7 * ((x[1] - 15) ** 2 + (x[4] - 15) ** 2 + (x[2] - 70) ** 2 + (x[5] - 70) ** 2);
  };
  const cost = (x) => {
    const m = measure(x);
    const gapPen = (m.al - s) ** 2 * 0.6 + (m.al < 0.1 ? (0.1 - m.al) ** 2 * 20 : 0);
    return m.tipErr ** 2 + m.ang ** 2 * 0.12 + m.gripErr ** 2 * 0.12 + gapPen + pen(x);
  };
  const rnd = () => Math.random();
  let seed = 7; const rr = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  const cands = [];
  for (let i = 0; i < 700; i++) { const x = [rr() * 190 - 10, rr() * 100 - 40, rr() * 140 + 8, rr() * 190 - 10, rr() * 100 - 40, rr() * 140 + 8]; cands.push({ x, c: cost(x) }); }
  cands.sort((a, b) => a.c - b.c);
  let best = null;
  for (const st of cands.slice(0, 6)) {
    let x = st.x.slice(), c = st.c, step = [18, 14, 18, 18, 14, 18];
    for (let it = 0; it < 11; it++) {
      let improved = true, guard = 0;
      while (improved && guard++ < 40) {
        improved = false;
        for (let i = 0; i < 6; i++) for (const sg of [1, -1]) {
          const y = x.slice(); y[i] += sg * step[i]; const cy = cost(y);
          if (cy < c - 1e-12) { x = y; c = cy; improved = true; }
        }
      }
      step = step.map((v) => v * 0.55);
    }
    if (!best || c < best.c) best = { x, c };
  }
  const m = measure(best.x);
  for (let i = 0; i < 6; i++) pose[K6[i]] = best.x[i];
  return { pose, errL: m.gripErr, errR: m.gripErr, moved: 0, tipErr: m.tipErr, angErr: m.ang / R, gap: m.al };
}

const round = (v) => Math.round(v * 10) / 10;
function diffDEF(p) { const o = {}; for (const k of BF.rig.KEYS) if (Math.abs(p[k] - DEF[k]) > 0.04) o[k] = round(p[k]); return o; }
const fmt = (o) => '{ ' + Object.entries(o).map(([k, v]) => k + ': ' + v).join(', ') + ' }';

let worst = 0; const warn = [];
const out = [];
out.push("// 自動生成: tools/weapon-gen.js (元データ tools/weapon-src.js)。直接編集しない。");
out.push("// 武器キャラの技。腕の角度は「武器をこの位置・向きに」から求めた値。");
out.push("(function (BF) {\n  'use strict';\n  const { mk } = BF.rig;\n  const M = BF.moves.M;\n  const K = (t, p, e) => ({ t, p: mk(p), e: e || 'io' });\n  const A = (dur, keys) => ({ dur, keys });");
const WP = {};
for (const chId of Object.keys(SRC)) {
  const ch = BF.chars.byId(chId), S = SRC[chId], sep = ch.spec.weapon.sep;
  const rig = BF.rig.buildRig(0xffffff, ch.spec); rig.place(0, 0, 0, 0);
  // 構え・ガード・しゃがみ・勝利の腕(待機系の姿勢はこの腕に固定する)
  WP[chId] = {};
  for (const [name, def] of Object.entries(S.poses)) {
    const r = solveKey(rig, ch, def, sep); worst = Math.max(worst, r.errL, r.errR);
    if (r.tipErr > 0.25 || r.angErr > 18) warn.push(chId + ' pose ' + name + ': tip off ' + (r.tipErr * 100).toFixed(0) + 'cm, angle off ' + r.angErr.toFixed(0) + 'deg, hands ' + (r.gap * 100).toFixed(0) + 'cm apart');
    const arms = {}; for (const k of ARM) arms[k] = round(r.pose[k]); WP[chId][name] = arms;
  }
  const stand = WP[chId].stand;
  const standPose = mk(Object.assign({}, ch.stance, stand));
  // 技
  for (const [id, mvIn] of Object.entries(S.moves)) {
    const mv = mvIn.base ? Object.assign({}, S.moves[mvIn.base], mvIn, { keys: mvIn.keys || S.moves[mvIn.base].keys }) : mvIn;
    const lines = [];
    for (const key of mv.keys) {
      const r = solveKey(rig, ch, key, sep); worst = Math.max(worst, r.errL, r.errR);
      if (r.tipErr > 0.25 || r.angErr > 18 || r.gap < 0.1) warn.push(id + ' t=' + key.t + ': tip off ' + (r.tipErr * 100).toFixed(0) + 'cm, angle off ' + r.angErr.toFixed(0) + 'deg, hands ' + (r.gap * 100).toFixed(0) + 'cm apart');
      lines.push('      K(' + key.t + ', ' + fmt(diffDEF(r.pose)) + (key.e && key.e !== 'io' ? ", '" + key.e + "'" : '') + ')');
    }
    lines.push('      K(' + mv.dur + ', ' + fmt(diffDEF(standPose)) + ')');
    const meta = { name: mv.name, cmd: mv.cmd || mv.name, special: mv.special, dur: mv.dur, trackT: mv.trackT, lunge: mv.lunge, weaponMove: true, hits: mv.hits };
    out.push('  M.' + id + ' = Object.assign(' + JSON.stringify(meta).replace(/"([a-zA-Z0-9_]+)":/g, '$1:') + ', {\n    anim: A(' + mv.dur + ', [\n' + lines.join(',\n') + '\n    ])\n  });');
  }
}
out.push("  BF.weaponPoses = " + JSON.stringify(WP) + ";");
// 共通の体当たり(投げの代わり。武器キャラ専用)
out.push(`  M.taiatari = {
    name: '体当たり', cmd: 'P+G', dur: 0.62, trackT: 0.1, lunge: { t0: 0.08, t1: 0.22, d: 0.6 },
    anim: A(0.62, [
      K(0.14, { lean: 12, twist: -40, st: -20, rls: 44, rlk: 56, lls: -24, llk: 40 }),
      K(0.24, { lean: 34, twist: 36, st: 24, sp: 24, rls: 70, rlk: 48, lls: -34, llk: 36, fz: 0.3 }, 'o'),
      K(0.4, { lean: 34, twist: 36, st: 24, sp: 24, rls: 70, rlk: 48, lls: -34, llk: 36, fz: 0.3 }),
      K(0.62, {})
    ]),
    hits: [{ t0: 0.2, t1: 0.3, b: 'shoulderR', r: 0.24, dmg: 11, lvl: 'm', adv: 0.18, badv: -0.3, kb: 1.5, kr: 4.5, type: 'kd' }]
  };`);
out.push("})(window.BF = window.BF || {});");
if (process.argv.includes('--check')) { console.log('worst hand error', (worst * 100).toFixed(1) + 'cm'); console.log(warn.length ? warn.join('\n') : 'all keys within tolerance'); process.exit(0); }
fs.writeFileSync(path.join(__dirname, '..', 'js', 'moves-weapon.js'), out.join('\n') + '\n');
console.log('wrote js/moves-weapon.js; worst hand error ' + (worst * 100).toFixed(1) + 'cm'); if (warn.length) console.log('WARN\n' + warn.join('\n'));

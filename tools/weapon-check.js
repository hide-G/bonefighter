// 武器の検査: 武器の棒が「左手 → 右手」の延長線上にあり、手に握られていること
const BF = require('./env.js'); const B = BABYLON;
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
for (const kind of ['shinai', 'naginata']) {
  const spec = { scale: 0.97, weapon: { kind, len: kind === 'shinai' ? 1.15 : 1.9, back: kind === 'shinai' ? 0.06 : 0.12, color: 0xe9d7a1 } };
  const rig = BF.rig.buildRig(0xff9a2e, spec);
  const P = BF.rig.mk({ ras: 70, rao: 5, rae: 40, las: 60, lao: 25, lae: 70 });
  rig.place(1, 0.2, 2, 0.7); rig.apply(P, 0.2, false);
  const L = rig.pos('handL', new BF.Vec3()), Rr = rig.pos('handR', new BF.Vec3());
  const d = { x: Rr.x - L.x, y: Rr.y - L.y, z: Rr.z - L.z }, l = Math.hypot(d.x, d.y, d.z);
  const pts = rig.weaponPts(2, 0, 1, []);
  const tip = pts[1]; const exp = (spec.weapon.len - spec.weapon.back) * spec.scale;
  ok(Math.abs(Math.hypot(tip.x - L.x, tip.y - L.y, tip.z - L.z) - exp) < 1e-4, kind + ': tip is len-back from the rear hand (' + exp.toFixed(3) + ')');
  const cross = Math.hypot((tip.x - L.x) / exp - d.x / l, (tip.y - L.y) / exp - d.y / l, (tip.z - L.z) / exp - d.z / l);
  ok(cross < 1e-4, kind + ': weapon axis = rear hand -> front hand direction');
  // 描画用メッシュの実位置が、計算と一致(柄の中心)
  const m = rig.allMeshes().find((mm) => mm.name === 'w'); m.computeWorldMatrix(true); const c = m.getAbsolutePosition();
  const half = (spec.weapon.len * spec.scale) / 2 - spec.weapon.back * spec.scale;
  const ec = { x: L.x + d.x / l * half, y: L.y + d.y / l * half, z: L.z + d.z / l * half };
  if (kind === 'shinai') ok(Math.hypot(c.x - ec.x, c.y - ec.y, c.z - ec.z) < 2e-3, kind + ': rendered mesh sits on the axis (err ' + Math.hypot(c.x - ec.x, c.y - ec.y, c.z - ec.z).toFixed(4) + ')');
  else ok(Math.hypot(c.x - L.x, c.y - L.y, c.z - L.z) < exp, kind + ': naginata shaft mesh near the grip');
  const g = P; g.lao = 90; rig.apply(g, 0.2, false); const t2 = rig.weaponPts(1, 1, 1, []);
  ok(Number.isFinite(t2[0].x), kind + ': stays finite when hands move');
}
console.log(fails ? 'FAILURES ' + fails : 'WEAPON ALL OK'); process.exit(fails ? 1 : 0);

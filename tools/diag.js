const BF = require('./env.js'); const T = BF.test; const M = BF.moves.M;
const idle = { x: 0, y: 0, P: false, K: false, G: false, mPK: false, mPG: false, mKG: false };
BF.game.setChars([0, 0]); T.start('2p', 0); runFrames(130); T.skipIntro();
const [a, b] = T.fighters(); const G = BF.game; const v = new BF.Vec3(), w = new BF.Vec3();
for (const [key, d] of process.argv.slice(2).map((s) => s.split(':'))) {
  const mv = M[key]; a.reset(-d / 2, 0, Math.PI / 2); b.reset(d / 2, 0, -Math.PI / 2); runFrames(5); b.hp = 100; a.startMove(key, G);
  let best = 9, info = '';
  for (let i = 0; i < 120; i++) {
    runFrames(1);
    if (a.state !== 'move') break;
    for (const h of mv.hits || []) if (a.mt >= h.t0 && a.mt <= h.t1) {
      a.rig.pos(h.b, v);
      for (const [n, r] of BF.HURT) { b.rig.pos(n, w); const gap = v.distanceTo(w) - (h.r + r); if (gap < best) { best = gap; info = `${h.b} (${v.x.toFixed(2)},${v.y.toFixed(2)},${v.z.toFixed(2)}) vs ${n} (${w.x.toFixed(2)},${w.y.toFixed(2)},${w.z.toFixed(2)}) ax=${a.x.toFixed(2)}`; } }
    }
  }
  console.log(key, d, 'bestGap', best.toFixed(2), info);
}

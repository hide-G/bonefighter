const BF = require('./env.js'); const T = BF.test;
const idle = { x: 0, y: 0, P: false, K: false, G: false, mPK: false, mPG: false, mKG: false };
T.start('2p', 0); runFrames(130); T.skipIntro();
const [a, b] = T.fighters();
const cases = { jab:{P:true}, elbow:{x:1,P:true}, kick:{K:true}, midKick:{x:1,K:true}, lowKick:{y:-1,K:true}, lowPunch:{y:-1,P:true}, backfist:{x:-1,P:true}, doublePalm:{mPK:true}, summer:{y:-1,mPK:true}, spinKick:{mKG:true}, sweep:{y:-1,mKG:true}, axeKick:{x:1,mKG:true}};
const v = new BF.Vec3();
for (const [n, inp] of Object.entries(cases)) {
  a.reset(-3, 0, Math.PI/2); b.reset(3, 0, -Math.PI/2);
  T.raw(0, Object.assign({}, idle, inp)); T.raw(1, idle); runFrames(8); T.raw(0, idle);
  let best = -9, bestY = 0, x0 = a.x;
  for (let i = 0; i < 120; i++) { runFrames(1); if (a.mv && a.mv.hits) for (const h of a.mv.hits) if (a.mt>=h.t0&&a.mt<=h.t1) { a.rig.pos(h.b, v); if (v.x - a.x > best) { best = v.x - a.x; bestY = v.y; } } }
  console.log(n.padEnd(11), 'reach', best.toFixed(2), 'y', bestY.toFixed(2));
}

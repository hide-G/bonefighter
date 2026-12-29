const BF = require('./env.js'); const T = BF.test; const v = new BF.Vec3();
const idle = { x: 0, y: 0, P: false, K: false, G: false, mPK: false, mPG: false, mKG: false };
BF.game.setChars([0, 0]); T.start('2p', 0); runFrames(130); T.skipIntro();
const [a, b] = T.fighters(); a.reset(-0.6, 0, Math.PI / 2); b.reset(0.6, 0, -Math.PI / 2); runFrames(10);
T.raw(0, { ...idle, y: -1 }); runFrames(6); T.raw(0, { ...idle, x: 1 }); runFrames(4); T.raw(0, { ...idle, x: 1, mPK: true }); runFrames(3); T.raw(0, idle);
for (let i = 0; i < 70; i++) { runFrames(1); if (a.mv && a.mt > 0.18 && a.mt < 0.36) { a.rig.pos('handR', v); console.log(a.mvKey, a.mt.toFixed(2), 'hand', v.x.toFixed(2), v.y.toFixed(2), 'ax', a.x.toFixed(2), 'bx', b.x.toFixed(2), 'hp', b.hp); } }
a.reset(-0.6, 0, Math.PI / 2); b.reset(0.6, 0, -Math.PI / 2); b.hp = 100; runFrames(10);
T.raw(0, { ...idle, y: -1 }); runFrames(6); T.raw(0, { ...idle, x: 1 }); runFrames(4); T.raw(0, { ...idle, x: 1, mPK: true }); runFrames(3); T.raw(0, idle);
for (let i = 0; i < 40; i++) { runFrames(1); if (a.mv && Math.abs(a.mt - 0.27) < 0.01) { a.rig.pos('handR', v); const w = new BF.Vec3(); console.log('hand', v.x.toFixed(2), v.y.toFixed(2), v.z.toFixed(2), 'state', a.state, 'applied', [...a.applied]); for (const [n, r] of BF.HURT) { b.rig.pos(n, w); console.log(n, w.x.toFixed(2), w.y.toFixed(2), w.z.toFixed(2), 'd', w.distanceTo(v).toFixed(2)); } } }

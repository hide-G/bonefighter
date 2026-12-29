const BF = require('./env.js'); const T = BF.test;
const idle = { x: 0, y: 0, P: false, K: false, G: false, mPK: false, mPG: false, mKG: false };
BF.game.setChars([7, 0]); T.start('2p', 0); runFrames(130); T.skipIntro();
const [a, b] = T.fighters(); a.reset(-0.6, 0, Math.PI / 2); b.reset(0.6, 0, -Math.PI / 2); runFrames(10);
T.raw(0, { ...idle, y: -1 }); runFrames(6); T.raw(0, { ...idle, x: 1 }); runFrames(4); T.raw(0, { ...idle, x: 1, mPG: true }); runFrames(3); T.raw(0, idle);
for (let i = 0; i < 160; i++) { runFrames(1); if (i % 10 === 0) console.log(i, a.state, a.th && a.th.t.toFixed(2), '| vic', b.state, b.phase, b.h.toFixed(2), b.pose.lean.toFixed(0), b.hp, !!b.poseOverride, b.x.toFixed(2)); }

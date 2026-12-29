// 全技(投げ以外)が、間合い 0.9 / 1.2 / 1.5 で標準の的に当たるか
const BF = require('./env.js'); const T = BF.test; const M = BF.moves.M;
const idle = { x: 0, y: 0, P: false, K: false, G: false, mPK: false, mPG: false, mKG: false };
BF.game.setChars([0, 0]); T.start('2p', 0); runFrames(130); T.skipIntro();
const [a, b] = T.fighters(); const G = BF.game;
const rows = [];
for (const key of Object.keys(M)) {
  const mv = M[key]; if (!mv.hits && !mv.proj) continue;
  const res = [];
  for (const d of [0.9, 1.2, 1.5]) {
    a.reset(-d / 2, 0, Math.PI / 2); b.reset(d / 2, 0, -Math.PI / 2); T.raw(0, idle); T.raw(1, idle); runFrames(5);
    b.hp = 100; a.startMove(key, G);
    for (let i = 0; i < 150; i++) runFrames(1);
    res.push(b.hp < 100 ? 'HIT' : '---');
  }
  rows.push(key.padEnd(11) + res.join('  '));
}
console.log('move        0.9  1.2  1.5'); console.log(rows.join('\n'));

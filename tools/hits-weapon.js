// 武器キャラの技が、どの間合い(中心間の距離 m)で当たるか
const BF = require('./env.js'); const T = BF.test; const M = BF.moves.M; const G = BF.game;
const idle = { x: 0, y: 0, P: false, K: false, G: false, mPK: false, mPG: false, mKG: false };
const CH = BF.chars.CHARS; const idx = (id) => CH.findIndex((c) => c.id === id);
const D = [0.9, 1.2, 1.5, 1.8, 2.1, 2.4, 2.7];
console.log('move'.padEnd(12) + D.map((d) => String(d).padStart(5)).join(''));
for (const [who, prefix] of [['kendo', 'k_'], ['naginata', 'n_']]) {
  BF.game.setChars([idx(who), 0]); T.start('2p', 0); runFrames(130); T.skipIntro();
  const [a, b] = T.fighters();
  for (const key of Object.keys(M).filter((k) => k.startsWith(prefix)).concat(['taiatari'])) {
    if (key === 'taiatari' && who === 'naginata') continue;
    const row = [];
    for (const d of D) {
      a.reset(-d / 2, 0, Math.PI / 2); b.reset(d / 2, 0, -Math.PI / 2); T.raw(0, idle); T.raw(1, idle); runFrames(8);
      b.hp = 100; a.startMove(key, G); for (let i = 0; i < 150; i++) runFrames(1);
      row.push(b.hp < 100 ? 'HIT' : ' - ');
    }
    console.log((who[0] + ':' + key).padEnd(12) + row.map((r) => r.padStart(5)).join(''));
  }
}

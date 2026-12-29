// 全キャラ x 全コマンドスロットの発動確認(入力 → 期待する技)
const BF = require('./env.js'); const T = BF.test;
const idle = { x: 0, y: 0, P: false, K: false, G: false, mPK: false, mPG: false, mKG: false };
let fails = 0, n = 0;
const DIR = { N: {}, F: { x: 1 }, B: { x: -1 }, D: { y: -1 } };
for (let c = 0; c < BF.chars.CHARS.length; c++) {
  const ch = BF.chars.CHARS[c];
  BF.game.setChars([c, 0]); T.start('2p', 0); runFrames(130); T.skipIntro();
  const [a, b] = T.fighters();
  for (const sl of BF.chars.SLOTS) {
    a.reset(-1.0, 0, Math.PI / 2); b.reset(1.0, 0, -Math.PI / 2); T.raw(1, idle); T.raw(0, idle); runFrames(20);
    const want = BF.chars.resolve(ch, sl.base);
    const btn = { P: { P: true }, K: { K: true }, PK: { mPK: true }, PG: { mPG: true }, KG: { mKG: true }, SP1: { mPG: true }, SP2: { mPK: true } }[sl.ev];
    if (sl.ev === 'SP1' || sl.ev === 'SP2') {
      T.raw(0, Object.assign({}, idle, { y: -1 })); runFrames(6);
      T.raw(0, Object.assign({}, idle, { x: 1 })); runFrames(4);
      T.raw(0, Object.assign({}, idle, { x: 1 }, btn)); runFrames(3);
    } else { T.raw(0, Object.assign({}, idle, DIR[sl.dir], btn)); runFrames(8); }
    T.raw(0, idle);
    let seen = a.mvKey === want;
    for (let i = 0; i < 60 && !seen; i++) { runFrames(1); seen = a.mvKey === want; }
    n++; if (!seen) { fails++; console.log('FAIL', ch.id, sl.cmd, 'want', want, 'got', a.mvKey); }
    runFrames(200);
  }
}
console.log('slots tested', n, fails ? 'FAILURES ' + fails : 'ALL OK');
process.exit(fails ? 1 : 0);

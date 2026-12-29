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
    const want = BF.chars.resolve(ch, sl.base); // null = そのキャラには無い技
    const btn = { P: { P: true }, K: { K: true }, PK: { mPK: true }, PG: { mPG: true }, KG: { mKG: true }, SP1: { mPG: true }, SP2: { mPK: true } }[sl.ev];
    if (sl.ev === 'SP1' || sl.ev === 'SP2') {
      T.raw(0, Object.assign({}, idle, { y: -1 })); runFrames(6);
      T.raw(0, Object.assign({}, idle, { x: 1 })); runFrames(4);
      T.raw(0, Object.assign({}, idle, { x: 1 }, btn)); runFrames(3);
    } else { T.raw(0, Object.assign({}, idle, DIR[sl.dir], btn)); runFrames(8); }
    T.raw(0, idle);
    let seen = want ? a.mvKey === want : false;
    for (let i = 0; i < 60 && !seen && want; i++) { runFrames(1); seen = a.mvKey === want; }
    if (!want) { runFrames(30); seen = a.state === 'idle' || a.state === 'step'; }  // 無い技: 何も起きない
    n++; if (!seen) { fails++; console.log('FAIL', ch.id, sl.cmd, 'want', want, 'got', a.mvKey, a.state); }
    runFrames(200);
  }
}
BF.game.setChars([0, 0]); T.start("2p", 0); runFrames(130); T.skipIntro();
const [a, b] = T.fighters();
// 軸移動: P+K+G を押しながら ↑ で奥、↓ で手前
for (const [dy, dir] of [[1, -1], [-1, 1]]) {
  for (const how of ['same', 'btnFirst', 'macro']) {
    a.reset(-1.0, 0, Math.PI / 2); b.reset(1.0, 0, -Math.PI / 2); T.raw(1, idle); T.raw(0, idle); runFrames(20);
    const z0 = a.z; const all = how === 'macro' ? { mPK: true, G: true } : { P: true, K: true, G: true };
    if (how === 'btnFirst') { T.raw(0, { ...idle, ...all }); runFrames(6); T.raw(0, { ...idle, ...all, y: dy }); }
    else T.raw(0, { ...idle, ...all, y: dy });
    runFrames(8); const stepping = a.state === 'step' && a.stepDir === dir; T.raw(0, idle); runFrames(40);
    n++; const moved = (a.z - z0) * dir * -1;
    if (!stepping) { fails++; console.log('FAIL axis', how, 'dy', dy, 'state', a.state, a.stepDir); }
  }
}
console.log('slots tested', n, fails ? 'FAILURES ' + fails : 'ALL OK');
process.exit(fails ? 1 : 0);

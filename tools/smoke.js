// スモークテスト: 4ステージで試合を開始し、全技を出して例外が出ないことを確認
const BF = require('./env.js');
const T = BF.test;
const idle = { x: 0, y: 0, P: false, K: false, G: false, mPK: false, mPG: false, mKG: false };
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };

for (let s = 0; s < BF.stages.list.length; s++) {
  T.start('2p', s); runFrames(130); T.skipIntro();
  const [a, b] = T.fighters();
  ok(a.state === 'idle' && b.state === 'idle', 'stage ' + BF.stages.list[s].id + ' idle after intro');
  runFrames(30);
  // 全コマンド
  const cmds = [
    ['jab', { P: true }], ['elbow', { x: 1, P: true }], ['kick', { K: true }], ['midKick', { x: 1, K: true }],
    ['lowKick', { y: -1, K: true }], ['lowPunch', { y: -1, P: true }], ['backfist', { x: -1, P: true }],
    ['doublePalm', { mPK: true }], ['summer', { y: -1, mPK: true }], ['spinKick', { mKG: true }],
    ['sweep', { y: -1, mKG: true }], ['axeKick', { x: 1, mKG: true }], ['throw', { x: -1, mPG: true }]
  ];
  for (const [name, inp] of cmds) {
    a.reset(-1.0, 0, Math.PI / 2); b.reset(1.0, 0, -Math.PI / 2);
    T.raw(1, idle);
    if (name === 'giantSwing') { T.raw(0, Object.assign({}, idle, { y: -1 })); runFrames(6); T.raw(0, Object.assign({}, idle, { x: 1 })); runFrames(4); T.raw(0, Object.assign({}, idle, { x: 1, mPG: true })); runFrames(3); }
    else { T.raw(0, Object.assign({}, idle, inp)); runFrames(8); }
    T.raw(0, idle);
    let seen = a.mvKey === name || a.state === 'throwing';
    for (let i = 0; i < 200 && !seen; i++) { runFrames(1); seen = a.mvKey === name || a.state === 'throwing'; }
    runFrames(150);
    if (s === 0) ok(a.mvKey === name || name.includes('Throw') || name === 'giantSwing' || name === 'throw', 'cmd ' + name + ' -> ' + a.mvKey);
    if (!seen) { fails++; console.log('FAIL move not triggered', name); }
  }
}
// 連続プレイで前の試合のキャラが残らない(回帰テスト)
for (let k = 0; k < 4; k++) {
  BF.game.setChars([k, k + 1]); T.start(k % 2 ? '2p' : '1p', k % 4); runFrames(30);
  ok(T.liveCount() === 2, 'match ' + k + ' live fighters = ' + T.liveCount());
  T.backToMenu(); runFrames(5);
  ok(T.liveCount() === 2, 'menu after match ' + k + ' live fighters = ' + T.liveCount() + ' (demo only)');
}
console.log(fails ? 'FAILURES: ' + fails : 'ALL OK');
process.exit(fails ? 1 : 0);

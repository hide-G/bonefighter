// CPU同士を戦わせて例外・進行不能を検出
const BF = require('./env.js'); let lastCam = null; { const o = BF.R.setCamera; BF.R.setCamera = (...a) => { lastCam = a; o(...a); }; } const T = BF.test; const G = BF.game;
for (let s = 0; s < BF.stages.list.length; s++) {
  let camOut = 0, camMin = 99, camN = 0;
  BF.game.setChars([-1, -1]); T.start('1p', s);
  const [a, b] = T.fighters();
  const ai = new BF.AI(3);
  const used = new Set(); let maxCombo = 0;
  for (let i = 0; i < 60 * 150; i++) {
    a.sign = 1; T.raw(0, ai.raw(a, b, G, 1/60));
    runFrames(1);
    if (G.stage.rect) { const rc = G.stage.rect; camN++; if (!G.winCam && lastCam && lastCam[2] < rc.hz + 0.5) camOut++; for (const f of [a, b]) if (Math.abs(f.x) > rc.hx || Math.abs(f.z) > rc.hz) camMin = -1; }
    if (a.mvKey) used.add(a.mvKey); if (b.mvKey) used.add(b.mvKey);
    if (G.phase === 'matchEnd') break;
  }
  if (BF.stages.list[s].rect) console.log('  rect stage: camera outside the cutaway wall:', camOut === 0 ? 'OK' : 'FAIL ' + camOut, '| fighters inside walls:', camMin === -1 ? 'FAIL' : 'OK', '| frames', camN);
  console.log(BF.stages.list[s].id, 'phase', G.phase, 'round', G.round, 'wins', a.wins, b.wins, 'hp', a.hp, b.hp, 'moves', [...used].join(','));
}
// 勝者カメラの確認
console.log('winCam', BF.game.winCam ? BF.game.winCam.id : null, 'cam', lastCam.map((v) => v.toFixed(2)).join(','), 'finite', lastCam.every(Number.isFinite));

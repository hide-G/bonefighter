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
    if (lastCam && G.stage.camBox) { const cb = G.stage.camBox; camN++; if (Math.abs(lastCam[0]) > cb.hx + 0.01 || Math.abs(lastCam[2]) > cb.hz + 0.01 || lastCam[1] > cb.hy + 0.01) camOut++; camMin = Math.min(camMin, Math.hypot(lastCam[0] - a.x, lastCam[2] - a.z)); }
    if (a.mvKey) used.add(a.mvKey); if (b.mvKey) used.add(b.mvKey);
    if (G.phase === 'matchEnd') break;
  }
  if (BF.stages.list[s].camBox) console.log('  camera inside room:', camOut === 0 ? 'OK' : 'FAIL ' + camOut, 'frames', camN, 'min dist to P1', camMin.toFixed(2));
  console.log(BF.stages.list[s].id, 'phase', G.phase, 'round', G.round, 'wins', a.wins, b.wins, 'hp', a.hp, b.hp, 'moves', [...used].join(','));
}
// 勝者カメラの確認
console.log('winCam', BF.game.winCam ? BF.game.winCam.id : null, 'cam', lastCam.map((v) => v.toFixed(2)).join(','), 'finite', lastCam.every(Number.isFinite));

// 全キャラの体格を並べて出力
const BF = require('./env.js'); const S = require('./sheet.js'); const fs = require('fs');
const idle = { x: 0, y: 0, P: false, K: false, G: false, mPK: false, mPG: false, mKG: false };
const CH = BF.chars.CHARS; const tiles = [];
BF.test.start('2p', 0); runFrames(130); BF.test.skipIntro();
for (let i = 0; i < CH.length; i++) {
  BF.game.setChars([i, i]); BF.test.start('2p', 0); runFrames(130); BF.test.skipIntro();
  const [a, b] = BF.test.fighters(); a.reset(0, 0, Math.PI / 2); b.reset(5, 0, -Math.PI / 2); BF.test.raw(0, idle); BF.test.raw(1, idle); runFrames(40);
  const cv = new S.Canvas(S.TW, S.TH); for (let x = 0; x < S.TW; x++) cv.px(x, S.OY + 2, [90, 120, 90]);
  S.drawFighter(cv, a, 0, [255, 170, 60], false); cv.line(4, S.OY - 1.75 * S.SC, 14, S.OY - 1.75 * S.SC, [255, 255, 0], 1);
  tiles.push({ cv });
}
S.sheet(tiles, 4, __dirname + '/out/lineup.png'); console.log('ok');

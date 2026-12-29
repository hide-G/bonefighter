// カメラの向き検査: P1 は画面の左、P2 は右。頭は足より上。
const BF = require('./env.js'); const T = BF.test;
BF.game.setChars([0, 1]); T.start('2p', 0); runFrames(300);
const [a, b] = T.fighters();
const pa = BF.R.project(a.x, a.ground(BF.game) + 1.6, a.z), pb = BF.R.project(b.x, b.ground(BF.game) + 1.6, b.z);
const fa = BF.R.project(a.x, a.ground(BF.game), a.z);
console.log(BF.R.engine, 'P1 screen', pa.map((v) => v.toFixed(2)).join(','), 'P2 screen', pb.map((v) => v.toFixed(2)).join(','), 'P1 feet y', fa[1].toFixed(2));
const ok = pa[0] < pb[0] && pa[1] > fa[1];
console.log(ok ? 'OK (P1 left of P2, head above feet)' : 'FAIL'); process.exit(ok ? 0 : 1);

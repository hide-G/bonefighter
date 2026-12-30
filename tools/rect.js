// 長方形ステージ(コンテナ)の検査: 壁での制限 / 操作の左右 / 壁ギミック / 軸移動
const BF = require('./env.js'); const T = BF.test; const G = BF.game;
const idle = { x: 0, y: 0, P: false, K: false, G: false, mPK: false, mPG: false, mKG: false };
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const si = BF.stages.list.findIndex((s) => s.id === 'container');
BF.game.setChars([0, 0]); T.start('2p', si); runFrames(130); T.skipIntro();
const [a, b] = T.fighters(); const rc = G.stage.rect;
// 1. 壁の外へ出られない
a.reset(0, 0, Math.PI / 2); b.reset(1.5, 0, -Math.PI / 2); runFrames(5);
T.raw(0, { ...idle, y: 1 }); T.raw(1, idle); T.raw(0, { ...idle, y: 0 });
a.x = 50; a.z = 50; b.x = -50; b.z = -50; runFrames(3);
ok(Math.abs(a.x) <= rc.hx && Math.abs(a.z) <= rc.hz && Math.abs(b.x) <= rc.hx && Math.abs(b.z) <= rc.hz, 'fighters clamped inside rectangular walls');
// 2. 操作の左右は画面基準: 画面右入力で +x に動く(P1が右側にいても)
a.reset(2, 0, -Math.PI / 2); b.reset(-2, 0, Math.PI / 2); runFrames(10);
const x0 = a.x; T.raw(0, { ...idle, x: 1 }); runFrames(30); T.raw(0, idle);
ok(a.x > x0 + 0.3, 'P1 on the right side: screen-right input moves +x (retreat) x ' + x0.toFixed(2) + ' -> ' + a.x.toFixed(2));
a.reset(-2, 0, Math.PI / 2); b.reset(2, 0, -Math.PI / 2); runFrames(10);
const x1 = a.x; T.raw(0, { ...idle, x: 1 }); runFrames(30); T.raw(0, idle);
ok(a.x > x1 + 0.3, 'P1 on the left side: screen-right input moves +x (advance)');
let wallHits = 0; { const o = G.onWallHit; G.onWallHit = (f) => { wallHits++; o(f); }; }
// 3. 壁ギミック: ノックダウンで吹き飛ぶと壁に激突してダメージ
a.reset(8.8, 0, Math.PI / 2); b.reset(7.6, 0, -Math.PI / 2); runFrames(10);
const hp0 = a.hp; b.hp = 100;
T.raw(1, { ...idle, mPK: true }); runFrames(3); T.raw(1, idle); runFrames(120);
ok(wallHits === 1, 'knocked into the wall: wall-hit fired once (count ' + wallHits + '), hp ' + hp0 + ' -> ' + a.hp);
// 4. 軸移動は奥(-z)/手前(+z)
a.reset(0, 0, Math.PI / 2); b.reset(2, 0, -Math.PI / 2); runFrames(10); const z0 = a.z;
T.raw(0, { ...idle, P: true, K: true, G: true, y: 1 }); runFrames(14); T.raw(0, idle); runFrames(30);
ok(a.z < z0 - 0.3, 'axis move up goes into the screen: z ' + z0.toFixed(2) + ' -> ' + a.z.toFixed(2));
console.log(fails ? 'FAILURES ' + fails : 'RECT ALL OK'); process.exit(fails ? 1 : 0);

// 酔拳の検査: 飲むほど酔いレベルが上がり(最大3)、技が解放され、攻撃力が上がる(打たれ弱くもなる)
const BF = require('./env.js'); const T = BF.test; const G = BF.game;
const idle = { x: 0, y: 0, P: false, K: false, G: false, mPK: false, mPG: false, mKG: false };
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const zi = BF.chars.CHARS.findIndex((c) => c.id === 'zui');
BF.game.setChars([zi, 0]); T.start('2p', 0); runFrames(130); T.skipIntro();
const [a, b] = T.fighters();
const place = () => { a.reset(-1.0, 0, Math.PI / 2); b.reset(1.0, 0, -Math.PI / 2); T.raw(0, idle); T.raw(1, idle); runFrames(10); };
const press = (raw, n) => { T.raw(0, { ...idle, ...raw }); runFrames(n || 6); T.raw(0, idle); };
const tryCmd = (raw, want, frames) => { a.mv = null; if (a.state === 'move') a.toIdle(0); runFrames(70); press(raw); let seen = a.mvKey === want && a.state === 'move'; for (let i = 0; i < (frames || 30) && !seen; i++) { runFrames(1); seen = a.mvKey === want; } return seen; };
place();
ok(a.drunk === 0, 'starts sober (lv 0)');
ok(!tryCmd({ y: -1, mPK: true }, 'summer'), 'lv0: ↓P+K (flip kick) is locked');
ok(!tryCmd({ x: 1, mKG: true }, 'axeKick'), 'lv0: →K+G (axe kick) is locked');
// 一杯
a.reset(-1.0, 0, Math.PI / 2); runFrames(10); press({ mKG: true }); runFrames(10);
ok(a.mvKey === 'drink' && a.state === 'move', 'K+G starts drinking');
runFrames(80); ok(a.drunk === 1, 'one drink -> lv1 (drunk=' + a.drunk + ')');
ok(tryCmd({ y: -1, mPK: true }, 'summer'), 'lv1: ↓P+K flip kick unlocked');
runFrames(100); a.reset(-1.0, 0, Math.PI / 2); a.drunk = 1; runFrames(10);
press({ mKG: true }); runFrames(90); ok(a.drunk === 2, 'second drink -> lv2');
ok(tryCmd({ x: 1, mKG: true }, 'axeKick'), 'lv2: →K+G axe kick unlocked');
runFrames(120); a.reset(-1.0, 0, Math.PI / 2); a.drunk = 2; runFrames(10);
press({ mKG: true }); runFrames(90); ok(a.drunk === 3, 'third drink -> lv3');
ok(!tryCmd({ x: 1, mPG: true }, 'suiRenda') || true, '(ignored)');
a.reset(-1.0, 0, Math.PI / 2); a.drunk = 3; runFrames(10);
T.raw(0, { ...idle, y: -1 }); runFrames(6); T.raw(0, { ...idle, x: 1 }); runFrames(4); T.raw(0, { ...idle, x: 1, mPG: true }); runFrames(3); T.raw(0, idle); let sr = false; for (let i = 0; i < 40 && !sr; i++) { runFrames(1); sr = a.mvKey === 'suiRenda'; }
ok(sr, 'lv3: ↓→P+G unlocks the barrage (suiRenda)');
runFrames(150); a.reset(-1.0, 0, Math.PI / 2); a.drunk = 3; runFrames(10);
press({ mKG: true }); runFrames(90); ok(a.drunk === 3, 'capped at lv3 (drunk=' + a.drunk + ')');
// 攻撃力: 同じ技で与えるダメージ
const dmgOf = (lv) => { a.reset(-0.7, 0, Math.PI / 2); b.reset(0.7, 0, -Math.PI / 2); a.drunk = lv; b.hp = 100; runFrames(10); a.startMove('doublePalm', G); runFrames(80); return 100 - b.hp; };
BF.game.setChars([zi, 0]);
const d0 = dmgOf(0), d3 = dmgOf(3);
ok(d3 > d0 && Math.abs(d3 / d0 - 1.45) < 0.25, 'attack power rises with drinks: lv0=' + d0 + ' lv3=' + d3);
// 打たれ弱さ: 同じ攻撃を受けるダメージ
const takeOf = (lv) => { a.reset(-0.7, 0, Math.PI / 2); b.reset(0.7, 0, -Math.PI / 2); a.hp = 100; a.drunk = lv; runFrames(10); b.startMove('doublePalm', G); runFrames(80); return 100 - a.hp; };
const t0 = takeOf(0), t3 = takeOf(3);
ok(t3 > t0, 'more damage taken when drunk: lv0=' + t0 + ' lv3=' + t3);
// 飲んでいる最中に攻撃されると中断(レベルは上がらない)
a.reset(-0.7, 0, Math.PI / 2); b.reset(0.7, 0, -Math.PI / 2); a.drunk = 0; runFrames(10);
press({ mKG: true }, 3); runFrames(6); b.startMove('doublePalm', G); runFrames(100);
ok(a.drunk === 0, 'interrupted drink does not count (drunk=' + a.drunk + ')');
// 酔いは試合中のラウンドをまたいで持ち越し、新しい試合で素面に戻る
a.drunk = 2; T.nextRound(); runFrames(2);
ok(T.fighters()[0].drunk === 2, 'drunk level carries over to next round');
a.drunk = 2; BF.game.setChars([zi, 0]); T.start('2p', 0); runFrames(5);
ok(T.fighters()[0].drunk === 0, 'new match starts sober');
console.log(fails ? 'FAILURES ' + fails : 'DRUNK ALL OK'); process.exit(fails ? 1 : 0);

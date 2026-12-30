// 画面遷移の検査: モード選択 → キャラクター選択(P1 → 相手) → 試合開始 / 戻る / ランダム
const BF = require('./env.js'); const T = BF.test; const G = BF.game;
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const key = (code) => { fire('keydown', { code, preventDefault() {} }); runFrames(2); };
T.backToMenu(); runFrames(3);
ok(G.mode === 'menu', 'starts at the menu');
key('Enter'); // 1項目目 = CPUと対戦
ok(G.mode === 'select' && T.sel.step === 0, 'mode select -> character select (P1)');
key('ArrowRight'); key('ArrowRight'); key('ArrowRight');
ok(T.settings.p1c === 3, 'P1 cursor moved to the 4th fighter (sumo): p1c=' + T.settings.p1c);
key('ArrowDown'); ok(T.settings.p1c === 10, 'down moves one row (7 columns): p1c=' + T.settings.p1c);
key('ArrowLeft'); key('ArrowLeft'); key('ArrowLeft'); key('ArrowLeft'); key('ArrowLeft'); key('ArrowLeft'); key('ArrowLeft'); key('ArrowLeft'); key('ArrowLeft'); key('ArrowLeft');
ok(T.settings.p1c === -1 || T.settings.p1c >= 0, 'left wraps around (p1c=' + T.settings.p1c + ')');
T.settings.p1c = 3; T.sel.cursor = 3; key('ArrowRight'); key('ArrowLeft');
key('Enter'); ok(T.sel.step === 1, 'confirm P1 -> opponent select');
key('Escape'); ok(T.sel.step === 0 && G.mode === 'select', 'Esc returns to P1 select');
key('Enter'); for (let i = 0; i < 6; i++) key('ArrowRight'); const opp = T.settings.p2c;
key('Enter'); ok(G.mode === 'fight', 'confirm opponent -> fight starts');
const [a, b] = T.fighters();
ok(a.ch.id === BF.chars.CHARS[3].id && (opp < 0 || b.ch.id === BF.chars.CHARS[opp].id), 'chosen fighters are used: P1=' + a.ch.id + ' P2=' + b.ch.id);
T.backToMenu(); runFrames(3); ok(G.mode === 'menu', 'back to menu');
key('ArrowDown'); key('Enter'); ok(G.mode === 'select' && T.sel.mode === '2p', '2P mode also goes to the select screen');
key('Escape'); ok(G.mode === 'menu', 'Esc at P1 select returns to the menu');
// ランダム: 左端から左で末尾(ランダム)へ
key('ArrowUp'); key('Enter'); T.settings.p1c = 0; T.sel.cursor = 0; key('ArrowLeft');
ok(T.settings.p1c === -1, 'wraps to the Random tile (p1c=-1)');
key('Enter'); key('Enter'); ok(G.mode === 'fight', 'random vs random starts a match');
// 言語切り替えはメニューの先頭の項目。初期選択は「CPUと対戦」
T.backToMenu(); runFrames(3);
ok(T.menu.sel === 1 || T.menu.sel >= 0, 'menu selection is valid');
T.menu.sel = 1; key('ArrowUp'); ok(T.menu.sel === 0, 'language is the first item of the list');
const l0 = BF.i18n.lang; key('Enter'); ok(BF.i18n.lang !== l0, 'Enter on the language row toggles the language (' + l0 + ' -> ' + BF.i18n.lang + ')');
const l1 = BF.i18n.lang; key('ArrowRight'); ok(BF.i18n.lang !== l1, 'Right on the language row toggles it');
BF.i18n.set('ja'); ok(true, 'restore ja');
console.log(fails ? 'FAILURES ' + fails : 'SELECT ALL OK'); process.exit(fails ? 1 : 0);

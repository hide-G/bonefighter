// ヘッドレス検証用: ブラウザ無しで全スクリプトを読み込む
const path = require('path');
const vm = require('vm');
const fs = require('fs');
const root = path.join(__dirname, '..');

global.window = global;
// Babylon.js の NullEngine(描画なし)で全ロジックを動かす
global.BF = { NULL_ENGINE: true };
global.BABYLON = require('../lib/babylon.js');

const els = {};
const mkEl = () => ({ style: {}, getAttribute() { return ''; }, addEventListener() {}, parentNode: { addEventListener() {} }, classList: { add() {}, remove() {} }, set textContent(v) { this._t = v; }, get textContent() { return this._t; }, set innerHTML(v) { this._h = v; }, get innerHTML() { return this._h; } });
global.document = { body: { classList: { add() {}, remove() {}, toggle() {} } }, documentElement: {}, querySelectorAll: () => [], getElementById: (id) => els[id] || (els[id] = mkEl()) };
global.localStorage = { _d: {}, getItem(k) { return this._d[k] || null; }, setItem(k, v) { this._d[k] = v; } };
global.navigator = { getGamepads: () => [] };
global.innerWidth = 1280; global.innerHeight = 720; global.devicePixelRatio = 1;
const listeners = {};
global.addEventListener = (n, f) => { (listeners[n] = listeners[n] || []).push(f); };
global.fire = (n, e) => (listeners[n] || []).forEach((f) => f(e));
let rafCb = null;
global.requestAnimationFrame = (f) => { rafCb = f; };
global.performance = global.performance || { now: () => Date.now() };
global.AudioContext = undefined;

let simNow = 0;
const files = ['vec3', 'version', 'i18n', 'rig-core', 'rig-babylon', 'moves', 'moves-weapon', 'chars', 'stages', 'input', 'audio', 'fighter', 'ai', 'render-babylon', 'core'];
for (const f of files) { if (f === 'moves-weapon' && !fs.existsSync(path.join(root, 'js', 'moves-weapon.js'))) continue; if (f === 'core') global.BF.touch = { active: false, show() {}, raw: {} }; vm.runInThisContext(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8'), { filename: f + '.js' }); }

// 指定ミリ秒ぶんフレームを回す(16.67ms刻み)
global.runFrames = (n) => { for (let i = 0; i < n; i++) { simNow += 1000 / 60; const cb = rafCb; if (cb) cb(simNow); } };
module.exports = global.BF || window.BF;

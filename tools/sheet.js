// 技のコマ撮りシート(側面図)をPNGに出力する開発用ツール
// 使い方: node sheet.js <技名|all> [出力先ディレクトリ]
const BF = require('./env.js');
const fs = require('fs'), zlib = require('zlib'), path = require('path');
const T = BF.test;
const idle = { x: 0, y: 0, P: false, K: false, G: false, mPK: false, mPG: false, mKG: false };

const TW = 260, TH = 260, SC = 62, OX = TW / 2, OY = TH - 30;

function png(w, h, rgb) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3); }
  const crcT = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crcT[n] = c >>> 0; }
  const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

class Canvas {
  constructor(w, h) { this.w = w; this.h = h; this.b = Buffer.alloc(w * h * 3, 20); }
  px(x, y, c) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = (y * this.w + x) * 3; this.b[i] = c[0]; this.b[i + 1] = c[1]; this.b[i + 2] = c[2]; }
  line(x0, y0, x1, y1, c, th) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; for (let dx = 0; dx < (th || 1); dx++) for (let dy = 0; dy < (th || 1); dy++) this.px(x + dx, y + dy, c); }
  }
  circle(cx, cy, r, c) { for (let a = 0; a < 48; a++) this.px(cx + Math.cos(a / 48 * 6.283) * r, cy + Math.sin(a / 48 * 6.283) * r, c); }
}

const SEG = [['hipsC', 'chestC'], ['chestC', 'headC'], ['shoulderL', 'shoulderR'], ['shoulderL', 'elbowL'], ['elbowL', 'handL'], ['shoulderR', 'elbowR'], ['elbowR', 'handR'],
  ['hipsC', 'kneeL'], ['kneeL', 'ankleL'], ['ankleL', 'footL'], ['hipsC', 'kneeR'], ['kneeR', 'ankleR'], ['ankleR', 'footR']];
const HURT = BF.HURT;

function drawFighter(cv, f, ox, color, showHurt, activeBone) {
  const p = {};
  const v = new BF.Vec3();
  for (const n of Object.keys(f.rig.nodes)) { f.rig.pos(n, v); p[n] = [ox + OX + v.x * SC, OY - v.y * SC, v.z]; }
  // 左右の脚/腕の区別: L=明, R=暗
  for (const [a, b] of SEG) {
    const isR = a.endsWith('R') || b.endsWith('R');
    const c = color.map((x) => isR ? x * 0.65 : x);
    cv.line(p[a][0], p[a][1], p[b][0], p[b][1], c, 2);
  }
  cv.circle(p.headC[0], p.headC[1], 0.1 * SC, color);
  if (f.rig.hasWeapon) { // 武器(骨と別色): 後端 → 先端
    const sp = f.rig.spec.weapon, sc = f.rig.spec.scale, back = sp.back * sc, span = (sp.len - sp.back) * sc;
    const q = f.rig.weaponPts(2, -back / span, 1, []); cv.line(ox + OX + q[0].x * SC, OY - q[0].y * SC, ox + OX + q[1].x * SC, OY - q[1].y * SC, [240, 240, 255], 3);
  }
  if (showHurt) for (const [n, r] of HURT) cv.circle(p[n][0], p[n][1], r * SC, [90, 90, 90]);
  if (activeBone === 'weapon') { const q = f.rig.weaponPts(3, 0.55, 1, []); for (const t of q) cv.circle(ox + OX + t.x * SC, OY - t.y * SC, 6, [255, 60, 60]); }
  else if (activeBone) cv.circle(p[activeBone][0], p[activeBone][1], 7, [255, 60, 60]);
}

function drawGround(cv, ox, G) {
  for (let x = -TW / 2; x < TW / 2; x += 2) { const wx = x / SC; const h = G.stage.height(wx, 0); cv.px(ox + OX + x, OY - h * SC + 2, [90, 120, 90]); }
}

// move を発動しながら times(秒) ごとに撮影
function captureMove(name, times, opts) {
  opts = opts || {};
  BF.game.setChars && BF.game.setChars(opts.chars);
  T.start('2p', opts.stage || 0); runFrames(130); T.skipIntro(); runFrames(10);
  const [a, b] = T.fighters();
  const G = BF.game;
  const hf = opts.half || 0.6; a.reset(-hf, 0, Math.PI / 2); b.reset(hf, 0, -Math.PI / 2);
  runFrames(10);
  const cmd = BF.moves.M[name].cmd;
  const inp = Object.assign({}, idle, opts.inp || {});
  T.raw(0, inp); T.raw(1, idle);
  if (opts.seq) { for (const [n, r] of opts.seq) { T.raw(0, Object.assign({}, idle, r)); runFrames(n); } T.raw(0, idle); }
  const tiles = [];
  let started = false, t0 = 0;
  const f0 = G.time;
  const total = times[times.length - 1] + 0.1;
  let ti = 0;
  for (let i = 0; i < 600; i++) {
    runFrames(1);
    if (i === 6 && !opts.seq) T.raw(0, idle);
    if (!started && (a.mvKey === name || a.state === 'throwing') && a.state !== 'idle') { started = true; t0 = a.mt; }
    if (started) {
      const t = a.state === 'throwing' ? a.th.t + (BF.moves.M[name].grab ? BF.moves.M[name].grab.t : 0) : a.mt;
      while (ti < times.length && t >= times[ti]) {
        const cv = new Canvas(TW, TH);
        drawGround(cv, 0, G);
        const hit = a.mv && a.mv.hits && a.mv.hits.find((h) => a.mt >= h.t0 && a.mt <= h.t1);
        drawFighter(cv, b, 0, [80, 200, 255], true);
        drawFighter(cv, a, 0, [255, 170, 60], false, hit && hit.b);
        // 時間ラベル(点の数)
        cv.line(4, 4, 4 + Math.min(240, times[ti] * 100), 4, [255, 255, 0], 2);
        tiles.push({ cv, t: times[ti], hp: b.hp, st: b.state });
        ti++;
      }
      if (ti >= times.length) break;
    }
  }
  return tiles;
}

function sheet(tiles, cols, file) {
  const rows = Math.ceil(tiles.length / cols);
  const W = cols * TW, H = rows * TH;
  const big = Buffer.alloc(W * H * 3, 0);
  tiles.forEach((t, i) => {
    const cx = (i % cols) * TW, cy = Math.floor(i / cols) * TH;
    for (let y = 0; y < TH; y++) t.cv.b.copy(big, ((cy + y) * W + cx) * 3, y * TW * 3, (y + 1) * TW * 3);
    // 枠
    for (let x = 0; x < TW; x++) { big[((cy) * W + cx + x) * 3] = 255; big[((cy + TH - 1) * W + cx + x) * 3] = 255; }
  });
  fs.writeFileSync(file, png(W, H, big));
}

if (require.main === module) {
const arg = process.argv[2] || 'jab';
const outDir = process.argv[3] || path.join(__dirname, 'out');
fs.mkdirSync(outDir, { recursive: true });
const DEFS = {
  jab: { inp: { P: true }, ts: [0.02, 0.06, 0.1, 0.13, 0.2, 0.3] },
  straight: { inp: { P: true }, ts: [0.05, 0.1, 0.14, 0.2, 0.3, 0.4] },
  elbow: { inp: { x: 1, P: true }, ts: [0.04, 0.1, 0.16, 0.2, 0.3, 0.45] },
  kick: { inp: { K: true }, ts: [0.04, 0.09, 0.15, 0.2, 0.3, 0.42] },
  midKick: { inp: { x: 1, K: true }, ts: [0.06, 0.12, 0.2, 0.24, 0.35, 0.55] },
  lowKick: { inp: { y: -1, K: true }, ts: [0.04, 0.08, 0.13, 0.17, 0.25, 0.38] },
  backfist: { inp: { x: -1, P: true }, ts: [0.06, 0.12, 0.18, 0.22, 0.3, 0.5] },
  doublePalm: { inp: { mPK: true }, ts: [0.06, 0.16, 0.22, 0.28, 0.4, 0.6] },
  summer: { inp: { y: -1, mPK: true }, ts: [0.06, 0.14, 0.2, 0.26, 0.32, 0.38, 0.44, 0.5, 0.6, 0.75, 0.9, 0.95] },
  spinKick: { inp: { mKG: true }, ts: [0.05, 0.12, 0.2, 0.26, 0.3, 0.36, 0.5, 0.7] },
  sweep: { inp: { y: -1, mKG: true }, ts: [0.06, 0.14, 0.22, 0.26, 0.3, 0.36, 0.5, 0.8] },
  axeKick: { inp: { x: 1, mKG: true }, ts: [0.1, 0.2, 0.3, 0.36, 0.4, 0.46, 0.6, 0.9] },
  giantSwing: { seq: [[6, { y: -1 }], [4, { x: 1 }], [3, { x: 1, mPG: true }]], inp: {}, ts: [0.1, 0.2, 0.3, 0.6, 0.9, 1.1, 1.3, 1.5, 1.7, 2.0, 2.4, 2.7] },
  seiken: { chars: [0, 0], seq: [[6, { y: -1 }], [4, { x: 1 }], [3, { x: 1, mPK: true }]], inp: {}, ts: [0.08, 0.16, 0.22, 0.26, 0.34, 0.5, 0.7, 0.84] },
  suiPunch: { chars: [1, 0], seq: [[6, { y: -1 }], [4, { x: 1 }], [3, { x: 1, mPK: true }]], inp: {}, ts: [0.05, 0.12, 0.18, 0.22, 0.3, 0.45, 0.6, 0.78] },
  kunai: { chars: [8, 0], inp: { P: true }, ts: [0.03, 0.06, 0.1, 0.13, 0.2, 0.3] },
  shuriken: { chars: [8, 0], inp: { mPK: true }, ts: [0.05, 0.1, 0.17, 0.2, 0.3, 0.45] },
  bananeira: { chars: [9, 0], seq: [[6, { y: -1 }], [4, { x: 1 }], [3, { x: 1, mPK: true }]], inp: {}, ts: [0.06, 0.14, 0.22, 0.3, 0.36, 0.42, 0.5, 0.6, 0.7, 0.8, 0.9, 0.98] },
  yorikiri: { chars: [3, 0], seq: [[6, { y: -1 }], [4, { x: 1 }], [3, { x: 1, mPG: true }]], inp: {}, ts: [0.1, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2, 1.4, 1.5, 1.6, 1.8, 2.0] },
  kote: { chars: [7, 0], seq: [[6, { y: -1 }], [4, { x: 1 }], [3, { x: 1, mPG: true }]], inp: {}, ts: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2] },
  k_kote: { chars: [10, 0], half: 0.85, inp: { P: true }, ts: [0.03, 0.06, 0.1, 0.13, 0.18, 0.3] },
  k_men: { chars: [10, 0], half: 0.9, inp: { x: 1, P: true }, ts: [0.05, 0.14, 0.2, 0.26, 0.34, 0.5] },
  k_do: { chars: [10, 0], half: 0.9, inp: { y: -1, P: true }, ts: [0.05, 0.12, 0.18, 0.24, 0.3, 0.45] },
  k_tsuki: { chars: [10, 0], half: 0.9, inp: { K: true }, ts: [0.04, 0.1, 0.16, 0.2, 0.26, 0.4] },
  k_menIppon: { chars: [10, 0], half: 1.0, seq: [[6, { y: -1 }], [4, { x: 1 }], [3, { x: 1, mPK: true }]], inp: {}, ts: [0.1, 0.22, 0.3, 0.38, 0.46, 0.7] },
  n_tsuki: { chars: [11, 0], half: 1.1, inp: { P: true }, ts: [0.04, 0.1, 0.16, 0.2, 0.26, 0.4] },
  n_men: { chars: [11, 0], half: 1.1, inp: { x: 1, P: true }, ts: [0.06, 0.16, 0.24, 0.3, 0.38, 0.55] },
  n_sune: { chars: [11, 0], half: 1.1, inp: { y: -1, P: true }, ts: [0.05, 0.1, 0.16, 0.22, 0.3, 0.5] },
  n_nagiharai: { chars: [11, 0], half: 1.1, inp: { x: 1, K: true }, ts: [0.1, 0.24, 0.32, 0.38, 0.46, 0.7] },
  n_kaiten: { chars: [11, 0], half: 1.1, inp: { mPK: true }, ts: [0.06, 0.12, 0.2, 0.28, 0.36, 0.44, 0.52, 0.64] },
  n_senpu: { chars: [11, 0], half: 1.1, seq: [[6, { y: -1 }], [4, { x: 1 }], [3, { x: 1, mPK: true }]], inp: {}, ts: [0.14, 0.3, 0.45, 0.6, 0.75, 0.95] },
  taiatari: { chars: [10, 0], half: 0.8, inp: { mPG: true }, ts: [0.06, 0.14, 0.22, 0.3, 0.4, 0.6] },
  throw: { inp: { mPG: true }, ts: [0.1, 0.2, 0.4, 0.55, 0.7, 0.85, 1.0, 1.2, 1.4, 1.6] }
};
const names = arg === 'all' ? Object.keys(DEFS) : [arg];
for (const n of names) {
  const d = DEFS[n];
  const tiles = captureMove(n, d.ts, { inp: d.inp, seq: d.seq, chars: d.chars, half: d.half });
  if (!tiles.length) { console.log('skip', n); continue; }
  sheet(tiles, Math.min(6, tiles.length), path.join(outDir, n + '.png'));
  console.log(n, tiles.length, 'tiles', tiles.map((t) => t.hp).join(','));
}

}
module.exports = { Canvas, drawFighter, png, TW, TH, SC, OX, OY, captureMove, sheet };

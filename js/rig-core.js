// ポーズ定義と補間(関節角の数値処理)。骨格の実体は rig-babylon.js。
// キャラはローカル +Z が正面、+Y が上、+X がキャラの左。
// 角度は度。腕/脚: s=前方スイング(+で前), o=外側への開き, e/k=肘/膝の曲げ。
(function (BF) {
  'use strict';
  const R = Math.PI / 180;
  const KEYS = ['y', 'lean', 'twist', 'roll', 'sp', 'st', 'sr', 'hp', 'hy', 'fz',
    'las', 'lao', 'lae', 'ras', 'rao', 'rae', 'lls', 'llo', 'llk', 'rls', 'rlo', 'rlk'];

  // 構え(基本姿勢)。右手右足が前。
  const DEF = {
    y: 0, lean: 6, twist: 22, roll: 0, sp: 6, st: -8, sr: 0, hp: -4, hy: -14, fz: 0,
    las: 35, lao: 18, lae: 105, ras: 55, rao: 12, rae: 95,
    lls: -18, llo: 10, llk: 14, rls: 22, rlo: 8, rlk: 22
  };

  const mk = (p) => Object.assign({}, DEF, p || {});
  const lerpPose = (a, b, t, out) => {
    out = out || {};
    for (const k of KEYS) out[k] = a[k] + (b[k] - a[k]) * t;
    return out;
  };
  const wrap = (v) => ((v + 180) % 360 + 360) % 360 - 180;
  const normalizePose = (p) => {
    const o = Object.assign({}, p);
    o.lean = wrap(o.lean); o.twist = wrap(o.twist); o.roll = wrap(o.roll);
    return o;
  };

  BF.rig = { KEYS, DEF, mk, lerpPose, normalizePose, wrap };
})(window.BF = window.BF || {});

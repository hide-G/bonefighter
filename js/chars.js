// キャラクター定義。体格(骨の長さ/太さ/肩幅)・構え・技の差し替え(alias)・性能補正。
// 描画は骨の棒線のみ(ルール: .kiro/steering/bone-style.md)
(function (BF) {
  'use strict';

  // 技スロット(コマンド → 基本技キー)。キャラごとに alias で別の技に差し替える
  const SLOTS = [
    { cmd: 'P', base: 'jab', ev: 'P', dir: 'N' },
    { cmd: '→P', base: 'elbow', ev: 'P', dir: 'F' },
    { cmd: '←P', base: 'backfist', ev: 'P', dir: 'B' },
    { cmd: '↓P', base: 'lowPunch', ev: 'P', dir: 'D' },
    { cmd: 'K', base: 'kick', ev: 'K', dir: 'N' },
    { cmd: '→K', base: 'midKick', ev: 'K', dir: 'F' },
    { cmd: '↓K', base: 'lowKick', ev: 'K', dir: 'D' },
    { cmd: 'P+K', base: 'doublePalm', ev: 'PK', dir: 'N' },
    { cmd: '↓P+K', base: 'summer', ev: 'PK', dir: 'D' },
    { cmd: 'K+G', base: 'spinKick', ev: 'KG', dir: 'N' },
    { cmd: '→K+G', base: 'axeKick', ev: 'KG', dir: 'F' },
    { cmd: '↓K+G', base: 'sweep', ev: 'KG', dir: 'D' },
    { cmd: 'P+G', base: 'throw', ev: 'PG', dir: 'N' },
    { cmd: '↓→P+G', base: 'sp1', ev: 'SP1', dir: 'N' },
    { cmd: '↓→P+K', base: 'sp2', ev: 'SP2', dir: 'N' }
  ];
  // 必殺技の既定(流派固有の必殺技が無いキャラ用)
  const DEFAULT_ALIAS = { sp1: 'throw', sp2: 'doublePalm' };
  // コマンドの基本技キー → そのキャラが実際に出す技キー
  // alias の値が null = そのキャラにはその技が無い(戻り値 null)
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  // lv: 酔拳の酔いレベル。unlock に書いた技は、そのレベルに達すると使える
  function resolve(ch, key, lv) {
    const al = ch.alias || {};
    let r;
    if (has(al, key)) r = al[key];
    else { const d = DEFAULT_ALIAS[key]; r = d ? (has(al, d) ? al[d] : d) : key; }
    const u = ch.unlock && ch.unlock[key];
    if (!r && u && (lv || 0) >= u.lv) return u.to;
    return r;
  }

  const CHARS = [
    {
      id: 'karate', name: '空手家 剛', style: '空手', sex: '男', age: 24, height: 175,
      desc: '基本に忠実なバランス型。三段攻撃と宙返り蹴りが素直に使える。',
      spec: { scale: 1.0, acc: { belt: 0x222222 } },
      stance: {}, alias: { sp2: 'seiken' }, mod: { spd: 1.0, dmg: 1.0, grab: 1.0 }
    },
    {
      id: 'zui', name: '酔拳師 老酔', style: '酔拳', sex: '男', age: 52, height: 168,
      desc: '千鳥足で揺れる構え。K+Gで酒を飲むほど(最大3杯)攻撃力が上がり、技が増える。ただし酔うほど打たれ弱い。',
      spec: { scale: 0.96, thick: 0.85, shW: 0.95, headR: 1.08, acc: { gourd: true } },
      stance: { lean: 15, sp: 14, hp: 6, hy: -6, las: 20, lao: 30, lae: 70, ras: 45, rao: 28, rae: 60, lls: -10, llo: 18, llk: 22, rls: 14, rlo: 18, rlk: 28, twist: 10, st: 0 },
      sway: 1,
      alias: { jab: 'backfist', kick: 'hiKick', midKick: 'spinKick', lowKick: 'sweep', elbow: 'backfist', sp2: 'suiPunch', spinKick: 'drink', summer: null, axeKick: null, sp1: null },
    drunk: true, // 酒を飲んだ回数(酔いレベル 0-3)で強くなる
    unlock: { summer: { lv: 1, to: 'summer' }, axeKick: { lv: 2, to: 'axeKick' }, sp1: { lv: 3, to: 'suiRenda' } },
    label: { summer: { ja: '酔月の宙返り蹴り', en: 'Drunken Moon Flip Kick' }, axeKick: { ja: '酔いどれ踵落とし', en: 'Drunken Axe Kick' } },
      mod: { spd: 0.95, dmg: 1.0, grab: 1.0 }
    },
    {
      id: 'pro', name: 'プロレスラー 轟', style: 'プロレス', sex: '男', age: 38, height: 192,
      desc: '巨体の怪力。ラリアットと投げが強いが動きは重い。',
      spec: { scale: 1.1, thick: 1.5, shW: 1.3, hipW: 1.1, torsoK: 1.05, headR: 0.95, glove: 1.1, acc: { belt: 0xd02020 } },
      stance: { lean: 10, twist: 15, las: 45, lao: 40, lae: 85, ras: 55, rao: 38, rae: 85, lls: -16, llo: 22, llk: 22, rls: 18, rlo: 20, rlk: 26 },
      alias: { sp1: 'giantSwing', sp2: 'lariat', elbow: 'lariat', backfist: 'lariat', kick: 'midKick', midKick: 'knee', lowKick: 'lowKick', hiKick: 'midKick', summer: null, spinKick: null, axeKick: null, sweep: null },
      mod: { spd: 0.88, dmg: 1.2, grab: 1.25 }
    },
    {
      id: 'sumo', name: '力士 大波', style: '相撲', sex: '男', age: 30, height: 183,
      desc: '重量級。張り手からぶちかましの突進、腰の重い構え。',
      spec: { scale: 1.04, thick: 2.0, shW: 1.35, hipW: 1.5, torsoK: 0.95, legK: 0.85, headR: 0.95, glove: 1.2, acc: { topknot: true, belt: 0xeeeeee } },
      stance: { lean: 18, sp: 14, twist: 0, st: 0, hy: 0, las: 40, lao: 45, lae: 55, ras: 40, rao: 45, rae: 55, lls: 30, llo: 40, llk: 60, rls: 30, rlo: 40, rlk: 60 },
      alias: { sp1: 'yorikiri', sp2: 'shoulder', jab: 'palm', elbow: 'shoulder', kick: 'lowKick', midKick: 'doublePalm', hiKick: 'palm', backfist: 'palm', lowPunch: 'lowKick', summer: null, spinKick: null, axeKick: null, sweep: null },
      label: {
      shoulder: { ja: 'ぶちかまし', en: 'Buchikamashi (Charge)' }, palm: { ja: '張り手', en: 'Harite (Open-Hand Slap)' }, doublePalm: { ja: '突っ張り', en: 'Tsuppari (Double Thrust)' }
    },
    mod: { spd: 0.85, dmg: 1.25, grab: 1.2 }
    },
    {
      id: 'tkd', name: 'テコンドー ミナ', style: 'テコンドー', sex: '女', age: 20, height: 171,
      desc: '長い脚と跳ねる構え。蹴り技が速く、パンチは弱い。',
      spec: { scale: 0.98, legK: 1.15, torsoK: 0.92, shW: 0.85, hipW: 1.1, thick: 0.8, headR: 1.0, acc: { ponytail: true, belt: 0x222222 } },
      stance: { lean: 2, las: 45, lao: 25, lae: 85, ras: 40, rao: 20, rae: 90, lls: -22, llo: 14, llk: 20, rls: 28, rlo: 12, rlk: 26 },
      bounce: 1,
      alias: { sp2: 'summer', doublePalm: 'sideKick', summer: null, sweep: null, elbow: 'sideKick', midKick: 'sideKick', backfist: 'spinKick' },
      mod: { spd: 1.12, dmg: 1.0, grab: 0.9, kickDmg: 1.2, punchDmg: 0.75 }
    },
    {
      id: 'box', name: 'ボクサー リサ', style: 'ボクシング', sex: '女', age: 28, height: 166,
      desc: '蹴らない。高いガードから素早いパンチ連打とアッパー。',
      spec: { scale: 0.95, shW: 0.95, hipW: 1.05, thick: 0.9, glove: 1.7, acc: { ponytail: true } },
      stance: { lean: 10, twist: 30, st: -12, sp: 12, las: 90, lao: 14, lae: 140, ras: 95, rao: 10, rae: 142, lls: -12, llo: 10, llk: 16, rls: 14, rlo: 8, rlk: 20, hp: 4 },
      bounce: 1,
      alias: { sp2: 'uppercut', doublePalm: 'hook', kick: 'straight', midKick: 'hook', lowKick: 'lowPunch', hiKick: 'hook', elbow: 'hook', backfist: 'hook', summer: null, spinKick: null, axeKick: null, sweep: null },
      mod: { spd: 1.15, dmg: 1.0, grab: 0.85 }
    },
    {
      id: 'muay', name: 'ムエタイ ナーク', style: 'ムエタイ', sex: '男', age: 26, height: 178,
      desc: '首相撲と肘膝。ミドルと膝が強烈で、肘も重い。',
      spec: { scale: 1.02, legK: 1.05, shW: 1.05, thick: 1.0, acc: { headband: 0xffd24a } },
      stance: { lean: 4, las: 78, lao: 22, lae: 118, ras: 82, rao: 20, rae: 122, lls: -14, llo: 10, llk: 18, rls: 20, rlo: 8, rlk: 22 },
      alias: { sp2: 'knee', doublePalm: 'elbow', kick: 'midKick', midKick: 'knee', spinKick: 'midKick', backfist: 'elbow', summer: null, axeKick: null, sweep: null },
      label: { elbow: { ja: 'ソーク(肘打ち)', en: 'Sok (Elbow Strike)' } },
    mod: { spd: 1.0, dmg: 1.1, grab: 1.0, kickDmg: 1.15 }
    },
    {
      id: 'aiki', name: '合気道 静', style: '合気道', sex: '女', age: 45, height: 160,
      desc: '小柄で力は弱いが、投げの間合いが広く投げが強力。',
      spec: { scale: 0.92, shW: 0.8, hipW: 1.15, thick: 0.75, headR: 1.05, acc: { belt: 0x222244 } },
      stance: { lean: 3, twist: 8, st: -4, las: 55, lao: 12, lae: 40, ras: 65, rao: 10, rae: 45, lls: -14, llo: 8, llk: 12, rls: 18, rlo: 6, rlk: 16 },
      alias: { sp1: 'kote', sp2: 'doublePalm', doublePalm: 'palm', shoulder: 'doublePalm', jab: 'palm', elbow: 'palm', backfist: 'palm', kick: 'lowKick', midKick: 'lowKick', hiKick: 'palm', summer: null, spinKick: null, axeKick: null, sweep: null },
      label: { palm: { ja: '当身(掌)', en: 'Atemi (Palm Strike)' }, doublePalm: { ja: '双掌当身', en: 'Sosho Atemi (Double Palm)' } },
    mod: { spd: 1.0, dmg: 0.8, grab: 1.45, throwDmg: 1.35 }
    }
  ];

  CHARS.push({
    id: 'ninja', name: 'くノ一 紅', style: '忍術', sex: '女', age: 24, height: 163,
    desc: '素早い小柄な忍。苦無の連打と手裏剣(P+K)で間合いを支配する。',
    spec: { scale: 0.95, torsoK: 0.95, shW: 0.85, hipW: 1.05, thick: 0.7, acc: { ponytail: true, scarf: 0xd02030, belt: 0x222222 } },
    stance: { lean: 14, sp: 14, twist: 25, las: 60, lao: 20, lae: 110, ras: 70, rao: 12, rae: 115, lls: -22, llo: 12, llk: 30, rls: 26, rlo: 8, rlk: 38 },
    bounce: 0.6,
    alias: { sp2: 'summer', jab: 'kunai', elbow: 'kunai', backfist: 'kunai', doublePalm: 'shuriken', midKick: 'sideKick', summer: null, axeKick: null, sweep: null },
    mod: { spd: 1.2, dmg: 0.9, grab: 0.9 }
  });
  CHARS.push({
    id: 'capo', name: 'カポエイリスタ ジョゴ', style: 'カポエイラ', sex: '男', age: 27, height: 182,
    desc: '踊るように揺れるジンガ。足技中心で、倒立からの蹴りが必殺。',
    spec: { scale: 1.03, legK: 1.12, torsoK: 0.95, shW: 0.98, thick: 0.9, headR: 0.98, acc: { belt: 0xffffff } },
    stance: { lean: 8, sp: 8, twist: 10, st: 0, hy: -6, las: 40, lao: 25, lae: 80, ras: 30, rao: 25, rae: 70, lls: -30, llo: 16, llk: 30, rls: 30, rlo: 16, rlk: 36 },
    ginga: 1,
    alias: { sp2: 'bananeira', jab: 'backfist', kick: 'hiKick', midKick: 'sideKick', lowKick: 'sweep', elbow: 'sideKick', hiKick: 'spinKick', doublePalm: 'sideKick', backfist: 'hiKick', axeKick: null },
    mod: { spd: 1.05, dmg: 1.0, grab: 0.9, kickDmg: 1.15, punchDmg: 0.7 }
  });

  // ---- 武器キャラ(武器は骨とは別色の棒。腕の角度は tools/weapon-gen.js が「武器をこの位置・向きに」から求めて js/moves-weapon.js に出力) ----
  CHARS.push({
    id: 'kendo', name: '剣道部 蒼', style: '剣道', sex: '男', age: 17, height: 171,
    desc: '竹刀の長い間合いで、面・小手・胴を打ち分ける高校生。蹴りは使わず、投げの代わりに体当たり。',
    spec: { scale: 0.98, shW: 0.95, thick: 0.85, headR: 1.04, acc: { headband: 0xffffff, belt: 0x1a2a55 },
      weapon: { kind: 'shinai', len: 1.15, back: 0.06, sep: 0.2, color: 0xe9d7a1, handleColor: 0x3b2a1a, tipColor: 0xcfa24a } },
    stance: { lean: 4, sp: 4, twist: 14, st: 0, hp: -2, hy: -14, lls: -14, llo: 8, llk: 18, rls: 22, rlo: 6, rlk: 20 },
    alias: { throw: 'taiatari', sp1: null, jab: 'k_kote', elbow: 'k_men', backfist: 'k_hikimen', lowPunch: 'k_do', kick: 'k_tsuki', midKick: null, lowKick: null,
      doublePalm: 'k_kotemen', summer: null, sp2: 'k_menIppon', spinKick: null, axeKick: null, sweep: null },
    label: { taiatari: { ja: '体当たり', en: 'Tai-atari (Body Check)' } },
    reach: 1.45, mod: { spd: 1.08, dmg: 0.95, grab: 1.0 }
  });
  CHARS.push({
    id: 'naginata', name: '薙刀家 凛', style: '薙刀', sex: '女', age: 20, height: 163,
    desc: '長い薙刀で間合いを支配する女子大生。足元の払いと回転が得意。投げの代わりに体当たり。',
    spec: { scale: 0.95, shW: 0.85, hipW: 1.1, thick: 0.78, acc: { ponytail: true, headband: 0xe03a5a, belt: 0xffffff },
      weapon: { kind: 'naginata', len: 1.9, back: 0.14, sep: 0.5, color: 0x9a6a3a, bladeColor: 0xe6eef8, capColor: 0xb8b8c0 } },
    stance: { lean: 6, sp: 6, twist: 24, st: 0, hp: -3, hy: -20, lls: -18, llo: 10, llk: 20, rls: 24, rlo: 8, rlk: 22 },
    alias: { throw: 'taiatari', sp1: null, jab: 'n_tsuki', elbow: 'n_men', backfist: 'n_ishizuki', lowPunch: 'n_sune', kick: 'n_barai', midKick: 'n_nagiharai', lowKick: null,
      doublePalm: 'n_kaiten', summer: null, sp2: 'n_senpu', spinKick: null, axeKick: null, sweep: null },
    label: { taiatari: { ja: '体当たり', en: 'Tai-atari (Body Check)' } },
    reach: 1.7, mod: { spd: 0.93, dmg: 0.92, grab: 1.0 }
  });

  const byId = (id) => CHARS.find((c) => c.id === id);
  BF.chars = { CHARS, SLOTS, DEFAULT_ALIAS, resolve, byId };
})(window.BF = window.BF || {});

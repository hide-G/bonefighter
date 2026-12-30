// 表示言語(日本語 / English)。技名は適切な英訳が難しいものはローマ字(日本語の技名を尊重)。
(function (BF) {
  'use strict';

  const DICT = {
    ja: {
      tag: '骨格3D対戦格闘 - 6ボタンパッド対応',
      help: '移動: 十字キー / 左右=前後、下=しゃがみ、上=ジャンプ ・ 下段 左から G=ガード P=パンチ K=キック(セガサターン配置) ・ 同時押し: P+G=投げ / P+K=キャラ固有の技 / K+G=キャラ固有の技(無いキャラもいる) / P+K+G と 上or下=軸移動(上=画面奥 下=手前)<br>必殺技: ↓→ + P+G(投げ系) または ↓→ + P+K(打撃系)。キーボード: WASD(または矢印) + J K L + U I O、P+K+G は J+K+L。メニュー: 方向キーとEnter / パッドのPボタン。',
      'menu.cpu': 'CPUと対戦 (1P)', 'menu.2p': '2人対戦 (2P)', 'menu.p1': 'P1キャラ', 'menu.p2': '相手キャラ', 'menu.stage': 'ステージ',
      'menu.level': 'CPUの強さ', 'menu.config': 'ゲームパッドのボタン設定', 'menu.moves': '技表・操作説明', 'menu.lang': '言語 / Language',
      'level.1': 'よわい', 'level.2': 'ふつう', 'level.3': 'つよい',
      random: 'ランダム(試合ごと)', 'random.desc': '試合ごとに全キャラの中から選ばれます。',
      'profile.line': '{0} / {1}歳 / {2}cm', opp: '相手',
      sex_m: '男', sex_f: '女',
      'pad.found': 'パッド検出: {0}', 'pad.none': 'ゲームパッド未検出(ボタンを1回押すと認識されます)。キーボードでも遊べます。',
      'pad.missing': 'ゲームパッドが見つかりません。パッドのボタンを押してからもう一度試してください。',
      'cfg.title': 'ボタン設定', 'cfg.prompt': '{0} に使うボタンを押してください ({1}/6)', 'cfg.done': '{0} = ボタン{1}', 'cfg.cancel': 'Escでキャンセル', 'cfg.pressed': '押されているボタン番号: {0}',
      'act.P': 'パンチ', 'act.K': 'キック', 'act.G': 'ガード', 'act.PK': 'パンチ+キック', 'act.PG': 'パンチ+ガード', 'act.KG': 'キック+ガード',
      'moves.title': '技表', 'moves.intro': '方向は自分から見た向き(→=相手方向 ←=逆 ↓=しゃがみ)。2ボタン技は6ボタンパッドの専用ボタン1つで出せます。',
      'moves.head': 'P1キャラ: {0}(キャラ選択で変えると技表も変わります)',
      'sel.p1': 'P1 キャラクター選択', 'sel.p2': 'P2 キャラクター選択', 'sel.cpu': '対戦相手(CPU)を選択', 'sel.ok': '決定', 'sel.back': '戻る',
      'sel.hint': '← → ↑ ↓ で選択 ・ Enter / Pボタンで決定 ・ Esc / Kボタンで戻る ・ タップ: 1回目で選択、2回目で決定', 'sel.you': 'P1: {0}',
      'moves.axis': '軸移動', 'moves.axisCmd': 'P+K+G + ↑/↓', 'moves.axisDesc': '↑=画面奥へ / ↓=手前へ', 'moves.none': '(なし)', 'moves.unlock': '酔いLv{0}で解放: {1}', drunk: '酔い',
      'moves.foot': '連係: P,P,K / →P,P,P(連続入力。当てると次へつながる) ・ 空中でP/K: とび蹴り',
      'moves.back': '投げは P+G、相手より先に P+G を押すと投げ抜け。Esc / Enter / タップで戻る',
      'pause.hint': 'Enter: 再開 / Q: メニューへ', 'pause.resume': '再開', 'pause.menu': 'メニューへ',
      rotate: '端末を横向きにしてください',
      special: '必殺技!', escape: '投げ抜け', win: '{0} WIN', draw: 'DRAW', toMenu: 'Enter / Pキー / タップ で メニューへ',
      wall: '壁激突!', 'cmd.special': '必殺', 'cmd.proj': '飛び道具'
    },
    en: {
      tag: 'Skeleton 3D fighting game - 6-button pad ready',
      help: 'Move: D-pad (→ forward, ← back, ↓ crouch, ↑ jump) · Bottom row, left to right: G=Guard P=Punch K=Kick (Saturn layout) · Combos: P+G = throw / P+K = fighter-specific move / K+G = fighter-specific move (some fighters have none) / P+K+G with ↑ or ↓ = axis move (↑ into the screen, ↓ toward you)<br>Specials: ↓→ + P+G (grapple) or ↓→ + P+K (strike). Keyboard: WASD (or arrows) + J K L + U I O; P+K+G = J+K+L. Menu: arrows + Enter / pad P button.',
      'menu.cpu': 'Vs CPU (1P)', 'menu.2p': 'Two Players (2P)', 'menu.p1': 'P1 Fighter', 'menu.p2': 'Opponent', 'menu.stage': 'Stage',
      'menu.level': 'CPU Level', 'menu.config': 'Gamepad Button Setup', 'menu.moves': 'Move List & Controls', 'menu.lang': '言語 / Language',
      'level.1': 'Easy', 'level.2': 'Normal', 'level.3': 'Hard',
      random: 'Random (each match)', 'random.desc': 'A fighter is picked from the whole roster for every match.',
      'profile.line': '{0} / age {1} / {2} cm', opp: 'Opponent',
      sex_m: 'Male', sex_f: 'Female',
      'pad.found': 'Gamepad detected: {0}', 'pad.none': 'No gamepad detected (press any button once to wake it). The keyboard works too.',
      'pad.missing': 'No gamepad found. Press a button on the pad and try again.',
      'cfg.title': 'Button Setup', 'cfg.prompt': 'Press the button for {0} ({1}/6)', 'cfg.done': '{0} = Button {1}', 'cfg.cancel': 'Esc to cancel', 'cfg.pressed': 'Pressed button numbers: {0}',
      'act.P': 'Punch', 'act.K': 'Kick', 'act.G': 'Guard', 'act.PK': 'Punch+Kick', 'act.PG': 'Punch+Guard', 'act.KG': 'Kick+Guard',
      'moves.title': 'Move List', 'moves.intro': 'Directions are relative to your fighter (→ toward the opponent, ← away, ↓ crouch). Two-button moves have a dedicated button on a 6-button pad.',
      'moves.head': 'P1 fighter: {0} (the list follows the fighter you pick on the select screen)',
      'sel.p1': 'P1: SELECT YOUR FIGHTER', 'sel.p2': 'P2: SELECT YOUR FIGHTER', 'sel.cpu': 'SELECT YOUR OPPONENT (CPU)', 'sel.ok': 'OK', 'sel.back': 'Back',
      'sel.hint': 'Arrows to choose · Enter / P button to confirm · Esc / K button to go back · Touch: tap once to choose, tap again to confirm', 'sel.you': 'P1: {0}',
      'moves.axis': 'Axis Move', 'moves.axisCmd': 'P+K+G + ↑/↓', 'moves.axisDesc': '↑ = into the screen / ↓ = toward you', 'moves.none': '(none)', 'moves.unlock': 'Unlocks at Drunk Lv{0}: {1}', drunk: 'Drunk',
      'moves.foot': 'Combos: P,P,K / →P,P,P (press in sequence; they link when the previous hit connects) · Air P/K: flying kick',
      'moves.back': 'Throw: P+G. Press P+G first to escape a throw. Esc / Enter / tap to go back',
      'pause.hint': 'Enter: Resume / Q: Menu', 'pause.resume': 'Resume', 'pause.menu': 'Menu',
      rotate: 'Please rotate your device to landscape',
      special: 'SPECIAL!', escape: 'THROW ESCAPE', win: '{0} WINS', draw: 'DRAW', toMenu: 'Press Enter / P / tap to return to the menu',
      wall: 'WALL HIT!', 'cmd.special': 'Special', 'cmd.proj': 'Projectile'
    }
  };

  // 英語名(日本語名は moves.js / chars.js / stages.js 側)
  const MOVE_EN = {
    jab: 'Jab', straight: 'Straight', hiKick: 'One-Two Kick', elbow: 'Kosai: Elbow', palm: 'Kosai: Palm', shoulder: 'Kosai: Shoulder',
    kick: 'High Kick', midKick: 'Middle Kick', lowKick: 'Low Kick', lowPunch: 'Crouch Punch', backfist: 'Back Fist',
    doublePalm: 'Soshoda (Double Palm)', summer: 'Tsukikage Flip Kick', spinKick: 'Senpuukyaku (Whirlwind Kick)', sweep: 'Ashibarai (Leg Sweep)',
    axeKick: 'Rakuseikakato (Axe Kick)', jumpKick: 'Flying Kick', giantSwing: 'Daikaiten Nage (Giant Swing)', throw: 'Seoi Nage (Shoulder Throw)',
    lariat: 'Lariat', hook: 'Hook', uppercut: 'Uppercut', knee: 'Knee Strike', sideKick: 'Side Kick',
    seiken: 'Seiken Zuki', suiPunch: 'Chidori Zuki', kunai: 'Kunai Thrust', shuriken: 'Shuriken',
    drink: 'Drink (Sake)', suiRenda: 'Suihassen Ranbu (Drunken Barrage)', bananeira: 'Bananeira (Handstand Kick)', yorikiri: 'Yorikiri (Force Out)', kote: 'Kote Gaeshi',
    taiatari: 'Tai-atari (Body Check)', k_kote: 'Kote (Wrist Strike)', k_men: 'Men (Head Strike)', k_hikimen: 'Hiki-Men (Retreating Strike)', k_do: 'Do (Torso Strike)',
    k_tsuki: 'Tsuki (Thrust)', k_kotemen: 'Kote-Men (Combo)', k_menIppon: 'Men Ippon!', n_tsuki: 'Tsuki (Thrust)', n_men: 'Men (Overhead Cut)',
    n_ishizuki: 'Ishizuki (Butt Strike)', n_sune: 'Sune (Shin Strike)', n_barai: 'Barai (Sweep)', n_nagiharai: 'Nagiharai (Wide Sweep)', n_kaiten: 'Kaiten (Spin)', n_senpu: 'Senpu (Whirlwind)'
  };
  const CHAR_EN = {
    karate: { name: 'Karateka Go', style: 'Karate', desc: 'Well-balanced all-rounder. Three-hit chains and a somersault kick come naturally.' },
    zui: { name: 'Drunken Master Rosui', style: 'Drunken Fist', desc: 'A staggering stance. Drink (K+G, up to 3 times) to hit harder and unlock new moves, but you also take more damage.' },
    pro: { name: 'Pro Wrestler Todoroki', style: 'Pro Wrestling', desc: 'Huge and powerful but slow. Strong lariat and the Giant Swing.' },
    sumo: { name: 'Rikishi Onami', style: 'Sumo', desc: 'Heavyweight. Open-hand slaps into a charge, from a low heavy stance.' },
    tkd: { name: 'Taekwondo Mina', style: 'Taekwondo', desc: 'Long legs and a bouncy stance. Fast, strong kicks; weak punches.' },
    box: { name: 'Boxer Lisa', style: 'Boxing', desc: 'Never kicks. High guard, fast punch combos and uppercuts.' },
    muay: { name: 'Muay Thai Nak', style: 'Muay Thai', desc: 'Elbows and knees. Strong middle kicks and knee strikes.' },
    aiki: { name: 'Aikidoka Shizuka', style: 'Aikido', desc: 'Small and light-hitting, but a wide throw range and powerful throws.' },
    ninja: { name: 'Kunoichi Kurenai', style: 'Ninjutsu', desc: 'Fast and small. Controls range with kunai jabs and shuriken (P+K).' },
    capo: { name: 'Capoeirista Jogo', style: 'Capoeira', desc: 'Swaying ginga and acrobatic kicks. The handstand kick is the finisher.' },
    kendo: { name: 'Kendoka Ao', style: 'Kendo', desc: 'A high schooler with a long shinai, mixing Men, Kote and Do strikes. No kicks; a body check replaces the throw.' },
    naginata: { name: 'Naginata Rin', style: 'Naginata', desc: 'A college student who controls space with a long naginata: low sweeps and spins. A body check replaces the throw.' }
  };
  const STAGE_EN = {
    dojo: 'Stone Stage (flat, ring-out)', hill: 'Windy Hill (slopes)', valley: 'Terraced Valley (steps)',
    sky: 'Sky Temple (mound, ring-out)', container: 'Inside a Container (rectangular walls)'
  };

  const I = BF.i18n = { lang: 'ja', listeners: [] };
  try { I.lang = localStorage.getItem('bf_lang') || ((navigator.language || '').toLowerCase().startsWith('ja') ? 'ja' : 'en'); } catch (e) { /* noop */ }
  if (I.lang !== 'ja' && I.lang !== 'en') I.lang = 'ja';

  I.t = function (key) {
    const d = DICT[I.lang][key] != null ? DICT[I.lang][key] : DICT.ja[key];
    let s = d != null ? d : key;
    for (let i = 1; i < arguments.length; i++) s = s.split('{' + (i - 1) + '}').join(arguments[i]);
    return s;
  };
  I.move = function (key, ch) {
    const m = BF.moves.M[key];
    if (ch && ch.label && ch.label[key]) return ch.label[key][I.lang];
    return I.lang === 'en' ? (MOVE_EN[key] || (m && m.name) || key) : ((m && m.name) || key);
  };
  I.char = function (ch) {
    const en = I.lang === 'en';
    return { name: en ? CHAR_EN[ch.id].name : ch.name, style: en ? CHAR_EN[ch.id].style : ch.style, desc: en ? CHAR_EN[ch.id].desc : ch.desc, sex: I.t(ch.sex === '男' ? 'sex_m' : 'sex_f') };
  };
  I.stage = function (st) { return I.lang === 'en' ? STAGE_EN[st.id] : st.name; };
  I.action = (a) => I.t('act.' + a);
  I.applyStatic = function () {
    if (!document.querySelectorAll) return;
    document.documentElement.lang = I.lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = I.t(el.getAttribute('data-i18n')); });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = I.t(el.getAttribute('data-i18n-html')); });
  };
  I.set = function (lang) {
    I.lang = lang; try { localStorage.setItem('bf_lang', lang); } catch (e) { /* noop */ }
    I.applyStatic(); I.listeners.forEach((f) => f());
  };
  I.toggle = () => I.set(I.lang === 'ja' ? 'en' : 'ja');
  I.onChange = (f) => I.listeners.push(f);
})(window.BF = window.BF || {});

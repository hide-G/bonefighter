// ゲーム本体: 描画・カメラ・ラウンド進行・メニュー・ボタン設定
(function (BF) {
  'use strict';
  const { M } = BF.moves;
  const $ = (id) => document.getElementById(id);
  const ROUND_TIME = 60, WINS = 2;

  const G = BF.game = {
    time: 0, stage: null, camN: { x: 0, z: 1 }, camR: { x: 1, z: 0 },
    mode: 'menu', phase: 'none', fighters: [], moveStamp: [0, 0],
    audio: BF.audio, freeze: 0, shakeAmt: 0, effects: [], slow: 1
  };

  // ---------- 描画層(BF.R: js/render-babylon.js) ----------
  const canvas = $('c');
  const R = BF.R;
  R.init(canvas);
  const I = BF.i18n;
  function refreshLang() {
    $('vertxt').textContent = BF.TITLE + '  v' + BF.VERSION + '  (' + R.engine + ')';
    $('langbtn').textContent = I.lang === 'ja' ? 'EN' : '日本語';
    if (G.mode === 'menu') renderMenu();
    if (G.mode === 'select') renderSelect();
    if (G.mode === 'moves') buildMoveList();
    if (G.mode === 'config') renderConfig();
    refreshNames();
  }
  function refreshNames() {
    if (!fighters[0] || G.mode !== 'fight') return;
    $('name0').textContent = 'P1  ' + I.char(fighters[0].ch).name;
    $('name1').textContent = (settings.mode === '1p' ? 'CPU  ' : 'P2  ') + I.char(fighters[1].ch).name;
  }
  $('langbtn').addEventListener('click', () => { I.toggle(); BF.audio.ui(); });
  I.onChange(refreshLang);

  let fighters = [];
  // シーン上のキャラを一括管理(連続プレイで前の試合のキャラが残らないようにする)
  const live = new Set();
  let menuDemo = null, demoSig = '';
  function addF(f) { R.addFighter(f); live.add(f); }
  function clearFighters() { live.forEach((f) => R.removeFighter(f)); live.clear(); menuDemo = null; demoSig = ''; }
  let ctrls = [];       // {dev, ai, res}
  const settings = { stage: 0, cpu: 2, mode: '1p', p1c: 0, p2c: -1 };
  try { Object.assign(settings, JSON.parse(localStorage.getItem('bf_settings') || '{}')); } catch (e) { /* noop */ }
  const saveSettings = () => { try { localStorage.setItem('bf_settings', JSON.stringify(settings)); } catch (e) { /* noop */ } };

  function setStage(i) {
    const st = BF.stages.list[i];
    G.stage = st;
    R.setStage(st);
  }

  // ---------- 効果 ----------
  G.spark = (pos, color, size) => R.spark(pos, color, size);
  G.hitstop = (s) => { G.freeze = Math.max(G.freeze, s); G.shakeAmt = Math.max(G.shakeAmt, s * 3); };
  G.shake = (a) => { G.shakeAmt = Math.max(G.shakeAmt, a); };

  // ---------- HUD ----------
  const hud = { shown: [100, 100], names: ['', ''], combo: [0, 0], comboT: [0, 0], moveT: [0, 0] };
  function showMsg(text, sub, ms) {
    $('msg').textContent = text; $('msg').style.opacity = 1; $('sub').textContent = sub || '';
    clearTimeout(showMsg.t); if (ms) showMsg.t = setTimeout(() => { $('msg').style.opacity = 0; $('sub').textContent = ''; }, ms);
  }
  function updateHud(dt) {
    for (let i = 0; i < 2; i++) {
      const f = fighters[i]; if (!f) continue;
      $('hp' + i).style.width = f.hp + '%';
      hud.shown[i] += (f.hp - hud.shown[i]) * Math.min(1, dt * 2.5);
      $('lag' + i).style.width = hud.shown[i] + '%';
      $('pips' + i).textContent = '●'.repeat(f.wins) + '○'.repeat(WINS - f.wins);
      const cb = $('combo' + i);
      if (G.time < hud.comboT[i] && hud.combo[i] > 1) { cb.textContent = hud.combo[i] + ' HIT'; cb.style.opacity = 1; } else cb.style.opacity = 0;
      const mn = $('mv' + i); mn.style.opacity = G.time < hud.moveT[i] ? 1 : 0;
      $('drunk' + i).textContent = f.ch.drunk ? I.t('drunk') + ' ' + '\u25CF'.repeat(f.drunk) + '\u25CB'.repeat(3 - f.drunk) : '';
    }
    $('timer').textContent = Math.max(0, Math.ceil(G.timer));
  }
  G.onMoveStart = (f, mv) => {
    G.moveStamp[f.id]++;
    $('mv' + f.id).textContent = I.move(f.mvKey, f.ch); hud.moveT[f.id] = G.time + 1.1;
    if (mv.special) { showMsg(I.t('special'), I.move(f.mvKey, f.ch), 900); G.shake(0.25); }
  };
  G.onHit = (att, def, dmg, hit) => {
    const i = att.id;
    const cont = def.state === 'hitstun' || (def.state === 'down' && def.launched) || (G.time - (hud.lastHit || 0) < 0.5 && hud.lastAtt === i);
    hud.combo[i] = cont ? hud.combo[i] + 1 : 1; hud.comboT[i] = G.time + 1.5;
    hud.lastHit = G.time; hud.lastAtt = i;
  };
  G.onKO = (def, att) => {
    if (G.phase !== 'fight') return;
    G.phase = 'ko'; G.phaseT = 0; G.slow = 0.3; G.roundWinner = att.id; BF.touch.show(false);
    G.audio.ko(); showMsg(def.falling ? 'RING OUT' : 'K.O.', '', 0);
    fighters.forEach((f) => { f.locked = true; });
  };
  // 壁ギミック: 吹き飛ばされて壁にぶつかるとダメージと跳ね返り
  G.onWallHit = (f) => {
    const att = fighters[1 - f.id];
    f.hp = Math.max(0, f.hp - 5); f.vx *= -0.35; f.vz *= -0.35; f.vy = Math.max(f.vy, 2.2);
    G.audio.heavy(); G.shake(0.35); G.hitstop(0.05);
    G.spark(new BF.Vec3(f.x, f.ground(G) + f.h + 0.9, f.z), 0xffffff, 0.5);
    showMsg(I.t('wall'), '', 500);
    if (f.hp <= 0) { f.ko = true; G.onKO(f, att); }
  };
  G.onRingOut = (f) => { f.hp = 0; f.ko = true; G.onKO(f, fighters[1 - f.id]); };

  // ---------- 投げ ----------
  G.beginThrow = function (att, opp, script) {
    att.state = 'throwing'; att.th = { script, t: 0, a0: att.yaw, released: false, sx: att.x, sz: att.z }; att.mv = null; att.buf = null; att.stT = 0;
    opp.state = 'thrown'; opp.th = {}; opp.mv = null; opp.anim = null; opp.vx = opp.vz = 0; opp.stT = 0; opp.blendDur = 0; opp.buf = null;
    G.audio.hit(10); G.spark(new BF.Vec3((att.x + opp.x) / 2, att.ground(G) + 1.0, (att.z + opp.z) / 2), 0xffffff, 0.35);
    $('mv' + att.id).textContent = I.move(att.mvKey, att.ch); hud.moveT[att.id] = G.time + 1.3;
  };
  const ss01 = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  // 大回転投げ: 被投げ側の足首を、攻撃側の両手の位置に合わせる
  G.attachThrow = function (att, vic) {
    if (att.state !== 'throwing' || !att.th || att.th.script !== 'giantSwing' || att.th.released) return;
    const w = ss01(0, 0.45, att.th.t);
    const v = new BF.Vec3(), hm = new BF.Vec3(), am = new BF.Vec3();
    att.rig.pos('handL', v); hm.copy(v); att.rig.pos('handR', v); hm.add(v).multiplyScalar(0.5);
    vic.rig.pos('ankleL', v); am.copy(v); vic.rig.pos('ankleR', v); am.add(v).multiplyScalar(0.5);
    vic.x += (hm.x - am.x) * w; vic.z += (hm.z - am.z) * w; vic.h = Math.max(0, vic.h + (hm.y - am.y) * w);
    vic.updatePose(0, vic.lastIn, G);
  };
  // ---------- 飛び道具(手裏剣) ----------
  G.projs = [];
  G.spawnProj = function (att, spec) {
    const v = new BF.Vec3(); att.rig.pos('handR', v);
    G.projs.push({ h: R.projCreate(att.color), x: v.x, y: v.y, z: v.z, vx: Math.sin(att.yaw) * spec.speed, vz: Math.cos(att.yaw) * spec.speed, spec, att, t: 0, spin: 0 });
    G.audio.whoosh();
  };
  function stepProjs(dt) {
    for (let i = G.projs.length - 1; i >= 0; i--) {
      const p = G.projs[i]; p.t += dt; p.x += p.vx * dt; p.z += p.vz * dt; p.spin += dt * 30;
      R.projUpdate(p.h, p.x, p.y, p.z, p.spin);
      let dead = p.t > p.spec.life || Math.hypot(p.x, p.z) > G.stage.R + 4;
      if (!dead) {
        const opp = fighters[1 - p.att.id], at = new BF.Vec3(p.x, p.y, p.z);
        for (const [name, rad] of BF.HURT) {
          const q = opp.rig.pos(name, new BF.Vec3());
          if (q.distanceTo(at) < p.spec.r * 1.3 + rad * opp.bodyR * opp.scale) {
            const sp = p.spec;
            if (opp.receiveHit(p.att, { dmg: sp.dmg, lvl: sp.lvl, adv: sp.adv, badv: sp.badv, kb: sp.kb, b: 'handR' }, at, G) !== false) dead = true;
            break;
          }
        }
      }
      if (dead) { R.projRemove(p.h); G.projs.splice(i, 1); }
    }
  }
  G.throwEscape = function (att, opp) {
    const dx = opp.x - att.x, dz = opp.z - att.z, l = Math.hypot(dx, dz) || 1;
    for (const [f, s] of [[opp, 1], [att, -1]]) {
      f.state = 'blockstun'; f.stT = 0; f.stun = 0.4; f.mv = null; f.playAnim(BF.moves.ANIM.block);
      f.kr = 8; f.vx = dx / l * s * 3.2; f.vz = dz / l * s * 3.2;
    }
    G.audio.block(); showMsg(I.t('escape'), '', 700);
    G.spark(new BF.Vec3((att.x + opp.x) / 2, att.ground(G) + 1.2, (att.z + opp.z) / 2), 0x9fffa0, 0.3);
  };

  // ---------- マッチ進行 ----------
  function pickDevices(mode) {
    const pads = BF.input.pads();
    const d = [null, null];
    if (mode === '1p') {
      d[0] = pads[0] ? { type: 'pad', index: pads[0].index } : (BF.touch && BF.touch.active) ? { type: 'touch' } : { type: 'kb', layout: 'kb1' };
    } else {
      if (pads.length >= 2) { d[0] = { type: 'pad', index: pads[0].index }; d[1] = { type: 'pad', index: pads[1].index }; }
      else if (pads.length === 1) { d[0] = { type: 'pad', index: pads[0].index }; d[1] = { type: 'kb', layout: 'kb2' }; }
      else { d[0] = { type: 'kb', layout: 'kb1wasd' }; d[1] = { type: 'kb', layout: 'kb2' }; }
    }
    return d;
  }

  function startMatch(mode, stageIdx) {
    clearFighters();
    setStage(stageIdx);
    const CH = BF.chars.CHARS;
    const pick = (v) => v < 0 ? Math.floor(Math.random() * CH.length) : v;
    const c0 = pick(settings.p1c), c1 = pick(settings.p2c);
    fighters = [new BF.Fighter(0, 0xff9a2e, 'P1', CH[c0]), new BF.Fighter(1, 0x35c6ff, mode === '1p' ? 'CPU' : 'P2', CH[c1])];
    G.fighters = fighters;
    fighters.forEach(addF);
    const dev = pickDevices(mode);
    ctrls = [
      { dev: dev[0], ai: null, res: new BF.input.Resolver() },
      mode === '1p' ? { dev: null, ai: new BF.AI(settings.cpu), res: new BF.input.Resolver() } : { dev: dev[1], ai: null, res: new BF.input.Resolver() }
    ];
    G.mode = 'fight'; G.round = 0; G.pausedGame = false;
    $('menu').style.display = 'none'; $('select').style.display = 'none'; $('hud').style.display = 'block'; document.body.classList.add('infight'); BF.touch.show(true);
    settings.mode = mode; refreshNames();
    nextRound();
  }

  function nextRound() {
    G.round++;
    const st = G.stage;
    const [a, b] = fighters;
    const dr = [a.drunk, b.drunk]; // 酔いは試合中ずっと持ち越す
    a.reset(-1.1, 0, Math.PI / 2); b.reset(1.1, 0, -Math.PI / 2);
    a.drunk = dr[0]; b.drunk = dr[1];
    a.locked = b.locked = true;
    hud.shown = [100, 100]; hud.combo = [0, 0];
    ctrls.forEach((c) => { c.res = new BF.input.Resolver(); if (c.ai) c.ai = new BF.AI(settings.cpu); });
    G.projs.forEach((p) => R.projRemove(p.h)); G.projs = [];
    BF.touch.show(true);
    G.timer = ROUND_TIME; G.phase = 'intro'; G.phaseT = 0; G.slow = 1; G.roundWinner = -1; G.winCam = null;
    G.camR = { x: 1, z: 0 };
    camPos.set(0, 2.6, G.stage.fixedCam ? 9.5 : 8); camLook.set(0, 1, 0); // ラウンド開始時はカメラを初期位置へ
    showMsg('ROUND ' + G.round, '', 0); G.audio.bell();
  }

  function endRound() {
    const w = G.roundWinner;
    if (w >= 0) fighters[w].wins++; else { fighters[0].wins = Math.min(WINS, fighters[0].wins + 1); fighters[1].wins = Math.min(WINS, fighters[1].wins + 1); }
    if (w >= 0) {
      const f = fighters[w];
      f.mv = null; f.anim = null; f.th = null; f.poseOverride = null; f.vx = f.vz = 0;
      f.startBlend(0.3); f.state = 'win'; f.winYaw = Math.atan2(G.camN.x, G.camN.z);
      G.winCam = { id: w, n: { x: G.camN.x, z: G.camN.z } };
    }
    const over = fighters.some((f) => f.wins >= WINS);
    if (over) {
      G.phase = 'matchEnd'; G.phaseT = 0;
      const win = fighters[0].wins >= WINS && fighters[1].wins >= WINS ? I.t('draw') : I.t('win', fighters[0].wins >= WINS ? 'P1' : (settings.mode === '1p' ? 'CPU' : 'P2'));
      showMsg(win, I.t('toMenu'), 0);
    } else { G.phase = 'roundEnd'; G.phaseT = 0; }
  }

  function backToMenu() {
    clearFighters(); G.winCam = null; G.slow = 1; G.pausedGame = false; G.freeze = 0; $('pause').style.display = 'none';
    if (G.projs) { G.projs.forEach((p) => R.projRemove(p.h)); G.projs = []; }
    BF.touch.show(false); document.body.classList.remove('infight'); document.body.classList.remove('inselect');
    G.mode = 'menu'; $('hud').style.display = 'none'; $('select').style.display = 'none'; $('menu').style.display = 'flex'; showMsg('', '', 1);
    $('msg').style.opacity = 0; renderMenu();
  }

  // ---------- 1ステップ更新 ----------
  const STEP = 1 / 60;
  function step(dt) {
    G.time += dt; G.phaseT += dt;
    const [a, b] = fighters;
    // カメラ基準ベクトル
    let rx = b.x - a.x, rz = b.z - a.z; const rl = Math.hypot(rx, rz) || 1; rx /= rl; rz /= rl;
    const k = Math.min(1, dt * 10);
    if (G.stage.fixedCam) { G.camR.x = 1; G.camR.z = 0; } // 長方形ステージ: 長辺の手前側に固定
    else { G.camR.x += (rx - G.camR.x) * k; G.camR.z += (rz - G.camR.z) * k; }
    const cl = Math.hypot(G.camR.x, G.camR.z) || 1; G.camR.x /= cl; G.camR.z /= cl;
    G.camN = { x: -G.camR.z, z: G.camR.x };

    if (G.phase === 'intro' && G.phaseT > 2.0) { G.phase = 'fight'; G.phaseT = 0; fighters.forEach((f) => { f.locked = false; }); showMsg('FIGHT!', '', 700); }
    if (G.phase === 'fight') {
      G.timer -= dt;
      if (G.timer <= 0) {
        G.timer = 0; G.phase = 'ko'; G.phaseT = 0; G.slow = 1; BF.touch.show(false);
        G.roundWinner = a.hp === b.hp ? -1 : (a.hp > b.hp ? 0 : 1);
        showMsg('TIME UP', '', 0); fighters.forEach((f) => { f.locked = true; });
      }
    }
    if (G.phase === 'ko') {
      if (G.phaseT > 1.4) G.slow = 1;
      if (G.phaseT > 3.0) endRound();
    }
    if (G.phase === 'roundEnd' && G.phaseT > 2.2) nextRound();

    // 入力
    const inputs = [];
    for (let i = 0; i < 2; i++) {
      const c = ctrls[i], f = fighters[i], o = fighters[1 - i];
      if (G.stage.fixedCam) { // 画面の左右固定: 相手が画面の右にいれば → が前進。入れ替わると左右が反転する
        const dxo = o.x - f.x; if (Math.abs(dxo) > 0.2) f.fixSign = dxo > 0 ? 1 : -1;
        f.sign = f.fixSign || (i === 0 ? 1 : -1);
      } else f.sign = i === 0 ? 1 : -1;
      let raw;
      if (c.ai) raw = c.ai.raw(f, o, G, dt);
      else raw = c.dev.type === 'virtual' ? c.dev.raw : BF.input.readDevice(c.dev);
      if (G.testRaw && G.testRaw[i]) raw = G.testRaw[i];
      const inp = c.res.update(raw, G.time); inp.sign = f.sign;
      inputs.push(inp);
    }
    if (G.phase === 'intro' || G.phase === 'matchEnd') { /* 入力は locked で無効 */ }
    a.update(dt, inputs[0], b, G); b.update(dt, inputs[1], a, G);
    // 押し合い
    const pa = a.state, pb = b.state;
    const solid = (f) => f.h < 0.5 && !['thrown', 'throwing', 'fall'].includes(f.state) && !(f.state === 'down' && f.phase !== 'fall');
    if (solid(a) && solid(b)) {
      const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
      if (d < 0.6 && d > 0.0001) {
        const push = (0.6 - d) / 2, nx = dx / d, nz = dz / d;
        a.x -= nx * push; a.z -= nz * push; b.x += nx * push; b.z += nz * push;
      }
    }
    for (const f of fighters) { f.constrain(G); f.rig.setXZ(f.x, f.z); }
    G.attachThrow(a, b); G.attachThrow(b, a);
    a.checkHits(b, G); b.checkHits(a, G);
    stepProjs(dt);
  }

  // ---------- カメラ ----------
  const camPos = new BF.Vec3(0, 3, 8), camLook = new BF.Vec3();
  // 閉鎖ステージ(コンテナ内)では、カメラを壁の内側に収める
  function clampCam(t) {
    const cb = G.stage.camBox; if (!cb) return t;
    t.x = Math.max(-cb.hx, Math.min(cb.hx, t.x)); t.z = Math.max(-cb.hz, Math.min(cb.hz, t.z)); t.y = Math.min(cb.hy, t.y); return t;
  }
  function updateCamera(dt) {
    const [a, b] = fighters;
    if (G.winCam) { // 勝者の上半身を正面から
      const f = fighters[G.winCam.id], n = G.winCam.n, sc = f.scale;
      const gy = f.ground(G) + f.h;
      const wt = clampCam({ x: f.x + n.x * 2.0 * sc, y: gy + 1.5 * sc, z: f.z + n.z * 2.0 * sc }), tx = wt.x, tz = wt.z, ty = wt.y;
      const k = Math.min(1, dt * 4);
      camPos.x += (tx - camPos.x) * k; camPos.y += (ty - camPos.y) * k; camPos.z += (tz - camPos.z) * k;
      camLook.x += (f.x - camLook.x) * k; camLook.z += (f.z - camLook.z) * k; camLook.y += (gy + 1.35 * sc - camLook.y) * k;
      R.setCamera(camPos.x, camPos.y, camPos.z, camLook.x, camLook.y, camLook.z);
      R.setSun(f.x, gy, f.z, n.x * 4 + 3, 10, n.z * 4 + 3);
      return;
    }
    const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;
    const dist = Math.hypot(a.x - b.x, a.z - b.z);
    const gy = (a.ground(G) + b.ground(G)) / 2;
    const D = Math.min(G.stage.fixedCam ? 13 : 10.5, Math.max(4.7, 3.4 + dist * 1.05));
    const n = G.camN;
    const topH = Math.max(a.h, b.h);
    let tx = mx + n.x * D, tz = mz + n.z * D, ty = gy + 1.55 + dist * 0.12 + topH * 0.3;
    const gc = G.stage.height(Math.hypot(tx, tz) < G.stage.R ? tx : tx * 0.9, Math.hypot(tx, tz) < G.stage.R ? tz : tz * 0.9);
    ty = Math.max(ty, Math.max(0, gc) + 0.9);
    if (G.stage.fixedCam) tz = Math.max(tz, G.stage.rect.hz + 1.6); // 手前の壁を取り払った側の外から映す
    const ct = clampCam({ x: tx, y: ty, z: tz }); tx = ct.x; tz = ct.z; ty = ct.y;
    const k = Math.min(1, dt * 6);
    camPos.x += (tx - camPos.x) * k; camPos.y += (ty - camPos.y) * k; camPos.z += (tz - camPos.z) * k;
    camLook.x += (mx - camLook.x) * k; camLook.z += (mz - camLook.z) * k; camLook.y += (gy + 1.0 + topH * 0.5 - camLook.y) * k;
    const sh = G.shakeAmt;
    R.setCamera(camPos.x + (Math.random() - 0.5) * sh * 0.1, camPos.y + (Math.random() - 0.5) * sh * 0.1, camPos.z, camLook.x, camLook.y, camLook.z);
    G.shakeAmt *= Math.exp(-dt * 10);
    R.setSun(mx, gy, mz, 6, 12, 5);
  }

  // ---------- メニュー ----------
  const menu = { sel: 1, screen: 'main' }; // 先頭は言語切り替え。初期選択は「CPUと対戦」(Enterですぐ始められる)
  const NCH = BF.chars.CHARS.length;
  function charLabel(v) { return v < 0 ? I.t('random') : I.char(BF.chars.CHARS[v]).name; }
  function cycleChar(v, d) { let n = v + d; if (n < -1) n = NCH - 1; if (n >= NCH) n = -1; return n; }
  function profileHtml(tag, v) {
    if (v < 0) return '<div class="pf"><b>' + tag + ': ' + I.t('random') + '</b><br>' + I.t('random.desc') + '</div>';
    const ch = BF.chars.CHARS[v], x = I.char(ch);
    return '<div class="pf"><b>' + tag + ': ' + x.name + '</b> (' + x.style + ')<br>' + I.t('profile.line', x.sex, ch.age, ch.height) + '<br>' + x.desc + '</div>';
  }
  const LA = '\u25C0\uFE0E', RA = '\u25B6\uFE0E'; // iOS で絵文字(青い四角)にならないよう text 表示を指定
  const ITEMS = () => [
    { t: '<span class="lbl">' + I.t('menu.lang') + '</span> <span class="seg' + (I.lang === 'ja' ? ' on' : '') + '" data-lang="ja">日本語</span><span class="seg' + (I.lang === 'en' ? ' on' : '') + '" data-lang="en">English</span>', lr: () => { I.toggle(); }, a: () => { I.toggle(); } },
    { t: I.t('menu.cpu'), a: () => openSelect('1p') },
    { t: I.t('menu.2p'), a: () => openSelect('2p') },
    { t: I.t('menu.stage') + '  ' + LA + ' ' + I.stage(BF.stages.list[settings.stage]) + ' ' + RA, lr: (d) => { settings.stage = (settings.stage + d + BF.stages.list.length) % BF.stages.list.length; setStage(settings.stage); } },
    { t: I.t('menu.level') + '  ' + LA + ' ' + I.t('level.' + settings.cpu) + ' ' + RA, lr: (d) => { settings.cpu = Math.min(3, Math.max(1, settings.cpu + d)); } },
    { t: I.t('menu.config'), a: () => openConfig() },
    { t: I.t('menu.moves'), a: () => openMoves() }
  ];
  function renderMenu() {
    const items = ITEMS();
    $('profile').innerHTML = '';
    rebuildDemo();
    $('items').innerHTML = items.map((it, i) => '<li class="' + (i === menu.sel ? 'sel' : '') + '">' + it.t + '</li>').join('');
    const ps = BF.input.pads();
    $('padinfo').textContent = ps.length ? I.t('pad.found', ps.map((p) => p.id.slice(0, 40)).join(' / ')) : I.t('pad.none');
  }
  function menuMove(d) { const n = ITEMS().length; menu.sel = (menu.sel + d + n) % n; G.audio.ui(); renderMenu(); }
  function menuLR(d) { const it = ITEMS()[menu.sel]; if (it.lr) { it.lr(d); saveSettings(); G.audio.ui(); renderMenu(); } }
  function menuOK() { const it = ITEMS()[menu.sel]; if (it.a) { G.audio.ui(); it.a(); } }

  // ---------- キャラクター選択(モード選択のあとに表示) ----------
  const sel = { mode: '1p', step: 0, cursor: 0 };
  const SEL_COLS = 7;
  const tileVal = (k) => (k < NCH ? k : -1), tileIdx = (v) => (v < 0 ? NCH : v);
  const selKey = () => (sel.step === 0 ? 'p1c' : 'p2c');
  function openSelect(mode) {
    sel.mode = mode; sel.step = 0; sel.cursor = tileIdx(settings.p1c);
    G.mode = 'select'; document.body.classList.add('inselect'); $('menu').style.display = 'none'; $('select').style.display = 'flex'; selApply();
  }
  function selApply() { settings[selKey()] = tileVal(sel.cursor); saveSettings(); sel.t0 = performance.now() / 1000; renderSelect(); }
  function renderSelect() {
    rebuildDemo(); // 背景の3Dに、選択中のキャラを表示する
    const title = sel.step === 0 ? I.t('sel.p1') : I.t(sel.mode === '1p' ? 'sel.cpu' : 'sel.p2');
    $('selTitle').innerHTML = title + (sel.step === 1 ? '<small>' + I.t('sel.you', charLabel(settings.p1c)) + '</small>' : '');
    let h = '';
    for (let k = 0; k <= NCH; k++) {
      const v = tileVal(k);
      if (v < 0) h += '<div class="tile' + (k === sel.cursor ? ' sel' : '') + '"><b>' + I.t('random').split('(')[0] + '</b><span>?</span></div>';
      else { const x = I.char(BF.chars.CHARS[v]); h += '<div class="tile' + (k === sel.cursor ? ' sel' : '') + '"><b>' + x.style + '</b><span>' + x.name + '</span></div>'; }
    }
    $('selGrid').innerHTML = h;
    const v = settings[selKey()];
    if (v < 0) $('selProfile').innerHTML = '<b>' + I.t('random') + '</b><br>' + I.t('random.desc');
    else { const ch = BF.chars.CHARS[v], x = I.char(ch); $('selProfile').innerHTML = '<b>' + x.name + '</b> (' + x.style + ') ' + I.t('profile.line', x.sex, ch.age, ch.height) + '<br>' + x.desc; }
    $('selOk').textContent = I.t('sel.ok'); $('selBack').textContent = I.t('sel.back'); $('selHint').textContent = I.t('sel.hint');
  }
  function selMove(dx, dy) {
    const n = NCH + 1; let k = sel.cursor;
    if (dx) k = (k + dx + n) % n;
    if (dy) { const t = k + dy * SEL_COLS; if (t >= 0 && t < n) k = t; else if (dy > 0 && k < n - 1 && Math.floor(k / SEL_COLS) === 0) k = n - 1; }
    if (k !== sel.cursor) { sel.cursor = k; BF.audio.ui(); selApply(); }
  }
  function selConfirm() {
    BF.audio.ui();
    if (sel.step === 0) { sel.step = 1; sel.cursor = tileIdx(settings.p2c); selApply(); }
    else { $('select').style.display = 'none'; document.body.classList.remove('inselect'); startMatch(sel.mode, settings.stage); }
  }
  function selBack() {
    BF.audio.ui();
    if (sel.step === 1) { sel.step = 0; sel.cursor = tileIdx(settings.p1c); selApply(); }
    else { G.mode = 'menu'; document.body.classList.remove('inselect'); $('select').style.display = 'none'; $('menu').style.display = 'flex'; renderMenu(); }
  }
  $('selGrid').addEventListener('click', (e) => {
    const t = e.target.closest('.tile'); if (!t || G.mode !== 'select') return;
    const k = [...t.parentNode.children].indexOf(t);
    if (k === sel.cursor) selConfirm(); else { sel.cursor = k; BF.audio.ui(); selApply(); }
  });
  $('selOk').addEventListener('click', () => { if (G.mode === 'select') selConfirm(); });
  $('selBack').addEventListener('click', () => { if (G.mode === 'select') selBack(); });

  // ---------- ボタン設定 ----------
  const cfg = { step: 0, map: {}, prevPressed: new Set(), pad: null };
  function openConfig() {
    const ps = BF.input.pads();
    if (!ps.length) { $('padinfo').textContent = I.t('pad.missing'); return; }
    cfg.pad = ps[0].id; cfg.index = ps[0].index; cfg.step = 0; cfg.map = {}; cfg.prevPressed = new Set(ps[0].buttons.map((b, i) => b.pressed ? i : -1).filter((i) => i >= 0));
    G.mode = 'config'; $('config').style.display = 'flex'; renderConfig();
  }
  function renderConfig(live) {
    const act = BF.input.ACTIONS[cfg.step];
    const done = BF.input.ACTIONS.slice(0, cfg.step).map((a) => I.t('cfg.done', BF.input.ACTION_LABEL[a], cfg.map[a])).join('<br>');
    $('cfgbody').innerHTML = '<p>' + I.t('cfg.prompt', BF.input.ACTION_LABEL[act], cfg.step + 1) + '</p><p class="small">' + (live || cfg.live || '') + '</p><p class="small">' + done + '</p><p class="small">' + I.t('cfg.cancel') + '</p>';
  }
  function updateConfig() {
    const p = BF.input.pads().find((q) => q.index === cfg.index); if (!p) return;
    const now = new Set(p.buttons.map((b, i) => b.pressed ? i : -1).filter((i) => i >= 0));
    for (const i of now) if (!cfg.prevPressed.has(i)) {
      const used = Object.values(cfg.map).includes(i);
      if (used) continue;
      cfg.map[BF.input.ACTIONS[cfg.step]] = i; cfg.step++; G.audio.ui();
      if (cfg.step >= 6) { BF.input.saveMap(cfg.pad, cfg.map); closeConfig(); return; }
    }
    cfg.prevPressed = now;
    cfg.live = I.t('cfg.pressed', [...now].join(', ') || '-'); renderConfig();
  }
  function closeConfig() { G.mode = 'menu'; $('config').style.display = 'none'; renderMenu(); }

  function openMoves() {
    buildMoveList(); G.mode = 'moves'; $('moves').style.display = 'flex';
  }

  // ---------- メニュー入力(キーボード + パッド) ----------
  window.addEventListener('keydown', (e) => {
    BF.audio.init();
    if (G.mode === 'menu') {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') menuMove(-1);
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') menuMove(1);
      else if (e.code === 'ArrowLeft' || e.code === 'KeyA') menuLR(-1);
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') menuLR(1);
      else if (e.code === 'Enter' || e.code === 'Space') menuOK();
    } else if (G.mode === 'select') {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') selMove(-1, 0);
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') selMove(1, 0);
      else if (e.code === 'ArrowUp' || e.code === 'KeyW') selMove(0, -1);
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') selMove(0, 1);
      else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyJ') selConfirm();
      else if (e.code === 'Escape' || e.code === 'Backspace' || e.code === 'KeyK') selBack();
    } else if (G.mode === 'config') { if (e.code === 'Escape') closeConfig(); }
    else if (G.mode === 'moves') { if (e.code === 'Escape' || e.code === 'Enter') { G.mode = 'menu'; $('moves').style.display = 'none'; } }
    else if (G.mode === 'fight') {
      if (e.code === 'Escape' || e.code === 'KeyP' && false) togglePause();
      if (G.pausedGame) { if (e.code === 'KeyQ') { togglePause(); backToMenu(); } if (e.code === 'Enter') togglePause(); }
      else if (G.phase === 'matchEnd' && G.phaseT > 1 && (e.code === 'Enter' || e.code === 'KeyJ')) backToMenu();
    }
  });
  function togglePause() {
    if (G.phase === 'intro' && false) return;
    G.pausedGame = !G.pausedGame; $('pause').style.display = G.pausedGame ? 'flex' : 'none';
  }
  const padPrev = { x: 0, y: 0, b: new Set() };
  function pollPadUI() {
    const ps = BF.input.pads(); if (!ps.length) return;
    const p = ps[0]; const d = BF.input.padDir(p);
    const pressed = new Set(p.buttons.map((b, i) => b.pressed ? i : -1).filter((i) => i >= 0));
    const edgeB = (i) => pressed.has(i) && !padPrev.b.has(i);
    const map = BF.input.loadMap(p.id);
    const ok = edgeB(map.P) || edgeB(0) || edgeB(9);
    const back = edgeB(map.K) || edgeB(1);
    const start = edgeB(9) || edgeB(8) || edgeB(7);
    if (G.mode === 'menu') {
      if (d.y > 0 && padPrev.y <= 0) menuMove(-1); if (d.y < 0 && padPrev.y >= 0) menuMove(1);
      if (d.x > 0 && padPrev.x <= 0) menuLR(1); if (d.x < 0 && padPrev.x >= 0) menuLR(-1);
      if (ok) { BF.audio.init(); menuOK(); }
    } else if (G.mode === 'select') {
      if (d.x > 0 && padPrev.x <= 0) selMove(1, 0); if (d.x < 0 && padPrev.x >= 0) selMove(-1, 0);
      if (d.y > 0 && padPrev.y <= 0) selMove(0, -1); if (d.y < 0 && padPrev.y >= 0) selMove(0, 1);
      if (ok) { BF.audio.init(); selConfirm(); } else if (back) selBack();
    } else if (G.mode === 'moves') { if (ok || back) { G.mode = 'menu'; $('moves').style.display = 'none'; } }
    else if (G.mode === 'fight') {
      if (G.pausedGame) { if (edgeB(9) || ok) togglePause(); else if (back) { togglePause(); backToMenu(); } }
      else if (G.phase === 'matchEnd' && G.phaseT > 1 && (ok || start)) backToMenu();
      else if (edgeB(9)) togglePause();
    }
    padPrev.x = d.x; padPrev.y = d.y; padPrev.b = pressed;
  }
  window.addEventListener('gamepadconnected', () => { if (G.mode === 'menu') renderMenu(); });
  window.addEventListener('gamepaddisconnected', () => { if (G.mode === 'menu') renderMenu(); });
  window.addEventListener('mousedown', () => BF.audio.init());
  window.addEventListener('pointerdown', () => BF.audio.init());
  window.addEventListener('touchstart', () => BF.audio.init(), { passive: true });

  // ---------- タッチ操作(メニュー / ポーズ / 試合終了) ----------
  $('items').addEventListener('click', (e) => {
    const li = e.target.closest('li'); if (!li || G.mode !== 'menu') return;
    const seg = e.target.closest('.seg'); if (seg) { I.set(seg.getAttribute('data-lang')); BF.audio.ui(); return; }
    const i = [...li.parentNode.children].indexOf(li); menu.sel = i;
    const it = ITEMS()[i], r = li.getBoundingClientRect(), u = (e.clientX - r.left) / r.width;
    if (it.lr) menuLR(u < 0.5 ? -1 : 1); else menuOK();
    renderMenu();
  });
  $('moves').addEventListener('click', () => { if (G.mode === 'moves') { G.mode = 'menu'; $('moves').style.display = 'none'; } });
  $('tpause').addEventListener('click', () => { if (G.mode === 'fight') togglePause(); });
  $('presume').addEventListener('click', () => togglePause());
  $('pmenu').addEventListener('click', () => { togglePause(); backToMenu(); });
  $('hud').parentNode.addEventListener('pointerdown', (e) => { if (G.mode === 'fight' && G.phase === 'matchEnd' && G.phaseT > 1 && !e.target.closest('#touch')) backToMenu(); });

  // ---------- メインループ ----------
  let last = performance.now(), acc = 0, started = false;
  function frame(now) {
    requestAnimationFrame(frame);
    document.body.classList.toggle('inmenu', G.mode === 'menu');
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    pollPadUI();
    if (G.mode === 'config') updateConfig();
    if (G.mode === 'menu' && !started) { /* 背景: ステージ表示 */ }
    if (G.mode === 'fight' && !G.pausedGame) {
      if (G.freeze > 0) { G.freeze -= dt; }
      else {
        acc += dt * G.slow;
        while (acc >= STEP) { step(STEP); acc -= STEP; }
      }
      updateCamera(dt); R.updateEffects(dt); updateHud(dt);
    } else if (G.mode !== 'fight') {
      // メニュー背景: ステージをゆっくり回す
      const t = now / 1000;
      if (G.mode === 'select' && menuDemo) { // 選んだキャラのバストアップ(正面)。選び直すと少し寄ってくる
        const f = menuDemo.f[sel.step], sc = f.scale, gy = f.ground(G), e = Math.exp(-(t - (sel.t0 || t)) * 7);
        R.setCamera(f.x + 0.3 * e, gy + 1.2 * sc, f.z + (3.5 + 1.0 * e) * sc, f.x, gy + 0.95 * sc, f.z);
        R.setSun(f.x, gy, f.z, 3, 9, 6); R.updateEffects(dt);
      } else if (G.stage.fixedCam) R.setCamera(0, 2.6, 9.5, 0, 1.1, 0);
      else R.setCamera(Math.cos(t * 0.1) * 11, 4.5, Math.sin(t * 0.1) * 11, 0, 0.5, 0);
      R.setSun(0, 0, 0, 6, 12, 5); R.updateEffects(dt);
      if (menuDemo) { menuDemo.update(dt); }
    }
    R.render();
  }

  // メニュー背景用デモ(待機ポーズの2体)
  function rebuildDemo() {
    const sig = settings.p1c + ',' + settings.p2c + ',' + (G.mode === 'select' ? 's' + sel.step : 'm');
    if (sig === demoSig || G.mode === 'fight') return;
    demoSig = sig;
    clearFighters(); demoSig = sig;
    const CH = BF.chars.CHARS;
    const c0 = CH[settings.p1c < 0 ? 0 : settings.p1c], c1 = CH[settings.p2c < 0 ? 1 : settings.p2c];
    const f = [new BF.Fighter(0, 0xff9a2e, 'A', c0), new BF.Fighter(1, 0x35c6ff, 'B', c1)];
    f[0].reset(-1.1, 0, Math.PI / 2); f[1].reset(1.1, 0, -Math.PI / 2);
    if (G.mode === 'select') { // 選択中のキャラを中央に置いて正面(カメラ側)を向かせ、もう1人は画面の外へ
      const me = f[sel.step], other = f[1 - sel.step];
      me.reset(0, 0, 0); me.faceYaw = me.rig.hasWeapon ? 0.85 : 0; other.reset(10, -3, -Math.PI / 2); // 武器キャラは斜めに向け、武器の全体が見えるようにする
    }
    f.forEach(addF);
    G.fighters = f; fighters = f;
    const idle = { x: 0, y: 0, G: false, events: [], sign: 1 };
    menuDemo = { update(dt) { G.time += dt; f[0].update(dt, idle, f[1], G); f[1].update(dt, idle, f[0], G); }, f };
  }
  function initMenu() {
    setStage(settings.stage);
    rebuildDemo();
    renderMenu();
  }
  // 設定変更でステージ背景も更新
  const origLR = menuLR;

  // ---------- 技表 ----------
  function buildMoveList() {
    const v = settings.p1c < 0 ? 0 : settings.p1c, ch = BF.chars.CHARS[v];
    const rows = BF.chars.SLOTS.map((sl) => {
      const k = BF.chars.resolve(ch, sl.base), u = !k && ch.unlock && ch.unlock[sl.base]; // 酔いレベルで解放される技
      return '<tr' + (k ? '' : ' class="none"') + '><td>' + sl.cmd + '</td><td>' + (k ? I.move(k, ch) : u ? I.t('moves.unlock', u.lv, I.move(u.to, ch)) : I.t('moves.none')) + '</td></tr>';
    }).join('')
      + '<tr><td>' + I.t('moves.axisCmd') + '</td><td>' + I.t('moves.axis') + ': ' + I.t('moves.axisDesc') + '</td></tr>';
    $('movebody').innerHTML = '<div class="small" style="text-align:center;margin-bottom:6px">' + I.t('moves.head', I.char(ch).name) + '</div><table>' + rows + '</table><div class="small" style="margin-top:8px">' + I.t('moves.foot') + '</div>';
  }
  I.applyStatic(); refreshLang();
  initMenu(); buildMoveList();
  requestAnimationFrame(frame);

  // ---------- テスト用API ----------
  G.setChars = (c) => { if (c) { settings.p1c = c[0]; settings.p2c = c[1]; } };
  BF.test = {
    start(mode, stage) { settings.stage = stage || 0; startMatch(mode || '2p', settings.stage); },
    skipIntro() { G.phase = 'fight'; G.phaseT = 0; fighters.forEach((f) => { f.locked = false; }); $('msg').style.opacity = 0; },
    raw(i, r) { G.testRaw = G.testRaw || []; G.testRaw[i] = r; },
    settings, sel, menu, liveCount: () => live.size, backToMenu, fighters: () => fighters, nextRound, menuMove, menuLR, menuOK
  };
})(window.BF = window.BF || {});

// ファイター: 状態機械・技の実行・当たり判定・被弾処理
(function (BF) {
  'use strict';
  const { mk, lerpPose, normalizePose, wrap } = BF.rig;
  const { M, ANIM, POSE, THROWS, sample } = BF.moves;
  const V = new BF.Vec3();
  const GRAV = 18;
  const HURT = [['headC', 0.17], ['chestC', 0.26], ['hipsC', 0.23], ['kneeL', 0.15], ['kneeR', 0.15], ['ankleL', 0.13], ['ankleR', 0.13]];
  const angDiff = (a, b) => wrap((a - b) * 180 / Math.PI) * Math.PI / 180;
  const ease = (u) => u * u * (3 - 2 * u);

  class Fighter {
    constructor(id, color, name, ch) {
      this.id = id; this.name = name; this.color = color;
      this.ch = ch || BF.chars.CHARS[0];
      this.mod = Object.assign({ spd: 1, dmg: 1, grab: 1, kickDmg: 1, punchDmg: 1, throwDmg: 1 }, this.ch.mod);
      this.rig = BF.rig.buildRig(color, this.ch.spec);
      this.scale = this.rig.spec.scale; this.bodyR = Math.sqrt(this.rig.spec.thick);
      // 構え(キャラごと)
      const LEGK = ['lls', 'llo', 'llk', 'rls', 'rlo', 'rlk'];
      this.pStand = mk(this.ch.stance);
      const legs = {}; for (const k of LEGK) legs[k] = this.pStand[k];
      this.pGuard = mk(Object.assign({}, POSE.guard, legs, { twist: this.pStand.twist }));
      if (this.ch.id === 'box') this.pGuard = mk(Object.assign({}, this.pStand, { las: 100, lae: 145, ras: 104, rae: 147, hp: 8 }));
      this.pCrouch = mk(POSE.crouch); this.pCrouchGuard = mk(POSE.crouchGuard);
      this.wp = (this.ch.spec.weapon && BF.weaponPoses && BF.weaponPoses[this.ch.id]) || null;   // 武器を両手で握る腕の角度
      if (this.wp) {
        const base = Object.assign({}, this.ch.stance);
        this.pStand = mk(Object.assign({}, base, this.wp.stand));
        this.pGuard = mk(Object.assign({}, base, { lean: (base.lean || 6) + 4 }, this.wp.guard));
        this.pCrouch = mk(Object.assign({}, POSE.crouch, { twist: base.twist, st: base.st || 0 }, this.wp.crouch));
        this.pCrouchGuard = mk(Object.assign({}, POSE.crouchGuard, { twist: base.twist, st: base.st || 0 }, this.wp.crouchGuard));
      }
      this.wins = 0;
      this.reset(0, 0, 0);
    }

    reset(x, z, yaw) {
      this.x = x; this.z = z; this.h = 0; this.vy = 0; this.vx = 0; this.vz = 0; this.kr = 8;
      this.ax = 0; this.az = 0; // 空中の水平速度
      this.yaw = yaw; this.hp = 100; this.state = 'idle'; this.stT = 0; this.stun = 0;
      this.mv = null; this.mvKey = ''; this.mt = 0; this.mFrom = null; this.applied = new Set(); this.contact = false;
      this.buf = null; this.anim = null; this.animT = 0; this.animFrom = null;
      this.pose = mk(); this.blendFrom = null; this.blendT = 0; this.blendDur = 0;
      this.walkPh = 0; this.fwdV = 0; this.sideV = 0;
      this.phase = ''; this.launched = false; this.juggle = 0; this.ko = false;
      this.lastUp = -9; this.lastDown = -9; this.lastPG = -9; this.th = null; this.poseOverride = null;
      this.locked = false; this.falling = false; this.fallBase = null; this.hipY = this.rig.hipBase; this.airT = 0; this.lastIn = { x: 0, y: 0, G: false };
      this.faceYaw = null; this.drunk = 0; this.drinkDone = false; this.wallDone = false; this.lastDHeld = -9; this.fEdgeT = -9; this.prevF = false; this.winYaw = null;
      this.rig.show(true);
    }

    get grounded() { return this.h <= 0.001; }
    ground(G) { return G.stage.height(this.x, this.z); }

    startBlend(dur) {
      this.blendFrom = normalizePose(this.pose); this.blendT = 0; this.blendDur = dur;
    }

    playAnim(def, blend) {
      this.anim = def; this.animT = 0; this.animFrom = Object.assign({}, this.pose);
      this.blendDur = 0;
      if (blend) { /* 補間は animFrom からのキー補間が担う */ }
    }

    // ---- 状態遷移 ----
    toIdle(blend) {
      this.state = 'idle'; this.stT = 0; this.mv = null; this.anim = null; this.th = null; this.poseOverride = null;
      this.startBlend(blend == null ? 0.12 : blend);
    }

    startMove(key, G) {
      key = BF.chars.resolve(this.ch, key, this.drunk);
      if (!key) return false;
      const mv = M[key];
      this.mvKey = key; this.mv = mv; this.mt = 0; this.state = 'move'; this.stT = 0;
      this.mFrom = Object.assign({}, this.pose); this.applied = new Set(); this.contact = false; this.grabDone = false; this.projDone = false; this.drinkDone = false; this.special = !!mv.special;
      this.blendDur = 0; this.buf = null; this.jumped = false;
      G.audio.whoosh();
      G.onMoveStart && G.onMoveStart(this, mv);
      return true;
    }

    isCrouching() { return (this.state === 'idle' && this.lastIn.y < 0) || (this.state === 'blockstun' && this.lastIn.y < 0) || (this.mvKey && this.state === 'move' && ['lowKick', 'lowPunch', 'sweep'].includes(this.mvKey)); }
    isGuarding() { return (this.state === 'idle' || this.state === 'blockstun') && this.lastIn.G && this.grounded; }

    // ---- 毎フレーム ----
    update(dt, inp, opp, G) {
      this.stT += dt;
      if (this.locked) inp = { x: 0, y: 0, G: false, P: false, K: false, events: [], upEdge: false, downEdge: false, sign: inp.sign };
      this.lastIn = inp;
      const dxo = opp.x - this.x, dzo = opp.z - this.z;
      this.dist = Math.hypot(dxo, dzo);
      const toOpp = Math.atan2(dxo, dzo);
      const fdx = Math.sin(this.yaw), fdz = Math.cos(this.yaw);
      const fwdIn = inp.x * (inp.sign || 1);
      const D = { F: fwdIn > 0.4, B: fwdIn < -0.4, U: inp.y > 0.4, D: inp.y < -0.4 };

      if (inp.events) for (const ev of inp.events) if (ev === 'PG') this.lastPG = G.time;
      if (D.D) this.lastDHeld = G.time;
      if (D.F && !this.prevF && G.time - this.lastDHeld < 0.4) this.fEdgeT = G.time;
      this.prevF = D.F;

      switch (this.state) {
        case 'idle': this.updateIdle(dt, inp, D, fwdIn, toOpp, G); break;
        case 'jump': this.updateJump(dt, inp, D, toOpp, G); break;
        case 'step': this.updateStep(dt, toOpp, G); break;
        case 'move': this.updateMove(dt, inp, D, toOpp, opp, G); break;
        case 'hitstun': case 'blockstun': this.updateStun(dt, inp, toOpp, G); break;
        case 'down': this.updateDown(dt, G); break;
        case 'throwing': this.updateThrowing(dt, opp, G); break;
        case 'thrown': break;
        case 'fall': this.updateFall(dt, G); break;
        case 'win': this.yawToward(this.winYaw != null ? this.winYaw : toOpp, dt, 5); break;
        case 'lose': this.yawToward(toOpp, dt); break;
      }

      // 水平方向の慣性(ノックバック)
      if (this.state !== 'thrown' && this.state !== 'throwing') {
        this.x += this.vx * dt; this.z += this.vz * dt;
        const dec = Math.exp(-this.kr * dt); this.vx *= dec; this.vz *= dec;
      }
      this.constrain(G);
      this.updatePose(dt, inp, G);
    }

    yawToward(target, dt, rate) {
      const d = angDiff(target, this.yaw);
      const m = (rate || 14) * dt;
      this.yaw += Math.abs(d) < m ? d : Math.sign(d) * m;
    }

    constrain(G) {
      const st = G.stage;
      const r = Math.hypot(this.x, this.z);
      if (st.ringout) {
        if (!this.falling && r > st.R + 0.2 && this.state !== 'thrown' && this.state !== 'throwing') {
          this.falling = true; this.state = 'fall'; this.stT = 0; this.vy = 0; this.anim = null;
          G.onRingOut && G.onRingOut(this);
        }
      } else if (BF.stages.clampXZ(st, this, 0.35) && st.wallHit && this.state === 'down' && this.phase === 'fall' && !this.wallDone && Math.hypot(this.vx, this.vz) > 2.5) {
        this.wallDone = true; G.onWallHit && G.onWallHit(this); // 壁ギミック: 吹き飛ばされて壁に激突
      }
    }

    // ---- 待機/歩き ----
    updateIdle(dt, inp, D, fwdIn, toOpp, G) {
      this.yawToward(this.faceYaw != null ? this.faceYaw : toOpp, dt); // faceYaw: キャラ選択のバストアップで正面(カメラ側)を向く
      const fdx = Math.sin(this.yaw), fdz = Math.cos(this.yaw);
      const crouch = D.D, guard = inp.G;
      // P+K+G = 軸移動: 同時に ↑ なら画面奥、↓ なら手前へ
      if (inp.pkg) {
        if (inp.y !== 0 && (inp.events.includes('PKG') || inp.upEdge || inp.downEdge)) { this.startStep(inp.y > 0 ? -1 : 1, G); return; }
        this.fwdV *= 0.8; return;
      }
      // 入力イベント
      for (const ev of inp.events) { this.tryMove(ev, D, G); if (this.state !== 'idle') return; }
      if (this.buf && G.time - this.buf.t < 0.14) { const b = this.buf; this.buf = null; this.tryMove(b.ev, D, G); if (this.state !== 'idle') return; }
      // 上下: ジャンプ / ダブルタップでサイドステップ
      if (inp.upEdge) {
        if (G.time - this.lastUp < 0.26) { this.startStep(-1, G); return; }
        this.lastUp = G.time;
        if (!crouch) { this.startJump(fwdIn, G); return; }
      }
      if (inp.downEdge) {
        if (G.time - this.lastDown < 0.26) { this.startStep(1, G); return; }
        this.lastDown = G.time;
      }
      // 歩行
      let sp = 0;
      if (!crouch) { sp = fwdIn > 0.3 ? 2.3 : fwdIn < -0.3 ? 1.7 : 0; if (guard) sp *= 0.6; }
      const dir = fwdIn > 0.3 ? 1 : fwdIn < -0.3 ? -1 : 0;
      let v = dir * sp;
      if (v !== 0) {
        // 坂道補正
        const gx = fdx * dir, gz = fdz * dir;
        const slope = (G.stage.height(this.x + gx * 0.4, this.z + gz * 0.4) - this.ground(G)) / 0.4;
        v *= 1 - 0.5 * Math.max(-0.4, Math.min(0.8, slope));
        this.x += fdx * dir * Math.abs(v) * dt; this.z += fdz * dir * Math.abs(v) * dt;
      }
      this.fwdV += (dir * Math.abs(v) - this.fwdV) * Math.min(1, dt * 12); this.sideV *= 0.8;
    }

    startJump(fwdIn, G) {
      this.state = 'jump'; this.stT = 0; this.vy = 6.4; this.h = 0.002; this.airT = 0;
      const dir = fwdIn > 0.3 ? 1 : fwdIn < -0.3 ? -1 : 0;
      this.ax = Math.sin(this.yaw) * dir * 2.4; this.az = Math.cos(this.yaw) * dir * 2.4;
      this.startBlend(0.06);
    }

    updateJump(dt, inp, D, toOpp, G) {
      this.yawToward(toOpp, dt, 8);
      for (const ev of inp.events) {
        if (ev === 'P' || ev === 'K') { this.startMove('jumpKick', G); return; }
      }
      if (inp.downEdge || inp.upEdge) {
        // 着地直後のダブルタップ = サイドステップ
        if (inp.upEdge && G.time - this.lastUp < 0.26 && this.stT < 0.25) { this.h = 0; this.vy = 0; this.startStep(-1, G); return; }
        if (inp.upEdge) this.lastUp = G.time;
      }
      this.airPhysics(dt, G);
      if (this.h <= 0 && this.vy <= 0) { this.h = 0; this.vy = 0; this.ax = this.az = 0; this.toIdle(0.08); }
    }

    airPhysics(dt, G) {
      this.vy -= GRAV * dt; this.h += this.vy * dt; this.airT += dt;
      this.x += this.ax * dt; this.z += this.az * dt;
    }

    startStep(sgn, G) {
      // sgn=-1: 奥(カメラから遠い側) / +1: 手前
      this.state = 'step'; this.stT = 0; this.stepDir = sgn; this.h = 0; this.vy = 0;
      this.startBlend(0.05);
    }

    updateStep(dt, toOpp, G) {
      this.yawToward(toOpp, dt, 10);
      const T = 0.34;
      const n = G.camN;
      const u = this.stT / T;
      const speed = 3.6 * (1 - u) + 0.4;
      // 相手との距離を保つ向き(相手への視線に垂直)
      const px = Math.cos(toOpp), pz = -Math.sin(toOpp); // 正面に対する左(=ローカル+X)
      let sx = n.x * this.stepDir, sz = n.z * this.stepDir;
      // 視線に垂直な成分のみ使う
      const f = Math.sin(toOpp) * sx + Math.cos(toOpp) * sz;
      sx -= Math.sin(toOpp) * f; sz -= Math.cos(toOpp) * f;
      const l = Math.hypot(sx, sz) || 1; sx /= l; sz /= l;
      this.x += sx * speed * dt; this.z += sz * speed * dt;
      // 弧を描いて相手との距離を維持
      if (this.dist > 0.01 && this.dist < 3) { /* 距離は押し合い判定が補正 */ }
      this.sideV = speed * this.stepDir;
      if (this.stT >= T) this.toIdle(0.1);
    }

    // ---- 技の選択 ----
    tryMove(ev, D, G) {
      if (ev === 'G') return false;
      const dir = D.D ? 'D' : D.F ? 'F' : D.B ? 'B' : 'N';
      let slot = null;
      const motion = this.fEdgeT > 0 && G.time - this.fEdgeT < 0.35 && !D.B;
      if (motion && ev === 'PG') slot = BF.chars.SLOTS.find((x) => x.ev === 'SP1');
      else if (motion && ev === 'PK') slot = BF.chars.SLOTS.find((x) => x.ev === 'SP2');
      else slot = BF.chars.SLOTS.find((x) => x.ev === ev && x.dir === dir) || BF.chars.SLOTS.find((x) => x.ev === ev && x.dir === 'N');
      if (!slot) return false;
      if (!BF.chars.resolve(this.ch, slot.base, this.drunk)) return false; // そのキャラには(まだ)無い技
      this.fEdgeT = -9;
      return this.startMove(slot.base, G) !== false;
    }

    // 酒を一杯飲む(酔いレベル +1、最大3)
    addDrink(G) {
      if (this.drunk >= 3) return;
      this.drunk++;
      G.audio.ui && G.audio.ui();
      G.spark(new BF.Vec3(this.x, this.ground(G) + 1.5 * this.scale, this.z), 0xffc84a, 0.3 + 0.1 * this.drunk);
      G.onDrink && G.onDrink(this);
    }

    // ---- 技の実行 ----
    updateMove(dt, inp, D, toOpp, opp, G) {
      const mv = this.mv;
      const prevT = this.mt;
      this.mt += dt * this.mod.spd;
      if (this.mt < (mv.trackT || 0)) this.yawToward(toOpp, dt, 18);
      const fdx = Math.sin(this.yaw), fdz = Math.cos(this.yaw);
      if (mv.lunge && this.mt >= mv.lunge.t0 && prevT < mv.lunge.t1) {
        const a = Math.max(prevT, mv.lunge.t0), b = Math.min(this.mt, mv.lunge.t1);
        if (b > a) {
          const d = mv.lunge.d * (b - a) / (mv.lunge.t1 - mv.lunge.t0);
          // 相手に食い込みすぎない
          const gap = this.dist - 0.62;
          const mvd = d < 0 ? d : Math.max(0, Math.min(d, gap));
          this.x += fdx * mvd; this.z += fdz * mvd;
        }
      }
      if (mv.jump && !this.jumped && this.mt >= mv.jump.t) {
        this.jumped = true; this.vy = mv.jump.vy; this.h = 0.002; this.airT = 0;
        this.ax = fdx * (mv.jump.vx || 0); this.az = fdz * (mv.jump.vx || 0);
      }
      if (this.h > 0.0005 || this.vy > 0) {
        this.airPhysics(dt, G);
        if (this.h <= 0 && this.vy <= 0) {
          this.h = 0; this.vy = 0; this.ax = this.az = 0;
          if (mv.air) { this.toIdle(0.06); return; }
        }
      }
      if (mv.proj && !this.projDone && this.mt >= mv.proj.t) { this.projDone = true; G.spawnProj(this, mv.proj); }
      if (mv.drink && !this.drinkDone && this.mt >= mv.drink) { this.drinkDone = true; this.addDrink(G); }
      // 入力バッファ + チェーン
      for (const ev of inp.events) this.buf = { ev, t: G.time };
      if (mv.chain && this.buf && this.contact) {
        const c = mv.chain[this.buf.ev];
        if (c && this.mt >= c.t0 - 0.06 && this.mt <= c.t1 && G.time - this.buf.t < 0.3) {
          if (this.mt >= c.t0) { this.startMove(c.to, G); return; }
        }
      }
      // 投げ判定
      if (mv.grab && !this.grabDone && this.mt >= mv.grab.t) {
        this.grabDone = true;
        const ok = opp.grounded && ['idle', 'hitstun', 'blockstun', 'step', 'move'].includes(opp.state) && this.dist < mv.grab.range * this.mod.grab * (this.scale > 1 ? 1 : 1);
        if (ok) {
          if (G.time - opp.lastPG < 0.28 && opp.state === 'idle') G.throwEscape(this, opp);
          else G.beginThrow(this, opp, mv.grab.script);
          return;
        }
      }
      if (this.mt >= mv.dur) {
        const b = this.buf; this.toIdle(0.12);
        if (b && G.time - b.t < 0.14) this.buf = b;
      }
    }

    // 当たり判定(ポーズ確定後に game から呼ばれる)
    checkHits(opp, G) {
      if (this.state !== 'move' || !this.mv.hits) return;
      const hits = this.mv.hits;
      for (let i = 0; i < hits.length; i++) {
        const h = hits[i];
        if (this.mt < h.t0 || this.mt > h.t1) continue;
        if (this.applied.has(i) || (h.g && this.applied.has('g' + h.g))) continue;
        let hit = false;
        if (h.b === 'weapon') { // 武器: 棒の上を5点サンプルし、どこかが当たれば命中(当たった点で火花)
          const pts = this.rig.weaponPts(5, h.from == null ? 0.5 : h.from, h.to == null ? 1 : h.to, this._wpts || (this._wpts = []));
          for (const q of pts) {
            for (const [name, rad] of HURT) {
              const p = opp.rig.pos(name, new BF.Vec3());
              if (p.distanceTo(q) < h.r * 1.3 + rad * opp.bodyR * opp.scale) { hit = true; V.copy(q); break; }
            }
            if (hit) break;
          }
        } else {
          this.rig.pos(h.b, V);
          for (const [name, rad] of HURT) {
            const p = opp.rig.pos(name, new BF.Vec3());
            if (p.distanceTo(V) < h.r * 1.3 + rad * opp.bodyR * opp.scale) { hit = true; break; }
          }
        }
        if (!hit) continue;
        const res = opp.receiveHit(this, h, V.clone(), G);
        if (res !== false) { this.applied.add(i); if (h.g) this.applied.add('g' + h.g); }
      }
    }

    receiveHit(att, hit, at, G) {
      if (['throwing', 'thrown', 'fall', 'win', 'lose'].includes(this.state)) return false;
      if (this.state === 'down' && !(this.launched && this.phase === 'fall')) return false;
      if (hit.lvl === 'h' && this.isCrouching() && this.grounded) return false; // しゃがみで空振り
      if (hit.lvl === 'l' && this.h > 0.35) return false;
      const crouchG = this.lastIn.y < 0;
      const blocked = this.isGuarding() && (hit.lvl === 'm' || (hit.lvl === 'h' && !crouchG) || (hit.lvl === 'l' && crouchG));
      const remain = (att.mv && att.state === 'move') ? Math.max(0, att.mv.dur - att.mt) / att.mod.spd : 0.12;
      const dirx = this.x - att.x, dirz = this.z - att.z; const dl = Math.hypot(dirx, dirz) || 1;
      att.contact = true;
      if (blocked) {
        this.state = 'blockstun'; this.stT = 0; this.stun = Math.max(0.14, remain + hit.badv);
        this.playAnim(crouchG ? ANIM.blockC : ANIM.block);
        this.kr = 9; this.vx = dirx / dl * hit.kb * 0.8 * 9; this.vz = dirz / dl * hit.kb * 0.8 * 9;
        G.audio.block(); G.spark(at, 0x9fd8ff, 0.18); G.hitstop(0.03);
        att.vx -= dirx / dl * 0.4; att.vz -= dirz / dl * 0.4;
        return true;
      }
      // ダメージ(高低差補正 + 連係補正)
      const dh = Math.max(-1, Math.min(1, att.ground(G) - this.ground(G)));
      let dmg = hit.dmg * (1 + 0.1 * dh) * att.mod.dmg * (1 + 0.15 * att.drunk) * (1 + 0.07 * this.drunk); // 酔うほど攻撃力 +15%/杯、打たれ弱さ +7%/杯
      dmg *= (hit.b === 'footR' || hit.b === 'footL' || hit.b === 'kneeR') ? att.mod.kickDmg : att.mod.punchDmg;
      if (this.launched) dmg *= Math.pow(0.7, this.juggle);
      dmg = Math.round(dmg);
      this.hp = Math.max(0, this.hp - dmg);
      G.onHit(att, this, dmg, hit);
      G.audio.hit(dmg); if (hit.type === 'kd' || hit.type === 'lf') G.audio.heavy();
      G.spark(at, 0xffe066, 0.18 + dmg * 0.012); G.hitstop(0.04 + Math.min(0.08, dmg * 0.004));
      this.buf = null; this.mv = null;
      const away = (k) => { this.kr = hit.kr || 8; this.vx = dirx / dl * k * this.kr; this.vz = dirz / dl * k * this.kr; };
      if (hit.type === 'lf') {
        this.launched = true; this.juggle += 1;
        this.state = 'down'; this.phase = 'fall'; this.stT = 0; this.vy = hit.vy; this.h = Math.max(this.h, 0.003);
        away(hit.kb); this.playAnim(ANIM.launched);
      } else if (this.state === 'down' && this.launched) {
        this.juggle += 1; this.vy = Math.max(this.vy, 3.4); away(0.3); // 空中追撃
      } else if (hit.type === 'kd' || this.hp <= 0) {
        this.state = 'down'; this.phase = 'fall'; this.stT = 0; this.launched = false;
        this.vy = 2.6; this.h = 0.003; this.ax = 0; this.az = 0;
        away(hit.kb || 1.5); this.playAnim(ANIM.fallBack);
      } else {
        this.state = 'hitstun'; this.stT = 0; this.stun = Math.max(0.16, remain + hit.adv);
        this.playAnim(hit.lvl === 'h' ? ANIM.hitH : hit.lvl === 'l' ? ANIM.hitL : ANIM.hitM);
        away(hit.kb);
      }
      if (this.hp <= 0) { this.ko = true; G.onKO(this, att); }
      return true;
    }

    updateStun(dt, inp, toOpp, G) {
      this.yawToward(toOpp, dt, 6);
      this.stun -= dt;
      if (this.stun <= 0) this.toIdle(0.1);
    }

    updateDown(dt, G) {
      if (this.phase === 'fall') {
        this.airPhysics(dt, G);
        if (this.h <= 0 && this.vy <= 0 && this.stT > 0.06) {
          this.h = 0; this.vy = 0; this.phase = 'lie'; this.stT = 0; this.launched = false; this.juggle = 0; this.ax = this.az = 0; this.wallDone = false;
          this.kr = 6; this.anim = null; this.startBlend(0.08);
          G.audio.hit(12); G.spark(new BF.Vec3(this.x, this.ground(G) + 0.1, this.z), 0xd8d0c0, 0.25);
          if (this.th) this.th = null;
        }
      } else if (this.phase === 'lie') {
        if (!this.ko && this.stT > 0.7) { this.phase = 'getup'; this.stT = 0; this.playAnim(ANIM.getUp); this.blendDur = 0; }
      } else if (this.phase === 'getup') {
        if (this.stT > 0.6) { this.toIdle(0.05); }
      }
    }

    updateFall(dt, G) {
      this.vy -= GRAV * dt; this.h += this.vy * dt;
      this.x += this.vx * dt * 0; // 場外では慣性のみ
      if (this.stT > 1.8 && !this.ko) { this.ko = true; }
    }

    // ---- 投げ ----
    updateThrowing(dt, opp, G) {
      const th = this.th; const sc = THROWS[th.script];
      th.t += dt;
      const r = sc.eval(th.t, th.a0);
      this.yaw = r.att.yaw; this.poseOverride = r.att.pose;
      if (r.att.adv != null) { // 寄り切り: 攻撃側が前進(土俵際で止まる)
        let nx = th.sx + Math.sin(th.a0) * r.att.adv, nz = th.sz + Math.cos(th.a0) * r.att.adv;
        const q = { x: nx, z: nz }; BF.stages.clampXZ(G.stage, q, 0.5);
        this.x = q.x; this.z = q.z;
      }
      if (!th.released) {
        const v = r.vic;
        if (th.script === 'giantSwing') {
          const att = { x: this.x + Math.sin(v.phi) * v.r, z: this.z + Math.cos(v.phi) * v.r };
          opp.x = att.x; opp.z = att.z; opp.yaw = v.yaw;
        } else {
          const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
          opp.x = this.x + fx * v.fwdOff; opp.z = this.z + fz * v.fwdOff; opp.yaw = v.yaw;
        }
        const attGround = this.ground(G);
        opp.h = Math.max(0, attGround + v.H - opp.rig.hipBase * opp.scale - opp.ground(G));
        opp.poseOverride = v.pose;
      }
      if (th.t >= sc.release && !th.released) {
        th.released = true;
        opp.poseOverride = null;
        const tdmg = Math.round(sc.dmg * this.mod.throwDmg * this.mod.dmg);
        opp.hp = Math.max(0, opp.hp - tdmg);
        G.onHit(this, opp, tdmg, { type: 'throw' });
        G.audio.heavy(); G.hitstop(0.08); G.shake(0.3);
        G.spark(new BF.Vec3(opp.x, opp.ground(G) + opp.h + 0.9, opp.z), 0xffe066, 0.5);
        opp.state = 'down'; opp.phase = 'fall'; opp.stT = 0; opp.launched = false; opp.th = null;
        if (th.script === 'giantSwing') {
          opp.vx = Math.sin(this.yaw) * 9.5; opp.vz = Math.cos(this.yaw) * 9.5; opp.kr = 1.6; opp.vy = 2.8;
          opp.playAnim(ANIM.fallBack);
        } else if (th.script === 'yorikiri') {
          opp.vx = Math.sin(this.yaw) * 6; opp.vz = Math.cos(this.yaw) * 6; opp.kr = 2.4; opp.vy = 1.6;
          opp.playAnim(ANIM.fallBack);
        } else if (th.script === 'kote') {
          opp.pose = normalizePose(opp.pose); opp.vx = opp.vz = 0; opp.vy = 0.5; opp.kr = 6; opp.playAnim(ANIM.fallBack);
        } else {
          opp.vx = 0; opp.vz = 0; opp.vy = 0; opp.kr = 6; opp.playAnim(ANIM.fallFlip);
        }
        if (opp.hp <= 0) { opp.ko = true; G.onKO(opp, this); }
      }
      if (th.t >= sc.dur) { this.th = null; this.toIdle(0.15); }
    }

    // ---- ポーズ ----
    idlePose(dt, inp, G) {
      const crouch = inp.y < 0 && this.grounded, guard = inp.G;
      const base = crouch ? (guard ? this.pCrouchGuard : this.pCrouch) : (guard ? this.pGuard : this.pStand);
      const p = Object.assign({}, base);
      const sp = Math.abs(this.fwdV);
      this.walkPh += sp * dt * 3.4;
      const amp = Math.min(1, sp / 2.0) * (crouch ? 0 : 1);
      const dir = this.fwdV >= 0 ? 1 : -1;
      const s = Math.sin(this.walkPh), c = Math.cos(this.walkPh);
      p.rls += dir * 26 * amp * s; p.lls -= dir * 26 * amp * s;
      p.rlk += amp * (14 + 26 * Math.max(0, c)); p.llk += amp * (14 + 26 * Math.max(0, -c));
      p.lean += amp * 3 * dir;
      const br = Math.sin(G.time * 4 + this.id) * (1 - amp);
      p.sp += br * 1.5; p.rlk += br * 3; p.llk += br * 3; p.las += br * 3; p.ras += br * 3;
      const ch = this.ch;
      if (ch.sway && !crouch) { // 酔拳: ゆらゆら揺れる
        const sw = 1 + 0.7 * this.drunk; // 酔うほど大きく揺れる
        const w = G.time * (2.1 + 0.4 * this.drunk) + this.id; p.lean += Math.sin(w) * 7 * sw * (1 - amp * 0.5); p.roll += Math.sin(w * 0.7) * 5 * sw; p.twist += Math.sin(w * 0.5) * 10 * sw; p.hy -= Math.sin(w * 0.5) * 10 * sw;
        p.las += Math.sin(w * 1.3) * 14 * sw; p.ras += Math.cos(w * 1.1) * 14 * sw;
      }
      if (ch.ginga && !crouch) { // カポエイラ: ジンガ(揺れるステップ)
        const w = G.time * 3.2 + this.id;
        p.rls += Math.sin(w) * 26; p.lls -= Math.sin(w) * 26;
        p.rlk += Math.max(0, Math.sin(w + 1)) * 14; p.llk += Math.max(0, -Math.sin(w + 1)) * 14;
        p.lean += Math.sin(w * 2) * 3; p.twist += Math.sin(w) * 12;
        p.las += Math.sin(w + 1.5) * 18; p.ras -= Math.sin(w + 1.5) * 18;
      }
      if (ch.bounce && !crouch && !guard) { // 跳ねるステップ
        const w = G.time * 9 + this.id, bo = ch.bounce; p.rlk += Math.max(0, Math.sin(w)) * 14 * bo; p.llk += Math.max(0, -Math.sin(w)) * 14 * bo;
      }
      return p;
    }

    stepPose() {
      const p = Object.assign({}, this.pStand);
      const u = this.stT / 0.34, s = Math.sin(u * Math.PI * 3);
      p.lean = 14; p.sp = 14; p.rlk = 55; p.llk = 50; p.rls = 40 + s * 20; p.lls = -10 - s * 20; p.hp = -10;
      p.las = 70; p.ras = 70; p.lae = 120; p.rae = 120;
      return p;
    }

    updatePose(dt, inp, G) {
      let target; let free = false;
      if (this.poseOverride) { target = this.poseOverride; free = this.h > 0.001; this.blendDur = 0; }
      else if (this.state === 'move') {
        target = sample(this.mv.anim, this.mt, this.mFrom, {});
        free = this.h > 0.001;
        // 空中系の技は y を使う
      } else if (this.anim) {
        this.animT += dt;
        target = sample(this.anim, this.animT, this.animFrom, {});
        free = this.h > 0.001 || this.state === 'fall';
      } else if (this.state === 'jump') {
        target = Object.assign({}, POSE.jump); free = true;
        const u = Math.min(1, this.airT / 0.5); target.rlk = 95 - 40 * u; target.llk = 85 - 40 * u;
      } else if (this.state === 'step') {
        target = this.stepPose();
      } else if (this.state === 'down' && this.phase === 'lie') {
        target = Object.assign({}, POSE.lying);
      } else if (this.state === 'fall') {
        const u = this.stT; target = mk({ lean: -40, las: 150 + Math.sin(u * 20) * 20, ras: 150 - Math.sin(u * 20) * 20, lao: 40, rao: 40, rls: 30 + Math.sin(u * 17) * 20, lls: 20, rlk: 20, llk: 20, hp: -25, twist: 0, st: 0 });
        free = true;
      } else if (this.state === 'win') {
        target = Object.assign({}, POSE.win);
      } else if (this.state === 'lose') {
        target = Object.assign({}, ANIM.hitM.keys[1].p);
      } else {
        target = this.idlePose(dt, inp, G);
      }
      if (this.wp && this.state !== 'idle' && !(this.state === 'move' && this.mv && this.mv.weaponMove)) {
        const a = this.state === 'win' ? this.wp.win : (this.state === 'blockstun' ? (this.lastIn.y < 0 ? this.wp.crouchGuard : this.wp.guard) : this.wp.stand);
        target = Object.assign({}, target); for (const k of ['las', 'lao', 'lae', 'ras', 'rao', 'rae']) target[k] = a[k];
      }
      if (this.blendDur > 0 && this.blendT < this.blendDur && this.blendFrom) {
        this.blendT += dt;
        const u = ease(Math.min(1, this.blendT / this.blendDur));
        target = lerpPose(this.blendFrom, target, u, {});
      }
      this.pose = target;
      if (this.rig.setGourdInHand) this.rig.setGourdInHand(this.state === 'move' && !!this.mv && !!this.mv.drink && this.mt > 0.08 && this.mt < 0.8);
      if (this.h > 0.001) free = true;
      const groundY = this.falling ? -200 : this.ground(G);
      const r = this.rig;
      r.place(this.x, groundY === -200 ? (this.fallBase != null ? this.fallBase : (this.fallBase = this.ground(G))) + this.h : groundY + this.h, this.z, this.yaw);
      let baseY;
      if (free) baseY = this.hipY + (r.hipBase - this.hipY) * Math.min(1, (this.airT || 0) / 0.2);
      r.apply(target, groundY === -200 ? -200 : groundY, free, baseY);
      if (!free) { this.hipY = r.hips.position.y - target.y; this.airT = 0; }
    }
  }

  BF.Fighter = Fighter;
  BF.HURT = HURT;
})(window.BF = window.BF || {});

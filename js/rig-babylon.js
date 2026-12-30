// 骨格(Babylon.js): 骨の棒線 + 関節の球。
// ルール: .kiro/steering/bone-style.md
(function (BF) {
  'use strict';
  const B = BABYLON;
  const R = Math.PI / 180;
  const SPEC0 = { scale: 1, legK: 1, torsoK: 1, armK: 1, shW: 1, hipW: 1, thick: 1, headR: 1, glove: 1, acc: {}, weapon: null };
  const col3 = (c) => new B.Color3(((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255);

  function buildRig(color, specIn) {
    const scene = BF.R.scene;
    const spec = Object.assign({}, SPEC0, specIn || {});
    spec.acc = Object.assign({}, specIn && specIn.acc);
    const L = { thigh: 0.45 * spec.legK, shin: 0.45 * spec.legK, upper: 0.28 * spec.armK, fore: 0.27 * spec.armK, spine: 0.5 * spec.torsoK };
    const hipBase = L.thigh + L.shin + 0.05;
    const T = spec.thick;
    const all = []; // 親が先(world行列の更新順)
    const node = (name, parent, x, y, z) => {
      const n = new B.TransformNode(name, scene); n.position.set(x || 0, y || 0, z || 0);
      if (parent) n.parent = parent; all.push(n); return n;
    };
    const mkMat = (c, emi, k) => {
      const m = new B.StandardMaterial('m', scene); m.diffuseColor = col3(c); m.specularColor = new B.Color3(0, 0, 0);
      m.emissiveColor = col3(emi != null ? emi : c).scale(k != null ? k : 0.35); return m;
    };
    const mat = mkMat(color, color, 0.35);
    const jmat = mkMat(0xffffff, 0x666666, 1.0);
    const skullMat = mkMat(0xf2f2f2, 0x555555, 1.0);
    const nodes = {};
    const finish = (mesh, parent) => { mesh.parent = parent; mesh.isPickable = false; return mesh; };

    const cyl = (parent, len, rt, rb, dy, mt) => { // 円柱(中心を dy にずらして関節から伸ばす)
      const m = B.MeshBuilder.CreateCylinder('b', { height: len, diameterTop: rt * 2, diameterBottom: rb * 2, tessellation: 8 }, scene);
      m.position.y = dy; m.material = mt || mat; return finish(m, parent);
    };
    const down = (parent, len, r) => { r *= T; return cyl(parent, len, r, r * 0.85, -len / 2); };
    const up = (parent, len, r) => { r *= T; return cyl(parent, len, r * 0.85, r, len / 2); };
    const bar = (parent, w, r, y, mt) => {
      r *= T;
      const m = B.MeshBuilder.CreateCylinder('bar', { height: w, diameter: r * 2, tessellation: 8 }, scene);
      m.rotation.z = Math.PI / 2; m.position.y = y || 0; m.material = mt || mat; return finish(m, parent);
    };
    const ball = (parent, r, x, y, z, mt) => {
      const s = B.MeshBuilder.CreateSphere('j', { diameter: r * 2, segments: 8 }, scene);
      s.position.set(x || 0, y || 0, z || 0); s.material = mt || jmat; return finish(s, parent);
    };
    const point = (parent, name, x, y, z) => { const g = node(name, parent, x, y, z); nodes[name] = g; return g; };

    const root = node('root', null, 0, 0, 0);
    root.scaling.setAll(spec.scale);
    const hips = node('hips', root);
    // 胴体
    bar(hips, 0.22 * spec.hipW, 0.03, 0);
    if (spec.acc.belt) bar(hips, 0.26 * spec.hipW, 0.02, 0.07, mkMat(spec.acc.belt, spec.acc.belt, 0.5));
    const spine = node('spine', hips, 0, 0.04, 0);
    up(spine, L.spine, 0.035);
    const chest = node('chest', spine, 0, L.spine, 0);
    bar(chest, 0.4 * spec.shW, 0.035, -0.02);
    bar(spine, 0.26 * spec.shW, 0.025, L.spine * 0.55);
    const head = node('head', chest, 0, 0.04, 0);
    up(head, 0.08, 0.025);
    const hr = 0.105 * spec.headR;
    ball(head, hr, 0, 0.07 + hr, 0, skullMat);
    const nose = B.MeshBuilder.CreateCylinder('nose', { height: 0.08, diameterTop: 0, diameterBottom: 0.06, tessellation: 6 }, scene);
    nose.rotation.x = Math.PI / 2; nose.position.set(0, 0.06 + hr, hr + 0.015); nose.material = mat; finish(nose, head);
    point(head, 'headC', 0, 0.07 + hr, 0);
    point(spine, 'chestC', 0, L.spine * 0.7, 0);
    point(hips, 'hipsC', 0, 0.02, 0);
    // 小物(棒線と球だけ)
    if (spec.acc.ponytail) {
      const pv = node('pony', head, 0, 0.07 + hr * 1.5, -hr * 0.9); pv.rotation.x = 0.55;
      cyl(pv, 0.3, 0.012, 0.007, -0.15);
      ball(head, 0.025, 0, 0.07 + hr * 1.5, -hr * 0.95);
    }
    if (spec.acc.topknot) {
      const pv = node('knot', head, 0, 0.07 + hr * 1.9, 0); pv.rotation.x = 0.5;
      cyl(pv, 0.1, 0.012, 0.012, 0.05);
    }
    if (spec.acc.headband) {
      const t = B.MeshBuilder.CreateTorus('hb', { diameter: hr * 2.08, thickness: 0.024, tessellation: 18 }, scene);
      t.position.set(0, 0.07 + hr * 1.35, 0); t.material = mkMat(spec.acc.headband, spec.acc.headband, 0.6); finish(t, head);
    }
    if (spec.acc.scarf) {
      const sm = mkMat(spec.acc.scarf, spec.acc.scarf, 0.5);
      [[0.55, -0.03, 1.15], [0.4, 0.05, 0.9]].forEach(([len, x, rx]) => {
        const pv = node('scarf', chest, x, 0.06, -0.07); pv.rotation.x = rx;
        cyl(pv, len, 0.014, 0.008, -len / 2, sm);
      });
    }
    let gourdN = null;
    if (spec.acc.gourd) { // 腰の瓢箪。酒を飲む間は右手に持ち替える
      const gm = mkMat(0xd9a441, 0x6a4a10, 1.0);
      gourdN = node('gourd', hips, -0.16, -0.12, -0.06);
      const l = cyl(gourdN, 0.16, 0.008, 0.008, 0.04); void l;
      ball(gourdN, 0.05, 0, -0.07, 0, gm); ball(gourdN, 0.034, 0, 0, 0, gm);
    }

    const arms = {}, legs = {};
    for (const side of ['L', 'R']) {
      const sx = side === 'L' ? 1 : -1;
      const sh = node('sh' + side, chest, 0.2 * spec.shW * sx, -0.02, 0);
      ball(sh, 0.045 * T, 0, 0, 0);
      down(sh, L.upper, 0.03);
      const el = node('el' + side, sh, 0, -L.upper, 0);
      ball(el, 0.04 * T, 0, 0, 0);
      down(el, L.fore, 0.026);
      const hand = node('hand' + side, el, 0, -L.fore, 0);
      ball(hand, 0.055 * spec.glove * Math.sqrt(T), 0, -0.02, 0, mat);
      nodes['hand' + side] = hand; nodes['elbow' + side] = el; nodes['shoulder' + side] = sh;
      arms[side] = { sh, el, sx };

      const hp = node('hp' + side, hips, 0.1 * spec.hipW * sx, 0, 0);
      ball(hp, 0.05 * T, 0, 0, 0);
      down(hp, L.thigh, 0.04);
      const kn = node('kn' + side, hp, 0, -L.thigh, 0);
      ball(kn, 0.045 * T, 0, 0, 0);
      down(kn, L.shin, 0.032);
      const an = node('an' + side, kn, 0, -L.shin, 0);
      const foot = B.MeshBuilder.CreateBox('foot', { width: 0.07, height: 0.04, depth: 0.24 }, scene);
      foot.position.set(0, -0.03, 0.07); foot.material = mat; finish(foot, an);
      point(an, 'foot' + side, 0, -0.03, 0.17);
      nodes['ankle' + side] = an; nodes['knee' + side] = kn;
      legs[side] = { hp, kn, sx };
    }

    const low = [
      ['ankleL', 0.07], ['ankleR', 0.07], ['footL', 0.02], ['footR', 0.02], ['kneeL', 0.06], ['kneeR', 0.06],
      ['hipsC', 0.08], ['chestC', 0.1], ['headC', 0.11], ['handL', 0.06], ['handR', 0.06],
      ['elbowL', 0.05], ['elbowR', 0.05]
    ];
    let dirty = true;
    const refresh = () => { for (const n of all) n.computeWorldMatrix(true); if (gourdN && gourdN._inHand) gourdN.computeWorldMatrix(true); dirty = false; };

    // ---- 武器(骨とは別色の棒): 向きは「両手の位置」から決める。両手が必ず武器を握っているように見える ----
    let wn = null, wmeshes = [], wLen = 0, wBack = 0;
    const wstate = { L: new B.Vector3(), dir: new B.Vector3(0, 0, 1) };
    if (spec.weapon) {
      const W = spec.weapon, sc = spec.scale;
      wLen = W.len * sc; wBack = W.back * sc;
      wn = new B.TransformNode('weapon', scene); wn.rotationQuaternion = new B.Quaternion();
      const part = (h, d, y, c, k, parent) => { // 軸に沿った円柱(下端 y から h)
        const m = B.MeshBuilder.CreateCylinder('w', { height: h, diameter: d, tessellation: 8 }, scene);
        m.position.y = y + h / 2; m.material = mkMat(c, c, k); m.isPickable = false; m.parent = parent || wn; wmeshes.push(m); return m;
      };
      if (W.kind === 'naginata') {
        const bl = 0.42 * sc, sh = wLen - wBack - bl;
        part(sh + wBack, 0.038 * sc, -wBack, W.color, 0.55);                 // 柄
        part(0.1 * sc, 0.05 * sc, -wBack, W.capColor || 0xb8b8c0, 0.6);      // 石突き
        const b1 = new B.TransformNode('b1', scene); b1.parent = wn; b1.position.y = sh;
        const b2 = new B.TransformNode('b2', scene); b2.parent = b1; b2.position.y = bl * 0.62; b2.rotation.x = 0.28; // 先端は少し反らせる
        for (const [nd, hh, w] of [[b1, bl * 0.62, 0.075], [b2, bl * 0.4, 0.06]]) {
          const m = B.MeshBuilder.CreateBox('bl', { width: w * sc, height: hh, depth: 0.014 * sc }, scene);
          m.position.y = hh / 2; m.material = mkMat(W.bladeColor || 0xe6eef8, W.bladeColor || 0xe6eef8, 0.8); m.isPickable = false; m.parent = nd; wmeshes.push(m);
        }
      } else { // 竹刀
        part(wLen, 0.034 * sc, -wBack, W.color, 0.55);
        part(0.3 * sc, 0.042 * sc, -wBack, W.handleColor || 0x4a3320, 0.5);   // 柄(つか)
        part(0.05 * sc, 0.046 * sc, wLen - wBack - 0.05 * sc, W.tipColor || 0xcfa24a, 0.5);
      }
      all.push(wn);
    }
    const quatTo = (d, out) => {
      if (d.y > 0.9999) out.copyFromFloats(0, 0, 0, 1);
      else if (d.y < -0.9999) out.copyFromFloats(1, 0, 0, 0);
      else { const ax = new B.Vector3(d.z, 0, -d.x).normalize(); B.Quaternion.RotationAxisToRef(ax, Math.acos(d.y), out); }
    };
    const wsync = () => {
      if (!wn) return;
      if (dirty) refresh();
      const Lh = nodes.handL.getAbsolutePosition(), Rh = nodes.handR.getAbsolutePosition();
      const dx = Rh.x - Lh.x, dy = Rh.y - Lh.y, dz = Rh.z - Lh.z, l = Math.hypot(dx, dy, dz);
      if (l > 0.08) wstate.dir.copyFromFloats(dx / l, dy / l, dz / l); // 手が近すぎる間は直前の向きを保つ
      wstate.L.copyFrom(Lh);
      wn.position.copyFrom(Lh); quatTo(wstate.dir, wn.rotationQuaternion);
    };


    const rig = {
      root, hips, nodes, color, mat, spec, hipBase,
      apply(p, groundY, free, baseY) {
        hips.position.set(0, (baseY == null ? hipBase : baseY) + p.y, p.fz);
        hips.rotation.set(p.lean * R, p.twist * R, p.roll * R);
        spine.rotation.set(p.sp * R, p.st * R, p.sr * R);
        head.rotation.set(p.hp * R, p.hy * R, 0);
        const setArm = (a, s, o, e) => { a.sh.rotation.set(-s * R, 0, a.sx * o * R); a.el.rotation.set(-e * R, 0, 0); };
        setArm(arms.L, p.las, p.lao, p.lae); setArm(arms.R, p.ras, p.rao, p.rae);
        const setLeg = (l, s, o, k) => { l.hp.rotation.set(-s * R, 0, l.sx * o * R); l.kn.rotation.set(k * R, 0, 0); };
        setLeg(legs.L, p.lls, p.llo, p.llk); setLeg(legs.R, p.rls, p.rlo, p.rlk);
        refresh();
        let minY = Infinity;
        for (const [n, r] of low) {
          const yy = nodes[n].getAbsolutePosition().y - r * spec.scale;
          if (yy < minY) minY = yy;
        }
        let dy = 0;
        if (!free) dy = groundY - minY; else if (minY < groundY) dy = groundY - minY;
        if (dy !== 0) { hips.position.y += dy / spec.scale; refresh(); }
        wsync();
      },
      pos(name, out) {
        if (dirty) refresh();
        const v = nodes[name].getAbsolutePosition(); out.x = v.x; out.y = v.y; out.z = v.z; return out;
      },
      place(x, y, z, yaw) { root.position.set(x, y, z); root.rotation.y = yaw; dirty = true; wsync(); },
      setXZ(x, z) { root.position.x = x; root.position.z = z; dirty = true; wsync(); },
      show(v) { root.setEnabled(v); if (wn) wn.setEnabled(v); },
      hasWeapon: !!wn,
      setGourdInHand(v) {
        if (!gourdN || gourdN._inHand === v) return;
        gourdN._inHand = v;
        if (v) { gourdN.parent = nodes.handR; gourdN.position.set(0, -0.02, 0.05); gourdN.rotation.set(Math.PI * 0.85, 0, 0); }
        else { gourdN.parent = hips; gourdN.position.set(-0.16, -0.12, -0.06); gourdN.rotation.set(0, 0, 0); }
        dirty = true;
      },
      // 武器の当たり判定用: 柄(手前)から先端までを割合 f0..f1 で n 点サンプルする
      weaponPts(n, f0, f1, out) {
        if (!wn) return out;
        if (dirty) wsync();
        const span = wLen - wBack;
        for (let i = 0; i < n; i++) {
          const t = (wBack * 0 + span * (f0 + (f1 - f0) * (n === 1 ? 1 : i / (n - 1))));
          const p = out[i] || (out[i] = new BF.Vec3());
          p.x = wstate.L.x + wstate.dir.x * t; p.y = wstate.L.y + wstate.dir.y * t; p.z = wstate.L.z + wstate.dir.z * t;
        }
        return out;
      },
      weaponDir() { if (dirty) wsync(); return wstate.dir; },
      allMeshes() { return root.getChildMeshes().concat(wmeshes); },
      dispose() { root.getChildMeshes().forEach((m) => m.dispose()); wmeshes.forEach((m) => m.dispose()); if (wn) wn.dispose(); root.dispose(false, false); }
    };
    return rig;
  }
  BF.rig.buildRig = buildRig;
})(window.BF = window.BF || {});

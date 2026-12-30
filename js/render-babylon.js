// 描画層(Babylon.js)。ゲームロジック(core.js)からは BF.R 経由でのみ呼ばれる。
// scene.useRightHandedSystem = true: 右手系(+X 右 / +Y 上)でロジックの座標とそのまま対応させる。
(function (BF) {
  'use strict';
  const B = BABYLON;
  const R = BF.R = { engine: 'Babylon.js' };
  let engine, scene, camera, sun, shadow, stageNodes = [], hemi;
  const fx = [];
  const col3 = (c) => new B.Color3(((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255);

  R.init = function (canvas) {
    engine = BF.NULL_ENGINE ? new B.NullEngine() : new B.Engine(canvas, true, { antialias: true });
    if (!BF.NULL_ENGINE) engine.setHardwareScalingLevel(1 / Math.min(window.devicePixelRatio || 1, 2));
    scene = new B.Scene(engine);
    scene.useRightHandedSystem = true;
    R.scene = scene;
    camera = new B.FreeCamera('cam', new B.Vector3(0, 3, 8), scene);
    camera.fov = 42 * Math.PI / 180; camera.minZ = 0.1; camera.maxZ = 200;
    hemi = new B.HemisphericLight('hemi', new B.Vector3(0, 1, 0), scene);
    hemi.intensity = 0.8; hemi.groundColor = col3(0x556070);
    sun = new B.DirectionalLight('sun', new B.Vector3(-0.4, -0.8, -0.4), scene);
    sun.intensity = 0.55;
    sun.autoUpdateExtends = false; sun.autoCalcShadowZBounds = false;
    sun.orthoLeft = -8; sun.orthoRight = 8; sun.orthoTop = 8; sun.orthoBottom = -8; sun.shadowMinZ = 1; sun.shadowMaxZ = 40;
    shadow = new B.ShadowGenerator(1024, sun);
    shadow.usePoissonSampling = true; shadow.bias = 0.002;
    scene.fogMode = B.Scene.FOGMODE_LINEAR;
    window.addEventListener('resize', R.resize);
    R.resize();
  };
  R.resize = function () { if (engine && engine.resize) engine.resize(); };

  function clearStage() { stageNodes.forEach((n) => { if (n.material) n.material.dispose(); n.dispose(); }); stageNodes = []; }
  const track = (m) => { if (m.freezeWorldMatrix) m.freezeWorldMatrix(); stageNodes.push(m); return m; };
  function stdMat(c, opt) {
    const m = new B.StandardMaterial('sm', scene); m.diffuseColor = col3(c); m.specularColor = new B.Color3(0, 0, 0);
    if (opt && opt.unlit) { m.emissiveColor = col3(c); m.disableLighting = true; }
    m.backFaceCulling = false; m.twoSidedLighting = true; return m;
  }

  R.setStage = function (st) {
    clearStage();
    const d = BF.stages.terrain(st);
    // 地形: 三角形ごとに頂点を複製してフラット法線(ポリゴン感)
    const pos = [], nor = [], col = [], idx = [];
    const P = (i) => [d.pos[i * 3], d.pos[i * 3 + 1], d.pos[i * 3 + 2]];
    const C = (i) => [d.col[i * 3], d.col[i * 3 + 1], d.col[i * 3 + 2]];
    for (let t = 0; t < d.idx.length; t += 3) {
      const a = P(d.idx[t]), b = P(d.idx[t + 1]), c = P(d.idx[t + 2]);
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(n[0], n[1], n[2]) || 1; n = n.map((x) => x / l); if (n[1] < 0) n = n.map((x) => -x);
      const cc = C(d.idx[t]);
      for (const p of [a, b, c]) { pos.push(p[0], p[1], p[2]); nor.push(n[0], n[1], n[2]); col.push(cc[0], cc[1], cc[2], 1); }
      const k = idx.length; idx.push(k, k + 1, k + 2);
    }
    const ground = new B.Mesh('ground', scene);
    const vd = new B.VertexData(); vd.positions = pos; vd.normals = nor; vd.colors = col; vd.indices = idx; vd.applyToMesh(ground);
    ground.material = stdMat(0xffffff); ground.receiveShadows = true; track(ground);

    const rim = d.rim.map((p) => new B.Vector3(p[0], p[1], p[2])); rim.push(rim[0].clone());
    const line = B.MeshBuilder.CreateLines('rim', { points: rim }, scene); line.color = col3(st.ringout ? 0xff5050 : 0xffffff); track(line);
    if (st.ringout) {
      const sk = B.MeshBuilder.CreateCylinder('skirt', { height: 2.5, diameterTop: st.R * 2, diameterBottom: st.R * 1.6, tessellation: 48, cap: B.Mesh.NO_CAP, sideOrientation: B.Mesh.DOUBLESIDE }, scene);
      sk.position.y = -1.2; sk.material = stdMat(st.colB); track(sk);
    }
    for (const p of d.posts) {
      const m = B.MeshBuilder.CreateCylinder('post', { height: 1, diameter: 0.14, tessellation: 6 }, scene);
      m.position.set(p[0], p[1], p[2]); m.material = stdMat(0xeeeeee); track(m);
    }
    const fl = B.MeshBuilder.CreateDisc('floor', { radius: 80, tessellation: 24 }, scene);
    fl.rotation.x = Math.PI / 2; fl.position.y = st.ringout ? -12 : -0.6; fl.material = stdMat(st.floorColor != null ? st.floorColor : (st.ringout ? 0x0a0a14 : st.colB)); track(fl);
    // 装飾: 色ごとに結合して描画負荷を抑える
    const groups = new Map(), mats = new Map();
    for (const o of d.decor) {
      let m;
      if (o.t === 'cyl') m = B.MeshBuilder.CreateCylinder('d', { height: o.h, diameterTop: o.rt * 2, diameterBottom: o.rb * 2, tessellation: o.seg }, scene);
      else if (o.t === 'cone') m = B.MeshBuilder.CreateCylinder('d', { height: o.h, diameterTop: 0, diameterBottom: o.r * 2, tessellation: o.seg }, scene);
      else if (o.t === 'box') m = B.MeshBuilder.CreateBox('d', { width: o.w, height: o.h, depth: o.d }, scene);
      else m = B.MeshBuilder.CreateSphere('d', { diameter: o.r * 2, segments: 12 }, scene);
      m.position.set(o.p[0], o.p[1], o.p[2]);
      if (o.ry) m.rotation.y = o.ry; if (o.sy) m.scaling.y = o.sy;
      const key = o.c + '|' + (o.unlit ? 1 : 0);
      if (!mats.has(key)) mats.set(key, stdMat(o.c, { unlit: o.unlit }));
      m.material = mats.get(key);
      if (o.t !== 'sph' && !o.unlit) m.convertToFlatShadedMesh();
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(m);
    }
    for (const arr of groups.values()) track(arr.length > 1 ? B.Mesh.MergeMeshes(arr, true, true, undefined, false, false) : arr[0]);
    hemi.intensity = st.hemi != null ? st.hemi : 0.8; sun.intensity = st.sun != null ? st.sun : 0.55;
    scene.clearColor = new B.Color4(((st.sky >> 16) & 255) / 255, ((st.sky >> 8) & 255) / 255, (st.sky & 255) / 255, 1);
    scene.fogColor = col3(st.fog); scene.fogStart = st.fogNear; scene.fogEnd = st.fogFar;
  };

  R.addFighter = (f) => {
    f.rig.show(true);
    f.rig.root.getChildMeshes().forEach((m) => shadow.addShadowCaster(m));
  };
  R.removeFighter = (f) => { f.rig.dispose(); };

  R.spark = function (pos, color, size) {
    const m = B.MeshBuilder.CreateSphere('spark', { diameter: 2, segments: 6 }, scene);
    const mt = new B.StandardMaterial('sp', scene); mt.emissiveColor = col3(color); mt.disableLighting = true; mt.alpha = 0.9;
    m.material = mt; m.position.set(pos.x, pos.y, pos.z); m.scaling.setAll(size * 0.4);
    fx.push({ m, t: 0, dur: 0.22, size });
  };
  R.updateEffects = function (dt) {
    for (let i = fx.length - 1; i >= 0; i--) {
      const e = fx[i]; e.t += dt; const u = e.t / e.dur;
      if (e.t >= e.dur) { e.m.material.dispose(); e.m.dispose(); fx.splice(i, 1); continue; }
      e.m.scaling.setAll(e.size * (0.4 + u)); e.m.material.alpha = Math.max(0, 0.9 * (1 - u));
    }
  };

  // 飛び道具(手裏剣): 棒線の十字
  R.projCreate = function (color) {
    const w = new B.TransformNode('proj', scene), g = new B.TransformNode('pg', scene); g.parent = w; g.rotation.x = Math.PI / 2;
    const mt = new B.StandardMaterial('pm', scene); mt.emissiveColor = col3(color); mt.disableLighting = true;
    for (let k = 0; k < 2; k++) {
      const b = B.MeshBuilder.CreateCylinder('pb', { height: 0.3, diameter: 0.024, tessellation: 4 }, scene);
      b.rotation.z = k * Math.PI / 2; b.material = mt; b.parent = g;
    }
    return w;
  };
  R.projUpdate = (h, x, y, z, spin) => { h.position.set(x, y, z); h.rotation.y = spin; };
  R.projRemove = (h) => { h.getChildMeshes().forEach((m) => { if (m.material) m.material.dispose(); m.dispose(); }); h.dispose(); };

  R.setCamera = function (px, py, pz, lx, ly, lz) { camera.position.set(px, py, pz); camera.setTarget(new B.Vector3(lx, ly, lz)); };
  R.setSun = function (tx, ty, tz, ox, oy, oz) {
    sun.position.set(tx + ox, ty + oy, tz + oz);
    const d = new B.Vector3(-ox, -oy, -oz).normalize(); sun.direction.copyFrom(d);
  };
  R.project = function (x, y, z) {
    scene.updateTransformMatrix(true);
    const p = B.Vector3.Project(new B.Vector3(x, y, z), B.Matrix.Identity(), scene.getTransformMatrix(), new B.Viewport(0, 0, 1, 1));
    return [p.x * 2 - 1, 1 - p.y * 2];
  };
  R.render = function () { scene.render(); };
})(window.BF = window.BF || {});

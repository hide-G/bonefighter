// ステージ定義(描画エンジン非依存のデータ)。高低差は height(x,z) で表現し、
// キャラの接地・移動速度・ダメージ補正に使う。形状は render-*.js が data から組み立てる。
(function (BF) {
  'use strict';
  const ss = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

  // 装飾プリミティブ: t = cone/cyl/box/sph, p = 位置, c = 色, その他はサイズ
  const STAGES = [
    {
      id: 'dojo', name: '石舞台(平地・場外あり)', R: 5.2, ringout: true,
      sky: 0x1b1f3a, fog: 0x1b1f3a, fogNear: 14, fogFar: 45,
      colA: 0x8d8a82, colB: 0x77746c, height: () => 0,
      decor() {
        const d = [];
        for (let i = 0; i < 10; i++) {
          const a = i / 10 * Math.PI * 2;
          d.push({ t: 'cyl', rt: 0.5, rb: 0.6, h: 7, seg: 10, p: [Math.cos(a) * 11, 1, Math.sin(a) * 11], c: 0x9c3b2e });
        }
        d.push({ t: 'sph', r: 3, p: [-18, 16, -30], c: 0xf5eecb, unlit: true });
        return d;
      }
    },
    {
      id: 'hill', name: '風の丘(なだらかな坂)', R: 7.2, ringout: false,
      sky: 0x8ec9f0, fog: 0xb8defa, fogNear: 18, fogFar: 70,
      colA: 0x5f9a44, colB: 0x558c3c,
      height: (x, z) => 1.6 * ss(-2.5, 6.5, x) + 0.22 * Math.sin(z * 0.7) * (0.4 + 0.6 * ss(-6, 4, x)),
      decor() {
        const d = [];
        const hf = (x, z) => 1.6 * ss(-2.5, 6.5, x) + 0.22 * Math.sin(z * 0.7) * (0.4 + 0.6 * ss(-6, 4, x));
        for (let i = 0; i < 14; i++) {
          const a = i / 14 * Math.PI * 2 + 0.2, r = 14 + (i % 3) * 3, h = 5 + (i * 7 % 5);
          d.push({ t: 'cone', r: 3 + (i % 4), h, seg: 6, p: [Math.cos(a) * r, h / 2 - 2, Math.sin(a) * r], c: i % 2 ? 0x6f7f95 : 0x7b8aa0 });
        }
        for (let i = 0; i < 18; i++) {
          const a = i / 18 * Math.PI * 2, r = 9.5 + (i % 2);
          d.push({ t: 'cone', r: 0.7, h: 2.4, seg: 6, p: [Math.cos(a) * r, hf(Math.cos(a) * r, Math.sin(a) * r) + 1.2, Math.sin(a) * r], c: 0x2f6b2f });
        }
        return d;
      }
    },
    {
      id: 'valley', name: '段丘の谷(階段状)', R: 7.0, ringout: false,
      sky: 0xe9b27a, fog: 0xe9c79a, fogNear: 16, fogFar: 60,
      colA: 0xc9a06a, colB: 0xb88e57,
      height: (x, z) => { const r = Math.hypot(x, z); return 0.5 * ss(2.4, 3.1, r) + 0.5 * ss(4.6, 5.3, r); },
      decor() {
        const d = [];
        for (let i = 0; i < 16; i++) {
          const a = i / 16 * Math.PI * 2, r = 13 + (i % 3) * 2, h = 6 + (i * 5 % 6);
          d.push({ t: 'box', w: 4, h, d: 4, ry: a, p: [Math.cos(a) * r, h / 2 - 1, Math.sin(a) * r], c: i % 2 ? 0xa5663c : 0xb77846 });
        }
        return d;
      }
    },
    {
      id: 'sky', name: '空中神殿(盛り土・場外あり)', R: 5.6, ringout: true,
      sky: 0x5aa3e8, fog: 0x9cc8f2, fogNear: 20, fogFar: 80,
      colA: 0xdedbd2, colB: 0xc9c5ba,
      height: (x, z) => 0.7 * Math.exp(-(x * x + z * z) / 5) + 0.7 * ss(-4, 4, z) * 0.6,
      decor() {
        const d = [];
        for (let i = 0; i < 12; i++) {
          const a = i * 2.4, r = 16 + (i % 4) * 4;
          d.push({ t: 'sph', r: 3 + (i % 3), sy: 0.45, p: [Math.cos(a) * r, -6 - (i % 3) * 2, Math.sin(a) * r], c: 0xffffff });
        }
        return d;
      }
    },
    {
      // 長方形の壁だけで囲まれた細長い空間。手前の壁は取り払った断面で、カメラは常に長辺の手前側から映す
      id: 'container', name: 'コンテナの中(長方形の壁・閉鎖空間)', R: 10.4, ringout: false,
      rect: { hx: 10, hz: 3.4 }, fixedCam: true, wallHit: true, floorColor: 0x0b0d10,
      sky: 0x0e1014, fog: 0x14171c, fogNear: 22, fogFar: 55, hemi: 0.7, sun: 0.5,
      colA: 0x8a6a45, colB: 0x7a5c3b,
      height: () => 0,
      decor() {
        const d = [], HX = 10, HZ = 3.4, H = 4.4;
        // 奥の壁・両端の壁(手前の壁は無し)
        d.push({ t: 'box', w: HX * 2 + 0.8, h: H, d: 0.4, p: [0, H / 2, -HZ - 0.2], c: 0x27415c });
        d.push({ t: 'box', w: 0.4, h: H, d: HZ * 2 + 0.4, p: [HX + 0.2, H / 2, -0.2], c: 0x27415c });
        d.push({ t: 'box', w: 0.4, h: H, d: HZ * 2 + 0.4, p: [-HX - 0.2, H / 2, -0.2], c: 0x27415c });
        // 波板のうね(縦リブ)
        for (let x = -HX + 0.3; x <= HX - 0.3; x += 0.5) d.push({ t: 'box', w: 0.12, h: H - 0.2, d: 0.14, p: [x, H / 2, -HZ + 0.05], c: 0x34587a });
        for (let z = -HZ + 0.3; z <= HZ - 0.3; z += 0.5) for (const sx of [-1, 1]) d.push({ t: 'box', w: 0.14, h: H - 0.2, d: 0.12, p: [sx * (HX - 0.05), H / 2, z], c: 0x34587a });
        // 上部の照明帯と、片端の開いた扉(外光)
        for (let x = -7.5; x <= 7.5; x += 2.5) d.push({ t: 'box', w: 1.0, h: 0.1, d: 0.12, p: [x, H - 0.45, -HZ + 0.14], c: 0xfff2c0, unlit: true });
        d.push({ t: 'box', w: 0.06, h: 3.0, d: 2.4, p: [-HX + 0.1, 1.6, 0], c: 0xdfe9f2, unlit: true });
        // 床の黄色い安全ライン
        for (let x = -9; x <= 9; x += 2.2) d.push({ t: 'box', w: 1.2, h: 0.02, d: 0.12, p: [x, 0.012, 0], c: 0xd8b020 });
        return d;
      }
    }
  ];

  function get(id) { return STAGES.find((s) => s.id === id); }

  // 戦える範囲を壁の内側に収める。円形ステージは半径、長方形ステージは辺で制限。戻り値: 位置を補正したか
  function clampXZ(st, p, m) {
    if (st.rect) {
      const lx = st.rect.hx - m, lz = st.rect.hz - m; let hit = false;
      if (p.x > lx) { p.x = lx; hit = true; } else if (p.x < -lx) { p.x = -lx; hit = true; }
      if (p.z > lz) { p.z = lz; hit = true; } else if (p.z < -lz) { p.z = -lz; hit = true; }
      return hit;
    }
    const r = Math.hypot(p.x, p.z), lim = st.R - m;
    if (r > lim) { p.x *= lim / r; p.z *= lim / r; return true; }
    return false;
  }

  // 長方形グリッドの地形データ
  function terrainRect(st) {
    const hx = st.rect.hx, hz = st.rect.hz, cell = 0.5, nx = Math.round(hx * 2 / cell), nz = Math.round(hz * 2 / cell);
    const pos = [], col = [], idx = [];
    const c3 = (c) => [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255];
    const cA = c3(st.colA), cB = c3(st.colB);
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
      const x = -hx + i * cell, z = -hz + j * cell; pos.push(x, st.height(x, z), z);
      const c = (i + j) % 2 ? cA : cB; col.push(c[0], c[1], c[2]);
    }
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const a = i * (nz + 1) + j, b = a + nz + 1; idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
    const rim = [[-hx, 0.02, -hz], [hx, 0.02, -hz], [hx, 0.02, hz], [-hx, 0.02, hz]];
    return { pos, col, idx, rim, posts: [], decor: st.decor ? st.decor() : [] };
  }

  // 極座標グリッドの地形データ(三角形リスト)
  function terrain(st) {
    if (st.rect) return terrainRect(st);
    const rings = 36, segs = 72, R = st.R;
    const pos = [], col = [], idx = [];
    const cA = [(st.colA >> 16 & 255) / 255, (st.colA >> 8 & 255) / 255, (st.colA & 255) / 255];
    const cB = [(st.colB >> 16 & 255) / 255, (st.colB >> 8 & 255) / 255, (st.colB & 255) / 255];
    for (let i = 0; i <= rings; i++) {
      for (let j = 0; j <= segs; j++) {
        const r = R * i / rings, a = j / segs * Math.PI * 2;
        const x = Math.cos(a) * r, z = Math.sin(a) * r;
        pos.push(x, st.height(x, z), z);
        const c = (i + j) % 2 ? cA : cB; col.push(c[0], c[1], c[2]);
      }
    }
    for (let i = 0; i < rings; i++) {
      for (let j = 0; j < segs; j++) {
        const a = i * (segs + 1) + j, b = a + segs + 1;
        idx.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
    const rim = [], posts = [];
    for (let j = 0; j < 96; j++) { const a = j / 96 * Math.PI * 2; rim.push([Math.cos(a) * R, st.height(Math.cos(a) * R, Math.sin(a) * R) + 0.02, Math.sin(a) * R]); }
    if (!st.ringout) for (let j = 0; j < 36; j++) { const a = j / 36 * Math.PI * 2; posts.push([Math.cos(a) * R, st.height(Math.cos(a) * R, Math.sin(a) * R) + 0.5, Math.sin(a) * R]); }
    return { pos, col, idx, rim, posts, decor: st.decor ? st.decor() : [] };
  }

  BF.stages = { list: STAGES, get, terrain, clampXZ };
})(window.BF = window.BF || {});

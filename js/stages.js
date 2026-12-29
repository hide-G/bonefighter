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
      id: 'container', name: 'コンテナの中(閉鎖空間・段差あり)', R: 4.8, ringout: false,
      sky: 0x101216, fog: 0x15181d, fogNear: 14, fogFar: 40, hemi: 0.6, sun: 0.5,
      camBox: { hx: 12.2, hz: 6.2, hy: 4.9 },
      colA: 0x8a6a45, colB: 0x7a5c3b,
      height: (x) => 0.35 * ss(2.0, 2.6, x),
      decor() {
        // 巨大な貨物コンテナの内側(床・波板の壁・天井・照明・積み荷・奥の開いた扉)
        const d = [], HX = 13, HZ = 7, H = 5.6;
        d.push({ t: 'box', w: HX * 2 + 0.8, h: 0.2, d: HZ * 2 + 0.8, p: [0, -0.13, 0], c: 0x4b4338 });
        d.push({ t: 'box', w: HX * 2 + 0.8, h: H, d: 0.4, p: [0, H / 2, HZ + 0.2], c: 0x27415c });
        d.push({ t: 'box', w: HX * 2 + 0.8, h: H, d: 0.4, p: [0, H / 2, -HZ - 0.2], c: 0x27415c });
        d.push({ t: 'box', w: 0.4, h: H, d: HZ * 2 + 0.8, p: [HX + 0.2, H / 2, 0], c: 0x27415c });
        d.push({ t: 'box', w: 0.4, h: H, d: HZ * 2 + 0.8, p: [-HX - 0.2, H / 2, 0], c: 0x27415c });
        d.push({ t: 'box', w: HX * 2 + 0.8, h: 0.3, d: HZ * 2 + 0.8, p: [0, H + 0.1, 0], c: 0x1a222b });
        for (let x = -HX + 0.4; x <= HX - 0.4; x += 0.6) for (const sz of [-1, 1]) d.push({ t: 'box', w: 0.12, h: H - 0.2, d: 0.12, p: [x, H / 2, sz * (HZ - 0.07)], c: 0x34587a });
        for (let z = -HZ + 0.4; z <= HZ - 0.4; z += 0.6) for (const sx of [-1, 1]) d.push({ t: 'box', w: 0.12, h: H - 0.2, d: 0.12, p: [sx * (HX - 0.07), H / 2, z], c: 0x34587a });
        for (let x = -10; x <= 10; x += 5) for (const z of [-4.5, 0, 4.5]) d.push({ t: 'box', w: 0.9, h: 0.12, d: 0.3, p: [x, H - 0.1, z], c: 0xfff2c0, unlit: true });
        d.push({ t: 'box', w: 0.06, h: 3.4, d: 2.6, p: [-HX + 0.02, 1.9, 0], c: 0xdfe9f2, unlit: true });
        const crates = [[-9, 0.6, -5.6], [-9, 1.8, -5.6], [-7.6, 0.6, -5.7], [9, 0.6, 5.5], [9, 1.8, 5.5], [10.4, 0.6, 5.6], [-11.5, 0.6, 3], [11, 0.6, -4.5], [11, 1.8, -4.5]];
        crates.forEach((p, i) => d.push({ t: 'box', w: 1.2, h: 1.2, d: 1.2, ry: i * 0.3, p, c: i % 2 ? 0x6b4f30 : 0x8a6a45 }));
        [[8, -5.8], [6.9, -5.9], [-4, 6.0], [-5.1, 6.1]].forEach((p) => d.push({ t: 'cyl', rt: 0.35, rb: 0.35, h: 0.9, seg: 10, p: [p[0], 0.45, p[1]], c: 0xb0432e }));
        return d;
      }
    }
  ];

  function get(id) { return STAGES.find((s) => s.id === id); }

  // 極座標グリッドの地形データ(三角形リスト)
  function terrain(st) {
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

  BF.stages = { list: STAGES, get, terrain };
})(window.BF = window.BF || {});

# BONE FIGHTER: 技術方針

- 描画エンジンは Babylon.js のみ(`lib/babylon.js` 同梱)。Three.js など他の描画ライブラリは使わない・再導入しない。
- ゲームロジック(fighter / moves / chars / ai / core)は描画に直接触らず、`BF.R` と `rig` の API 経由にする。
- 公開は GitHub Pages(静的ファイルのみ)。ビルド工程は入れない。

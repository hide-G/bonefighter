// WebAudio で効果音を合成(素材ファイル不要)
(function (BF) {
  'use strict';
  let ctx = null, master = null, noiseBuf = null;
  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { ctx = null; }
  }
  function tone(f0, f1, dur, type, vol) {
    if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.type = type || 'square'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol || 0.3, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur);
  }
  function noise(dur, freq, vol, q) {
    if (!ctx) return;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
    s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q || 1;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur);
  }
  BF.audio = {
    init,
    hit(power) { tone(160 + power * 4, 50, 0.12, 'square', 0.35); noise(0.1, 1800, 0.4 + power * 0.01, 0.8); },
    heavy() { tone(110, 30, 0.35, 'sawtooth', 0.5); noise(0.3, 900, 0.7, 0.6); },
    block() { tone(900, 500, 0.06, 'triangle', 0.25); noise(0.05, 3000, 0.3, 2); },
    whoosh() { noise(0.18, 1400, 0.18, 0.7); },
    ui() { tone(660, 880, 0.07, 'square', 0.15); },
    ko() { tone(220, 40, 0.8, 'sawtooth', 0.4); },
    bell() { tone(880, 880, 0.5, 'sine', 0.3); tone(1320, 1320, 0.4, 'sine', 0.15); }
  };
})(window.BF = window.BF || {});

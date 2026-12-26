/* Pure procedural WebAudio sound effects for Dodge a Bullet 3D */
(() => {
  'use strict';

  const MUTE_KEY = 'dodgeABullet.muted';
  let ctx = null;
  let noiseBuf = null;
  let muted = false;
  try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch (e) {}

  function ensureCtx(){
    if (muted) return null;
    if (!ctx){
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const len = ctx.sampleRate * 0.6;
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function withPan(c, panVal, node){
    if (typeof c.createStereoPanner === 'function'){
      const p = c.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, panVal || 0));
      node.connect(p);
      p.connect(c.destination);
    } else {
      node.connect(c.destination);
    }
  }

  function playShot(pan = 0){
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;

    // Crisp 1940s vintage pistol crack
    const src = c.createBufferSource();
    src.buffer = noiseBuf;
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2200, t);
    bp.frequency.exponentialRampToValueAtTime(360, t + 0.14);
    bp.Q.value = 0.9;
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.001, t);
    ng.gain.linearRampToValueAtTime(0.32, t + 0.003);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    src.connect(bp); bp.connect(ng);
    withPan(c, pan, ng);
    src.start(t); src.stop(t + 0.18);

    // Classic powder thump
    const osc = c.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(290, t);
    osc.frequency.exponentialRampToValueAtTime(52, t + 0.095);
    const og = c.createGain();
    og.gain.setValueAtTime(0.28, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    osc.connect(og);
    withPan(c, pan, og);
    osc.start(t); osc.stop(t + 0.12);
  }

  function playDodge(){
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = noiseBuf;
    const hp = c.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(1900, t);
    hp.frequency.exponentialRampToValueAtTime(650, t + 0.12);
    hp.Q.value = 2.6;
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.06, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
    src.connect(hp); hp.connect(g); g.connect(c.destination);
    src.start(t); src.stop(t + 0.15);
  }

  function playGraze(combo = 1){
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;

    // Sharp zip whoosh
    const src = c.createBufferSource();
    src.buffer = noiseBuf;
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(3400, t);
    bp.frequency.exponentialRampToValueAtTime(880, t + 0.18);
    bp.Q.value = 3.2;
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.001, t);
    ng.gain.linearRampToValueAtTime(0.18, t + 0.015);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    src.connect(bp); bp.connect(ng); ng.connect(c.destination);
    src.start(t); src.stop(t + 0.22);

    // Metallic dual chime rising subtly with combo
    const mult = Math.pow(1.06, Math.min(combo - 1, 8));
    [1320, 1760].forEach((freq, i) => {
      const osc = c.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * mult, t + i * 0.03);
      const g = c.createGain();
      g.gain.setValueAtTime(0.001, t + i * 0.03);
      g.gain.linearRampToValueAtTime(0.11, t + i * 0.03 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.03 + 0.22);
      osc.connect(g); g.connect(c.destination);
      osc.start(t + i * 0.03); osc.stop(t + i * 0.03 + 0.24);
    });
  }

  function playHitSlowmo(){
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;

    // Impact thud
    const src = c.createBufferSource();
    src.buffer = noiseBuf;
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(920, t);
    lp.frequency.exponentialRampToValueAtTime(120, t + 0.28);
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.42, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
    src.connect(lp); lp.connect(ng); ng.connect(c.destination);
    src.start(t); src.stop(t + 0.34);

    // Bullet-time bass drop
    const osc = c.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, t);
    osc.frequency.exponentialRampToValueAtTime(28, t + 1.15);
    const og = c.createGain();
    og.gain.setValueAtTime(0.001, t);
    og.gain.linearRampToValueAtTime(0.45, t + 0.02);
    og.gain.exponentialRampToValueAtTime(0.001, t + 1.25);
    osc.connect(og); og.connect(c.destination);
    osc.start(t); osc.stop(t + 1.3);
  }

  function playCamCut(){
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    const osc = c.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(950, t);
    osc.frequency.exponentialRampToValueAtTime(320, t + 0.025);
    const g = c.createGain();
    g.gain.setValueAtTime(0.04, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
    osc.connect(g); g.connect(c.destination);
    osc.start(t); osc.stop(t + 0.035);
  }

  function unlock(){ ensureCtx(); }
  function isMuted(){ return muted; }
  function toggleMute(){
    muted = !muted;
    try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (e) {}
    if (!muted) ensureCtx();
    return muted;
  }

  window.GameAudio = {
    unlock,
    isMuted,
    toggleMute,
    playShot,
    playDodge,
    playGraze,
    playHitSlowmo,
    playCamCut,
  };
})();

import { load, save } from '../core/storage.js?v=20261130113123';

// All game audio is synthesised here with the Web Audio API - no files.
// Everything routes through one master gain, so mute is a single switch.
//
// Usage: Sound.unlock() from a tap (browsers need a gesture), then
// Sound.play('creak'), Sound.startAmbience('house'), etc.

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = load('muted', false);
    this.ambience = null;     // currently running ambience bed
    this.noiseBuffer = null;
  }

  // Create/resume the AudioContext. Must be called from a user gesture.
  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 1;
        this.master.connect(this.ctx.destination);
        this.noiseBuffer = this.makeNoise(2);
        if (this.pendingAmbience) this.startAmbience(this.pendingAmbience);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
    } catch {
      /* audio unavailable */
    }
  }

  get ready() {
    return !!this.ctx;
  }

  setMuted(muted) {
    this.muted = muted;
    save('muted', muted);
    if (this.master) {
      const t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setTargetAtTime(muted ? 0 : 1, t, 0.05);
    }
  }

  toggleMuted() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  // Pause/resume everything (pause menu).
  suspend() {
    if (this.ctx && this.ctx.state === 'running') this.ctx.suspend();
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  // ---------- building blocks ----------

  makeNoise(seconds) {
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  noise(loop = false) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = loop;
    return src;
  }

  gain(value, dest = this.master) {
    const g = this.ctx.createGain();
    g.gain.value = value;
    g.connect(dest);
    return g;
  }

  filter(type, freq, q = 1) {
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    return f;
  }

  // Short envelope: quick attack, exponential decay.
  env(g, t, peak, attack, decay) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }

  tone(type, freq, t, peak, attack, decay, dest = this.master) {
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    const g = this.gain(0, dest);
    this.env(g, t, peak, attack, decay);
    o.connect(g);
    o.start(t);
    o.stop(t + attack + decay + 0.05);
    return o;
  }

  noiseHit(t, peak, attack, decay, filterType, freq, q = 1, dest = this.master) {
    const src = this.noise();
    const f = this.filter(filterType, freq, q);
    const g = this.gain(0, dest);
    this.env(g, t, peak, attack, decay);
    src.connect(f);
    f.connect(g);
    src.start(t, Math.random());
    src.stop(t + attack + decay + 0.05);
    return { src, f, g };
  }

  // ---------- one-shot sounds ----------

  play(name, opts = {}) {
    // Captions hear every sound, even muted or before audio starts.
    if (this.onPlay) {
      try { this.onPlay(name, opts); } catch { /* captions never break sound */ }
    }
    if (!this.ctx) return;
    const t = this.ctx.currentTime + (opts.delay || 0);
    const fn = SFX[name];
    if (fn) fn(this, t, opts);
  }

  // ---------- ambience beds ----------

  startAmbience(kind) {
    if (!this.ctx) {
      this.pendingAmbience = kind; // start once audio unlocks
      return;
    }
    if (this.ambience && this.ambience.kind === kind) return;
    this.stopAmbience();
    this.ambience = AMBIENCE[kind](this);
    this.ambience.kind = kind;
  }

  stopAmbience(fade = 0.6) {
    this.pendingAmbience = null;
    if (!this.ambience) return;
    const a = this.ambience;
    this.ambience = null;
    const t = this.ctx.currentTime;
    a.out.gain.setTargetAtTime(0, t, fade / 3);
    setTimeout(() => a.stop(), fade * 1000 + 200);
  }
}

// ---------------------------------------------------------------------
// Sound recipes. Each takes (engine, startTime, opts).
const SFX = {
  // Soft UI tick for buttons.
  tap(s, t) {
    s.noiseHit(t, 0.12, 0.002, 0.04, 'bandpass', 2400, 2);
  },

  // Typewriter key, very quiet, slightly random.
  type(s, t) {
    s.noiseHit(t, 0.05, 0.001, 0.025, 'highpass', 3000 + Math.random() * 1500);
  },

  // One footstep on old floorboards. opts.volume 0..1
  step(s, t, { volume = 1 } = {}) {
    s.noiseHit(t, 0.18 * volume, 0.004, 0.09, 'lowpass', 380 + Math.random() * 120);
    s.tone('sine', 70 + Math.random() * 15, t, 0.08 * volume, 0.004, 0.08);
  },

  // Footsteps somewhere else in the house (the "someone else" scare).
  distantStep(s, t, { volume = 1 } = {}) {
    s.noiseHit(t, 0.1 * volume, 0.006, 0.12, 'lowpass', 220);
    s.tone('sine', 55, t, 0.07 * volume, 0.006, 0.12);
  },

  // Slow wooden creak: a rubbed resonance sweeping in pitch.
  creak(s, t, { volume = 1, length = 1.1 } = {}) {
    const o = s.ctx.createOscillator();
    o.type = 'sawtooth';
    const base = 90 + Math.random() * 40;
    o.frequency.setValueAtTime(base, t);
    o.frequency.linearRampToValueAtTime(base * 1.6, t + length * 0.6);
    o.frequency.linearRampToValueAtTime(base * 1.2, t + length);
    const f = s.filter('bandpass', 700, 6);
    f.frequency.setValueAtTime(500, t);
    f.frequency.linearRampToValueAtTime(1100, t + length);
    const g = s.gain(0);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.09 * volume, t + 0.15);
    // Stick-slip wobble.
    const lfo = s.ctx.createOscillator();
    lfo.frequency.value = 18;
    const lg = s.ctx.createGain();
    lg.gain.value = 0.05 * volume;
    lfo.connect(lg);
    lg.connect(g.gain);
    g.gain.linearRampToValueAtTime(0.0001, t + length);
    o.connect(f);
    f.connect(g);
    o.start(t);
    lfo.start(t);
    o.stop(t + length + 0.1);
    lfo.stop(t + length + 0.1);
  },

  // Door: latch click then a long creak.
  door(s, t) {
    SFX.unlock(s, t, { quiet: true });
    SFX.creak(s, t + 0.15, { volume: 1.2, length: 1.6 });
  },

  // Key in lock.
  unlock(s, t, { quiet = false } = {}) {
    const v = quiet ? 0.5 : 1;
    s.noiseHit(t, 0.25 * v, 0.001, 0.03, 'bandpass', 3200, 4);
    s.noiseHit(t + 0.12, 0.3 * v, 0.001, 0.05, 'bandpass', 1800, 4);
    s.tone('square', 900, t + 0.12, 0.03 * v, 0.001, 0.04);
  },

  // Rattling a locked handle.
  locked(s, t) {
    for (let i = 0; i < 3; i++) {
      s.noiseHit(t + i * 0.07, 0.18, 0.001, 0.04, 'bandpass', 1400 + i * 200, 3);
    }
  },

  // Picking something up.
  pickup(s, t) {
    s.tone('sine', 880, t, 0.08, 0.005, 0.25);
    s.tone('sine', 1320, t + 0.07, 0.06, 0.005, 0.35);
  },

  // Very faint "shhh" whisper.
  whisper(s, t, { volume = 1, length = 1.4 } = {}) {
    const src = s.noise();
    const f = s.filter('bandpass', 4200, 1.5);
    const g = s.gain(0);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.11 * volume, t + length * 0.3);
    g.gain.linearRampToValueAtTime(0.0001, t + length);
    // Pan it to one side so it feels like it's next to you.
    const pan = s.ctx.createStereoPanner ? s.ctx.createStereoPanner() : null;
    src.connect(f);
    if (pan) {
      pan.pan.value = Math.random() < 0.5 ? -0.7 : 0.7;
      f.connect(pan);
      pan.connect(g);
    } else {
      f.connect(g);
    }
    src.start(t, Math.random());
    src.stop(t + length + 0.1);
  },

  // Heavy knock inside the walls.
  knock(s, t, { volume = 1 } = {}) {
    s.tone('sine', 62, t, 0.55 * volume, 0.003, 0.3);
    s.noiseHit(t, 0.4 * volume, 0.002, 0.12, 'lowpass', 600);
  },

  // Door slamming somewhere upstairs: the loud one.
  slam(s, t) {
    s.tone('sine', 48, t, 0.9, 0.002, 0.9);
    s.tone('triangle', 96, t, 0.35, 0.002, 0.4);
    s.noiseHit(t, 0.8, 0.001, 0.5, 'lowpass', 1500);
    s.noiseHit(t + 0.03, 0.3, 0.001, 0.8, 'bandpass', 300, 1);
  },

  // A sharp dissonant sting for the cliffhanger.
  sting(s, t) {
    [233, 247, 349, 370].forEach((f, i) => {
      s.tone('sawtooth', f, t, 0.08, 0.01 + i * 0.005, 2.6);
    });
    s.tone('sine', 41, t, 0.6, 0.01, 2.5);
    s.noiseHit(t, 0.35, 0.002, 1.2, 'highpass', 2000);
  },

  // Flashlight buzz/click during a flicker.
  flicker(s, t) {
    s.tone('square', 120, t, 0.02, 0.002, 0.06);
  },

  // A lullaby from the music box: plucked, slightly out of tune.
  musicBox(s, t) {
    const notes = [76, 79, 84, 83, 79, 76, 74, 76, 79, 76, 72, 74, 71, 72];
    const len = [0.38, 0.38, 0.76, 0.38, 0.38, 0.76, 0.38, 0.38, 0.38, 0.38, 0.76, 0.38, 0.38, 1.4];
    let at = t;
    notes.forEach((n, i) => {
      const f = 440 * Math.pow(2, (n - 69) / 12) * (1 + (Math.random() - 0.5) * 0.006);
      s.tone('sine', f, at, 0.12, 0.003, 1.1);
      s.tone('sine', f * 2.01, at, 0.03, 0.002, 0.4);
      // The mechanism slowing down: each note a touch later.
      at += len[i] * (1 + i * 0.03);
    });
    return at - t;
  },

  // Distant wolf howl for the menu background.
  howl(s, t) {
    const o = s.ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(380, t);
    o.frequency.linearRampToValueAtTime(620, t + 0.8);
    o.frequency.linearRampToValueAtTime(560, t + 2.2);
    o.frequency.linearRampToValueAtTime(420, t + 3.0);
    const vib = s.ctx.createOscillator();
    vib.frequency.value = 5;
    const vg = s.ctx.createGain();
    vg.gain.value = 6;
    vib.connect(vg);
    vg.connect(o.frequency);
    const f = s.filter('lowpass', 1200);
    const g = s.gain(0);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.035, t + 0.6);
    g.gain.linearRampToValueAtTime(0.03, t + 2.2);
    g.gain.linearRampToValueAtTime(0.0001, t + 3.1);
    o.connect(f);
    f.connect(g);
    o.start(t);
    vib.start(t);
    o.stop(t + 3.2);
    vib.stop(t + 3.2);
  },

  // A thrown stone landing and skittering.
  clatter(s, t) {
    for (let i = 0; i < 4; i++) {
      s.noiseHit(t + i * 0.06 + Math.random() * 0.02, 0.22 / (i + 1), 0.001, 0.05, 'bandpass', 2200 + Math.random() * 900, 3);
    }
  },

  // A wall knock you make yourself (Episode 9).
  tapWall(s, t) {
    s.tone('sine', 140, t, 0.3, 0.002, 0.12);
    s.noiseHit(t, 0.25, 0.001, 0.06, 'bandpass', 900, 2);
  },

  // A sleepwalker screaming with a stolen voice.
  scream(s, t) {
    const o = s.ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(700, t);
    o.frequency.linearRampToValueAtTime(1100, t + 0.25);
    o.frequency.linearRampToValueAtTime(500, t + 1.1);
    const f = s.filter('bandpass', 1400, 1.2);
    const g = s.gain(0);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.05);
    g.gain.linearRampToValueAtTime(0.0001, t + 1.2);
    o.connect(f);
    f.connect(g);
    o.start(t);
    o.stop(t + 1.3);
    s.noiseHit(t, 0.25, 0.01, 1.0, 'bandpass', 2500, 1);
  },

  // Slow wet breathing, close by.
  breath(s, t, { volume = 1 } = {}) {
    [0, 1.1].forEach((off, i) => {
      const src = s.noise();
      const f = s.filter('bandpass', i ? 600 : 900, 2);
      const g = s.gain(0);
      g.gain.setValueAtTime(0.0001, t + off);
      g.gain.linearRampToValueAtTime(0.07 * volume, t + off + 0.4);
      g.gain.linearRampToValueAtTime(0.0001, t + off + 0.9);
      src.connect(f);
      f.connect(g);
      src.start(t + off, Math.random());
      src.stop(t + off + 1);
    });
  },

  // Caught.
  caught(s, t) {
    SFX.sting(s, t);
    SFX.scream(s, t + 0.05);
  },

  // Slow heartbeat.
  heartbeat(s, t, { volume = 1 } = {}) {
    s.tone('sine', 50, t, 0.35 * volume, 0.01, 0.15);
    s.tone('sine', 46, t + 0.22, 0.25 * volume, 0.01, 0.18);
  },
};

// The engine, but with its sounds sent into `out` instead of the master.
function routedTo(s, out) {
  const sub = Object.create(s);
  sub.master = out;
  return sub;
}

// ---------------------------------------------------------------------
// Looping ambience beds. Each returns { out, stop() }.
const AMBIENCE = {
  // Menus: soft night wind, with a far-off howl now and then.
  night(s) {
    const out = s.gain(0);
    out.gain.setTargetAtTime(1, s.ctx.currentTime, 1);
    const src = s.noise(true);
    const f = s.filter('bandpass', 500, 0.6);
    const g = s.gain(0.05, out);
    const lfo = s.ctx.createOscillator();
    lfo.frequency.value = 0.09;
    const lg = s.ctx.createGain();
    lg.gain.value = 0.03;
    lfo.connect(lg);
    lg.connect(g.gain);
    src.connect(f);
    f.connect(g);
    src.start();
    lfo.start();
    const howlTimer = setInterval(() => {
      if (Math.random() < 0.5) SFX.howl(routedTo(s, out), s.ctx.currentTime);
    }, 22000);
    return {
      out,
      stop() {
        clearInterval(howlTimer);
        try { src.stop(); lfo.stop(); } catch { /* already stopped */ }
        out.disconnect();
      },
    };
  },

  // Inside the house: low drone, draughts, and the odd creak.
  house(s) {
    const out = s.gain(0);
    out.gain.setTargetAtTime(1, s.ctx.currentTime, 1.5);
    const nodes = [];
    // Drone: two detuned low saws through a moving lowpass.
    const lp = s.filter('lowpass', 160, 0.8);
    const dg = s.gain(0.05, out);
    lp.connect(dg);
    [55, 55.6, 82.4].forEach((freq) => {
      const o = s.ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = freq;
      o.connect(lp);
      o.start();
      nodes.push(o);
    });
    const lfo = s.ctx.createOscillator();
    lfo.frequency.value = 0.05;
    const lg = s.ctx.createGain();
    lg.gain.value = 60;
    lfo.connect(lg);
    lg.connect(lp.frequency);
    lfo.start();
    nodes.push(lfo);
    // Draught: filtered noise, breathing slowly.
    const wind = s.noise(true);
    const wf = s.filter('bandpass', 350, 0.7);
    const wg = s.gain(0.035, out);
    const wl = s.ctx.createOscillator();
    wl.frequency.value = 0.07;
    const wlg = s.ctx.createGain();
    wlg.gain.value = 0.025;
    wl.connect(wlg);
    wlg.connect(wg.gain);
    wind.connect(wf);
    wf.connect(wg);
    wind.start();
    wl.start();
    nodes.push(wind, wl);
    // Random creaks around the house.
    const creakTimer = setInterval(() => {
      if (Math.random() < 0.55) {
        SFX.creak(routedTo(s, out), s.ctx.currentTime, { volume: 0.35 + Math.random() * 0.3, length: 0.8 + Math.random() });
      }
    }, 9000);
    return {
      out,
      stop() {
        clearInterval(creakTimer);
        nodes.forEach((n) => { try { n.stop(); } catch { /* already stopped */ } });
        out.disconnect();
      },
    };
  },
};

export const Sound = new SoundEngine();

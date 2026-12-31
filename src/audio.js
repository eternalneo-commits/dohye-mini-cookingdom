/**
 * Dohye's Mini Cookingdom — Procedural ASMR & Cozy BGM Audio Engine
 * Zero external files required; works 100% offline on LG StanbyME and browsers.
 */
(function () {
  class CozyAudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.bgmGain = null;
      this.sfxGain = null;
      this.noiseBuffer = null;

      this.bgmEnabled = true;
      this.sfxEnabled = true;
      this.bgmTrack = 'cozy'; // 'cozy' | 'upbeat' | 'showdown' | 'waltz' | 'lullaby'
      this.bgmVolume = 0.34;
      this.sfxVolume = 0.85;

      this.bgmTimer = null;
      this.bgmStep = 0;

      // Active continuous loops
      this.sizzleNode = null;
      this.simmerTimer = null;
      this.simmerGain = null;
      this.lastStirTime = 0;
      this.lastDustTime = 0;
      this.lastFlipTime = 0;
      this.activeFlipVoices = 0;
      this.compressor = null;
      this._visBound = false;
    }

    static get TRACKS() {
      return [
        { id: 'cozy', name: '☕ 포근한 카페 로파이', desc: '따뜻한 로즈 피아노 & 칼림바' },
        { id: 'upbeat', name: '🎉 신나는 쿠킹 팝', desc: '경쾌하고 발랄한 122 BPM 쿠킹 리듬' },
        { id: 'showdown', name: '⚡ 흑백요리사 키친 비트', desc: '긴장감 있고 신나는 경연대회 펑크 비트' },
        { id: 'waltz', name: '🥐 파리 아코디언 왈츠', desc: '산뜻한 3/4박자 프랑스 베이커리 왈츠' },
        { id: 'lullaby', name: '🌙 별빛 오르골 힐링', desc: '잔잔하고 몽글몽글한 밤의 오르골' },
      ];
    }

    _autoDisconnect(source, nodes) {
      source.onended = () => {
        try { source.disconnect(); } catch (_) {}
        if (Array.isArray(nodes)) {
          for (const n of nodes) {
            try { n.disconnect(); } catch (_) {}
          }
        }
      };
    }

    init() {
      if (!this.ctx || this.ctx.state === 'closed') {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();

        // Soft limiter prevents any clipping/tearing when SFX + BGM overlap on webOS
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.setValueAtTime(-10, this.ctx.currentTime);
        this.compressor.knee.setValueAtTime(18, this.ctx.currentTime);
        this.compressor.ratio.setValueAtTime(6, this.ctx.currentTime);
        this.compressor.attack.setValueAtTime(0.004, this.ctx.currentTime);
        this.compressor.release.setValueAtTime(0.14, this.ctx.currentTime);
        this.compressor.connect(this.ctx.destination);

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.82;
        this.masterGain.connect(this.compressor);

        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.value = this.bgmEnabled ? this.bgmVolume : 0;
        this.bgmGain.connect(this.masterGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.sfxEnabled ? this.sfxVolume : 0;
        this.sfxGain.connect(this.masterGain);

        this._createNoiseBuffer();
      }
      if (!this._visBound) {
        this._visBound = true;
        document.addEventListener('visibilitychange', () => {
          if (!document.hidden && this.ctx && (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted')) {
            this.ctx.resume().catch(() => {});
          }
        });
      }
      if (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted') {
        this.ctx.resume().catch(() => {});
      }
      if (this.bgmEnabled && !this.bgmTimer) {
        this.startBgm();
      }
      return true;
    }

    /** Full clean rebuild of AudioContext if webOS ever locks or glitches audio output */
    recoverAudio() {
      this.stopBgm();
      this.stopAllLoops();
      try {
        if (this.ctx && this.ctx.state !== 'closed') {
          this.ctx.close().catch(() => {});
        }
      } catch (_) {}
      this.ctx = null;
      this.compressor = null;
      this.masterGain = null;
      this.bgmGain = null;
      this.sfxGain = null;
      this.noiseBuffer = null;
      this.activeFlipVoices = 0;
      this.bgmStep = 0;
      return this.init();
    }

    _createNoiseBuffer() {
      const sr = this.ctx.sampleRate;
      const len = sr * 2.5;
      const buf = this.ctx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.18) * 0.65;
      }
      this.noiseBuffer = buf;
    }

    setBgmEnabled(enabled) {
      this.bgmEnabled = enabled;
      if (this.bgmGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.bgmGain.gain.cancelScheduledValues(now);
        this.bgmGain.gain.setTargetAtTime(enabled ? this.bgmVolume : 0, now, 0.12);
      }
      if (enabled) {
        this.init();
        if (!this.bgmTimer) this.startBgm();
      } else {
        this.stopBgm();
      }
    }

    setBgmTrack(trackId) {
      this.bgmTrack = trackId || 'cozy';
      this.bgmStep = 0;
      this.stopBgm();
      if (this.bgmEnabled) {
        this.init();
        this.startBgm();
      }
    }

    setSfxEnabled(enabled) {
      this.sfxEnabled = enabled;
      if (this.sfxGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.sfxGain.gain.cancelScheduledValues(now);
        this.sfxGain.gain.setTargetAtTime(enabled ? this.sfxVolume : 0, now, 0.06);
      }
      if (!enabled) {
        this.stopAllLoops();
      }
    }

    // ==================== 5-TRACK PROCEDURAL BGM ENGINE ====================
    startBgm() {
      if (!this.ctx || !this.bgmEnabled || this.bgmTimer) return;

      const track = this.bgmTrack;
      if (track === 'upbeat') {
        // 🎉 Upbeat 122 BPM Cooking Pop (bouncy marimba + bright chords + light kick/shaker)
        const prog = [
          { b: 130.81, c: [261.63, 329.63, 392.00], m: [523.25, 659.25, 783.99, 659.25, 880.00, 783.99, 659.25, 587.33] }, // C
          { b: 196.00, c: [246.94, 293.66, 392.00], m: [587.33, 659.25, 783.99, 880.00, 783.99, 659.25, 587.33, 493.88] }, // G
          { b: 110.00, c: [220.00, 261.63, 329.63], m: [523.25, 587.33, 659.25, 523.25, 783.99, 659.25, 587.33, 523.25] }, // Am
          { b: 174.61, c: [261.63, 349.23, 440.00], m: [698.46, 659.25, 587.33, 523.25, 587.33, 659.25, 587.33, 523.25] }, // F
        ];
        const stepMs = 245; // 8th notes at ~122 BPM
        const tick = () => {
          if (!this.ctx || !this.bgmEnabled) return;
          const bar = Math.floor(this.bgmStep / 8) % prog.length;
          const pos = this.bgmStep % 8;
          const p = prog[bar];
          const now = this.ctx.currentTime + 0.02;
          if (pos === 0 || pos === 4) {
            this._playWarmBass(p.b, now, 0.36, 0.11);
            this._playKick(now, 0.12);
          }
          if (pos === 2 || pos === 6) this._playHat(now, 0.045);
          if (pos === 0 || pos === 3 || pos === 6) {
            p.c.forEach((f) => this._playKalimba(f, now, 0.28, 0.036));
          }
          const mf = p.m[pos];
          if (mf) this._playKalimba(mf, now, 0.24, 0.068);
          this.bgmStep++;
        };
        tick();
        this.bgmTimer = setInterval(tick, stepMs);
        return;
      }

      if (track === 'showdown') {
        // ⚡ Energetic Culinary Showdown Funk Groove (minor groovy bass + crisp percussion)
        const prog = [
          { b: 146.83, m: [587.33, 0, 698.46, 659.25, 587.33, 523.25, 587.33, 880.00] }, // Dm
          { b: 116.54, m: [466.16, 0, 587.33, 698.46, 659.25, 587.33, 523.25, 466.16] }, // Bb
          { b: 130.81, m: [523.25, 659.25, 783.99, 0, 659.25, 587.33, 523.25, 587.33] }, // C
          { b: 110.00, m: [440.00, 523.25, 659.25, 698.46, 659.25, 587.33, 523.25, 440.00] }, // A7
        ];
        const stepMs = 225;
        const tick = () => {
          if (!this.ctx || !this.bgmEnabled) return;
          const bar = Math.floor(this.bgmStep / 8) % prog.length;
          const pos = this.bgmStep % 8;
          const p = prog[bar];
          const now = this.ctx.currentTime + 0.02;
          if (pos === 0 || pos === 3 || pos === 6) this._playWarmBass(p.b, now, 0.25, 0.13);
          if (pos === 0 || pos === 4) this._playKick(now, 0.15);
          if (pos % 2 === 1) this._playHat(now, 0.055);
          const mf = p.m[pos];
          if (mf) this._playRhodes(mf, now, 0.26, 0.062);
          this.bgmStep++;
        };
        tick();
        this.bgmTimer = setInterval(tick, stepMs);
        return;
      }

      if (track === 'waltz') {
        // 🥐 Paris Bakery 3/4 Waltz (Oom-Pah-Pah!)
        const prog = [
          { b: 174.61, c: [349.23, 440.00, 523.25], m: [698.46, 659.25, 587.33] }, // F
          { b: 130.81, c: [329.63, 392.00, 523.25], m: [523.25, 587.33, 659.25] }, // C
          { b: 146.83, c: [293.66, 349.23, 440.00], m: [587.33, 523.25, 440.00] }, // Dm
          { b: 196.00, c: [293.66, 392.00, 466.16], m: [587.33, 659.25, 587.33] }, // Gm/C
        ];
        const stepMs = 390;
        const tick = () => {
          if (!this.ctx || !this.bgmEnabled) return;
          const bar = Math.floor(this.bgmStep / 3) % prog.length;
          const beat = this.bgmStep % 3;
          const p = prog[bar];
          const now = this.ctx.currentTime + 0.02;
          if (beat === 0) this._playWarmBass(p.b, now, 0.42, 0.11);
          else p.c.forEach((f) => this._playRhodes(f, now, 0.3, 0.036));
          this._playKalimba(p.m[beat], now, 0.55, 0.06);
          this.bgmStep++;
        };
        tick();
        this.bgmTimer = setInterval(tick, stepMs);
        return;
      }

      if (track === 'lullaby') {
        // 🌙 Starlight Music-Box Lullaby
        const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 783.99, 659.25, 587.33, 440.0, 523.25, 659.25, 880.0, 783.99, 659.25, 587.33, 523.25];
        const stepMs = 520;
        const tick = () => {
          if (!this.ctx || !this.bgmEnabled) return;
          const now = this.ctx.currentTime + 0.02;
          const f = notes[this.bgmStep % notes.length];
          this._playKalimba(f, now, 1.4, 0.052);
          if (this.bgmStep % 4 === 0) this._playRhodes(f * 0.5, now, 1.8, 0.042);
          this.bgmStep++;
        };
        tick();
        this.bgmTimer = setInterval(tick, stepMs);
        return;
      }

      // ☕ Default: Cozy Cafe Lo-Fi
      const chords = [
        { bass: 174.61, notes: [261.63, 329.63, 349.23, 440.00], mel: [523.25, 659.25, 587.33, 523.25] },
        { bass: 164.81, notes: [246.94, 293.66, 329.63, 392.00], mel: [493.88, 587.33, 523.25, 440.00] },
        { bass: 146.83, notes: [220.00, 261.63, 293.66, 349.23], mel: [440.00, 523.25, 659.25, 587.33] },
        { bass: 130.81, notes: [196.00, 246.94, 261.63, 329.63], mel: [523.25, 440.00, 392.00, 440.00] },
        { bass: 116.54, notes: [220.00, 233.08, 293.66, 349.23], mel: [587.33, 659.25, 698.46, 587.33] },
        { bass: 110.00, notes: [196.00, 220.00, 261.63, 329.63], mel: [523.25, 587.33, 523.25, 440.00] },
        { bass: 196.00, notes: [233.08, 293.66, 349.23, 392.00], mel: [466.16, 523.25, 587.33, 523.25] },
        { bass: 130.81, notes: [233.08, 293.66, 329.63, 392.00], mel: [440.00, 466.16, 523.25, 392.00] },
      ];

      const beatMs = 660;
      const tick = () => {
        if (!this.ctx || !this.bgmEnabled) return;
        const barIdx = Math.floor(this.bgmStep / 4) % chords.length;
        const beatInBar = this.bgmStep % 4;
        const chord = chords[barIdx];
        const now = this.ctx.currentTime + 0.03;

        if (beatInBar === 0) {
          chord.notes.forEach((freq, i) => this._playRhodes(freq, now + i * 0.045, 2.35, 0.055));
          this._playWarmBass(chord.bass, now, 2.1, 0.09);
        }

        const melFreq = chord.mel[beatInBar];
        if (melFreq && (beatInBar !== 3 || Math.random() > 0.35)) {
          this._playKalimba(melFreq, now + (beatInBar % 2 ? 0.02 : 0), 0.72, 0.048);
        }
        if (beatInBar === 2 && Math.random() > 0.45) {
          this._playKalimba(melFreq * 2, now + 0.32, 0.55, 0.022);
        }
        this.bgmStep++;
      };

      tick();
      this.bgmTimer = setInterval(tick, beatMs);
    }

    _playKick(startTime, peakGain) {
      if (!this.ctx || !this.bgmGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(125, startTime);
      osc.frequency.exponentialRampToValueAtTime(42, startTime + 0.11);
      g.gain.setValueAtTime(0.001, startTime);
      g.gain.linearRampToValueAtTime(peakGain, startTime + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, startTime + 0.13);
      osc.connect(g); g.connect(this.bgmGain);
      this._autoDisconnect(osc, [g]);
      osc.start(startTime); osc.stop(startTime + 0.14);
    }

    _playHat(startTime, peakGain) {
      if (!this.ctx || !this.bgmGain || !this.noiseBuffer) return;
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass'; hp.frequency.value = 6200;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, startTime);
      g.gain.linearRampToValueAtTime(peakGain, startTime + 0.004);
      g.gain.exponentialRampToValueAtTime(0.001, startTime + 0.055);
      noise.connect(hp); hp.connect(g); g.connect(this.bgmGain);
      this._autoDisconnect(noise, [hp, g]);
      noise.start(startTime, Math.random() * 1.4, 0.07);
    }

    /** Crisp paper page-turn ASMR (사락!) — throttled & voice-capped for webOS stability */
    playPageFlip() {
      if (!this.sfxEnabled || !this.init() || !this.noiseBuffer) return;
      const nowMs = performance.now();
      if (nowMs - this.lastFlipTime < 90) return;
      if (this.activeFlipVoices >= 2) return;
      this.lastFlipTime = nowMs;
      this.activeFlipVoices++;

      const now = this.ctx.currentTime;
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1100, now);
      bp.frequency.exponentialRampToValueAtTime(2500, now + 0.11);
      bp.Q.value = 1.3;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      noise.connect(bp); bp.connect(g); g.connect(this.sfxGain);
      noise.onended = () => {
        this.activeFlipVoices = Math.max(0, this.activeFlipVoices - 1);
        try { noise.disconnect(); bp.disconnect(); g.disconnect(); } catch (_) {}
      };
      noise.start(now, Math.random() * 1.2, 0.16);
    }

    stopBgm() {
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
    }

    _playRhodes(freq, startTime, duration, peakGain) {
      if (!this.ctx || !this.bgmGain) return;
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, startTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1100, startTime);
      filter.frequency.exponentialRampToValueAtTime(420, startTime + duration);

      const overGain = this.ctx.createGain();
      overGain.gain.value = 0.14;

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(filter);
      osc2.connect(overGain);
      overGain.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmGain);

      this._autoDisconnect(osc, [filter, gain]);
      this._autoDisconnect(osc2, [overGain]);

      osc.start(startTime);
      osc2.start(startTime);
      osc.stop(startTime + duration + 0.05);
      osc2.stop(startTime + duration + 0.05);
    }

    _playWarmBass(freq, startTime, duration, peakGain) {
      if (!this.ctx || !this.bgmGain) return;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(320, startTime);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmGain);
      this._autoDisconnect(osc, [filter, gain]);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.05);
    }

    _playKalimba(freq, startTime, duration, peakGain) {
      if (!this.ctx || !this.bgmGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      osc.connect(gain);
      gain.connect(this.bgmGain);
      this._autoDisconnect(osc, [gain]);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.04);
    }

    // ==================== ASMR COOKING SFX ====================
    playUiTap(pitch = 1.0) {
      if (!this.sfxEnabled || !this.init()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520 * pitch, now);
      osc.frequency.exponentialRampToValueAtTime(760 * pitch, now + 0.045);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.08);
    }

    /** Crisp wooden board thud + ingredient slice ASMR (사각사각 / 톡톡 / 딱) */
    playChop(material = 'veg') {
      if (!this.sfxEnabled || !this.init()) return;
      const now = this.ctx.currentTime;
      const jitter = 0.92 + Math.random() * 0.16;

      // 1) Crisp slice noise transient (사각)
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      const nGain = this.ctx.createGain();

      if (material === 'chocolate') {
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(2400 * jitter, now);
        filter.Q.value = 1.8;
        nGain.gain.setValueAtTime(0.001, now);
        nGain.gain.linearRampToValueAtTime(0.45, now + 0.004);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      } else if (material === 'veg') {
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(1600 * jitter, now);
        nGain.gain.setValueAtTime(0.001, now);
        nGain.gain.linearRampToValueAtTime(0.32, now + 0.006);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      } else {
        // fruit / meat soft crisp cut
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1300 * jitter, now);
        filter.Q.value = 1.1;
        nGain.gain.setValueAtTime(0.001, now);
        nGain.gain.linearRampToValueAtTime(0.28, now + 0.008);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      }

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.sfxGain);
      noise.start(now, Math.random() * 1.2, 0.12);

      // 2) Warm wooden cutting board "thock" (도마 톡!)
      const woodOsc = this.ctx.createOscillator();
      const woodGain = this.ctx.createGain();
      woodOsc.type = 'triangle';
      const baseWood = material === 'chocolate' ? 320 : 210;
      woodOsc.frequency.setValueAtTime(baseWood * jitter, now + 0.012);
      woodOsc.frequency.exponentialRampToValueAtTime(95 * jitter, now + 0.068);
      woodGain.gain.setValueAtTime(0.001, now + 0.012);
      woodGain.gain.linearRampToValueAtTime(0.36, now + 0.018);
      woodGain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
      woodOsc.connect(woodGain);
      woodGain.connect(this.sfxGain);
      woodOsc.start(now + 0.012);
      woodOsc.stop(now + 0.095);
    }

    /** Crisp egg shell crack + soft yolk plop (똑딱 퐁) */
    playEggCrack() {
      if (!this.sfxEnabled || !this.init()) return;
      const now = this.ctx.currentTime;
      // Shell snap
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(3400, now);
      bp.Q.value = 2.2;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.42, now + 0.004);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      noise.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain);
      noise.start(now, Math.random(), 0.08);

      // Liquid plop 70ms later
      const plop = this.ctx.createOscillator();
      const pg = this.ctx.createGain();
      plop.type = 'sine';
      plop.frequency.setValueAtTime(280, now + 0.07);
      plop.frequency.exponentialRampToValueAtTime(520, now + 0.14);
      pg.gain.setValueAtTime(0.001, now + 0.07);
      pg.gain.linearRampToValueAtTime(0.22, now + 0.085);
      pg.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
      plop.connect(pg);
      pg.connect(this.sfxGain);
      plop.start(now + 0.07);
      plop.stop(now + 0.18);
    }

    /** Soft whisking / stirring ASMR (휘휘 찰박찰박) */
    playStir(speed = 1.0) {
      if (!this.sfxEnabled || !this.init()) return;
      const now = this.ctx.currentTime;
      if (now - this.lastStirTime < 0.095) return;
      this.lastStirTime = now;

      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      const freq = 580 + Math.min(speed, 2) * 320 + Math.random() * 140;
      bp.frequency.setValueAtTime(freq, now);
      bp.Q.value = 2.0;

      const g = this.ctx.createGain();
      const vol = Math.min(0.22, 0.08 + speed * 0.06);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

      noise.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain);
      noise.start(now, Math.random() * 1.4, 0.16);

      // Subtle ceramic bowl clink occasionally
      if (Math.random() > 0.72) {
        const osc = this.ctx.createOscillator();
        const og = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1450 + Math.random() * 240, now);
        og.gain.setValueAtTime(0.001, now);
        og.gain.linearRampToValueAtTime(0.035, now + 0.005);
        og.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.connect(og);
        og.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.09);
      }
    }

    /** Continuous pan sizzling ASMR (치이익~) */
    startSizzle(level = 0.22) {
      if (!this.sfxEnabled || !this.init()) return;
      if (this.sizzleNode) {
        this.updateSizzle(level);
        return;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      noise.loop = true;

      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 2600;

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 8200;

      const gain = this.ctx.createGain();
      const now = this.ctx.currentTime;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(level, now + 0.25);

      noise.connect(hp);
      hp.connect(lp);
      lp.connect(gain);
      gain.connect(this.sfxGain);
      noise.start(now);

      // Occasional tiny oil crackle pops
      const popTimer = setInterval(() => {
        if (!this.ctx || !this.sfxEnabled || !this.sizzleNode) return;
        if (Math.random() > 0.45) {
          const t = this.ctx.currentTime;
          const p = this.ctx.createOscillator();
          const pg = this.ctx.createGain();
          p.type = 'triangle';
          p.frequency.setValueAtTime(1800 + Math.random() * 1900, t);
          p.frequency.exponentialRampToValueAtTime(420, t + 0.02);
          pg.gain.setValueAtTime(0.045, t);
          pg.gain.exponentialRampToValueAtTime(0.001, t + 0.024);
          p.connect(pg);
          pg.connect(this.sfxGain);
          p.start(t);
          p.stop(t + 0.03);
        }
      }, 170);

      this.sizzleNode = { noise, gain, popTimer };
    }

    updateSizzle(level) {
      if (!this.sizzleNode || !this.ctx) return;
      const now = this.ctx.currentTime;
      this.sizzleNode.gain.gain.setTargetAtTime(level, now, 0.12);
    }

    stopSizzle() {
      if (!this.sizzleNode) return;
      clearInterval(this.sizzleNode.popTimer);
      const { noise, gain } = this.sizzleNode;
      this.sizzleNode = null;
      if (this.ctx) {
        const now = this.ctx.currentTime;
        gain.gain.setTargetAtTime(0.0001, now, 0.08);
        setTimeout(() => { try { noise.stop(); } catch (_) {} }, 250);
      }
    }

    /** Simmering broth ASMR (보글보글) */
    startSimmer() {
      if (!this.sfxEnabled || !this.init()) return;
      if (this.simmerTimer) return;
      this.simmerTimer = setInterval(() => {
        if (!this.ctx || !this.sfxEnabled) return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        const f0 = 220 + Math.random() * 210;
        osc.frequency.setValueAtTime(f0, t);
        osc.frequency.exponentialRampToValueAtTime(f0 * 2.1, t + 0.085);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.085 + Math.random() * 0.05, t + 0.025);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.11);
      }, 210);
    }

    stopSimmer() {
      if (this.simmerTimer) {
        clearInterval(this.simmerTimer);
        this.simmerTimer = null;
      }
    }

    stopAllLoops() {
      this.stopSizzle();
      this.stopSimmer();
    }

    /** Pancake flip whoosh + soft landing */
    playFlip() {
      if (!this.sfxEnabled || !this.init()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.16);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.32);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.36);
    }

    /** Cute ascending pentatonic plop when placing toppings */
    playPlop(step = 0) {
      if (!this.sfxEnabled || !this.init()) return;
      const scale = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66];
      const freq = scale[step % scale.length];
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * 0.78, now);
      osc.frequency.exponentialRampToValueAtTime(freq, now + 0.055);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.22, now + 0.014);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.26);
    }

    /** Soft powdered sugar dusting (슈슈슉) */
    playDust() {
      if (!this.sfxEnabled || !this.init()) return;
      const now = this.ctx.currentTime;
      if (now - this.lastDustTime < 0.08) return;
      this.lastDustTime = now;
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 4200;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.12, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      noise.connect(hp);
      hp.connect(g);
      g.connect(this.sfxGain);
      noise.start(now, Math.random(), 0.13);
    }

    /** Warm vintage oven bell ding */
    playOvenDing() {
      if (!this.sfxEnabled || !this.init()) return;
      const now = this.ctx.currentTime;
      [1318.5, 2637.0].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.24 : 0.09, now + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0005, now + 1.3);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 1.35);
      });
    }

    /** Cozy step complete sparkle chime */
    playStepComplete() {
      if (!this.sfxEnabled || !this.init()) return;
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        const t = now + i * 0.085;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.18, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.45);
      });
    }

    /** Celebratory warm harp glissando on dish finish */
    playDishComplete() {
      if (!this.sfxEnabled || !this.init()) return;
      const now = this.ctx.currentTime;
      const notes = [349.23, 440.0, 523.25, 659.25, 698.46, 880.0, 1046.5, 1318.5];
      notes.forEach((f, i) => {
        const t = now + i * 0.075;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.2, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0005, t + 0.9);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.95);
      });
    }

    /** Sleek induction stove touch beep (삐빅!) */
    playInductionBeep(high = true) {
      if (!this.sfxEnabled || !this.init()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(high ? 1760 : 1320, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.16, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.12);
    }

    /** Ingredient dropping into hot pan: soft thud + bright sizzle burst (퐁! 치이익!) */
    playPanDrop() {
      if (!this.sfxEnabled || !this.init()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.09);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.24, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.12);

      // Sizzle burst
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 2800;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.001, now + 0.02);
      ng.gain.linearRampToValueAtTime(0.28, now + 0.05);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      noise.connect(hp);
      hp.connect(ng);
      ng.connect(this.sfxGain);
      noise.start(now + 0.02, Math.random(), 0.4);
    }

    /** Running water splash / scrubbing (쏴아~ 뽀득!) */
    playWaterSplash() {
      if (!this.sfxEnabled || !this.init()) return;
      const now = this.ctx.currentTime;
      if (now - this.lastStirTime < 0.09) return;
      this.lastStirTime = now;
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1400 + Math.random() * 500, now);
      bp.Q.value = 1.2;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      noise.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain);
      noise.start(now, Math.random(), 0.16);
    }

    /** Soft rolling pin / dough kneading whoosh */
    playDoughRoll() {
      if (!this.sfxEnabled || !this.init()) return;
      const now = this.ctx.currentTime;
      if (now - this.lastStirTime < 0.11) return;
      this.lastStirTime = now;
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 650;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      noise.connect(lp);
      lp.connect(g);
      g.connect(this.sfxGain);
      noise.start(now, Math.random(), 0.17);
    }

    /** Crisp spice shaker / skewer snap */
    playShake() {
      if (!this.sfxEnabled || !this.init()) return;
      const now = this.ctx.currentTime;
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 3800;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.24, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      noise.connect(hp);
      hp.connect(g);
      g.connect(this.sfxGain);
      noise.start(now, Math.random(), 0.11);
    }
  }

  window.CozyAudio = new CozyAudioEngine();
})();

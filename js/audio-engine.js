/* ==========================================================================
   REKHTA AUDIO ENGINE — PROCEDURAL WEB AUDIO SOUNDSCAPES & SPEECH RECITATION
   Zero external audio dependencies; works offline & respects user gesture rules.
   ========================================================================== */

(function (global) {
  class RekhtaAudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.ambientGain = null;
      this.ambientNodes = [];
      this.isAmbientPlaying = false;
      this.sfxEnabled = true;
      this.mood = 'ghazal'; // 'ghazal' | 'khudi' | 'sukoon'
      this.volume = 0.45;
      this.moodFrequencies = {
        ghazal: [146.83, 220.0, 293.66, 349.23], // D minor / contemplative Raag
        khudi: [164.81, 246.94, 329.63, 415.3],  // E major / uplifting luminous fifth
        sukoon: [130.81, 196.0, 261.63, 392.0]   // C tanpura open fifth meditation
      };
    }

    ensureContext() {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.volume;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    setVolume(val) {
      this.volume = Math.max(0, Math.min(1, Number(val)));
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.08);
      }
    }

    setMood(mood) {
      if (!this.moodFrequencies[mood]) return;
      this.mood = mood;
      if (this.isAmbientPlaying) {
        this.stopAmbient();
        this.startAmbient();
      }
    }

    toggleAmbient() {
      if (this.isAmbientPlaying) {
        this.stopAmbient();
        return false;
      } else {
        this.startAmbient();
        return true;
      }
    }

    startAmbient() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      this.stopAmbient(true);

      const now = ctx.currentTime;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(620, now);
      filter.Q.value = 1.4;

      // Slow breathing LFO on filter cutoff
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = 0.12; // 8-second gentle breath cycle
      lfoGain.gain.value = 240;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start(now);

      const ambGain = ctx.createGain();
      ambGain.gain.setValueAtTime(0.0001, now);
      ambGain.gain.exponentialRampToValueAtTime(0.16, now + 2.2);

      filter.connect(ambGain);
      ambGain.connect(this.masterGain);

      const freqs = this.moodFrequencies[this.mood] || this.moodFrequencies.ghazal;
      const oscs = freqs.map((f, idx) => {
        const osc = ctx.createOscillator();
        const voiceGain = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, now);
        // Subtle detune chorus for rich tanpura shimmer
        osc.detune.setValueAtTime((idx - 1.5) * 3.5, now);
        voiceGain.gain.value = idx === 0 ? 0.42 : 0.2 / idx;
        osc.connect(voiceGain);
        voiceGain.connect(filter);
        osc.start(now);
        return osc;
      });

      this.ambientGain = ambGain;
      this.ambientNodes = [...oscs, lfo];
      this.isAmbientPlaying = true;
      this._syncUI();
    }

    stopAmbient(immediate = false) {
      if (!this.ctx || !this.ambientNodes.length) {
        this.isAmbientPlaying = false;
        this._syncUI();
        return;
      }
      const now = this.ctx.currentTime;
      const nodes = this.ambientNodes;
      const gain = this.ambientGain;
      this.ambientNodes = [];
      this.ambientGain = null;
      this.isAmbientPlaying = false;
      this._syncUI();

      if (gain && !immediate) {
        try {
          gain.gain.cancelScheduledValues(now);
          gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
          setTimeout(() => {
            nodes.forEach(n => { try { n.stop(); } catch (_) {} });
          }, 950);
          return;
        } catch (_) {}
      }
      nodes.forEach(n => { try { n.stop(); } catch (_) {} });
    }

    playSFX(type = 'click') {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      if (type === 'click') {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(310, now + 0.07);
        g.gain.setValueAtTime(0.08, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.09);
      } else if (type === 'flip') {
        // Soft parchment brush via filtered noise
        const bufferSize = Math.floor(ctx.sampleRate * 0.22);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(900, now);
        filter.frequency.exponentialRampToValueAtTime(2200, now + 0.2);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.18, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        noise.connect(filter);
        filter.connect(g);
        g.connect(this.masterGain);
        noise.start(now);
      } else if (type === 'chime' || type === 'success') {
        const notes = type === 'success' ? [392.0, 493.88, 587.33, 783.99] : [440.0, 554.37, 659.25];
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + i * 0.09);
          g.gain.setValueAtTime(0.0001, now + i * 0.09);
          g.gain.linearRampToValueAtTime(0.09, now + i * 0.09 + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + 0.45);
          osc.connect(g);
          g.connect(this.masterGain);
          osc.start(now + i * 0.09);
          osc.stop(now + i * 0.09 + 0.48);
        });
      }
    }

    speak(text, langHintOrCb, onEnd) {
      let langHint = null;
      let cb = onEnd;
      if (typeof langHintOrCb === 'function') {
        cb = langHintOrCb;
      } else if (typeof langHintOrCb === 'string') {
        langHint = langHintOrCb;
      }
      this.playSFX('chime');
      if (!('speechSynthesis' in global)) {
        if (cb) setTimeout(cb, 1400);
        return false;
      }
      try {
        global.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        const voices = global.speechSynthesis.getVoices();
        let preferred = null;
        if (langHint === 'ta') {
          utter.lang = 'ta-IN';
          preferred = voices.find(v => /^ta/i.test(v.lang)) || voices[0];
        } else {
          preferred = voices.find(v => /ur|hi|en-IN/i.test(v.lang)) || voices[0];
        }
        if (preferred) utter.voice = preferred;
        utter.rate = 0.86;
        utter.pitch = 0.96;
        if (cb) {
          utter.onend = cb;
          utter.onerror = cb;
        }
        global.speechSynthesis.speak(utter);
        return true;
      } catch (_) {
        if (cb) setTimeout(cb, 1400);
        return false;
      }
    }

    _syncUI() {
      const pill = document.getElementById('soundPill');
      const icon = document.getElementById('soundToggleIcon');
      if (pill) pill.classList.toggle('playing', this.isAmbientPlaying);
      if (icon) {
        icon.className = this.isAmbientPlaying ? 'fas fa-pause' : 'fas fa-music';
      }
    }
  }

  global.RekhtaAudio = new RekhtaAudioEngine();
})(window);

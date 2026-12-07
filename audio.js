// Synthesized Web Audio API casino sounds & tiered Vegas win fanfares
const CasinoAudio = (() => {
  let ctx = null;
  let enabled = true;

  function ensureCtx() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = 'sine', volume = 0.12, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  function playChord(freqs, duration, type = 'triangle', volume = 0.07, delay = 0) {
    freqs.forEach(f => playTone(f, duration, type, volume, delay));
  }

  function playSweep(f1, f2, duration, type = 'sine', volume = 0.09, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f1, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, f2), now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  function playNoise(duration, filterFreq = 1800, volume = 0.05, delay = 0, q = 1.2) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const bufLen = Math.max(1, Math.floor(c.sampleRate * duration));
    const buf = c.createBuffer(1, bufLen, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(q, now);
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  return {
    isEnabled: () => enabled,
    toggle() {
      enabled = !enabled;
      return enabled;
    },
    chip() {
      playTone(1350, 0.055, 'triangle', 0.09);
      playTone(2100, 0.04, 'sine', 0.06, 0.015);
    },
    tick() {
      playTone(720, 0.028, 'square', 0.032);
    },
    diceShake() {
      for (let i = 0; i < 6; i++) {
        playTone(180 + Math.random() * 240, 0.045, 'triangle', 0.06, i * 0.075);
      }
    },
    // Tiered win music: lower chance = grander Las Vegas fanfare!
    winTier(chancePercent = 50) {
      if (chancePercent <= 0.15) {
        // MYTHIC 0.01% / 0.1% GODLIKE VEGAS SYMPHONY!
        const fanfare = [
          [523.25, 0.00, 0.18], [659.25, 0.10, 0.18], [783.99, 0.20, 0.18], [1046.5, 0.30, 0.35],
          [880.00, 0.52, 0.16], [1046.5, 0.64, 0.18], [1318.5, 0.78, 0.28], [1567.98, 1.02, 0.45],
          [1318.5, 1.40, 0.16], [1567.98, 1.54, 0.20], [1760.0, 1.72, 0.22], [2093.0, 1.94, 0.95]
        ];
        fanfare.forEach(([f, d, dur]) => {
          playTone(f, dur, 'sawtooth', 0.075, d);
          playTone(f * 2, dur * 0.9, 'triangle', 0.055, d);
          playTone(f * 0.5, dur, 'sine', 0.07, d);
        });
        playChord([130.81, 261.63, 329.63, 392.00], 0.55, 'triangle', 0.09, 0.0);
        playChord([174.61, 349.23, 440.00, 523.25], 0.55, 'triangle', 0.09, 0.52);
        playChord([196.00, 392.00, 493.88, 587.33], 0.65, 'triangle', 0.09, 1.02);
        playChord([261.63, 329.63, 392.00, 523.25, 659.25, 783.99], 1.4, 'triangle', 0.09, 1.90);
        // Sparkling diamond cascade chimes
        const sparkles = [1046.5, 1318.5, 1567.98, 2093.0, 2637.0, 3135.96, 2637.0, 3135.96, 4186.0];
        sparkles.forEach((f, i) => {
          playTone(f, 0.45, 'sine', 0.055, 1.95 + i * 0.08);
        });
      } else if (chancePercent <= 8) {
        // LEGENDARY / JACKPOT FANFARE (<= 8%)
        // Brass/synth triumphant Vegas progression + sparkling crystal rain
        const melody = [
          [523.25, 0.00, 0.16], [659.25, 0.10, 0.16], [783.99, 0.20, 0.16],
          [1046.5, 0.30, 0.32], [987.77, 0.48, 0.14], [1046.5, 0.60, 0.20],
          [1318.5, 0.78, 0.30], [1567.98, 1.02, 0.65]
        ];
        melody.forEach(([f, d, dur]) => {
          playTone(f, dur, 'sawtooth', 0.065, d);
          playTone(f * 2, dur * 0.85, 'triangle', 0.05, d);
        });
        playChord([261.63, 329.63, 392.00], 0.45, 'triangle', 0.08, 0.0);
        playChord([293.66, 369.99, 440.00], 0.45, 'triangle', 0.08, 0.48);
        playChord([392.00, 493.88, 587.33, 783.99], 0.85, 'triangle', 0.09, 0.98);
        // Crystal shimmer arpeggio tail
        [1046.5, 1318.5, 1567.98, 2093.0, 2637.0, 3135.96].forEach((f, i) => {
          playTone(f, 0.4, 'sine', 0.055, 1.05 + i * 0.07);
        });
      } else if (chancePercent <= 18) {
        // EPIC FANFARE (9% - 18%)
        const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
        notes.forEach((f, i) => {
          playTone(f, 0.34, 'triangle', 0.1, i * 0.075);
          playTone(f * 0.5, 0.34, 'sawtooth', 0.04, i * 0.075);
        });
        playChord([523.25, 659.25, 783.99, 1046.5], 0.65, 'sine', 0.08, 0.48);
      } else if (chancePercent <= 35) {
        // RARE WIN (19% - 35%)
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
          playTone(f, 0.3, 'triangle', 0.1, i * 0.065);
        });
        playChord([523.25, 783.99, 1046.5], 0.45, 'sine', 0.07, 0.35);
      } else {
        // STANDARD WIN (> 35%)
        [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
          playTone(f, 0.26, 'triangle', 0.09, idx * 0.055);
        });
      }
    },
    win() {
      this.winTier(50);
    },
    lose() {
      playTone(220, 0.18, 'sawtooth', 0.06);
      playTone(165, 0.25, 'sawtooth', 0.055, 0.12);
    },
    refill() {
      [587.33, 880, 1174.66].forEach((f, i) => playTone(f, 0.2, 'sine', 0.09, i * 0.05));
    },
    feedFish() {
      // Cute water bloop bubbles
      [340, 480, 620].forEach((f, i) => playTone(f, 0.11, 'sine', 0.09, i * 0.07));
    },
    fishLuckFanfare() {
      // Aquatic heroic fanfare when fish gives thumbs up!
      [392.0, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        playTone(f, 0.35, 'triangle', 0.11, i * 0.08);
      });
      playChord([523.25, 659.25, 783.99, 1046.5], 0.9, 'sine', 0.09, 0.48);
    },
    angryFish() {
      // Grumpy alarm/buzz + descending penalty trombone
      playTone(290, 0.12, 'sawtooth', 0.11, 0);
      playTone(250, 0.14, 'sawtooth', 0.11, 0.11);
      playTone(195, 0.22, 'sawtooth', 0.12, 0.24);
      playTone(135, 0.42, 'sawtooth', 0.11, 0.42);
    },
    splash() {
      [420, 310, 520, 260].forEach((f, i) => playTone(f, 0.09, 'sine', 0.08, i * 0.04));
    },
    liquidated() {
      // Mocking wah-wah-wah-waaaah liquidation trombone
      playTone(311.13, 0.24, 'sawtooth', 0.11, 0.0);
      playTone(293.66, 0.24, 'sawtooth', 0.11, 0.25);
      playTone(277.18, 0.24, 'sawtooth', 0.11, 0.50);
      playTone(261.63, 0.75, 'sawtooth', 0.12, 0.75);
      playTone(130.81, 0.75, 'triangle', 0.10, 0.75);
    },
    hippoPlop() {
      playTone(140, 0.12, 'sine', 0.12, 0);
      playTone(95, 0.16, 'triangle', 0.11, 0.08);
    },
    digHit() {
      playTone(260, 0.07, 'triangle', 0.09, 0);
      playTone(880, 0.12, 'sine', 0.1, 0.04);
      playTone(1320, 0.14, 'triangle', 0.08, 0.09);
    },
    digMiss() {
      playTone(150, 0.1, 'sawtooth', 0.06, 0);
    },
    // ==================== COHESIVE PER-GAME ARCADE & CASINO SOUNDS ====================
    // Flappy Gudetama: soft feathered wing whoosh + ascending pipe chime
    flap() {
      playSweep(270, 520, 0.085, 'sine', 0.075);
      playNoise(0.06, 1500, 0.028, 0, 0.9);
    },
    pipePass(score = 1) {
      const pitch = Math.min(1.5, 1 + ((score - 1) % 10) * 0.045);
      playTone(660 * pitch, 0.08, 'triangle', 0.085, 0);
      playTone(990 * pitch, 0.14, 'sine', 0.08, 0.045);
    },
    // Omelette Tower: plump omelette land + pentatonic climbing marimba
    towerPlace(floors = 1, isPerfect = false) {
      const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0];
      const base = scale[(Math.max(1, floors) - 1) % scale.length];
      playSweep(180, 110, 0.07, 'sine', 0.08);
      playTone(base, 0.16, 'triangle', 0.095, 0.01);
      if (isPerfect) {
        playTone(base * 1.5, 0.22, 'sine', 0.085, 0.04);
        playTone(base * 2, 0.28, 'triangle', 0.075, 0.085);
      }
    },
    // Flip the Omelette: pan sizzle + rising flip whoosh / metallic pan clank on miss
    panFlip(streak = 1) {
      const pitch = Math.min(1.45, 1 + ((streak - 1) % 10) * 0.04);
      playNoise(0.11, 2900, 0.04, 0, 1.4);
      playSweep(240 * pitch, 640 * pitch, 0.13, 'triangle', 0.085, 0.01);
      playTone(880 * pitch, 0.15, 'sine', 0.075, 0.08);
    },
    panMiss() {
      playSweep(380, 130, 0.22, 'triangle', 0.09);
      playNoise(0.09, 900, 0.05, 0.04, 2.0);
    },
    // 3D Coin Flip: launch bullion ring + decelerating 1.2s metallic spin flutter + landing clink
    coinToss() {
      // Crisp thumb-flick metallic ring
      playTone(2180, 0.22, 'sine', 0.08, 0);
      playTone(3290, 0.18, 'triangle', 0.055, 0.012);
      // Decelerating rhythmic spin flutter matching 1.22s 3D flip
      const spinTimes = [0.07, 0.13, 0.20, 0.28, 0.37, 0.47, 0.59, 0.72, 0.87, 1.03];
      spinTimes.forEach((t, idx) => {
        const vol = Math.max(0.022, 0.055 - idx * 0.003);
        const f = 1450 + (idx % 2 === 0 ? 320 : 0) - idx * 35;
        playNoise(0.045, 2200 - idx * 60, vol * 0.65, t, 1.8);
        playTone(f, 0.045, 'triangle', vol, t);
      });
      // Soft metallic landing settle
      playTone(1760, 0.08, 'sine', 0.06, 1.16);
      playTone(2640, 0.06, 'triangle', 0.04, 1.18);
    },
    coinSpinTick() {
      playNoise(0.05, 2100, 0.032, 0, 1.6);
      playTone(1680, 0.055, 'triangle', 0.045, 0);
    },
    // Shell Cups: hollow eggshell shuffle & lift pop
    cupShuffle() {
      playSweep(320, 210, 0.065, 'triangle', 0.065);
    },
    cupLift() {
      playSweep(360, 620, 0.09, 'sine', 0.08);
    },
    // Egg-Wires: crisp neon electric snap
    wireZap(count = 1) {
      const p = 1 + (count - 1) * 0.09;
      playSweep(480 * p, 1140 * p, 0.085, 'triangle', 0.08);
      playNoise(0.05, 3400, 0.032, 0.01, 2.2);
    },
    // Quiz: bright game-show ding / soft double buzz
    quizRight(streak = 1) {
      const p = Math.min(1.35, 1 + Math.min(8, streak - 1) * 0.04);
      playTone(587.33 * p, 0.11, 'triangle', 0.09, 0);
      playTone(880 * p, 0.19, 'sine', 0.09, 0.065);
    },
    quizWrong() {
      playTone(215, 0.13, 'triangle', 0.08, 0);
      playTone(170, 0.18, 'triangle', 0.08, 0.11);
    },
    // Match-3: juicy crystal pop scaled by combo length
    matchPop(len = 3) {
      const root = len >= 5 ? 784 : (len === 4 ? 659.25 : 523.25);
      playTone(root, 0.12, 'triangle', 0.085, 0);
      playTone(root * 1.25, 0.15, 'sine', 0.075, 0.04);
      if (len >= 4) playTone(root * 1.5, 0.18, 'sine', 0.07, 0.08);
    },
    // Egg-Crash: crisp shell crack + sizzling fried egg hiss
    eggCrack() {
      playNoise(0.06, 2600, 0.09, 0, 1.0);
      playSweep(260, 95, 0.16, 'triangle', 0.09, 0.02);
      playNoise(0.28, 4200, 0.045, 0.07, 0.8);
    },
    // Clicker: crisp golden tap evolving with level
    clickEgg(level = 1) {
      const f = 520 + Math.min(10, level) * 55;
      playTone(f, 0.05, 'triangle', 0.075, 0);
      playTone(f * 1.5, 0.045, 'sine', 0.045, 0.015);
    },
    // NFT Crafting Altar: crystalline slot chime, 2.5s accelerating spin build-up, golden fanfare, shatter fail
    craftSlot(count = 1) {
      const notes = [523.25, 659.25, 783.99];
      const base = notes[Math.max(0, Math.min(2, count - 1))];
      playTone(base, 0.14, 'triangle', 0.095, 0);
      playTone(base * 1.5, 0.22, 'sine', 0.07, 0.045);
      playNoise(0.04, 4200, 0.025, 0.02, 2.4);
    },
    craftSpin() {
      // Deep rising energy hum
      playSweep(110, 330, 2.35, 'sawtooth', 0.04, 0);
      playSweep(165, 495, 2.35, 'triangle', 0.045, 0);
      // Accelerating crystalline arpeggio ticks over 2.35s
      const scale = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1567.98];
      let t = 0.04;
      let gap = 0.22;
      let idx = 0;
      while (t < 2.28) {
        const f = scale[idx % scale.length] * (1 + (t / 2.35) * 0.45);
        playTone(f, Math.max(0.05, gap * 0.85), 'triangle', 0.065, t);
        playTone(f * 2, 0.05, 'sine', 0.03, t + 0.015);
        t += gap;
        gap = Math.max(0.055, gap * 0.88);
        idx++;
      }
      playNoise(0.45, 3200, 0.04, 1.9, 1.2);
    },
    craftSuccess() {
      // Triumphant golden chord + sparkling bell cascade
      const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
      chord.forEach((f, i) => {
        playTone(f, 0.55, 'triangle', 0.09, i * 0.045);
        playTone(f * 2, 0.35, 'sine', 0.045, i * 0.045 + 0.03);
      });
      playSweep(261.63, 523.25, 0.28, 'sine', 0.08, 0);
      playNoise(0.22, 5200, 0.045, 0.02, 1.8);
    },
    craftFail() {
      // Dramatic crack/shatter + descending power-down
      playNoise(0.11, 2400, 0.13, 0, 0.9);
      playNoise(0.24, 1100, 0.09, 0.06, 0.7);
      playSweep(320, 72, 0.55, 'sawtooth', 0.085, 0.03);
      playTone(196, 0.35, 'triangle', 0.08, 0.14);
      playTone(146.83, 0.48, 'triangle', 0.09, 0.30);
    }
  };
})();

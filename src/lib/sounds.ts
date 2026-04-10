// Theme-aware Web Audio API sound effects

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!audioCtx) audioCtx = new AudioContext();
  return audioCtx;
}

// Helper: play a bell/chime at given frequencies
function playBell(freqs: number[], vol = 0.15, decay = 0.6) {
  const ctx = getCtx();
  const now = ctx.currentTime;
  freqs.forEach((f, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(f, now + i * 0.08);
    gain.gain.setValueAtTime(vol, now + i * 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + decay);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now + i * 0.08);
    osc.stop(now + i * 0.08 + decay);
  });
}

// Helper: noise burst
function playNoise(duration = 0.1, vol = 0.15, filterFreq?: number) {
  const ctx = getCtx();
  const now = ctx.currentTime;
  const buf = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  if (filterFreq) {
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(filterFreq, now);
    src.connect(filter).connect(gain).connect(ctx.destination);
  } else {
    src.connect(gain).connect(ctx.destination);
  }
  src.start(now);
}

// Helper: oscillator sweep
function playSweep(startFreq: number, endFreq: number, duration: number, type: OscillatorType = "sawtooth", vol = 0.12) {
  const ctx = getCtx();
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration + 0.1);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.1);
}

interface ThemeSounds {
  start: () => void;
  stop: () => void;
}

const themeSoundMap: Record<string, ThemeSounds> = {
  "17mai": {
    start: () => {
      // Trumpet fanfare
      playBell([523, 659, 784, 1047], 0.18, 0.3);
      playSweep(300, 1000, 0.4, "sawtooth", 0.08);
    },
    stop: () => {
      // Triumphant horn chord
      playBell([523, 659, 784], 0.2, 0.8);
      setTimeout(() => playBell([1047], 0.25, 1.0), 200);
    },
  },
  sommer: {
    start: () => {
      // Bright steel drum / marimba rising
      playBell([392, 494, 587, 784], 0.15, 0.25);
    },
    stop: () => {
      // Tropical ding cascade
      playBell([784, 988, 1175], 0.2, 0.5);
    },
  },
  strand: {
    start: () => {
      // Ocean wave whoosh
      playNoise(0.5, 0.12, 800);
      playSweep(100, 400, 0.5, "sine", 0.06);
    },
    stop: () => {
      // Gentle wave + chime
      playNoise(0.3, 0.08, 600);
      playBell([880, 1100], 0.15, 0.7);
    },
  },
  vinter: {
    start: () => {
      // Crystal shimmer
      playBell([1200, 1400, 1600, 1800], 0.08, 0.15);
      playNoise(0.1, 0.04, 3000);
    },
    stop: () => {
      // Ice chime
      playBell([2000, 2400, 1600], 0.12, 0.8);
    },
  },
  host: {
    start: () => {
      // Rustling wind
      playNoise(0.4, 0.1, 1200);
      playSweep(150, 300, 0.4, "sine", 0.05);
    },
    stop: () => {
      // Warm wooden knock + chime
      playNoise(0.03, 0.2, 500);
      playBell([440, 554, 659], 0.15, 0.6);
    },
  },
  jul: {
    start: () => {
      // Sleigh bells — rapid high chimes
      const ctx = getCtx();
      const now = ctx.currentTime;
      for (let i = 0; i < 8; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(2000 + Math.random() * 1000, now + i * 0.05);
        gain.gain.setValueAtTime(0.08, now + i * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.1);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + i * 0.05);
        osc.stop(now + i * 0.05 + 0.1);
      }
    },
    stop: () => {
      // Church bell
      playBell([440, 554], 0.25, 1.2);
      setTimeout(() => playBell([330], 0.2, 1.5), 300);
    },
  },
  halloween: {
    start: () => {
      // Eerie descending howl
      playSweep(800, 150, 0.6, "sawtooth", 0.1);
      playNoise(0.3, 0.06, 400);
    },
    stop: () => {
      // Spooky organ chord
      const ctx = getCtx();
      const now = ctx.currentTime;
      [220, 261, 311].forEach((f) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(f, now);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 1.5);
      });
    },
  },
  var: {
    start: () => {
      // Birdsong-like chirps
      playSweep(800, 1200, 0.1, "sine", 0.1);
      setTimeout(() => playSweep(1000, 1400, 0.1, "sine", 0.08), 150);
      setTimeout(() => playSweep(900, 1300, 0.1, "sine", 0.06), 300);
    },
    stop: () => {
      // Gentle flower bloom chime
      playBell([659, 784, 988, 1175], 0.12, 0.5);
    },
  },
  disco: {
    start: () => {
      // Funky synth riser
      playSweep(80, 1200, 0.5, "square", 0.1);
      playNoise(0.05, 0.15);
    },
    stop: () => {
      // Disco stab chord
      playBell([440, 554, 659, 880], 0.18, 0.4);
      playNoise(0.03, 0.1);
    },
  },
  oktoberfest: {
    start: () => {
      // Accordion/oom-pah start
      playSweep(150, 300, 0.2, "sawtooth", 0.1);
      setTimeout(() => playBell([440, 554], 0.12, 0.2), 200);
    },
    stop: () => {
      // Beer glass clink — high bright tink
      playBell([1800, 2200], 0.2, 0.4);
      setTimeout(() => playBell([2000, 2400], 0.15, 0.3), 100);
    },
  },
  afterski: {
    start: () => {
      // Swoosh wind + cowbell
      playNoise(0.3, 0.08, 1000);
      playBell([800], 0.15, 0.15);
    },
    stop: () => {
      // Cozy fireplace crackle + warm tone
      playNoise(0.2, 0.06, 2000);
      playBell([330, 440], 0.15, 0.8);
    },
  },
  russetid: {
    start: () => {
      // Air horn / party horn blast
      playSweep(200, 600, 0.15, "sawtooth", 0.15);
      playSweep(300, 900, 0.15, "square", 0.08);
    },
    stop: () => {
      // Party popper
      playNoise(0.05, 0.25);
      playBell([800, 1000, 1200, 1600], 0.12, 0.3);
    },
  },
  nyttarsaften: {
    start: () => {
      // Rocket whoosh rising
      playSweep(100, 2000, 0.6, "sawtooth", 0.1);
      playNoise(0.4, 0.06, 1500);
    },
    stop: () => {
      // Firework explosion + sparkle
      playNoise(0.15, 0.2, 3000);
      setTimeout(() => {
        playBell([1200, 1500, 1800, 2200], 0.1, 0.3);
        playBell([800, 1000], 0.15, 0.6);
      }, 150);
    },
  },
  pirat: {
    start: () => {
      // Creaky ship + deep horn
      playSweep(80, 120, 0.4, "sawtooth", 0.08);
      playBell([110, 165], 0.15, 0.5);
    },
    stop: () => {
      // Treasure found — golden chimes
      playBell([660, 880, 1100, 1320], 0.15, 0.5);
    },
  },
  pride: {
    start: () => {
      // Joyful ascending sparkle
      playBell([523, 659, 784, 988, 1175], 0.1, 0.2);
    },
    stop: () => {
      // Celebratory bright chord
      playBell([523, 659, 784, 1047], 0.18, 0.7);
    },
  },
  festival: {
    start: () => {
      // Electric guitar power chord
      playSweep(100, 200, 0.1, "sawtooth", 0.15);
      playSweep(150, 300, 0.1, "square", 0.1);
      playNoise(0.05, 0.12);
    },
    stop: () => {
      // Crowd cheer simulation + hit
      playNoise(0.4, 0.1, 2000);
      playBell([440, 660, 880], 0.18, 0.5);
    },
  },
  fantasy: {
    start: () => {
      // Magic spell — ethereal shimmer
      playSweep(400, 1200, 0.5, "sine", 0.08);
      playBell([1500, 1800, 2100], 0.06, 0.2);
    },
    stop: () => {
      // Magic reveal — deep gong + sparkle
      playBell([165, 220], 0.2, 1.2);
      setTimeout(() => playBell([1200, 1500, 1800], 0.08, 0.4), 200);
    },
  },
  fotballvm: {
    start: () => {
      // Stadium crowd roar + whistle
      playNoise(0.4, 0.12, 1500);
      playSweep(800, 2000, 0.2, "sine", 0.15);
      setTimeout(() => playSweep(2000, 800, 0.15, "sine", 0.1), 200);
    },
    stop: () => {
      // Goal celebration horn + crowd
      playNoise(0.3, 0.1, 2000);
      playBell([523, 659, 784, 1047], 0.2, 0.5);
      setTimeout(() => playBell([1047, 1319], 0.15, 0.8), 200);
    },
  },
};

// Default fallback
const defaultSounds: ThemeSounds = {
  start: () => {
    playSweep(200, 800, 0.3, "sawtooth", 0.15);
    playNoise(0.05, 0.2);
  },
  stop: () => {
    playBell([880, 1320], 0.25, 0.6);
  },
};

export function playSpinStart(themeId?: string) {
  const sounds = (themeId && themeSoundMap[themeId]) || defaultSounds;
  sounds.start();
}

export function playSpinStop(themeId?: string) {
  const sounds = (themeId && themeSoundMap[themeId]) || defaultSounds;
  sounds.stop();
}

export function playTickSound() {
  const ctx = getCtx();
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "square";
  osc.frequency.setValueAtTime(600, now);
  gain.gain.setValueAtTime(0.03, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.02);
}

// Lydeffekter med Web Audio. Alt går gjennom én felles kjede:
// stemmer -> mix (gain) -> DynamicsCompressor -> utgang (volum) -> høyttaler.
// Ingen av funksjonene her kaster, heller ikke når lyd mangler.

interface Chain {
  ctx: AudioContext;
  mix: GainNode;
  out: GainNode;
  voices: Set<Voice>;
}

interface Voice {
  start: number;
  end: number;
  peak: number;
}

/** Løfter stemmene opp mot kompressoren, slik at også svake lyder høres på TV. */
export const MIX_GAIN = 2.5;
/** Utgangen ved fullt volum. Målt i Chromium gir det topper på høyst 0,9 med alt i gang samtidig. */
export const CEILING = 1.15;
/** Største sum av samtidige stemmer før mix. Det som går over, dempes. */
export const MAX_PEAK = 1.5;
export const COMPRESSOR = { threshold: -14, knee: 6, ratio: 20, attack: 0.001, release: 0.15 };

let chain: Chain | null = null;
let volume = 0.8;
let muted = false;

const level = () => (muted ? 0 : volume * CEILING);

function getChain(): Chain | null {
  if (chain && chain.ctx.state !== "closed") return chain;
  const Ctor =
    globalThis.AudioContext ??
    (globalThis as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  const ctx = new Ctor();
  const mix = ctx.createGain();
  const comp = ctx.createDynamicsCompressor();
  const out = ctx.createGain();
  mix.gain.value = MIX_GAIN;
  for (const [key, value] of Object.entries(COMPRESSOR)) {
    comp[key as keyof typeof COMPRESSOR].value = value;
  }
  out.gain.value = level();
  mix.connect(comp).connect(out).connect(ctx.destination);
  chain = { ctx, mix, out, voices: new Set() };
  return chain;
}

/** Den siste lyden som venter på at nettleseren slipper lyden fri. */
let waiting: { run: () => void; asked: number } | null = null;

/** Spiller nå, eller straks lyden er i gang. Kommer den for sent, droppes den. */
function play(sound: () => void) {
  if (muted || volume === 0) return;
  const run = () => {
    try {
      sound();
    } catch {
      // Lyd er ikke viktig nok til å stoppe spillet.
    }
  };
  try {
    const c = getChain();
    if (!c) return;
    if (c.ctx.state === "running") return run();
    const first = !waiting;
    waiting = { run, asked: Date.now() };
    if (!first) return;
    c.ctx.resume().then(() => {
      const last = waiting;
      waiting = null;
      if (last && Date.now() - last.asked < 500) last.run();
    }, () => {
      waiting = null;
    });
  } catch {
    // Som over.
  }
}

/** Lager eller gjenopptar lyden. Må kalles fra et trykk, ellers sier iPhone nei. */
export function unlockAudio() {
  try {
    const c = getChain();
    // iOS bruker også tilstanden «interrupted», for eksempel etter en telefonsamtale.
    if (c && c.ctx.state !== "running") c.ctx.resume().catch(() => {});
  } catch {
    // Uten lyd går spillet som før.
  }
}

function applyLevel() {
  try {
    if (chain) chain.out.gain.setTargetAtTime(level(), chain.ctx.currentTime, 0.015);
  } catch {
    // Gjelder fra neste gang lyden lages.
  }
}

/** 0 til 1. */
export function setVolume(value: number) {
  if (!Number.isFinite(value)) return;
  volume = Math.min(1, Math.max(0, value));
  applyLevel();
}

export function setMuted(value: boolean) {
  muted = value;
  applyLevel();
}

/** Kobler en kilde til kjeden med avtagende styrke, og kobler den fra når den er ferdig. */
function voice(source: AudioScheduledSourceNode, vol: number, decay: number, at: number, filter?: BiquadFilterNode) {
  const { ctx, mix, voices } = chain!;
  const start = ctx.currentTime + at;
  const end = start + decay;

  let busy = 0;
  for (const v of voices) {
    if (v.end <= ctx.currentTime) voices.delete(v);
    else if (v.start < end && v.end > start) busy += v.peak;
  }
  const peak = Math.min(vol, MAX_PEAK - busy);
  if (peak <= 0.001) return;
  const entry = { start, end, peak };
  voices.add(entry);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(peak, start);
  gain.gain.exponentialRampToValueAtTime(0.001, end);
  const nodes: AudioNode[] = filter ? [source, filter, gain] : [source, gain];
  nodes.reduce((a, b) => a.connect(b)).connect(mix);
  source.onended = () => {
    voices.delete(entry);
    nodes.forEach((n) => n.disconnect());
  };
  source.start(start);
  source.stop(end);
}

// at er forsinkelsen i sekunder, regnet med lydklokken.

function playTone(freq: number, vol: number, decay: number, at = 0, type: OscillatorType = "sine") {
  const { ctx } = chain!;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + at);
  voice(osc, vol, decay, at);
}

function playBell(freqs: number[], vol = 0.15, decay = 0.6, at = 0) {
  freqs.forEach((f, i) => playTone(f, vol, decay, at + i * 0.08));
}

function playNoise(duration = 0.1, vol = 0.15, filterFreq?: number, at = 0) {
  const { ctx } = chain!;
  const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  let filter: BiquadFilterNode | undefined;
  if (filterFreq) {
    filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(filterFreq, ctx.currentTime);
  }
  voice(src, vol, duration, at, filter);
}

function playSweep(from: number, to: number, duration: number, type: OscillatorType = "sawtooth", vol = 0.12, at = 0) {
  const { ctx } = chain!;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, ctx.currentTime + at);
  osc.frequency.exponentialRampToValueAtTime(to, ctx.currentTime + at + duration);
  voice(osc, vol, duration + 0.1, at);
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
      playBell([1047], 0.25, 1.0, 0.2);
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
      for (let i = 0; i < 8; i++) {
        playTone(2000 + Math.random() * 1000, 0.08, 0.1, i * 0.05);
      }
    },
    stop: () => {
      // Church bell
      playBell([440, 554], 0.25, 1.2);
      playBell([330], 0.2, 1.5, 0.3);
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
      [220, 261, 311].forEach((f) => playTone(f, 0.08, 1.5, 0, "sawtooth"));
    },
  },
  var: {
    start: () => {
      // Birdsong-like chirps
      playSweep(800, 1200, 0.1, "sine", 0.1);
      playSweep(1000, 1400, 0.1, "sine", 0.08, 0.15);
      playSweep(900, 1300, 0.1, "sine", 0.06, 0.3);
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
      playBell([440, 554], 0.12, 0.2, 0.2);
    },
    stop: () => {
      // Beer glass clink — high bright tink
      playBell([1800, 2200], 0.2, 0.4);
      playBell([2000, 2400], 0.15, 0.3, 0.1);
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
      playBell([1200, 1500, 1800, 2200], 0.1, 0.3, 0.15);
      playBell([800, 1000], 0.15, 0.6, 0.15);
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
      playBell([1200, 1500, 1800], 0.08, 0.4, 0.2);
    },
  },
  fotballvm: {
    start: () => {
      // Stadium crowd roar + whistle
      playNoise(0.4, 0.12, 1500);
      playSweep(800, 2000, 0.2, "sine", 0.15);
      playSweep(2000, 800, 0.15, "sine", 0.1, 0.2);
    },
    stop: () => {
      // Goal celebration horn + crowd
      playNoise(0.3, 0.1, 2000);
      playBell([523, 659, 784, 1047], 0.2, 0.5);
      playBell([1047, 1319], 0.15, 0.8, 0.2);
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

const soundsFor = (themeId?: string) => (themeId && themeSoundMap[themeId]) || defaultSounds;

export function playSpinStart(themeId?: string) {
  play(soundsFor(themeId).start);
}

export function playSpinStop(themeId?: string) {
  play(soundsFor(themeId).stop);
}

/** Klikk når et navn passerer pekeren. */
export function playTickSound() {
  play(() => playTone(600, 0.03, 0.02, 0, "square"));
}

/** Ett pip per sekund i nedtellingen. De tre siste er lysere, lengre og kraftigere. */
export function playCountdownTick(secondsLeft: number) {
  if (!(secondsLeft > 0)) return;
  play(() => {
    if (secondsLeft > 3) {
      playTone(660, 0.12, 0.12, 0, "triangle");
    } else {
      playTone(988, 0.35, 0.3, 0, "triangle");
      playTone(1976, 0.15, 0.3);
    }
  });
}

/** Horn, jubel og en kort fanfare. */
export function playGoal() {
  play(() => {
    playTone(233, 0.15, 0.9, 0, "sawtooth");
    playTone(294, 0.15, 0.9, 0, "sawtooth");
    playNoise(1.6, 0.15, 1800);
    playBell([523, 659, 784, 1047], 0.2, 0.6, 0.3);
    playBell([1047, 1319], 0.2, 0.9, 0.7);
  });
}

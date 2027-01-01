import { themes } from "./themes";

// Liten etterligning av Web Audio som noterer hva som blir laget.
interface FakeVoice {
  start: number;
  end: number;
  peak: number;
  freq: number;
}
let contexts: FakeContext[] = [];
let initialState = "running";

class FakeParam {
  value = 0;
  first: number | null = null;
  setValueAtTime(v: number) {
    this.first ??= v;
    return this;
  }
  exponentialRampToValueAtTime(v: number) {
    if (!(v > 0)) throw new RangeError("må være over 0");
    return this;
  }
  setTargetAtTime(v: number) {
    this.value = v;
    return this;
  }
}

class FakeNode {
  out: FakeNode | null = null;
  disconnected = false;
  gain = new FakeParam();
  frequency = new FakeParam();
  threshold = new FakeParam();
  knee = new FakeParam();
  ratio = new FakeParam();
  attack = new FakeParam();
  release = new FakeParam();
  onended: (() => void) | null = null;
  begin = 0;
  constructor(public ctx: FakeContext, public kind: string) {
    ctx.nodes.push(this);
  }
  connect(n: FakeNode) {
    this.out = n;
    return n;
  }
  disconnect() {
    this.disconnected = true;
  }
  start(t = 0) {
    this.begin = t;
  }
  stop(end: number) {
    const gain = this.out!.kind === "filter" ? this.out!.out! : this.out!;
    this.ctx.voices.push({ start: this.begin, end, peak: gain.gain.first!, freq: this.frequency.first ?? 0 });
  }
}

class FakeContext {
  nodes: FakeNode[] = [];
  voices: FakeVoice[] = [];
  state = initialState;
  currentTime = 0;
  sampleRate = 100;
  destination = new FakeNode(this, "destination");
  resume = vi.fn(async () => {
    await Promise.resolve();
    this.state = "running";
  });
  constructor() {
    contexts.push(this);
  }
  createGain = () => new FakeNode(this, "gain");
  createOscillator = () => new FakeNode(this, "osc");
  createBufferSource = () => new FakeNode(this, "buffer");
  createBiquadFilter = () => new FakeNode(this, "filter");
  createDynamicsCompressor = () => new FakeNode(this, "comp");
  createBuffer = (_: number, length: number) => ({ getChannelData: () => new Float32Array(length) });
}

const load = async () => {
  vi.resetModules();
  return import("./sounds");
};

beforeEach(() => {
  contexts = [];
  initialState = "running";
  vi.stubGlobal("AudioContext", FakeContext);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

type Sounds = Awaited<ReturnType<typeof load>>;
const playAll = (s: Sounds) => {
  s.unlockAudio();
  for (const id of [undefined, "ukjent", ...themes.map((t) => t.id)]) {
    s.playSpinStart(id);
    s.playSpinStop(id);
  }
  s.playTickSound();
  for (const n of [10, 3, 2, 1, 0, NaN]) s.playCountdownTick(n);
  s.playGoal();
  s.setVolume(0.5);
  s.setVolume(NaN);
  s.setMuted(true);
  s.setMuted(false);
};

/** Største sum av stemmer som er i gang samtidig. */
const peakSum = (voices: FakeVoice[]) =>
  Math.max(...voices.map((v) => voices.reduce((sum, o) => sum + (o.start <= v.start && o.end > v.start ? o.peak : 0), 0)));

/** Nivå etter kompressor og utgang ved fullt volum, regnet med kurven i Web Audio-standarden (uten knekk, som gir høyest svar). */
const afterChain = (s: Sounds, peak: number) => {
  const { threshold, ratio } = s.COMPRESSOR;
  const curve = (db: number) => (db > threshold ? threshold + (db - threshold) / ratio : db);
  const makeup = -curve(0) * 0.6;
  return 10 ** ((curve(20 * Math.log10(peak * s.MIX_GAIN)) + makeup) / 20) * s.CEILING;
};

describe("lyd", () => {
  it("går gjennom én felles kjede", async () => {
    const s = await load();
    playAll(s);
    expect(contexts).toHaveLength(1);
    const { nodes, destination } = contexts[0];
    const last = nodes.filter((n) => n.out === destination);
    expect(last).toHaveLength(1);
    const comp = nodes.find((n) => n.kind === "comp")!;
    expect(comp.out).toBe(last[0]);
    expect(nodes.filter((n) => n.out === comp)).toHaveLength(1);
  });

  it("forvrenger ikke når mange lyder spilles samtidig", async () => {
    const s = await load();
    for (let i = 0; i < 3; i++) playAll(s);
    const peak = peakSum(contexts[0].voices);
    expect(peak).toBeGreaterThan(0.5);
    expect(peak).toBeLessThanOrEqual(s.MAX_PEAK + 1e-9);
    expect(afterChain(s, peak)).toBeLessThan(1);
  });

  it("er kraftigere enn før uten å gå over grensen", async () => {
    const s = await load();
    for (const vol of [0.03, 0.1, 0.2]) expect(afterChain(s, vol)).toBeGreaterThan(vol * 1.8);
  });

  it("legger forsinkede toner inn med lydklokken", async () => {
    vi.useFakeTimers();
    const s = await load();
    s.playSpinStop("17mai");
    expect(vi.getTimerCount()).toBe(0);
    expect(contexts[0].voices.map((v) => v.start)).toContain(0.2);
  });

  it("kobler fra nodene når stemmen er ferdig", async () => {
    const s = await load();
    s.playGoal();
    const { nodes } = contexts[0];
    nodes.forEach((n) => n.onended?.());
    const left = nodes.filter((n) => !n.disconnected).map((n) => n.kind);
    expect(left.sort()).toEqual(["comp", "destination", "gain", "gain"]);
  });

  it("gir tydeligere pip de tre siste sekundene", async () => {
    const s = await load();
    s.playCountdownTick(4);
    const [early] = contexts[0].voices.splice(0);
    contexts[0].currentTime = 5;
    s.playCountdownTick(3);
    const [late] = contexts[0].voices;
    expect(late.peak).toBeGreaterThan(early.peak);
    expect(late.freq).toBeGreaterThan(early.freq);
    expect(late.end - late.start).toBeGreaterThan(early.end - early.start);
  });

  it("styrer volum og lyd av på utgangen", async () => {
    const s = await load();
    s.playTickSound();
    const out = contexts[0].nodes.find((n) => n.out === contexts[0].destination)!;
    s.setVolume(2);
    expect(out.gain.value).toBe(s.CEILING);
    s.setMuted(true);
    expect(out.gain.value).toBe(0);
    const before = contexts[0].nodes.length;
    s.playGoal();
    expect(contexts[0].nodes).toHaveLength(before);
  });

  it.each(["suspended", "interrupted"])("gjenopptar lyden fra %s", async (state) => {
    initialState = state;
    const s = await load();
    s.unlockAudio();
    s.playTickSound();
    expect(contexts[0].voices).toHaveLength(0);
    await vi.waitFor(() => expect(contexts[0].voices).toHaveLength(1));
  });

  it("spiller ikke gamle lyder når lyden kommer i gang for sent", async () => {
    vi.useFakeTimers();
    initialState = "suspended";
    const s = await load();
    s.unlockAudio();
    let done = () => {};
    contexts[0].resume.mockImplementation(() => new Promise<void>((r) => (done = r)));
    contexts[0].state = "suspended";
    s.playGoal();
    vi.advanceTimersByTime(2000);
    done();
    await Promise.resolve();
    expect(contexts[0].voices).toHaveLength(0);
  });

  it("bruker webkitAudioContext når det er det som finnes", async () => {
    vi.stubGlobal("AudioContext", undefined);
    vi.stubGlobal("webkitAudioContext", FakeContext);
    (await load()).playTickSound();
    expect(contexts[0].voices).toHaveLength(1);
  });

  it("kaster aldri", async () => {
    vi.stubGlobal("AudioContext", undefined);
    playAll(await load());

    vi.stubGlobal("AudioContext", class { constructor() { throw new Error("ingen lydenhet"); } });
    playAll(await load());

    vi.stubGlobal("AudioContext", class extends FakeContext {
      createOscillator = () => { throw new Error("nei"); };
    });
    playAll(await load());

    initialState = "interrupted";
    vi.stubGlobal("AudioContext", class extends FakeContext {
      resume = vi.fn(async () => { throw new Error("nei"); });
    });
    playAll(await load());
    await Promise.resolve();
  });
});

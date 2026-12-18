// Sound effects of the loading screen, played in the browser with the Web Audio API.
// Most are short recorded clips in public/sounds:
//   boot-login.mp3   the LOGIN press
//   boot-charge.mp3  the rings appearing and charging up
//   boot-decode.mp3  VERIFYING scrambling into ACCESS GRANTED (lowered in pitch,
//                    darkened and trimmed to 0.5 s)
//   boot-lock.mp3    the decoding done (lowered an octave and softened)
// The typing of the password is made here: a tiny burst of noise over a faint tone.
// Every sound is meant to stay in the background, never at the centre of attention.
//
// Browsers only let a page make sound after the reader has clicked or pressed a
// key, so start() must be called from the LOGIN press. Before that, and when the
// reader has switched sound off, play() does nothing.

type Ctx = BaseAudioContext;
type Sound = (ctx: Ctx, out: AudioNode, at: number, arg?: number) => void;

const STORAGE_KEY = 'dl-sound';
const VOLUME = 0.6;

let live: AudioContext | null = null;
let liveOut: GainNode | null = null;

// Recorded clips: fetched once when the loading screen shows (prepare), then
// decoded for whichever audio context plays them. Each has its own volume.
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
const CLIPS = {
    login: { url: `${BASE}/sounds/boot-login.mp3`, gain: 0.045 },
    charge: { url: `${BASE}/sounds/boot-charge.mp3`, gain: 0.018 },
    decode: { url: `${BASE}/sounds/boot-decode.mp3`, gain: 0.11 },
    lock: { url: `${BASE}/sounds/boot-lock.mp3`, gain: 0.032 },
};
type Clip = keyof typeof CLIPS;
const files: Partial<Record<Clip, Promise<ArrayBuffer>>> = {};
let clips: Promise<Partial<Record<Clip, AudioBuffer>>> | null = null;

// Start downloading the clips; safe to call more than once
export function prepare() {
    for (const name of Object.keys(CLIPS) as Clip[]) {
        files[name] ??= fetch(CLIPS[name].url).then((r) => r.arrayBuffer());
    }
}

function decodeClips(ctx: Ctx): Promise<Partial<Record<Clip, AudioBuffer>>> {
    prepare();
    return Promise.all(
        (Object.keys(CLIPS) as Clip[]).map(async (name) => {
            try {
                // decodeAudioData takes over the buffer it is given, so pass a copy
                return [name, await ctx.decodeAudioData((await files[name]!).slice(0))] as const;
            } catch {
                return [name, undefined] as const;
            }
        }),
    ).then((pairs) => Object.fromEntries(pairs.filter(([, b]) => b)));
}

// Play a clip at `at`; if it is still being decoded, play it as soon as it is
// ready. A clip that failed to load leaves its moment silent.
function playClip(ctx: Ctx, out: AudioNode, at: number, name: Clip, ready: Partial<Record<Clip, AudioBuffer>>) {
    const buffer = ready[name];
    if (!buffer) return;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const g = ctx.createGain();
    g.gain.value = CLIPS[name].gain;
    src.connect(g).connect(out);
    src.start(Math.max(at, ctx.currentTime));
}
let readyClips: Partial<Record<Clip, AudioBuffer>> | null = null;
function clip(name: Clip): Sound {
    return (ctx, out, at) => {
        if (readyClips) playClip(ctx, out, at, name, readyClips);
        else void clips?.then((ready) => playClip(ctx, out, at, name, ready));
    };
}

// The reader's choice, kept between visits
export function soundOn(): boolean {
    try {
        return localStorage.getItem(STORAGE_KEY) !== 'off';
    } catch {
        return true;
    }
}
export function setSoundOn(on: boolean) {
    try {
        localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off');
    } catch {}
    if (live && liveOut) liveOut.gain.setTargetAtTime(on ? VOLUME : 0, live.currentTime, 0.02);
}

// Call from the LOGIN press (a user gesture)
export function start() {
    try {
        live = new AudioContext();
        liveOut = master(live);
        liveOut.gain.value = soundOn() ? VOLUME : 0;
        void live.resume();
        readyClips = null;
        clips = decodeClips(live);
        void clips.then((ready) => (readyClips = ready));
    } catch {
        live = null;
    }
}

// Close the audio once the last sound has died away
export function stop(afterMs = 1500) {
    const ctx = live;
    live = null;
    if (ctx) setTimeout(() => void ctx.close(), afterMs);
}

// Play a sound now; does nothing before start() or after stop()
export function play(name: keyof typeof sounds, arg?: number) {
    if (!live || !liveOut) return;
    sounds[name](live, liveOut, live.currentTime, arg);
}

// ---------- Building blocks ----------

// Everything goes through a gentle compressor so stacked sounds never clip
function master(ctx: Ctx): GainNode {
    const gain = ctx.createGain();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 4;
    gain.connect(comp).connect(ctx.destination);
    return gain;
}

// A tone: frequency `f` (Hz), optionally gliding to `f2`; it rises in `attack` s and is gone after `dur` s
function tone(
    ctx: Ctx, out: AudioNode, at: number,
    { f, f2 = f, dur, gain, type = 'sine', attack = 0.003, hold = 0, lowpass = 0 }:
    {
        f: number; f2?: number; dur: number; gain: number; type?: OscillatorType;
        attack?: number; hold?: number; lowpass?: number;
    },
) {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f, at);
    if (f2 !== f) osc.frequency.exponentialRampToValueAtTime(f2, at + dur);
    // Rise, stay at full volume for `hold` s, then die away
    env.gain.setValueAtTime(0.0001, at);
    env.gain.exponentialRampToValueAtTime(gain, at + attack);
    env.gain.setValueAtTime(gain, at + attack + hold);
    env.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    // An optional low-pass filter takes the harsh top off square waves
    let src: AudioNode = osc;
    if (lowpass) {
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = lowpass;
        src = osc.connect(lp);
    }
    src.connect(env).connect(out);
    osc.start(at);
    osc.stop(at + dur + 0.02);
}

// A burst of noise through a filter whose centre glides from `f` to `f2`
function noise(
    ctx: Ctx, out: AudioNode, at: number,
    { f, f2 = f, q = 1, dur, gain, filter = 'bandpass', attack = 0.003, hold = 0 }:
    {
        f: number; f2?: number; q?: number; dur: number; gain: number; filter?: BiquadFilterType;
        attack?: number; hold?: number;
    },
) {
    const length = Math.ceil(ctx.sampleRate * (dur + 0.02));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const bq = ctx.createBiquadFilter();
    bq.type = filter;
    bq.Q.value = q;
    bq.frequency.setValueAtTime(f, at);
    if (f2 !== f) bq.frequency.exponentialRampToValueAtTime(f2, at + dur);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, at);
    env.gain.exponentialRampToValueAtTime(gain, at + attack);
    env.gain.setValueAtTime(gain, at + attack + Math.max(0, hold));
    env.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    src.connect(bq).connect(env).connect(out);
    src.start(at);
}

const sounds = {
    // A password dot typed: a tiny, soft digital tap, a brief click of noise over
    // a faint, short tone; each press varies a little in pitch and loudness
    key(ctx, out, at) {
        const v = 0.9 + Math.random() * 0.2;
        const g = 0.8 + Math.random() * 0.4;
        noise(ctx, out, at, { f: 2600 * v, q: 1.2, dur: 0.012, gain: 0.018 * g, attack: 0.0008 });
        tone(ctx, out, at, { f: 1150 * v, dur: 0.02, gain: 0.0043 * g, attack: 0.001 });
    },
    // The recorded clips
    login: clip('login'),
    charge: clip('charge'),
    decode: clip('decode'),
    lock: clip('lock'),
} satisfies Record<string, Sound>;

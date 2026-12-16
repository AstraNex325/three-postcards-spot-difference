// All sound is synthesized with WebAudio oscillators: no audio files,
// no network. The context is created lazily on the first user gesture
// so browsers never block it, and every cue is a short envelope blip.

let ctx = null;
let master = null;

function ensureContext() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

/** One enveloped tone; `slideTo` bends the pitch (thuds, ticks). */
function tone(freq, { at = 0, dur = 0.18, type = 'sine', gain = 0.22, slideTo = null } = {}) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const env = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  env.gain.setValueAtTime(0.0001, t0);
  env.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  /** Warm two-note chime; rises a step with the player's streak. */
  found(streak = 0) {
    const base = 660 * Math.pow(2, Math.min(streak, 8) / 12);
    tone(base, { dur: 0.16, type: 'triangle', gain: 0.25 });
    tone(base * 1.5, { at: 0.07, dur: 0.24, type: 'triangle', gain: 0.22 });
  },
  /** Dull low thud for a wrong click. */
  miss() {
    tone(150, { dur: 0.22, type: 'sine', gain: 0.3, slideTo: 70 });
    tone(90, { dur: 0.18, type: 'square', gain: 0.06, slideTo: 55 });
  },
  /** Soft sparkle when a hint ring is cast. */
  hint() {
    tone(1180, { dur: 0.14, type: 'sine', gain: 0.14 });
    tone(1560, { at: 0.09, dur: 0.2, type: 'sine', gain: 0.12 });
  },
  /** Clock tick in the last ten seconds. */
  tick() {
    tone(980, { dur: 0.05, type: 'square', gain: 0.05 });
  },
  /** Little postcard-stamp jingle when a scene is finished. */
  levelWin() {
    [523, 659, 784, 1046].forEach((f, i) =>
      tone(f, { at: i * 0.11, dur: 0.3, type: 'triangle', gain: 0.22 }));
  },
  /** Longer flourish for finishing all three postcards. */
  finalWin() {
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) =>
      tone(f, { at: i * 0.13, dur: 0.36, type: 'triangle', gain: 0.22 }));
    tone(262, { dur: 0.9, type: 'sine', gain: 0.12 });
  },
  /** Descending sigh when the timer runs out. */
  timeUp() {
    [392, 330, 262].forEach((f, i) =>
      tone(f, { at: i * 0.16, dur: 0.3, type: 'triangle', gain: 0.18 }));
  },
};

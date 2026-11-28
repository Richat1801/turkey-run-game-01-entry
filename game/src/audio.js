// Gobble Dash — sound. Every sound is synthesised with WebAudio oscillators
// and noise, so the game ships no audio files and never touches the network.
// Sounds are created lazily on the first user gesture (browsers block audio
// before one) and every call is safe before that.

let audioCtx = null;
let muted = false;

function ctx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') void audioCtx.resume();
  return audioCtx;
}

function tone(freq, dur, type = 'square', vol = 0.12, slideTo = null, delay = 0) {
  const ac = ctx();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, vol = 0.15, lowpass = 1200) {
  const ac = ctx();
  if (!ac || muted) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = ac.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start();
}

export const SoundBank = {
  unlock() {
    ctx();
  },
  toggleMute() {
    muted = !muted;
    return muted;
  },
  isMuted() {
    return muted;
  },
  // Two quick descending gobbles — the turkey's signature.
  gobble() {
    tone(520, 0.09, 'square', 0.1, 300);
    tone(520, 0.09, 'square', 0.1, 280, 0.11);
  },
  jump() {
    tone(280, 0.16, 'sine', 0.1, 640);
  },
  slide() {
    noiseBurst(0.18, 0.07, 900);
  },
  pickup() {
    tone(880, 0.08, 'sine', 0.11);
    tone(1318, 0.14, 'sine', 0.1, null, 0.07);
  },
  feather() {
    tone(660, 0.1, 'triangle', 0.12);
    tone(990, 0.12, 'triangle', 0.12, null, 0.09);
    tone(1320, 0.18, 'triangle', 0.1, null, 0.18);
  },
  hit() {
    noiseBurst(0.22, 0.2, 700);
    tone(160, 0.25, 'sawtooth', 0.14, 60);
  },
  stumble() {
    tone(220, 0.12, 'sawtooth', 0.1, 110);
  },
  // The farmer's shout when he lunges.
  shout() {
    tone(190, 0.16, 'sawtooth', 0.13, 320);
    tone(150, 0.2, 'sawtooth', 0.11, 240, 0.12);
  },
  hide() {
    noiseBurst(0.3, 0.08, 500);
    tone(440, 0.2, 'sine', 0.07, 660);
  },
  escape() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, null, i * 0.13));
  },
  caught() {
    [392, 330, 262, 196].forEach((f, i) => tone(f, 0.28, 'sawtooth', 0.1, null, i * 0.16));
  },
};

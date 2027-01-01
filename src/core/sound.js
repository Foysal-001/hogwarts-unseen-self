import { $, toast } from './dom.js';

let context;
$('sound').onclick = async () => {
  try {
    if (!context) {
      context = new AudioContext();
      let b = context.createBuffer(1, context.sampleRate * 6, context.sampleRate),
        v = b.getChannelData(0),
        x = 0;
      for (let i = 0; i < v.length; i++) {
        x = 0.986 * x + 0.014 * (Math.random() - 0.5);
        v[i] = x * 0.48;
      }
      let node = context.createBufferSource();
      node.buffer = b;
      node.loop = true;
      let gain = context.createGain(),
        lfo = context.createOscillator(),
        amp = context.createGain();
      gain.gain.value = 0.65;
      amp.gain.value = 0.27;
      lfo.frequency.value = 0.12;
      lfo.connect(amp).connect(gain.gain);
      lfo.start();
      node.connect(gain).connect(context.destination);
      node.start();
      await context.resume();
    } else if (context.state === 'running') await context.suspend();
    else await context.resume();
    let on = context.state === 'running';
    $('sound').setAttribute('aria-pressed', on);
    $('sound').querySelector('span').textContent = 'Sound ' + (on ? 'on' : 'off');
    $('sound')
      .querySelector('path')
      .setAttribute(
        'd',
        'M2 9h4l6-5v16l-6-5H2Z ' + (on ? 'M16 8q4 4 0 8M19 5q7 7 0 14' : 'M16 9l6 6m0-6-6 6'),
      );
  } catch {
    toast('Audio is unavailable in this browser.');
  }
};
// A short filtered rush of air followed by the resonant impact of the seal.
function revealSound() {
  if (context?.state !== 'running') return;
  const ctx = context,
    start = ctx.currentTime;
  const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 2.4), ctx.sampleRate),
    data = b.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  for (let [delay, hz, peak, decay, volume] of [
    [0, 1700, 0.42, 1.48, 0.055],
    [0.43, 96, 0.035, 1.65, 0.28],
    [0.44, 4200, 0.014, 0.5, 0.043],
    [0.52, 630, 0.07, 1.78, 0.028],
  ]) {
    const n = ctx.createBufferSource(),
      f = ctx.createBiquadFilter(),
      v = ctx.createGain(),
      at = start + delay;
    n.buffer = b;
    f.type = 'bandpass';
    f.frequency.setValueAtTime(hz, at);
    f.frequency.exponentialRampToValueAtTime(hz * 0.45, at + decay);
    f.Q.value = 0.86;
    v.gain.setValueAtTime(0, at);
    v.gain.linearRampToValueAtTime(volume, at + peak);
    v.gain.exponentialRampToValueAtTime(0.00001, at + decay);
    n.connect(f).connect(v).connect(ctx.destination);
    n.start(at);
    n.stop(at + decay);
  }
}

export { context, revealSound };

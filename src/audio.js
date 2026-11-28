import { tr } from './locale.js';

// Each element has a tonal centre, a noise colour and a different breathing rate.
const timbres = {
  Sky:   { root: 110,    cutoff: 600,  swell: .075, intervals: [1,1.5,2.25] },
  Fire:  { root: 146.83, cutoff: 1900, swell: .19,  intervals: [1,1.25,1.5] },
  Earth: { root: 87.31,  cutoff: 320,  swell: .047, intervals: [1,1.5,2] },
  Air:   { root: 164.81, cutoff: 1350, swell: .10,  intervals: [1,1.5,2.5] },
  Water: { root: 98,     cutoff: 740,  swell: .062, intervals: [1,1.2,1.5] }
};
let timbre = timbres.Sky;
let context, gain, washFilter, breath, timeout, playing = false;
const pads = [];

export function setSoundscape(element) {
  timbre = timbres[element] || timbres.Sky;
  if (!context || !washFilter) return;
  const now = context.currentTime;
  washFilter.frequency.setTargetAtTime(timbre.cutoff, now, .65);
  breath.frequency.setTargetAtTime(timbre.swell, now, .45);
  pads.forEach((pad,i) => pad.frequency.setTargetAtTime(timbre.root * timbre.intervals[i], now, .42));
}

function buildSoundscape() {
  context = new AudioContext();
  gain = context.createGain();
  gain.gain.value = 0;
  gain.connect(context.destination);
  for (const [i,pan] of [-.55,0,.55].entries()) {
    const voice = context.createOscillator();
    const level = context.createGain();
    const position = context.createStereoPanner();
    voice.type = i === 1 ? 'triangle' : 'sine';
    voice.frequency.value = timbre.root * timbre.intervals[i];
    level.gain.value = [.21,.075,.065][i];
    position.pan.value = pan;
    voice.connect(level).connect(position).connect(gain);
    voice.start();
    pads.push(voice);
  }
  const noise = context.createBufferSource();
  const buffer = context.createBuffer(2,context.sampleRate * 2,context.sampleRate);
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const samples = buffer.getChannelData(channel);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  noise.buffer = buffer;
  noise.loop = true;
  washFilter = context.createBiquadFilter();
  washFilter.type = 'lowpass';
  washFilter.frequency.value = timbre.cutoff;
  const wash = context.createGain();
  wash.gain.value = .15;
  noise.connect(washFilter).connect(wash).connect(gain);
  breath = context.createOscillator();
  breath.frequency.value = timbre.swell;
  const depth = context.createGain();
  depth.gain.value = .12;
  breath.connect(depth).connect(wash.gain);
  breath.start();
  noise.start();
}

export function playStar(index) {
  if (!playing || context.state !== 'running') return;
  const now = context.currentTime;
  const scale = [2,2.25,2.5,3,3.375,4,4.5];
  const note = context.createOscillator();
  const envelope = context.createGain();
  const pan = context.createStereoPanner();
  note.frequency.value = timbre.root * scale[index % scale.length];
  pan.pan.value = (index % 5 - 2) * .28;
  envelope.gain.setValueAtTime(.0001,now);
  envelope.gain.exponentialRampToValueAtTime(.22,now + .025);
  envelope.gain.exponentialRampToValueAtTime(.0001,now + 1.8);
  note.connect(envelope).connect(pan).connect(gain);
  note.onended = () => { note.disconnect(); envelope.disconnect(); pan.disconnect(); };
  note.start(now);
  note.stop(now + 1.85);
}
export function setupAudio() {
  const button = document.querySelector('#audio');
  const volume = document.querySelector('#volume');
  const saved = localStorage.getItem('zodiac-volume');
  if (saved !== null) volume.value = saved;
  const level = () => Number(volume.value) / 100 * .3;
  volume.ariaLabel = tr('Ambient volume','Âm lượng nền');
  volume.oninput = () => {
    localStorage.setItem('zodiac-volume',volume.value);
    if (playing) gain.gain.setTargetAtTime(level(),context.currentTime,.15);
  };
  function label() {
    volume.hidden = !playing;
    button.ariaLabel = playing ? tr('Mute ambience','Tắt âm nền') : tr('Play ambience','Bật âm nền');
    button.title = button.ariaLabel;
    button.querySelector('span').textContent = playing ? tr('Sound on','Âm thanh bật') : tr('Sound off','Âm thanh tắt');
    button.setAttribute('aria-pressed',String(playing));
  }
  button.onclick = async () => {
    if (playing) {
      playing = false;
      gain.gain.setTargetAtTime(0,context.currentTime,.22);
      timeout = setTimeout(() => { if (!playing) void context.suspend(); },1000);
      label();
      return;
    }
    clearTimeout(timeout);
    try {
      if (!context) buildSoundscape();
      await context.resume();
      playing = true;
      gain.gain.setTargetAtTime(level(),context.currentTime,.35);
    } catch { playing = false; }
    label();
  };
  label();
}
window.addEventListener('pagehide',event => {
  if (event.persisted || !context) return;
  clearTimeout(timeout);
  void context.close();
});


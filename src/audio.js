import { tr } from './locale.js';
let context, gain, voices, playing = false, timeout;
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
      if (!context) {
        context = new AudioContext();
        gain = context.createGain();
        gain.gain.value = 0;
        gain.connect(context.destination);
        voices = [55,82.41,110.3,164.62].map((frequency,index)=>{
          const oscillator = context.createOscillator();
          const level = context.createGain();
          oscillator.frequency.value = frequency;
          level.gain.value = .6/(index+2);
          oscillator.connect(level).connect(gain);
          oscillator.start();
          return oscillator;
        });
      }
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
  for (const voice of voices) voice.stop();
  void context.close();
});


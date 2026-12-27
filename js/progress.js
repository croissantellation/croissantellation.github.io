const Progress = (() => {
  const KEY = "croissantellation-progress";
  const TOTAL = 14;
  let memory = 0;
  const count = () => {
    try {
      const saved = Number(localStorage.getItem(KEY));
      return Number.isInteger(saved) && saved >= 0 && saved <= TOTAL ? saved : 0;
    } catch {
      return memory;
    }
  };
  const save = value => {
    memory = value;
    try { localStorage.setItem(KEY, value); } catch {}
  };
  return {
    count,
    isUnlocked: n => Number.isInteger(n) && n >= 1 && n <= TOTAL && n <= count() + 1,
    complete(n) { if (this.isUnlocked(n)) save(Math.max(count(), n)); },
    finaleAvailable: () => count() === TOTAL,
    reset: () => save(0)
  };
})();

const Sound = (() => {
  let audio;
  function play(notes, gap = .09) {
    try {
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      audio.resume();
      notes.forEach((frequency, i) => {
        const start = audio.currentTime + i * gap;
        const tone = audio.createOscillator();
        const volume = audio.createGain();
        tone.frequency.value = frequency;
        volume.gain.setValueAtTime(.12, start);
        volume.gain.exponentialRampToValueAtTime(.001, start + .7);
        tone.connect(volume).connect(audio.destination);
        tone.start(start);
        tone.stop(start + .7);
      });
    } catch {}
  }
  return {
    open: () => play([660, 990, 1320], .07),
    locked: () => play([180, 140]),
    ready: () => play([784, 1175]),
    complete: () => play([523, 659, 784, 1047, 1319]),
    finale: () => play([392, 523, 659, 784, 1047, 1319, 1568, 2093], .18)
  };
})();

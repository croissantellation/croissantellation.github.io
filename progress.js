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

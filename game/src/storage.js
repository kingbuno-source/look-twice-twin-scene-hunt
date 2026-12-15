// Progress that survives a reload: stars per scene, unlocked scenes and the
// best total score. Wrapped in try/catch because some hosts block storage;
// the game must still play perfectly with nowhere to save.

const KEY = 'look-twice-twin-scene-hunt-v1';

export function loadProgress(sceneCount) {
  const fallback = { stars: Array(sceneCount).fill(0), unlocked: 1, bestTotal: 0, sound: true };
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return fallback;
    const data = JSON.parse(raw);
    if (!Array.isArray(data.stars)) return fallback;
    return {
      stars: Array.from({ length: sceneCount }, (_, i) => data.stars[i] || 0),
      unlocked: Math.min(sceneCount, Math.max(1, data.unlocked || 1)),
      bestTotal: data.bestTotal || 0,
      sound: data.sound !== false,
    };
  } catch (err) {
    return fallback;
  }
}

export function saveProgress(progress) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(progress));
  } catch (err) {
    // Storage unavailable: progress simply lives for this session.
  }
}

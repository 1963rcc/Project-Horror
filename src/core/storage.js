// Tiny wrapper around localStorage that never throws (private mode etc.).
const PREFIX = 'keepquiet.';

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage unavailable: setting just won't persist */
  }
}

export function isLevelComplete(n) {
  return !!load('completed', {})[n];
}

export function markLevelComplete(n) {
  const done = load('completed', {});
  done[n] = true;
  save('completed', done);
}

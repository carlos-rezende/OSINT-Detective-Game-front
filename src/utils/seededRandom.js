/**
 * Mulberry32 - PRNG determinístico para simulação reproduzível
 * Mesmo seed = mesma sequência
 */
export function createSeededRandom(seed) {
  let s = typeof seed === 'string' ? hashString(seed) : Math.floor(Number(seed) || 0);
  return function () {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

export function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

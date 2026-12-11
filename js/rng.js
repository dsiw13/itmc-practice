/* Seeded RNG + small math helpers (global namespace so the portal also works from file://) */
(function (g) {
  const ITMC = (g.ITMC = g.ITMC || {});
  ITMC.rng = function (seed) {
    let a = seed >>> 0;
    function next() {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    return {
      next,
      int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
      pick: (arr) => arr[Math.floor(next() * arr.length)],
      chance: (p) => next() < p,
      shuffle(arr) {
        const b = arr.slice();
        for (let i = b.length - 1; i > 0; i--) {
          const j = Math.floor(next() * (i + 1));
          [b[i], b[j]] = [b[j], b[i]];
        }
        return b;
      },
    };
  };
  ITMC.math = {
    gcd: (a, b) => (b ? ITMC.math.gcd(b, a % b) : a),
    lcm: (a, b) => (a / ITMC.math.gcd(a, b)) * b,
    C(n, k) { let x = 1; for (let i = 1; i <= k; i++) x = (x * (n - k + i)) / i; return Math.round(x); },
    digits: (n) => String(n).split('').map(Number),
    perms(arr) {
      if (arr.length <= 1) return [arr.slice()];
      const out = [];
      arr.forEach((x, i) => {
        const rest = arr.slice(0, i).concat(arr.slice(i + 1));
        ITMC.math.perms(rest).forEach((p) => out.push([x].concat(p)));
      });
      return out;
    },
    ord(n) { const s = ['th', 'st', 'nd', 'rd']; const v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); },
    frac(n, d) { const g = ITMC.math.gcd(n, d); return n / g + '/' + d / g; },
  };
})(globalThis);

/* Question generators. Every answer is computed (or brute-forced), never typed by hand.
   gen.fn(r, lv) -> { text, ans, explain, svg?, distract?, hint? }   lv = difficulty 1..3
   gen.fillOk === false  -> answer is not a plain number, so it is only used as multiple choice. */
(function (g) {
  const ITMC = (g.ITMC = g.ITMC || {});
  const { gcd, lcm, C, digits, perms, ord, frac } = ITMC.math;

  ITMC.TOPICS = [
    { id: 1, name: 'Arithmetic & calculation', en: 'Quick calculation and operations', icon: '🧮' },
    { id: 2, name: 'Digits & place value', en: 'Building and counting numbers', icon: '🔢' },
    { id: 3, name: 'Sequences & patterns', en: 'Terms, sums and repeating patterns', icon: '📈' },
    { id: 4, name: 'Divisibility, factors & multiples', en: 'Divisibility', icon: '➗' },
    { id: 5, name: 'Word problems', en: 'Word problems', icon: '📝' },
    { id: 6, name: 'Geometry', en: 'Perimeter, area, solids', icon: '📐' },
    { id: 7, name: 'Counting & combinatorics', en: 'Counting figures and arrangements', icon: '🔷' },
    { id: 8, name: 'Logic & reasoning', en: 'Truth-tellers, worst case, games', icon: '🧩' },
    { id: 9, name: 'Time & measurement', en: 'Calendar, clock, units', icon: '⏰' },
    { id: 10, name: 'Data & probability', en: 'Charts, averages, chance', icon: '📊' },
    { id: 11, name: 'Bonus (20-point) problems', en: 'Multi-step challenge questions', icon: '⭐' },
  ];

  const NAMES = ['Ann', 'Ben', 'Cara', 'Dan', 'Eva', 'Finn', 'Gus', 'Hana', 'Ivy', 'Jack', 'Kim', 'Leo', 'Mia', 'Nam', 'Lan', 'Minh', 'Linh', 'Bao'];
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const distinct = (n) => new Set(String(n)).size === String(n).length;
  const dsum = (n) => sum(digits(n));

  /* ---------- SVG helpers ---------- */
  function gridSvg(m, n) {
    const s = 30, W = n * s + 4, H = m * s + 4;
    let d = '';
    for (let i = 0; i <= m; i++) d += `<line x1="2" y1="${2 + i * s}" x2="${2 + n * s}" y2="${2 + i * s}"/>`;
    for (let j = 0; j <= n; j++) d += `<line x1="${2 + j * s}" y1="2" x2="${2 + j * s}" y2="${2 + m * s}"/>`;
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" stroke="#334" stroke-width="2" fill="none">${d}</svg>`;
  }
  function fanSvg(n) {
    const W = 230, ax = 115, ay = 8, by = 90, x0 = 15, x1 = 215;
    let d = `<line x1="${x0}" y1="${by}" x2="${x1}" y2="${by}"/>`;
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      d += `<line x1="${ax}" y1="${ay}" x2="${x}" y2="${by}"/>`;
    }
    return `<svg viewBox="0 0 ${W} 100" width="${W}" height="100" stroke="#334" stroke-width="2" fill="none">${d}</svg>`;
  }
  function barSvg(cats, vals, unit) {
    const W = 380, H = 220, L = 36, B = 30, T = 16;
    const max = Math.max(...vals);
    const step = max > 20 ? 5 : 2;
    const top = Math.ceil(max / step) * step;
    const sy = (v) => H - B - ((H - B - T) * v) / top;
    let d = '';
    for (let v = 0; v <= top; v += step) {
      d += `<line x1="${L}" x2="${W - 8}" y1="${sy(v)}" y2="${sy(v)}" stroke="#d8dbe6"/><text x="${L - 6}" y="${sy(v) + 4}" text-anchor="end" font-size="11" fill="#556">${v}</text>`;
    }
    const bw = (W - L - 20) / cats.length;
    cats.forEach((c, i) => {
      const x = L + 10 + i * bw + bw * 0.15, w = bw * 0.7;
      d += `<rect x="${x}" y="${sy(vals[i])}" width="${w}" height="${H - B - sy(vals[i])}" fill="#6c8cff"/>`;
      d += `<text x="${x + w / 2}" y="${H - B + 16}" text-anchor="middle" font-size="12" fill="#223">${c}</text>`;
    });
    d += `<text x="4" y="10" font-size="11" fill="#556">${unit}</text>`;
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${d}</svg>`;
  }

  const G = (ITMC.GENS = []);
  const add = (id, topic, fn, extra) => G.push(Object.assign({ id, topic, fn }, extra || {}));

  /* =================== 1. Arithmetic & calculation =================== */
  add('1a', 1, (r, lv) => {
    const n = Math.min(5, lv + 2), rep = r.chance(0.5);
    const terms = [];
    for (let k = 1; k <= n; k++) terms.push(Number((rep ? '9' : '1').repeat(k)));
    const s = sum(terms);
    return {
      text: `Calculate: ${terms.join(' + ')}`,
      ans: s,
      explain: rep
        ? `Each number is 10, 100, 1000… minus 1. The round numbers add up to ${s + n}; subtract ${n} → ${s}.`
        : `Add column by column: the units column has ${n} ones, the tens column has ${n - 1}, and so on → ${s}.`,
    };
  });
  add('1b', 1, (r, lv) => {
    const ops = [
      { t: 'a × b + a', f: (a, b) => a * b + a },
      { t: '2 × a + b', f: (a, b) => 2 * a + b },
      { t: 'a × b − b', f: (a, b) => a * b - b },
      { t: 'a × a + b', f: (a, b) => a * a + b },
      { t: '(a + b) × 2 − a', f: (a, b) => (a + b) * 2 - a },
    ];
    const op = r.pick(ops), a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9);
    const x = op.f(a, b);
    if (lv < 2) return { text: `Define a ★ b = ${op.t}. What is ${a} ★ ${b}?`, ans: x, explain: `Thay a = ${a}, b = ${b}: ${op.t} = ${x}.` };
    const y = op.f(x, c);
    return {
      text: `Define a ★ b = ${op.t}. What is (${a} ★ ${b}) ★ ${c}?`, ans: y,
      explain: `Work inside the brackets first: ${a} ★ ${b} = ${x}. Then ${x} ★ ${c} = ${y}.`,
    };
  });
  add('1c', 1, (r, lv) => {
    if (lv <= 1) {
      const [p, q] = r.pick([[25, 4], [125, 8], [5, 2]]), m = r.int(11, 99);
      return { text: `Calculate: ${p} × ${m} × ${q}`, ans: p * q * m, explain: `Group ${p} × ${q} = ${p * q} first, then multiply by ${m} → ${p * q * m}.` };
    }
    if (lv === 2) {
      const k = r.int(12, 59);
      return { text: `Calculate: 99 × ${k}`, ans: 99 * k, explain: `99 × ${k} = 100 × ${k} − ${k} = ${100 * k} − ${k} = ${99 * k}.` };
    }
    const x = r.int(101, 999), a = r.int(11, 89);
    return { text: `Calculate: ${x} × ${a} + ${x} × ${100 - a}`, ans: x * 100, explain: `Take ${x} out as a common factor: ${x} × (${a} + ${100 - a}) = ${x} × 100 = ${x * 100}.` };
  });
  add('1d', 1, (r, lv) => {
    const N = r.int(1000, lv * 30000 + 5000), d = r.int(2, 9), q = Math.floor(N / d);
    return { text: `How many digits does the quotient of ${N} ÷ ${d} have? (Ignore the remainder.)`, ans: String(q).length, explain: `${N} ÷ ${d} ≈ ${q}, and ${q} has ${String(q).length} digits.` };
  });
  add('1e', 1, (r, lv) => {
    let N, d, m;
    do { N = r.int(1000, 9999 * lv); d = r.int(6, 8 + lv * 4); m = N % d; } while (m === 0);
    return { text: `What is the remainder when ${N} is divided by ${d}?`, ans: m, explain: `${N} = ${Math.floor(N / d)} × ${d} + ${m}. The remainder is always smaller than the divisor.` };
  });

  /* =================== 2. Digits & place value =================== */
  add('2a', 2, (r, lv) => {
    const k = Math.min(4, lv + 1), lo = Math.pow(10, k - 1), hi = Math.pow(10, k) - 1;
    for (let tries = 0; tries < 60; tries++) {
      const S = r.int(5, 5 + 3 * (k - 1));
      const preds = [
        { t: 'all of its digits are different and it is divisible by 5', f: (n) => distinct(n) && n % 5 === 0 },
        { t: 'all of its digits are different and it is even', f: (n) => distinct(n) && n % 2 === 0 },
        { t: `the sum of its digits is ${S}`, f: (n) => dsum(n) === S },
        { t: 'its digits strictly increase from left to right', f: (n) => { const d = digits(n); return d.every((x, i) => i === 0 || x > d[i - 1]); } },
        { t: 'it contains at least one digit 7', f: (n) => String(n).includes('7') },
        { t: 'its first digit is greater than its last digit', f: (n) => { const d = digits(n); return d[0] > d[d.length - 1]; } },
      ];
      const p = r.pick(preds);
      let c = 0;
      for (let n = lo; n <= hi; n++) if (p.f(n)) c++;
      if (c >= 3 && c <= 450) return { text: `How many ${k}-digit numbers are there such that ${p.t}?`, ans: c, explain: `List the numbers systematically, starting from the leading digit, and count them (or use the multiplication rule). Answer: ${c}.` };
    }
    return { text: 'How many 2-digit numbers have all digits different?', ans: 81, explain: 'The tens digit has 9 choices (1–9) and the units digit has 9 choices (any digit except the tens digit): 9 × 9 = 81.' };
  });
  add('2b', 2, (r, lv) => {
    const dg = (N) => { let t = 0; for (let i = 1; i <= N; i++) t += String(i).length; return t; };
    if (lv >= 3) {
      const N = r.int(100, 400), D = dg(N);
      return { text: `A book's pages are numbered 1, 2, 3, … and exactly ${D} digits are used in total. How many pages does the book have?`, ans: N, explain: `Pages 1–9 use 9 digits and pages 10–99 use 180. The remaining ${D - 189} digits ÷ 3 = ${(D - 189) / 3} three-digit pages → ${99 + (D - 189) / 3} pages.` };
    }
    const N = lv === 1 ? r.int(20, 99) : r.int(100, 300), D = dg(N);
    return { text: `A book has ${N} pages numbered 1, 2, 3, … How many digits are used to number all the pages?`, ans: D, explain: N < 100 ? `Pages 1–9: 9 digits. Pages 10–${N}: ${N - 9} pages × 2 = ${(N - 9) * 2}. Total ${D}.` : `Pages 1–9: 9; pages 10–99: 90 × 2 = 180; pages 100–${N}: ${N - 99} × 3 = ${(N - 99) * 3}. Total ${D}.` };
  });
  add('2c', 2, (r, lv) => {
    const N = r.int(30, 100 + lv * 100), d = r.int(1, 9);
    let c = 0;
    for (let i = 1; i <= N; i++) c += String(i).split(String(d)).length - 1;
    return { text: `How many times is the digit ${d} written when we write all the whole numbers from 1 to ${N}?`, ans: c, explain: `Count the units, tens and hundreds places separately where the digit ${d} appears, then add → ${c}.` };
  });
  add('2d', 2, (r, lv) => {
    if (lv <= 1) {
      const m = r.int(1, 6), k = 9 * m;
      return { text: `A two-digit number is increased by ${k} when its two digits are swapped. How many such numbers are there?`, ans: 9 - m, explain: `ba − ab = 9 × (b − a) = ${k}, so b − a = ${m}. The tens digit a can be 1 to ${9 - m} → ${9 - m} numbers.` };
    }
    const m = r.int(1, 5), k = 99 * m;
    let c = 0;
    for (let n = 100; n <= 999; n++) { const rv = Number(String(n).split('').reverse().join('')); if (rv - n === k) c++; }
    return { text: `A three-digit number becomes ${k} larger when its digits are written in reverse order (e.g. 123 → 321). How many such numbers are there?`, ans: c, explain: `cba − abc = 99 × (c − a) = ${k} → c − a = ${m}. There are ${9 - m} choices for (a, c) and 10 for the middle digit → ${c} numbers.` };
  });
  add('2e', 2, (r) => {
    const ks = [6, 7, 9];
    const k = r.pick(ks);
    let ans = 0;
    for (let n = 10; n <= 99; n++) { const a = Math.floor(n / 10), b = n % 10; if (100 * a + b === k * n) ans = n; }
    return { text: `Writing a 0 between the two digits of a two-digit number makes a three-digit number (for example 47 → 407). The new number is exactly ${k} times the original. Find the original number.`, ans, explain: `Call the number ab: 100a + b = ${k} × (10a + b). Testing digits gives ab = ${ans}: ${100 * Math.floor(ans / 10) + (ans % 10)} = ${k} × ${ans}.` };
  }, { minLv: 2 });

  /* =================== 3. Sequences & patterns =================== */
  add('3a', 3, (r, lv) => {
    const a = r.int(2, 20), d = r.int(2, 9), k = r.int(10, 20 + lv * 15);
    return { text: `Look at the sequence ${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d}, … What is the ${ord(k)} term?`, ans: a + (k - 1) * d, explain: `nth term = first term + (n − 1) × common difference = ${a} + ${k - 1} × ${d} = ${a + (k - 1) * d}.` };
  });
  add('3b', 3, (r, lv) => {
    const a = r.int(1, 12), d = r.int(2, 8), n = r.int(15, 20 * lv + 15);
    return { text: `How many numbers are in the list ${a}, ${a + d}, ${a + 2 * d}, …, ${a + (n - 1) * d}?`, ans: n, explain: `Number of terms = (last − first) ÷ common difference + 1 = ${(n - 1) * d} ÷ ${d} + 1 = ${n}.` };
  });
  add('3c', 3, (r, lv) => {
    const a = r.int(1, 9), d = r.int(1, 6), n = r.int(8, 12 + lv * 8);
    const last = a + (n - 1) * d;
    return { text: `Find the sum: ${a} + ${a + d} + ${a + 2 * d} + … + ${last}`, ans: (n * (a + last)) / 2, explain: `There are ${n} terms. Sum = (first + last) × number of terms ÷ 2 = (${a} + ${last}) × ${n} ÷ 2 = ${(n * (a + last)) / 2}.` };
  });
  add('3d', 3, (r) => {
    for (let t = 0; t < 100; t++) {
      const a1 = r.int(1, 9), d1 = r.int(3, 9), a2 = r.int(1, 9), d2 = r.int(2, 9);
      if (d1 === d2) continue;
      let ans = null;
      for (let i = 0; i < 100; i++) { const x = a1 + i * d1; if (x >= a2 && (x - a2) % d2 === 0) { ans = x; break; } }
      if (ans !== null && ans > Math.max(a1, a2) + 10) {
        return {
          text: `Two lists are written: List A: ${[0, 1, 2, 3].map((i) => a1 + i * d1).join(', ')}, …  and List B: ${[0, 1, 2, 3].map((i) => a2 + i * d2).join(', ')}, …  What is the first number that appears in both lists?`,
          ans, explain: `Keep writing both lists until the first number that appears in both: ${ans}.`,
        };
      }
    }
    return { text: 'What is the first number in both 2, 5, 8, 11, … and 3, 7, 11, 15, …?', ans: 11, explain: 'List both sequences: 11 appears in both.' };
  }, { minLv: 2 });
  add('3e', 3, (r, lv) => {
    const cols = ['red', 'blue', 'green', 'yellow'];
    const L = r.int(3, 3 + lv);
    let p;
    do { p = Array.from({ length: L }, () => r.pick(cols)); } while (new Set(p).size < 2);
    const k = r.int(40, 60 + lv * 60), ans = p[(k - 1) % L];
    return { text: `Beads are threaded in a repeating pattern: ${p.concat(p).join(', ')}, … What colour is the ${ord(k)} bead?`, ans, distract: cols.filter((c) => c !== ans), explain: `The pattern repeats every ${L} beads. ${k} divided by ${L} leaves remainder ${k % L}${k % L === 0 ? ' (the last bead of a cycle)' : ''}, so it is bead number ${((k - 1) % L) + 1} of the cycle: ${ans}.` };
  }, { fillOk: false });
  add('3f', 3, (r, lv) => {
    const n = r.int(4, 3 + lv * 2 > 7 ? 7 : 3 + lv * 2), den = Math.pow(2, n);
    const t = []; for (let k = 1; k <= n; k++) t.push(`1/${Math.pow(2, k)}`);
    return { text: `Find the sum: ${t.slice(0, 3).join(' + ')} + … + 1/${den}`, ans: `${den - 1}/${den}`, distract: [`${den - 2}/${den}`, `${den + 1}/${den}`, `${den - 1}/${den / 2}`], explain: `Only 1/${den} is missing to reach 1 (halving again and again): sum = 1 − 1/${den} = ${den - 1}/${den}.` };
  }, { fillOk: false, minLv: 2 });

  /* =================== 4. Divisibility, factors & multiples =================== */
  add('4a', 4, (r) => {
    for (let t = 0; t < 100; t++) {
      const a = r.int(3, 9), b = r.int(3, 9);
      if (a === b) continue;
      const r1 = r.int(1, a - 1), r2 = r.int(1, b - 1);
      let ans = null;
      for (let N = 1; N <= lcm(a, b) + 20; N++) if (N % a === r1 && N % b === r2) { ans = N; break; }
      if (ans !== null && ans > 9) return { text: `What is the smallest whole number that leaves remainder ${r1} when divided by ${a} and remainder ${r2} when divided by ${b}?`, ans, explain: `List numbers that leave remainder ${r1} when divided by ${a}: ${[0, 1, 2, 3, 4].map((i) => r1 + i * a).join(', ')}… then pick the first one that leaves remainder ${r2} when divided by ${b}: ${ans}.` };
    }
    return { text: 'What is the smallest number that leaves remainder 2 when divided by 3 and remainder 3 when divided by 4?', ans: 11, explain: 'The smallest such number is 11.' };
  });
  add('4b', 4, (r, lv) => {
    for (let t = 0; t < 100; t++) {
      const d = r.pick([3, 9, 6]);
      const len = lv > 1 ? 5 : 4;
      const ds = Array.from({ length: len }, () => r.int(0, 9));
      ds[0] = r.int(1, 9);
      const blank = r.int(1, d === 6 ? len - 2 : len - 1);
      const ok = [];
      for (let x = 0; x <= 9; x++) { const c = ds.slice(); c[blank] = x; const n = Number(c.join('')); if (n % d === 0) ok.push(x); }
      if (ok.length >= 1) {
        const shown = ds.map((x, i) => (i === blank ? '□' : x)).join('');
        return { text: `The ${len}-digit number ${shown} is divisible by ${d}. What is the sum of all possible digits that □ can be?`, ans: sum(ok), explain: `Use the divisibility rule for ${d === 6 ? '6 (even and the digit sum divisible by 3)' : d}. The digits that work: ${ok.join(', ')} → sum ${sum(ok)}.` };
      }
    }
    return { text: 'The number 5□2 is divisible by 9. What is □?', ans: 2, explain: '5 + □ + 2 must be divisible by 9 → □ = 2.' };
  });
  add('4c', 4, (r, lv) => {
    const d = r.int(3, 6 + lv * 3), a = r.int(10, 200), b = a + r.int(100, 300 * lv + 300);
    return { text: `How many multiples of ${d} are there from ${a} to ${b} (inclusive)?`, ans: Math.floor(b / d) - Math.floor((a - 1) / d), explain: `The whole number part of ${b} ÷ ${d} is ${Math.floor(b / d)}; of ${a - 1} ÷ ${d} is ${Math.floor((a - 1) / d)}. Difference = ${Math.floor(b / d) - Math.floor((a - 1) / d)}.` };
  });
  add('4d', 4, (r) => {
    const N = r.pick([24, 36, 48, 60, 72, 84, 90, 96, 120, 180, 200, 240]);
    const dv = []; for (let i = 1; i <= N; i++) if (N % i === 0) dv.push(i);
    const k = r.int(4, dv.length - 1);
    return { text: `List all divisors of ${N} in increasing order. What is the ${ord(k)} divisor?`, ans: dv[k - 1], explain: `The divisors of ${N}: ${dv.join(', ')}. The ${ord(k)} divisor is ${dv[k - 1]}.` };
  });
  add('4e', 4, (r) => {
    const d = r.int(5, 12), q = r.int(10, 40);
    return { text: `A number is divided by ${d}. The quotient is ${q} and the remainder is as large as possible. What is the number?`, ans: q * d + d - 1, explain: `The largest possible remainder is ${d} − 1 = ${d - 1}. The number = ${q} × ${d} + ${d - 1} = ${q * d + d - 1}.` };
  });
  add('4f', 4, (r) => {
    const [a, b] = r.pick([[4, 6], [6, 8], [10, 15], [12, 18], [9, 12], [8, 12], [15, 20], [14, 21]]);
    return { text: `Bell A rings every ${a} minutes and bell B rings every ${b} minutes. They ring together at 8:00. After how many minutes will they next ring together?`, ans: lcm(a, b), explain: `Find the lowest common multiple (LCM) of ${a} and ${b}: LCM = ${lcm(a, b)}.` };
  });

  /* =================== 5. Word problems =================== */
  add('5a', 5, (r, lv) => {
    const [n1, n2] = r.shuffle(NAMES).slice(0, 2), D = r.int(2, 12) * 2, S = r.int(10, 20 * lv + 20) * 2 + D;
    return { text: `${n1} and ${n2} have ${S} stickers altogether. ${n1} has ${D} more stickers than ${n2}. How many stickers does ${n1} have?`, ans: (S + D) / 2, explain: `Larger number = (sum + difference) ÷ 2 = (${S} + ${D}) ÷ 2 = ${(S + D) / 2}.` };
  });
  add('5b', 5, (r, lv) => {
    const a = r.int(2, 5), b = r.int(a + 1, 7), k = r.int(3, 10 + lv * 5), T = (a + b) * k;
    return { text: `A bag has ${T} marbles. The ratio of red marbles to blue marbles is ${a} : ${b}. How many blue marbles are there?`, ans: b * k, explain: `Total parts = ${a} + ${b} = ${a + b}. One part = ${T} ÷ ${a + b} = ${k}. Blue marbles = ${b} × ${k} = ${b * k}.` };
  });
  add('5c', 5, (r, lv) => {
    for (let t = 0; t < 100; t++) {
      const n = r.int(3, 6), m = r.int(10, 30), m2 = m + r.int(2, 6);
      const x = (n + 1) * m2 - n * m;
      if (x > 0) return { text: `The average of ${n} numbers is ${m}. What number must be added to the list so that the average of all ${n + 1} numbers becomes ${m2}?`, ans: x, explain: `Original total = ${n} × ${m} = ${n * m}. New total = ${n + 1} × ${m2} = ${(n + 1) * m2}. Number to add = ${(n + 1) * m2} − ${n * m} = ${x}.` };
    }
    return { text: 'The average of 3 numbers is 10. What is their sum?', ans: 30, explain: '3 × 10 = 30.' };
  });
  add('5d', 5, (r, lv) => {
    if (lv <= 1) {
      const k = r.int(3, 6), s = r.int(5, 12), S = s * (k + 1);
      return { text: `A father is ${k} times as old as his son. Together they are ${S} years old. How old is the father?`, ans: k * s, explain: `Son = 1 unit, father = ${k} units, together ${k + 1} units = ${S} → 1 unit = ${s}. Father = ${k} × ${s} = ${k * s}.` };
    }
    for (let t = 0; t < 100; t++) {
      const k = r.int(2, 4), s = r.int(4, 12), x = r.int(2, 15), f = k * (s + x) - x;
      if (f > s + 15 && f < 60) return { text: `A father is ${f} years old and his son is ${s}. In how many years will the father be exactly ${k} times as old as his son?`, ans: x, explain: `The age difference never changes: ${f} − ${s} = ${f - s}. When the father is ${k} times as old, the difference equals ${k - 1} units, so the son is ${(f - s) / (k - 1)}. That is ${(f - s) / (k - 1)} − ${s} = ${x} years from now.` };
    }
    return { text: 'In 5 years, how old will a 10-year-old be?', ans: 15, explain: '10 + 5 = 15.' };
  });
  add('5e', 5, (r) => {
    const pairs = [[12, 6], [10, 15], [20, 30], [6, 3], [12, 4], [24, 8], [30, 20], [18, 9], [10, 40], [15, 10]];
    const [a, b] = r.pick(pairs.filter(([x, y]) => (x * y) % (x + y) === 0));
    const w = r.pick(['paint a fence', 'dig a ditch', 'fill a pool', 'build a wall']);
    return { text: `Alone, Tom can ${w} in ${a} days and Sue can do it in ${b} days. How many days will it take them if they work together?`, ans: (a * b) / (a + b), explain: `Each day Tom does 1/${a} and Sue does 1/${b}. Together: 1/${a} + 1/${b} = ${a + b}/${a * b} of the job per day → ${(a * b) / (a + b)} days.` };
  });
  add('5f', 5, (r, lv) => {
    const s = r.int(2, 8), n = r.int(5, 20), L = s * n;
    const v = r.int(1, lv >= 3 ? 3 : 2);
    if (v === 1) return { text: `Trees are planted along a straight road ${L} m long, ${s} m apart, with a tree at both ends of the road. How many trees are planted?`, ans: n + 1, explain: `There are ${L} ÷ ${s} = ${n} gaps. A tree stands at both ends, so trees = ${n} + 1 = ${n + 1}.` };
    if (v === 2) return { text: `Trees are planted on both sides of a straight road ${L} m long, ${s} m apart, with a tree at both ends of each side. How many trees are planted in total?`, ans: 2 * (n + 1), explain: `Each side has ${L} ÷ ${s} + 1 = ${n + 1} trees (both ends planted). Two sides: 2 × ${n + 1} = ${2 * (n + 1)}.` };
    return { text: `Lamps are placed around a circular track ${L} m long, ${s} m apart. How many lamps are needed?`, ans: n, explain: `Closed loop: the number of lamps equals the number of gaps = ${L} ÷ ${s} = ${n}.` };
  });
  add('5g', 5, (r) => {
    const v1 = r.int(30, 60), v2 = r.int(30, 60), t = r.int(2, 6), D = (v1 + v2) * t;
    return { text: `Two cars leave towns ${D} km apart at the same time and drive towards each other. Their speeds are ${v1} km/h and ${v2} km/h. After how many hours do they meet?`, ans: t, explain: `Each hour the cars get ${v1} + ${v2} = ${v1 + v2} km closer. Time = ${D} ÷ ${v1 + v2} = ${t} hours.` };
  });
  add('5h', 5, (r, lv) => {
    for (let t = 0; t < 200; t++) {
      const a = r.int(2, 5), b = r.int(2, 5), M = r.int(6, 40) * 6;
      if (M % a) continue;
      const R1 = M - M / a;
      if (R1 % b) continue;
      const left = R1 - R1 / b;
      return { text: `Lan spent 1/${a} of her money on a book, then 1/${b} of the money that was left on lunch. She has ${left} thousand dong left. How many thousand dong did she have at first?`, ans: M, explain: `After the book, ${a - 1}/${a} of the money is left. After lunch, ${b - 1}/${b} of that is left. Work backwards: ${left} ÷ ${b - 1} × ${b} = ${R1}; ${R1} ÷ ${a - 1} × ${a} = ${M}.` };
    }
    return { text: 'Lan has 12 thousand dong and spends half. How much is left?', ans: 6, explain: '12 ÷ 2 = 6.' };
  }, { minLv: 2 });
  add('5i', 5, (r) => {
    const p = r.int(4, 15), n = r.int(3, 9), B = (Math.ceil((p * n) / 10) + r.int(0, 2)) * 10, C0 = B - p * n;
    return { text: `Tickets cost ${p} thousand dong each. Minh pays with ${B} thousand dong and gets ${C0} thousand dong change. How many tickets did he buy?`, ans: n, explain: `Cost of tickets = ${B} − ${C0} = ${p * n}. Number of tickets = ${p * n} ÷ ${p} = ${n}.` };
  });

  /* =================== 6. Geometry =================== */
  add('6a', 6, (r, lv) => {
    const l = r.int(5, 12 + lv * 3), w = r.int(2, l - 1), P = 2 * (l + w);
    return { text: `A rectangle has perimeter ${P} cm and length ${l} cm. What is its area in cm²?`, ans: l * w, explain: `Half the perimeter = ${P / 2}, so the width = ${P / 2} − ${l} = ${w}. Area = ${l} × ${w} = ${l * w}.` };
  });
  add('6b', 6, (r, lv) => {
    const s = r.int(3, 10 + lv * 4);
    if (r.chance(0.5)) return { text: `A square has perimeter ${4 * s} cm. What is its area in cm²?`, ans: s * s, explain: `Side = ${4 * s} ÷ 4 = ${s}. Area = ${s} × ${s} = ${s * s}.` };
    return { text: `A square has area ${s * s} cm². What is its perimeter in cm?`, ans: 4 * s, explain: `side × side = ${s * s}, so the side = ${s}. Perimeter = 4 × ${s} = ${4 * s}.` };
  });
  add('6c', 6, (r, lv) => {
    const A = r.pick([24, 36, 48, 60, 72, 80, 90, 96, 120, 144]), mn = r.chance(0.5);
    let best = null;
    for (let w = 1; w * w <= A; w++) if (A % w === 0) { const P = 2 * (w + A / w); if (best === null || (mn ? P < best : P > best)) best = P; }
    return { text: `A rectangle has area ${A} cm² and its side lengths are whole numbers of cm. What is the ${mn ? 'smallest' : 'largest'} possible perimeter in cm?`, ans: best, explain: `List the pairs of sides whose product is ${A}. The perimeter is ${mn ? 'smallest when the two sides are as close as possible' : 'largest when the sides are as different as possible (1 and ' + A + ')'} → ${best} cm.` };
  });
  add('6d', 6, (r) => {
    const a = r.int(5, 12), b = r.int(3, a - 1), o = r.int(2, b * b - 1);
    return { text: `Two squares with sides ${a} cm and ${b} cm overlap. The overlapping region has area ${o} cm². What is the total area covered by the two squares in cm²?`, ans: a * a + b * b - o, explain: `Area covered = ${a * a} + ${b * b} − overlap ${o} = ${a * a + b * b - o} (the overlap was counted twice).` };
  }, { minLv: 2 });
  add('6e', 6, (r, lv) => {
    const n = r.int(3, 4 + lv), k = r.pick([0, 1, 2, 3]);
    const val = [Math.pow(n - 2, 3), 6 * (n - 2) * (n - 2), 12 * (n - 2), 8][k];
    return { text: `A ${n} × ${n} × ${n} cube is built from small unit cubes. Its whole outside surface is painted, then it is taken apart. How many small cubes have exactly ${k} painted face${k === 1 ? '' : 's'}?`, ans: val, explain: [`No painted face: the cubes inside, (${n} − 2)³ = ${val}.`, `One painted face: each big face has (${n} − 2)² middle cubes, 6 faces → ${val}.`, `Two painted faces: the cubes along the edges (not corners): 12 × (${n} − 2) = ${val}.`, `Three painted faces: the corner cubes, always 8.`][k] };
  });
  add('6f', 6, (r) => {
    if (r.chance(0.5)) {
      const d1 = r.int(3, 9) * 2, d2 = r.int(3, 12);
      return { text: `A rhombus has diagonals ${d1} cm and ${d2} cm. What is its area in cm²?`, ans: (d1 * d2) / 2, explain: `Area of a rhombus = diagonal 1 × diagonal 2 ÷ 2 = ${d1} × ${d2} ÷ 2 = ${(d1 * d2) / 2}.` };
    }
    const b = r.int(5, 14), h = r.int(3, 9);
    return { text: `A parallelogram has base ${b} cm and height ${h} cm. What is its area in cm²?`, ans: b * h, explain: `Area of a parallelogram = base × height = ${b} × ${h} = ${b * h}.` };
  });
  add('6g', 6, (r) => {
    const W = r.int(8, 14), H = r.int(7, 12), w = r.int(2, W - 3), h = r.int(2, H - 3);
    if (r.chance(0.5)) return { text: `A ${W} cm by ${H} cm rectangle has a ${w} cm by ${h} cm rectangle cut out of one corner, leaving an L-shaped figure. What is the perimeter of the L-shape in cm?`, ans: 2 * (W + H), explain: `Cutting out a corner does not change the perimeter: the new inner edges add up to the edges that were removed. Perimeter = perimeter of the big rectangle = 2 × (${W} + ${H}) = ${2 * (W + H)}.` };
    return { text: `A ${W} cm by ${H} cm rectangle has a ${w} cm by ${h} cm rectangle cut out of one corner, leaving an L-shaped figure. What is the area of the L-shape in cm²?`, ans: W * H - w * h, explain: `Area = ${W} × ${H} − ${w} × ${h} = ${W * H} − ${w * h} = ${W * H - w * h}.` };
  }, { minLv: 2 });
  add('6h', 6, (r) => {
    const s = r.int(2, 6), a = s * r.int(2, 8), b = s * r.int(2, 8);
    return { text: `A ${a} cm by ${b} cm rectangle is cut into identical squares with side ${s} cm, with nothing left over. How many squares are there?`, ans: (a / s) * (b / s), explain: `Along the length there are ${a} ÷ ${s} = ${a / s} squares, along the width ${b} ÷ ${s} = ${b / s}. Total ${(a / s) * (b / s)} squares.` };
  });

  /* =================== 7. Counting & combinatorics =================== */
  add('7a', 7, (r, lv) => {
    const m = r.int(2, 3 + (lv > 1 ? 1 : 0)), n = r.int(2, 4 + (lv > 1 ? 1 : 0));
    return { text: `How many rectangles (squares count as rectangles) can you find in this ${m} by ${n} grid of unit squares?`, svg: gridSvg(m, n), ans: C(m + 1, 2) * C(n + 1, 2), explain: `Choose 2 of the ${m + 1} horizontal lines and 2 of the ${n + 1} vertical lines: ${C(m + 1, 2)} × ${C(n + 1, 2)} = ${C(m + 1, 2) * C(n + 1, 2)}.` };
  });
  add('7b', 7, (r, lv) => {
    const m = r.int(3, 4 + lv), n = r.int(m, m + 2), ks = Math.min(m, n);
    let c = 0; for (let k = 1; k <= ks; k++) c += (m - k + 1) * (n - k + 1);
    return { text: `How many squares of all sizes can you find in this ${m} by ${n} grid of unit squares?`, svg: gridSvg(m, n), ans: c, explain: `Count by size: ${Array.from({ length: ks }, (_, i) => `${i + 1}×${i + 1}: ${(m - i) * (n - i)}`).join(', ')} → total ${c}.` };
  });
  add('7c', 7, (r, lv) => {
    const n = r.int(5, 8 + lv * 3), v = r.int(1, 3), a = C(n, 2);
    const t = [`There are ${n} people at a party and every two people shake hands exactly once. How many handshakes are there?`, `${n} teams play in a tournament and every two teams play each other exactly once. How many matches are played?`, `${n} points are marked on a page and no three of them lie on a straight line. How many different straight lines pass through two of the points?`][v - 1];
    return { text: t, ans: a, explain: `Each of the ${n} items pairs with the other ${n - 1}, but every pair is counted twice: ${n} × ${n - 1} ÷ 2 = ${a}.` };
  });
  add('7d', 7, (r, lv) => {
    const a = r.int(3, 6), b = r.int(2, 5), c = r.int(2, 4);
    return { text: `Mia has ${a} shirts, ${b} pairs of trousers and ${c} hats. How many different outfits (one shirt, one pair of trousers and one hat) can she make?`, ans: a * b * c, explain: `Multiplication rule: ${a} × ${b} × ${c} = ${a * b * c}.` };
  });
  add('7e', 7, (r, lv) => {
    const pool = r.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, Math.min(6, 3 + lv));
    const len = lv >= 3 ? 4 : 3;
    let c = 0;
    const used = (arr, k, cur) => {
      if (cur.length === k) { if (cur[0] !== 0) c++; return; }
      arr.forEach((x) => { if (!cur.includes(x)) used(arr, k, cur.concat(x)); });
    };
    used(pool, len, []);
    return { text: `How many different ${len}-digit numbers can be made using the digits ${pool.slice().sort((x, y) => x - y).join(', ')}, if each digit may be used at most once? (A number cannot start with 0.)`, ans: c, explain: `Fill the places one at a time with the multiplication rule (the first digit cannot be 0). There are ${c} numbers.` };
  });
  add('7f', 7, (r, lv) => {
    const m = r.int(2, 3 + lv), n = r.int(2, 3 + lv);
    return { text: `From A, you walk to B moving only right or up along the lines of a grid. B is ${m} steps right and ${n} steps up from A. How many different paths are there?`, ans: C(m + n, m), explain: `Every path has ${m} steps right and ${n} steps up; choose which ${m} of the ${m + n} steps go right: C(${m + n}, ${m}) = ${C(m + n, m)}. (Or add up the number of paths to each point.)` };
  });
  add('7g', 7, (r, lv) => {
    const n = r.int(3, 4 + lv);
    return { text: `The base of the big triangle is divided into ${n} equal parts, and each division point is joined to the top vertex. How many triangles of all sizes are in the picture?`, svg: fanSvg(n), ans: (n * (n + 1)) / 2, explain: `Each triangle is fixed by 2 points on the base. There are ${n + 1} points, so C(${n + 1}, 2) = ${(n * (n + 1)) / 2} triangles.` };
  });
  add('7h', 7, (r, lv) => {
    const n = r.int(6, 8 + lv * 3);
    if (r.chance(0.5)) return { text: `In how many ways can ${n} identical sweets be shared between two children so that each child gets at least 1 sweet?`, ans: n - 1, explain: `The first child gets any number from 1 to ${n - 1}; the other child gets the rest: ${n - 1} ways.` };
    return { text: `In how many ways can ${n} identical sweets be shared between three children so that each child gets at least 1 sweet?`, ans: C(n - 1, 2), explain: `Line up the ${n} sweets and choose 2 of the ${n - 1} gaps to place dividers: C(${n - 1}, 2) = ${C(n - 1, 2)}.` };
  }, { minLv: 2 });

  /* =================== 8. Logic & reasoning =================== */
  add('8a', 8, (r, lv) => {
    const P = ['A', 'B', 'C'];
    for (let t = 0; t < 300; t++) {
      const mode = r.pick(['truth', 'lie']);
      const st = P.map((who) => ({ who, target: r.pick(P), neg: r.chance(0.4) }));
      const sols = [];
      P.forEach((th) => {
        const tr = st.map((s) => (s.neg ? s.target !== th : s.target === th));
        const nT = tr.filter(Boolean).length;
        if ((mode === 'truth' && nT === 1) || (mode === 'lie' && nT === 2)) sols.push(th);
      });
      if (sols.length === 1) {
        const say = (s) => `${s.who} says: "${s.target === s.who ? 'I' : s.target} ${s.neg ? 'did not do it' : 'did it'}."`;
        return { text: `One of A, B and C broke a window. ${st.map(say).join(' ')} Exactly ${mode === 'truth' ? 'one of them is telling the truth' : 'one of them is lying'}. Who broke the window?`, ans: sols[0], distract: P.filter((x) => x !== sols[0]).concat(['Cannot be determined']), explain: `Try each person as the culprit and count the true and false statements; only ${sols[0]} fits the condition "exactly one ${mode === 'truth' ? 'tells the truth' : 'lies'}".` };
      }
    }
    return { text: 'A says "B did it", B says "B did not do it". Exactly one is lying... Who broke the window if only A or B could have?', ans: 'B', distract: ['A', 'C', 'Cannot be determined'], explain: 'Try each case in turn.' };
  }, { fillOk: false });
  add('8b', 8, (r, lv) => {
    const k = r.int(1, 3), n = r.pick([2, 3, 4]);
    const cnt = Array.from({ length: n }, () => r.int(4 + lv, 8 + lv * 2));
    const colours = ['red', 'blue', 'green', 'white'].slice(0, n);
    const total = sum(cnt);
    const bag = colours.map((c, i) => `${cnt[i]} ${c}`).join(', ');
    if (k === 1 || n === 2) {
      return { text: `A bag contains ${bag} balls. You draw balls without looking. What is the smallest number of balls you must draw to be sure you have 2 balls of the same colour?`, ans: n + 1, explain: `Worst case: you draw one ball of each colour (${n} balls). The ${n + 1}th ball must repeat a colour → ${n + 1}.` };
    }
    if (k === 2) {
      const mn = Math.min(...cnt);
      return { text: `A bag contains ${bag} balls. You draw balls without looking. What is the smallest number of balls you must draw to be sure you have at least one ball of every colour?`, ans: total - mn + 1, explain: `Worst case: you draw every ball of all the other colours first (${total} − ${mn} = ${total - mn} balls) and still miss the smallest colour. The next ball completes the set → ${total - mn + 1}.` };
    }
    const need = r.int(3, 4);
    const cnt2 = cnt.map((x) => Math.max(x, need));
    const bag2 = colours.map((c, i) => `${cnt2[i]} ${c}`).join(', ');
    return { text: `A bag contains ${bag2} balls. You draw balls without looking. What is the smallest number of balls you must draw to be sure you have ${need} balls of the same colour?`, ans: (need - 1) * n + 1, explain: `Worst case: each colour has ${need - 1} balls (${(need - 1) * n} balls). The next ball gives one colour ${need} balls → ${(need - 1) * n + 1}.` };
  });
  add('8c', 8, (r, lv) => {
    const names = r.shuffle(NAMES).slice(0, 4);
    const order = r.shuffle(names);
    const ps = perms(names);
    const cons = [];
    const holds = (p, c) => (c.k === 'b' ? p.indexOf(c.x) < p.indexOf(c.y) : p.indexOf(c.y) === p.indexOf(c.x) + 1);
    let left = ps;
    for (let t = 0; t < 12 && left.length > 1; t++) {
      const i = r.int(0, 2), j = r.int(i + 1, 3);
      const c = r.chance(0.3) ? { k: 'i', x: order[i], y: order[i + 1] } : { k: 'b', x: order[i], y: order[j] };
      const nl = left.filter((p) => holds(p, c));
      if (nl.length < left.length) { cons.push(c); left = nl; }
    }
    if (left.length !== 1) return { text: 'Ann runs faster than Ben and Ben faster than Cara. Who is slowest?', ans: 'Cara', distract: ['Ann', 'Ben', 'Cannot tell'], explain: 'Ann > Ben > Cara.' };
    const pos = r.int(1, 4);
    const text = cons.map((c) => (c.k === 'b' ? `${c.x} finished before ${c.y}.` : `${c.y} finished immediately after ${c.x}.`)).join(' ');
    return { text: `Four children ${names.join(', ')} ran a race with no ties. ${text} Who finished ${ord(pos)}?`, ans: order[pos - 1], distract: names.filter((n) => n !== order[pos - 1]), explain: `Draw a diagram of the order from the clues: ${order.join(' → ')}. The child who finished ${ord(pos)} is ${order[pos - 1]}.` };
  }, { fillOk: false });
  add('8d', 8, (r, lv) => {
    const m = r.pick([3, 4]);
    let n;
    do { n = r.int(10, 25 + lv * 5); } while (n % (m + 1) === 0);
    return { text: `Two players take turns taking between 1 and ${m} sticks from a pile of ${n} sticks. Whoever takes the last stick wins. You go first. How many sticks should you take first to be sure of winning?`, ans: n % (m + 1), explain: `To win, leave a multiple of ${m + 1} sticks after your move. ${n} divided by ${m + 1} leaves remainder ${n % (m + 1)}, so take ${n % (m + 1)}.` };
  });
  add('8e', 8, (r, lv) => {
    const n = r.int(4, 5 + lv), M = C(n, 2), d = r.int(1, Math.min(4, M - 1));
    return { text: `${n} teams play a league in which every two teams meet exactly once. A win gives 3 points to the winner (0 to the loser); a draw gives 1 point to each team. ${d} matches end in a draw. How many points are awarded in total?`, ans: 3 * (M - d) + 2 * d, explain: `There are C(${n}, 2) = ${M} matches. A decided match gives 3 points; a drawn match gives 2. Total = 3 × ${M - d} + 2 × ${d} = ${3 * (M - d) + 2 * d}.` };
  }, { minLv: 2 });
  add('8f', 8, (r, lv) => {
    const S = r.int(14, 26);
    let best = 0;
    for (let n = 1000; n <= 9999; n++) if (distinct(n) && dsum(n) === S) best = n;
    return { text: `What is the largest 4-digit number whose digits are all different and add up to ${S}?`, ans: best, explain: `Make the thousands digit as large as possible, then the hundreds digit, and so on, keeping the digits different with sum ${S} → ${best}.` };
  });

  /* =================== 9. Time & measurement =================== */
  add('9a', 9, (r, lv) => {
    const i = r.int(0, 6), N = r.int(20, 60 + lv * 100), ans = DAYS[(i + N) % 7];
    return { text: `Today is ${DAYS[i]}. What day of the week will it be ${N} days from today?`, ans, distract: r.shuffle(DAYS.filter((d) => d !== ans)).slice(0, 3), explain: `A week has 7 days. ${N} divided by 7 leaves remainder ${N % 7}. Count ${N % 7} days on from ${DAYS[i]} → ${ans}.` };
  }, { fillOk: false });
  add('9b', 9, (r, lv) => {
    const h = r.int(5, 14), m = r.pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
    const dh = r.int(1, 5), dm = r.pick([10, 15, 20, 25, 35, 40, 45, 50]);
    const tot = h * 60 + m + dh * 60 + dm, H = Math.floor(tot / 60), M = tot % 60;
    const f = (H2, M2) => String(H2).padStart(2, '0') + String(M2).padStart(2, '0');
    const ans = f(H, M);
    const dis = [f(H, (M + 10) % 60), f((H + 1) % 24, M), f(H, (M + 50) % 60), f((H + 23) % 24, M)].filter((x) => x !== ans);
    return { text: `A train leaves at ${h}:${String(m).padStart(2, '0')} and the journey takes ${dh} hour${dh > 1 ? 's' : ''} ${dm} minutes. At what time does it arrive? Write the answer as 4 digits (for example 10:25 is written 1025).`, ans, distract: dis, hint: 'Write 4 digits, e.g. 1025', explain: `${h}:${String(m).padStart(2, '0')} + ${dh} h ${dm} min = ${H}:${String(M).padStart(2, '0')} → write ${ans}.` };
  }, { fillOk: true });
  add('9c', 9, (r, lv) => {
    const mn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const m1 = r.int(0, 8), m2 = m1 + r.int(1, 3), d1 = r.int(1, 28), d2 = r.int(1, 28);
    const t1 = new Date(Date.UTC(2026, m1, d1)), t2 = new Date(Date.UTC(2026, m2, d2));
    const diff = Math.round((t2 - t1) / 86400000);
    return { text: `In 2026 (not a leap year), how many days are there from ${d1} ${mn[m1]} to ${d2} ${mn[m2]}? (Do not count the first day.)`, ans: diff, explain: `Add the days left in the first month, the whole months in between and the days of the last month. Remember: April, June, September and November have 30 days; February has 28; the rest have 31. Answer ${diff}.` };
  });
  add('9d', 9, (r, lv) => {
    const v = r.int(1, 4);
    if (v === 1) { const h = r.int(2, 9), m = r.int(5, 55); return { text: `How many minutes are there in ${h} hours ${m} minutes?`, ans: h * 60 + m, explain: `${h} × 60 + ${m} = ${h * 60 + m} phút.` }; }
    if (v === 2) { const k = r.int(2, 9), g = r.int(100, 900); return { text: `A parcel weighs ${k} kg ${g} g. How many grams is that?`, ans: k * 1000 + g, explain: `1 kg = 1000 g, so ${k} kg = ${k * 1000} g; add ${g} g → ${k * 1000 + g}.` }; }
    if (v === 3) { const m = r.int(2, 9), c = r.int(10, 95); return { text: `A ribbon is ${m} m ${c} cm long. How many centimetres is that?`, ans: m * 100 + c, explain: `1 m = 100 cm, so ${m} m = ${m * 100} cm; add ${c} cm → ${m * 100 + c}.` }; }
    const t = r.int(3, 9) * 25 + r.int(0, 3) * 5; return { text: `A film lasts ${t} minutes. How many minutes are left over after taking out all the whole hours?`, ans: t % 60, explain: `${t} = ${Math.floor(t / 60)} × 60 + ${t % 60}. The remainder is ${t % 60} minutes.` };
  });
  add('9e', 9, (r) => {
    const h = r.int(3, 5), m = r.pick([15, 30, 45]), s = r.int(25, 40), br = r.int(2, 3), bm = r.pick([5, 10, 15]);
    const sess = 3, tot = h * 60 + m + sess * s + (sess - 1) * bm, H = Math.floor(tot / 60), M = tot % 60;
    return { text: `Linh starts her homework at ${h}:${String(m).padStart(2, '0')} p.m. She studies in ${sess} sessions of ${s} minutes each, with a ${bm}-minute break between sessions. At what time does she finish? Write the answer as 4 digits in the 24-hour clock (for example 6:05 p.m. is written 1805).`, ans: String(H + 12).padStart(2, '0') + String(M).padStart(2, '0'), hint: 'Write 4 digits, 24-hour clock', distract: [String(H + 12).padStart(2, '0') + String((M + 10) % 60).padStart(2, '0'), String(H + 11).padStart(2, '0') + String(M).padStart(2, '0'), String(H + 13).padStart(2, '0') + String(M).padStart(2, '0')], explain: `Study time = ${sess} × ${s} + ${sess - 1} × ${bm} = ${sess * s + (sess - 1) * bm} minutes. Add it to ${h}:${String(m).padStart(2, '0')} to get ${H}:${String(M).padStart(2, '0')} p.m. = ${H + 12}:${String(M).padStart(2, '0')}.` };
  }, { minLv: 2 });

  /* =================== 10. Data & probability =================== */
  add('10a', 10, (r, lv) => {
    const fruits = r.shuffle(['Apple', 'Banana', 'Cherry', 'Grape', 'Mango', 'Pear']).slice(0, 4);
    const vals = fruits.map(() => r.int(3, 10 + lv * 6));
    const q = r.int(1, 3);
    const svg = barSvg(fruits, vals, 'students');
    const head = 'The bar chart shows the favourite fruit of the students in a class.';
    if (q === 1) return { text: `${head} How many students are there in total?`, svg, ans: sum(vals), explain: `Add the heights of the bars: ${vals.join(' + ')} = ${sum(vals)}.` };
    if (q === 2) return { text: `${head} How many more students chose the most popular fruit than the least popular fruit?`, svg, ans: Math.max(...vals) - Math.min(...vals), explain: `Tallest bar ${Math.max(...vals)}, shortest bar ${Math.min(...vals)} → difference ${Math.max(...vals) - Math.min(...vals)}.` };
    const i = r.int(0, 3), j = (i + r.int(1, 3)) % 4;
    return { text: `${head} The number of students choosing ${fruits[i]} and ${fruits[j]} together is how many?`, svg, ans: vals[i] + vals[j], explain: `${fruits[i]}: ${vals[i]}, ${fruits[j]}: ${vals[j]} → total ${vals[i] + vals[j]}.` };
  });
  add('10b', 10, (r, lv) => {
    const R = r.int(2, 7), B = r.int(2, 7), Gc = r.int(1, 6), T = R + B + Gc, ans = frac(R, T);
    const dis = Array.from(new Set([frac(B, T), frac(R, R + B), frac(R, T - R), frac(Gc, T)])).filter((x) => x !== ans);
    for (let k = 1; dis.length < 3 && k < 60; k++) { const f = frac(r.int(1, T - 1), T); if (f !== ans && !dis.includes(f)) dis.push(f); }
    return { text: `A bag has ${R} red, ${B} blue and ${Gc} green balls. One ball is picked without looking. What is the probability that it is red? (Give the answer as a fraction in simplest form.)`, ans, distract: dis, explain: `Probability = number of red balls ÷ total number of balls = ${R}/${T}${ans !== R + '/' + T ? ' = ' + ans : ''}.` };
  }, { fillOk: false });
  add('10c', 10, (r, lv) => {
    const v = r.int(1, 3);
    const n = 5;
    let xs = Array.from({ length: n }, () => r.int(2, 9 + lv * 4));
    if (v === 1) {
      const m = r.int(5, 12);
      const need = n * m - sum(xs.slice(0, n - 1));
      if (need < 1) xs = [3, 5, 7, 9, 6];
      else xs[n - 1] = need;
      const mean = sum(xs) / n;
      return { text: `The scores of five students are ${xs.join(', ')}. What is the mean (average) score?`, ans: mean, explain: `Total = ${sum(xs)}, divided by ${n} → ${mean}.` };
    }
    if (v === 2) {
      const s = xs.slice().sort((a, b) => a - b);
      return { text: `The scores of five students are ${xs.join(', ')}. What is the median score (the middle value when the scores are put in order)?`, ans: s[2], explain: `In order: ${s.join(', ')}. The middle value is ${s[2]}.` };
    }
    return { text: `The scores of five students are ${xs.join(', ')}. What is the range (largest score minus smallest score)?`, ans: Math.max(...xs) - Math.min(...xs), explain: `Range = ${Math.max(...xs)} − ${Math.min(...xs)} = ${Math.max(...xs) - Math.min(...xs)}.` };
  });

  /* =================== 11. Bonus problems =================== */
  add('11a', 11, (r, lv) => {
    const cands = [];
    for (let n = 100; n <= 999; n++) if (distinct(n)) cands.push(n);
    const score = (s, gs) => { const a = String(s), b = String(gs); let ex = 0, co = 0; for (let i = 0; i < 3; i++) { if (a[i] === b[i]) ex++; if (a.includes(b[i])) co++; } return [ex, co - ex]; };
    for (let t = 0; t < 40; t++) {
      const secret = r.pick(cands);
      let left = cands.slice();
      const clues = [];
      for (let k = 0; k < 8 && left.length > 1; k++) {
        const gs = r.pick(cands);
        if (gs === secret) continue;
        const sc = score(secret, gs);
        const nl = left.filter((c) => { const x = score(c, gs); return x[0] === sc[0] && x[1] === sc[1]; });
        if (nl.length < left.length) { clues.push([gs, sc]); left = nl; }
      }
      if (left.length === 1 && clues.length <= 5) {
        const say = ([gs, sc]) => `${gs}: ` + (sc[0] + sc[1] === 0 ? 'no digit is correct' : [sc[0] ? `${sc[0]} digit${sc[0] > 1 ? 's' : ''} correct and in the right place` : '', sc[1] ? `${sc[1]} digit${sc[1] > 1 ? 's' : ''} correct but in the wrong place` : ''].filter(Boolean).join('; '));
        return { text: `I am thinking of a 3-digit secret code with all digits different. Clues — ${clues.map(say).join(' | ')}. What is the secret code?`, ans: left[0], explain: `Use each clue to eliminate: "no digit is correct" removes those digits at once; then test positions for the remaining digits. Only ${left[0]} fits every clue.` };
      }
    }
    return { text: 'A 3-digit code with different digits: 123 has 3 correct digits, all in the wrong place... Is the code 312 or 231?', ans: 312, explain: 'Test each case.' };
  });
  add('11b', 11, (r, lv) => {
    const ds = lv >= 3 ? [1, 2, 3, 4, 5] : [1, 2, 3, 4];
    const list = perms(ds).map((p) => Number(p.join(''))).sort((a, b) => a - b);
    const k = r.int(Math.ceil(list.length / 4), list.length - 3);
    return { text: `Using each of the digits ${ds.join(', ')} exactly once, all possible ${ds.length}-digit numbers are written in increasing order. What is the ${ord(k)} number in the list?`, ans: list[k - 1], distract: [list[k - 2], list[k], list[k + 1]], explain: `Each leading digit has ${list.length / ds.length} numbers. Split the list into blocks by first digit, then search inside the block. Answer: ${list[k - 1]}.` };
  });
  add('11c', 11, (r) => {
    const S = r.int(18, 27);
    let best = null;
    for (let n = 1000; n <= 9999; n++) if (distinct(n) && dsum(n) === S) { best = n; break; }
    return { text: `What is the smallest 4-digit number whose digits are all different and add up to ${S}?`, ans: best, explain: `Choose the smallest possible thousands digit, then the smallest hundreds digit, and so on; the last digits must be large enough to reach the sum ${S} → ${best}.` };
  });
  add('11d', 11, (r) => {
    const N = r.pick([5, 8, 10, 12, 20, 26, 27, 28, 50, 80, 82]);
    let k = 0; while (Math.pow(3, k) < N) k++;
    return { text: `Among ${N} coins that look identical, exactly one is lighter than the others. Using a balance scale (no weights), what is the smallest number of weighings that is guaranteed to find the light coin?`, ans: k, explain: `Each weighing splits the coins into 3 groups and rules out 2 of them. After k weighings you can handle up to 3^k coins. ${Math.pow(3, k - 1)} < ${N} ≤ ${Math.pow(3, k)}, so ${k} weighings are needed.` };
  });
  add('11e', 11, (r) => {
    const n = r.int(2, 5), L = r.int(2, 4);
    return { text: `A long strip of paper is folded in half ${n} times (each time along the middle of the folded strip). Then ${L > 3 ? 'one straight cut' : 'one straight cut'} is made across the folded strip, not at a fold. When the strip is unfolded, into how many pieces has it been cut?`, ans: Math.pow(2, n) + 1, explain: `After ${n} folds there are 2^${n} = ${Math.pow(2, n)} layers. One cut goes through every layer, making ${Math.pow(2, n)} cuts along the strip → ${Math.pow(2, n) + 1} pieces.` };
  });
  add('11f', 11, (r) => {
    const a = r.pick([3, 4, 5]), b = r.pick([7, 8, 9, 10]);
    const N = r.int(10, 20) * 5 + r.int(0, 3);
    let c = 0;
    for (let x = 0; a * x <= N; x++) if ((N - a * x) % b === 0) c++;
    return { text: `You want to pay exactly ${N} cents using only ${a}-cent coins and ${b}-cent coins (you may use any number of each, including none). In how many different ways can you do this?`, ans: c, explain: `Try 0 up to ${Math.floor(N / a)} coins of ${a} cents and check whether the rest is divisible by ${b}. There are ${c} ways.` };
  });

  /* ---------- exports ---------- */
  ITMC.gensFor = (topic) => G.filter((x) => x.topic === topic);
})(globalThis);

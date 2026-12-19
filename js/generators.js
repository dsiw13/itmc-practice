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
    { id: 12, name: 'Fractions', en: 'Parts of a whole, fraction of a fraction, comparing and adding', icon: '🍰' },
    { id: 13, name: 'Day of the week & calendar', en: 'Dates forward and back, normal and leap years', icon: '📅' },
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
    const rep = r.chance(0.5), n = Math.min(rep ? 4 : 5, lv + 2);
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
    if (lv < 2) return { text: `For any two numbers a and b, “a star b” means ${op.t}. What is ${a} star ${b}?`, ans: x, explain: `Put a = ${a} and b = ${b} into the rule: ${op.t} = ${x}.` };
    const y = op.f(x, c);
    return {
      text: `For any two numbers a and b, “a star b” means ${op.t}. What is (${a} star ${b}) star ${c}?`, ans: y,
      explain: `Work inside the brackets first: ${a} star ${b} = ${x}. Then ${x} star ${c} = ${y}.`,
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
    if (v === 1) { const h = r.int(2, 9), m = r.int(5, 55); return { text: `How many minutes are there in ${h} hours ${m} minutes?`, ans: h * 60 + m, explain: `${h} × 60 + ${m} = ${h * 60 + m} minutes.` }; }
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

  /* =================== Extra patterns modelled on past papers =================== */
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const MDAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const FRW = { 2: 'one half', 3: 'one third', 4: 'one quarter', 5: 'one fifth', 6: 'one sixth', 8: 'one eighth' };
  const timesW = (k) => (k === 2 ? 'twice' : `${k} times`);
  const chk = (ok, msg) => { if (!ok) throw new Error('generator self-check failed: ' + msg); };
  /* first 3 distinct, valid distractors from a preferred list, padded with generic near-misses */
  const D = (ans, list) => {
    const out = [];
    list.concat([ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10, ans + 5, ans - 5, ans * 2]).forEach((x) => {
      if (Number.isInteger(x) && x >= 1 && x !== ans && !out.includes(x)) out.push(x);
    });
    return out.slice(0, 3);
  };
  const hhmm = (m) => Math.floor(m / 60) * 100 + (m % 60);

  /* ---- 1. Arithmetic ---- */
  add('1f', 1, (r, lv) => {
    const B = r.int(5, 6 + lv * 4), q = r.int(8, 20 + lv * 30), rem = r.int(1, B - 1), A = q * B + rem, x = B + rem;
    chk((A - x) % B === 0 && (A - x) / B === q - 1, '1f');
    return {
      text: `When ${A} is divided by ${B}, the quotient is ${q} and the remainder is ${rem}. What number must be subtracted from ${A} so that the remainder becomes 0 and the quotient is 1 less than before?`,
      ans: x, distract: D(x, [rem, B, x + B]),
      explain: `The new number must be ${q - 1} × ${B} = ${(q - 1) * B}, so we subtract ${A} − ${(q - 1) * B} = ${x} (the remainder ${rem} plus one whole divisor ${B}).`,
    };
  });
  add('1g', 1, (r, lv) => {
    const n = r.int(3, 3 + lv * 3);
    let s = 0n;
    for (let k = 1; k <= n; k++) s += BigInt('9'.repeat(k));
    const str = s.toString(), ans = digits(str).reduce((a, c) => a + c, 0);
    return {
      text: `What is the sum of the digits of the number 9 + 99 + 999 + … + ${'9'.repeat(n)}, where the last number has ${n} nines?`,
      ans, explain: `Each term is a power of 10 minus 1, so the sum is ${'1'.repeat(n)}0 − ${n} = ${str}. Its digits add up to ${ans}.`,
    };
  });
  add('1h', 1, (r, lv) => {
    const mk = () => { const b = r.int(2, 9), q = r.int(2, 9); return { a: b * q, b, q }; };
    const op = (o) => Number(`${o.q}${o.a * o.b}`);
    const e = mk(); let x = mk(); while (x.a === e.a && x.b === e.b) x = mk();
    const intro = `For numbers a and b where a is a multiple of b, “a join b” means the number made by writing (a ÷ b) and then (a × b) next to each other. For example, ${e.a} join ${e.b} = ${e.q}${e.a * e.b}.`;
    if (lv < 2) {
      const ans = op(x);
      return { text: `${intro} What is ${x.a} join ${x.b}?`, ans, distract: D(ans, [Number(`${x.a * x.b}${x.q}`), Number(`${x.q}${x.a + x.b}`), x.q + x.a * x.b]), explain: `${x.a} ÷ ${x.b} = ${x.q} and ${x.a} × ${x.b} = ${x.a * x.b}. Write them side by side: ${ans}.` };
    }
    const y = mk(), ans = op(x) + op(y);
    return { text: `${intro} What is (${x.a} join ${x.b}) + (${y.a} join ${y.b})?`, ans, distract: D(ans, [op(x) + op(y) + 10, Number(`${x.q}${x.a * x.b}`) * 2, op(x) - op(y)]), explain: `${x.a} join ${x.b} = ${op(x)} and ${y.a} join ${y.b} = ${op(y)}. Their sum is ${ans}.` };
  });
  add('1i', 1, (r, lv) => {
    const P = [11, 13, 17, 19, 23], Q = [5, 7, 11, 13];
    const p = r.pick(P), q = r.pick(Q), b = r.int(2, q - 1);
    const parts = lv < 2 ? 2 : 3;
    const nums = [];
    let left = p;
    for (let i = 0; i < parts - 1; i++) { const a = r.int(1, left - (parts - 1 - i)); nums.push(a); left -= a; }
    nums.push(left);
    const ans = `${b}/${q}`;
    return {
      text: `Calculate: ${nums.map((a) => `${a}/${p} × ${b}/${q}`).join(' + ')}`,
      ans, fillOk: false, distract: [`${b}/${p}`, `${q}/${b}`, `${q - b}/${q}`, '1'].filter((x) => x !== ans).slice(0, 3),
      explain: `Every term has the factor ${b}/${q}. Take it out: (${nums.join(' + ')})/${p} × ${b}/${q} = ${p}/${p} × ${b}/${q} = ${ans}.`,
    };
  }, { fillOk: false });

  /* ---- 2. Digits ---- */
  add('2f', 2, (r, lv) => {
    let a, b;
    do { a = r.int(2, 9); b = r.int(1, a - 1); } while (a === b);
    const S = a + b, X = 9 * (a - b), N = 10 * a + b;
    const sols = [];
    for (let n = 10; n <= 99; n++) { const rv = (n % 10) * 10 + Math.floor(n / 10); if (dsum(n) === S && n - rv === X && n % 10 > 0) sols.push(n); }
    chk(sols.length === 1 && sols[0] === N, '2f');
    return {
      text: `The digits of a two-digit number add up to ${S}. When the two digits are swapped, the number becomes ${X} smaller. What is the number?`,
      ans: N, distract: D(N, [10 * b + a, 11 * Math.floor(S / 2), N + 9, N - 9]),
      explain: `Swapping changes the number by 9 × (tens − units), so tens − units = ${X} ÷ 9 = ${a - b}. With tens + units = ${S}, tens = ${a} and units = ${b}. The number is ${N}.`,
    };
  });
  add('2g', 2, (r, lv) => {
    const k = r.pick(lv < 2 ? [2] : [2, 3]), u = r.int(1, Math.floor(9 / k)), N = 10 * k * u + u;
    const tot = N + (u * 10 + k * u);
    const sols = [];
    for (let n = 10; n <= 99; n++) { const t = Math.floor(n / 10), v = n % 10; if (v >= 1 && t === k * v && n + v * 10 + t === tot) sols.push(n); }
    chk(sols.length === 1 && sols[0] === N, '2g');
    return {
      text: `In a two-digit number the tens digit is ${k === 2 ? 'twice' : k + ' times'} the units digit. The number plus the number with its digits reversed is ${tot}. What is the number?`,
      ans: N, distract: D(N, [u * 10 + k * u, N + 11, 10 * k * (u + 1) + u + 1]),
      explain: `Number + reverse = 11 × (tens + units) = 11 × ${(k + 1)} × units = ${tot}, so units = ${u} and tens = ${k * u}. The number is ${N}.`,
    };
  });

  /* ---- 3. Sequences ---- */
  add('3g', 3, (r, lv) => {
    const a1 = r.int(1, 20), d = r.int(2, 9 + lv * 3), a3 = a1 + 2 * d, a6 = a1 + 5 * d;
    chk((a6 - a3) % 3 === 0 && a3 - 2 * ((a6 - a3) / 3) === a1, '3g');
    if (lv < 2) return {
      text: `In an arithmetic sequence (each term is the previous term plus the same number) the 3rd term is ${a3} and the 6th term is ${a6}. What is the first term?`,
      ans: a1, distract: D(a1, [a1 + d, a3 - d, d]), explain: `From the 3rd to the 6th term there are 3 steps, so each step is (${a6} − ${a3}) ÷ 3 = ${d}. The first term is ${a3} − 2 × ${d} = ${a1}.`,
    };
    const n = r.int(10, 20 + lv * 20), ans = a1 + (n - 1) * d;
    return {
      text: `In an arithmetic sequence (each term is the previous term plus the same number) the 3rd term is ${a3} and the 6th term is ${a6}. What is the ${ord(n)} term?`,
      ans, explain: `Each step is (${a6} − ${a3}) ÷ 3 = ${d}. The first term is ${a3} − 2 × ${d} = ${a1}, so the ${ord(n)} term is ${a1} + ${n - 1} × ${d} = ${ans}.`,
    };
  });
  add('3h', 3, (r, lv) => {
    const n = r.int(8, lv * 60 + 20), s = lv < 2 ? 1 : r.pick([1, 1, 2, 3, 5]);
    const S = (s * n * (n + 1)) / 2;
    let m = 0, t = 0; while (t < S) { m++; t += s * m; }
    chk(t === S && m === n, '3h');
    const txt = s === 1 ? `1 + 2 + 3 + … + n = ${S}` : `${s} + ${2 * s} + ${3 * s} + … + n = ${S}, where n is the last term and the terms go up by ${s} each time`;
    return {
      text: `Find n if ${txt}.${s === 1 ? ' (n is the last number added.)' : ''}`,
      ans: s === 1 ? n : s * n,
      explain: s === 1 ? `1 + 2 + … + n = n × (n + 1) ÷ 2 = ${S}, so n × (n + 1) = ${2 * S} = ${n} × ${n + 1}. Hence n = ${n}.` : `Divide everything by ${s}: 1 + 2 + … + m = ${S / s}, so m × (m + 1) = ${(2 * S) / s} gives m = ${n}. The last term is ${s} × ${n} = ${s * n}.`,
    };
  });
  add('3i', 3, (r, lv) => {
    const a = r.pick([2, 3, 4]), s = r.pick([2, 3, 4]);
    const S = r.int(30, 60 + lv * 150);
    let n = 0, t = 0; while (t < S) { t += a + n * s; n++; }
    chk(t >= S && t - (a + (n - 1) * s) < S, '3i');
    return {
      text: `Stars are packed into bags. The 1st bag holds ${a} stars, the 2nd bag holds ${a + s}, the 3rd holds ${a + 2 * s}, and so on, each bag holding ${s} more than the one before. The bags are used in this order and each is filled completely before the next is used. What is the smallest number of bags needed to hold ${S} stars?`,
      ans: n, explain: `After n bags the capacity is ${a}n + ${s} × n(n−1)/2. For ${n - 1} bags it is ${t - (a + (n - 1) * s)} < ${S}, and for ${n} bags it is ${t} ≥ ${S}. So ${n} bags are needed.`,
    };
  });
  add('3j', 3, (r, lv) => {
    const m = r.pick([3, 4, 5]), k = r.int(4, 5);
    const den = Math.pow(m, k), num = den - 1, g = gcd(num, den * (m - 1));
    const ans = `${num / g}/${(den * (m - 1)) / g}`;
    const terms = [1, 2, 3].map((i) => `1/${Math.pow(m, i)}`);
    return {
      text: `Find the sum: ${terms.join(' + ')} + … + 1/${den}`,
      ans, fillOk: false,
      distract: [`${num}/${den}`, `1/${m - 1}`, `${num / g}/${den}`, `${den + 1}/${den * (m - 1)}`].filter((x) => x !== ans).slice(0, 3),
      explain: `Each term is 1/${m} of the one before. Multiplying the sum by ${m - 1} turns it into 1 − 1/${den} = ${num}/${den}, so the sum is ${num}/${den * (m - 1)}${ans === `${num}/${den * (m - 1)}` ? '' : ' = ' + ans}.`,
    };
  }, { fillOk: false, minLv: 2 });

  /* ---- 4. Divisibility ---- */
  add('4g', 4, (r, lv) => {
    const N = r.int(5, 12 + lv * 25);
    let best = 0;
    for (let n = 1000; n <= 9999; n++) if (n % N === N - 1) { best = n; break; }
    return {
      text: `What is the smallest 4-digit number that leaves the largest possible remainder when divided by ${N}?`,
      ans: best, explain: `The largest remainder is ${N} − 1 = ${N - 1}. We need the first number from 1000 upwards of the form ${N} × k + ${N - 1}. That is ${best} (${best} = ${(best - N + 1) / N} × ${N} + ${N - 1}).`,
    };
  });
  add('4h', 4, (r, lv) => {
    const pool = [1, 2, 3, 4, 6, 7, 8, 9], zero = r.chance(0.7);
    const ds = [5].concat(zero ? [0] : []);
    const rest = r.shuffle(pool);
    while (ds.length < 5) ds.push(rest.pop());
    ds.sort((a, b) => a - b);
    const k = lv < 3 ? 3 : 4, lo = Math.pow(10, k - 1), hi = Math.pow(10, k) - 1;
    let c = 0;
    for (let n = lo; n <= hi; n++) {
      const d = digits(n);
      if (n % 5 === 0 && d.every((x) => ds.includes(x)) && distinct(n)) c++;
    }
    return {
      text: `How many ${k}-digit numbers divisible by 5 can be made from the digits ${ds.join(', ')}, using each digit at most once in a number?`,
      ans: c, explain: `The last digit must be ${zero ? '0 or 5' : '5'}. Fill the other places from the remaining digits (the first digit cannot be 0) and count: ${c}.`,
    };
  });
  add('4i', 4, (r, lv) => {
    const forms = [
      { t: 'AB + AB = CA', f: (A, B, C) => 2 * (10 * A + B) === 10 * C + A, lead: 'C' },
      { t: 'AB × 2 = BC', f: (A, B, C) => 2 * (10 * A + B) === 10 * B + C, lead: 'B' },
      { t: 'AB + A = BC', f: (A, B, C) => 10 * A + B + A === 10 * B + C, lead: 'B' },
      { t: 'AB + BA = CC', f: (A, B, C) => 10 * A + B + 10 * B + A === 11 * C, lead: 'C', bl: true },
      { t: 'AB + AB + AB = CB', f: (A, B, C) => 3 * (10 * A + B) === 10 * C + B, lead: 'C' },
      { t: 'AB × 3 = CA', f: (A, B, C) => 3 * (10 * A + B) === 10 * C + A, lead: 'C' },
    ];
    const opts = [];
    forms.forEach((fm) => {
      const sol = [];
      for (let A = 1; A <= 9; A++) for (let B = 0; B <= 9; B++) for (let C = 0; C <= 9; C++) {
        if (A === B || A === C || B === C) continue;
        if (fm.lead === 'C' && C === 0) continue;
        if (fm.lead === 'B' && B === 0) continue;
        if (fm.bl && B === 0) continue;
        if (fm.f(A, B, C)) sol.push(10 * A + B);
      }
      const u = Array.from(new Set(sol));
      if (u.length >= 1 && u.length <= 12) opts.push({ fm, u });
    });
    const { fm, u } = r.pick(opts);
    return {
      text: `In the cryptarithm ${fm.t}, different letters stand for different digits and the first digit of a number is never 0. How many different two-digit numbers can AB be?`,
      ans: u.length, explain: `Try each possible A and B, work out C and check that the letters are different. The numbers AB that work are ${u.join(', ')}, so there are ${u.length}.`,
    };
  });

  /* ---- 5. Word problems ---- */
  add('5j', 5, (r, lv) => {
    const [n1, n2] = r.shuffle(['A', 'B', 'C']).slice(0, 2);
    const rem = r.int(3, 10 + lv * 6), k = r.int(2, 4), tot = (k + 1) * rem, x = r.int(2, Math.min(rem + 6, tot - rem - 1));
    const a = rem + x, b = tot - a;
    chk(b >= 1 && b + x === k * (a - x), '5j');
    return {
      text: `Bucket ${n1} holds ${a} litres of water and bucket ${n2} holds ${b} litres. Some water is poured from bucket ${n1} into bucket ${n2}, and then bucket ${n2} has ${k === 2 ? 'twice' : k + ' times'} as much water as bucket ${n1}. How many litres were poured?`,
      ans: x, distract: D(x, [rem, tot - k * rem + x + 1, a - b > 0 ? a - b : x + 3]),
      explain: `The total ${a} + ${b} = ${tot} litres does not change. Afterwards bucket ${n1} has 1 part and bucket ${n2} has ${k} parts, so 1 part = ${tot} ÷ ${k + 1} = ${rem} litres. Poured: ${a} − ${rem} = ${x} litres.`,
    };
  });
  add('5k', 5, (r, lv) => {
    const ps = r.shuffle([2, 3, 4, 5, 6, 8]), p = ps[0], q = ps[1], t = r.int(2, 8 + lv * 8);
    const S = (p + q) * t, big = Math.max(p, q) * t;
    return {
      text: `The sum of two numbers is ${S}. ${FRW[p][0].toUpperCase() + FRW[p].slice(1)} of the first number equals ${FRW[q]} of the second number. What is the larger of the two numbers?`,
      ans: big, distract: D(big, [Math.min(p, q) * t, S - t, S / 2]),
      explain: `Let the common value be t. The first number is ${p}t and the second is ${q}t, so ${p + q}t = ${S} and t = ${t}. The larger number is ${Math.max(p, q)} × ${t} = ${big}.`,
    };
  });
  add('5l', 5, (r, lv) => {
    const s = r.int(3, 12), k = r.int(2, 4), n = r.int(2, 8), D1 = (k - 1) * (s + n);
    chk(s + D1 + n === k * (s + n), '5l');
    return {
      text: `A father is ${D1} years older than his son. In ${n} years' time the father will be ${timesW(k)} as old as his son. How old is the son now?`,
      ans: s, distract: D(s, [s + n, D1 / (k - 1), D1 - s]),
      explain: `The age difference ${D1} never changes. In ${n} years the son's age is 1 part and the father's is ${k} parts, so ${k - 1} parts = ${D1} and 1 part = ${s + n}. The son is now ${s + n} − ${n} = ${s}.`,
    };
  });
  add('5m', 5, (r, lv) => {
    const L = ['4A', '4B', '4C'], T = r.pick(['trees', 'books', 'flowers']);
    if (r.chance(0.5)) {
      const a = r.int(8, 30), b = r.int(8, 30), c = r.int(8, 30), w = r.int(0, 2), v = [a, b, c];
      const pair = (i, j) => v[i] + v[j];
      return {
        text: `Three classes 4A, 4B and 4C collected ${T}. Classes 4A and 4B together collected ${pair(0, 1)}, classes 4B and 4C together collected ${pair(1, 2)}, and classes 4C and 4A together collected ${pair(2, 0)}. How many did class ${L[w]} collect?`,
        ans: v[w], explain: `Add the three pair totals: each class is counted twice, so the total is ${(pair(0, 1) + pair(1, 2) + pair(2, 0)) / 2}. Subtract the pair that does not include class ${L[w]}: ${(a + b + c)} − ${a + b + c - v[w]} = ${v[w]}.`,
      };
    }
    const a = r.int(10, 40), e1 = r.int(2, 9), e2 = r.int(2, 9), tot = a + (a + e1) + (a + e1 + e2);
    const w = r.pick([1, 1, 2]);
    const ans = w === 1 ? a + e1 : a + e1 + e2;
    return {
      text: `Three classes 4A, 4B and 4C collected ${tot} ${T} altogether. Class 4B collected ${e1} more than class 4A, and class 4C collected ${e2} more than class 4B. How many did class ${L[w]} collect?`,
      ans, explain: `If 4A collected x, then 4B has x + ${e1} and 4C has x + ${e1 + e2}. So 3x + ${2 * e1 + e2} = ${tot}, x = ${a}. Class ${L[w]} collected ${ans}.`,
    };
  });
  add('5n', 5, (r, lv) => {
    const c = [];
    for (let k = 3; k <= 6; k++) for (let j = 2; j < k; j++) for (let b = 3; b <= 24; b++) { const m = (b * (k - j)) / j; if (Number.isInteger(m) && m >= 2 && m <= 24) c.push({ k, j, b, m }); }
    const { k, j, b, m } = r.pick(c);
    chk(k * b === j * (b + m), '5n');
    return {
      text: `A box has red and blue marbles. There are ${timesW(k)} as many red marbles as blue marbles. After ${m} more blue marbles are added, there are only ${timesW(j)} as many red marbles as blue marbles. How many red marbles are there?`,
      ans: k * b, explain: `Let blue = b, so red = ${k}b. After the change ${k}b = ${j} × (b + ${m}), so ${k - j}b = ${j * m} and b = ${b}. Red marbles: ${k} × ${b} = ${k * b}.`,
    };
  });
  add('5o', 5, (r, lv) => {
    if (lv < 2 && r.chance(0.5)) {
      const x = r.int(3, 20), b = r.int(10, 50), a = b + 2 * x;
      return { text: `Basket A has ${a} oranges and basket B has ${b} oranges. How many oranges must be moved from basket A to basket B so that both baskets have the same number?`, ans: x, explain: `The difference is ${a} − ${b} = ${a - b}. Moving half of the difference, ${x}, makes both baskets ${a - x}.` };
    }
    const k = r.int(2, 4), b = r.int(5, 20), n = r.int(2, 15), a = k * (b + n) - n;
    chk(a + n === k * (b + n), '5o');
    return {
      text: `Basket A has ${a} oranges and basket B has ${b} oranges. How many oranges must be added to each basket so that basket A then has ${timesW(k)} as many oranges as basket B?`,
      ans: n, distract: D(n, [a - k * b, (a - b) / (k - 1), n + k]),
      explain: `Adding the same number to both baskets keeps the difference ${a} − ${b} = ${a - b}. When A is ${timesW(k)} B, the difference is ${k - 1} × B, so B must become ${a - b} ÷ ${k - 1} = ${b + n}. Hence n = ${b + n} − ${b} = ${n}.`,
    };
  });
  add('5p', 5, (r, lv) => {
    const Q = r.int(10, 20 + lv * 10), p = r.pick([4, 5, 6]), m = r.pick([1, 2, 3]), c = r.int(Math.floor((m * Q) / (p + m)) + 1, Q - 1), S = p * c - m * (Q - c);
    let cnt = 0; for (let x = 0; x <= Q; x++) if (p * x - m * (Q - x) === S) cnt++;
    chk(cnt === 1, '5p');
    return {
      text: `A test has ${Q} questions and every question must be answered. A correct answer scores ${p} points and a wrong answer loses ${m} point${m > 1 ? 's' : ''}. Ben scored ${S} points. How many questions did he answer correctly?`,
      ans: c, distract: D(c, [Q - c, c + 1, c - 1]),
      explain: `If all ${Q} answers were correct he would have ${p * Q} points. Each wrong answer costs ${p} + ${m} = ${p + m} points, so the number of wrong answers is (${p * Q} − ${S}) ÷ ${p + m} = ${Q - c}. Correct: ${Q} − ${Q - c} = ${c}.`,
    };
  });
  add('5q', 5, (r, lv) => {
    const va = r.int(3, 6), vb = r.int(4, 8), h = r.int(1, 3), t = r.int(2, 4 + lv * 2), D1 = va * (t + h) + vb * t;
    const [n1, n2] = r.shuffle(NAMES);
    return {
      text: `Towns X and Y are ${D1} km apart. ${n1} leaves X for Y at ${va} km/h. ${h} hour${h > 1 ? 's' : ''} later, ${n2} leaves Y for X at ${vb} km/h along the same road. How many hours after ${n2} leaves do they meet?`,
      ans: t, distract: D(t, [t + h, Math.round(D1 / (va + vb)), t - 1]),
      explain: `In the first ${h} hour${h > 1 ? 's' : ''}, ${n1} walks ${va * h} km, leaving ${D1 - va * h} km. Together they close the gap at ${va} + ${vb} = ${va + vb} km/h, so it takes ${D1 - va * h} ÷ ${va + vb} = ${t} hours.`,
    };
  });
  add('5r', 5, (r, lv) => {
    const ra = r.int(10, 40), rb = r.int(10, 40), drain = lv >= 2, rc = drain ? r.int(5, Math.min(ra + rb - 5, 25)) : 0, t = r.int(3, 20 + lv * 10);
    const net = ra + rb - rc, V = net * t;
    return {
      text: drain
        ? `A tank is empty. Pipe A fills it at ${ra} litres per minute and pipe B at ${rb} litres per minute, while drain C empties it at ${rc} litres per minute. The tank holds ${V} litres. If all three are opened together, how many minutes does it take to fill the tank?`
        : `A tank holds ${V} litres. Tap A fills it at ${ra} litres per minute and tap B fills it at ${rb} litres per minute. Both taps are opened together on the empty tank. How many minutes does it take to fill it?`,
      ans: t, distract: D(t, [Math.round(V / (ra + rb)) === t ? t + 3 : Math.round(V / (ra + rb)), t + 2, t - 2]),
      explain: `Net filling speed = ${ra} + ${rb}${drain ? ` − ${rc}` : ''} = ${net} litres per minute. Time = ${V} ÷ ${net} = ${t} minutes.`,
    };
  });
  add('5s', 5, (r, lv) => {
    const fs = [[1, 4, 2, 3], [2, 5, 3, 4], [1, 3, 5, 6], [1, 5, 1, 2], [3, 8, 5, 6], [1, 6, 3, 4], [2, 7, 1, 2], [1, 4, 3, 5]];
    const [p1, q1, p2, q2] = r.pick(fs), L = lcm(q1, q2), cap = L * r.int(1, 2 + lv * 2);
    const add1 = (cap * p2) / q2 - (cap * p1) / q1;
    chk(Number.isInteger(add1) && add1 >= 1, '5s');
    return {
      text: `A water tank is ${p1}/${q1} full. After ${add1} more litres are poured in, it is ${p2}/${q2} full. How many litres does the tank hold when full?`,
      ans: cap, distract: D(cap, [add1 * q2, add1 * q1, cap + L]),
      explain: `${add1} litres is ${p2}/${q2} − ${p1}/${q1} = ${(p2 * q1 - p1 * q2)}/${q1 * q2} of the tank, so the full tank is ${add1} ÷ ${(p2 * q1 - p1 * q2)} × ${q1 * q2} = ${cap} litres.`,
    };
  });
  add('5t', 5, (r, lv) => {
    const fs = [[3, 8, 2, 5], [1, 4, 1, 3], [2, 7, 1, 2], [1, 3, 2, 5], [3, 10, 1, 4], [1, 2, 1, 5], [2, 9, 1, 3], [1, 6, 3, 8]];
    const [a, b, c, d] = r.pick(fs), L = lcm(b, d), N = L * r.int(1, 3), m1 = (N * a) / b, m2 = (N * c) / d, left = N - m1 - m2;
    chk(left > 0, '5t');
    return {
      text: `A farmer had some chickens. In the morning he sold ${a}/${b} of all his chickens and in the afternoon he sold ${c}/${d} of all his chickens. He then had ${left} chickens left. How many chickens did he have at the start?`,
      ans: N, distract: D(N, [m1 + m2, N + L, left * 2]),
      explain: `He sold ${a}/${b} + ${c}/${d} = ${(a * d + c * b)}/${b * d} of the chickens, so ${(b * d - a * d - c * b)}/${b * d} of them are left. ${left} chickens is that fraction, so the total is ${N}.`,
    };
  });
  add('5u', 5, (r, lv) => {
    const k = r.pick([2, 3, 4, 5, 6]), m = r.int(6, 20 + lv * 20), L = k * m, ans = 2 * (m + 1);
    return {
      text: `A straight road is ${L} m long. Trees are planted on both sides of the road, one every ${k} m, with a tree at both ends of each side. How many trees are planted altogether?`,
      ans, distract: D(ans, [m + 1, 2 * m, ans + 2]),
      explain: `On one side there are ${L} ÷ ${k} = ${m} gaps, so ${m} + 1 = ${m + 1} trees. Both sides: 2 × ${m + 1} = ${ans}.`,
    };
  });
  add('5v', 5, (r, lv) => {
    const cps = [[1, 2], [2, 3], [3, 4], [3, 5], [4, 5], [2, 5], [5, 6], [3, 7]];
    const [p, q] = r.pick(cps), t = r.int(3, 10 + lv * 6), e = (q - p) * t, k = r.int(1, p * t - 1), d = q * t - k, n = d - e;
    chk(n >= 1 && (n + k) * q === (d + k) * p, '5v');
    return {
      text: `The numerator of a fraction is ${e} less than its denominator. If ${k} is added to both the numerator and the denominator, the fraction becomes ${p}/${q}. What is the denominator of the original fraction?`,
      ans: d, distract: D(d, [n, d + k, q * t]),
      explain: `The difference ${e} stays the same after adding ${k} to both. In ${p}/${q} the difference is ${q - p} parts, so 1 part = ${e} ÷ ${q - p} = ${t}. The new denominator is ${q} × ${t} = ${q * t}, so the original denominator is ${q * t} − ${k} = ${d}.`,
    };
  });

  /* ---- 6. Geometry ---- */
  add('6i', 6, (r, lv) => {
    const tab = {};
    for (let w = 1; w <= 9; w++) for (let dg = 1; dg <= 9; dg++) { const P = 2 * (w + 10 * dg + w); (tab[P] = tab[P] || []).push([w, dg]); }
    const uniq = Object.keys(tab).filter((P) => tab[P].length === 1);
    const P = Number(r.pick(uniq)), [w, dg] = tab[P][0], L = 10 * dg + w;
    return {
      text: `The width of a rectangle is a one-digit number of cm. Writing a digit in front of the width gives the length (for example, width 7 and length 37). The perimeter is ${P} cm. What is the area of the rectangle in cm²?`,
      ans: w * L, distract: D(w * L, [w * (L + 10), (w + 1) * L, w * L + 2 * w]),
      explain: `Length = 10 × digit + width, so the perimeter is 2 × (2 × width + 10 × digit) = ${P}, i.e. 2 × width + 10 × digit = ${P / 2}. The only possibility is width ${w} and digit ${dg}, length ${L}. Area = ${w} × ${L} = ${w * L}.`,
    };
  });
  add('6j', 6, (r, lv) => {
    const k = r.pick([3, 4, 5]), a = r.pick(k === 3 ? [2, 3, 4, 5, 6, 7, 8] : k === 4 ? [3, 6, 9, 12] : [2, 4, 6, 8, 10]);
    const w = (2 * a) / (k - 1), l = k * w;
    chk(l - a === w + a, '6j');
    const area = r.chance(0.5);
    return {
      text: `The length of a rectangle is ${k} times its width. If the length is decreased by ${a} cm and the width is increased by ${a} cm, the rectangle becomes a square. What is the ${area ? 'area' : 'perimeter'} of the original rectangle?`,
      ans: area ? l * w : 2 * (l + w), distract: D(area ? l * w : 2 * (l + w), area ? [(l - a) * (l - a), l * w + a * a, 2 * l * w] : [4 * (w + a), 2 * (l + w) + 2 * a, l + w]),
      explain: `The side of the new square is both ${k}w − ${a} and w + ${a}, so ${k - 1}w = ${2 * a} and w = ${w}, l = ${l}. ${area ? `Area = ${l} × ${w} = ${l * w}.` : `Perimeter = 2 × (${l} + ${w}) = ${2 * (l + w)}.`}`,
    };
  });
  add('6k', 6, (r, lv) => {
    const l = r.int(8, 30), w = r.int(5, l - 1);
    if (r.chance(0.5)) {
      const x = r.int(2, 6), ans = (l + 2 * x) * (w + 2 * x) - l * w;
      return { text: `A rectangular garden is ${l} m long and ${w} m wide. It is widened by ${x} m on every side, so the new garden is still a rectangle. By how many m² does its area increase?`, ans, explain: `New size: ${l + 2 * x} × ${w + 2 * x} = ${(l + 2 * x) * (w + 2 * x)} m². Old area ${l * w} m². Increase: ${ans} m².` };
    }
    const a = r.int(2, 8), b = r.int(2, 8), ans = (l + a) * (w + b) - l * w;
    return { text: `A rectangular garden is ${l} m long and ${w} m wide. Its length is extended by ${a} m and its width by ${b} m. By how many m² does its area increase?`, ans, distract: D(ans, [a * w + b * l, a * b, (a + b) * 2]), explain: `New area (${l} + ${a}) × (${w} + ${b}) = ${(l + a) * (w + b)}; old area ${l * w}. The increase is ${ans} m².` };
  });
  add('6l', 6, (r, lv) => {
    const svg = '<svg viewBox="0 0 200 120" width="200" height="120" stroke="#334" stroke-width="2" fill="none"><polygon points="100,8 190,60 100,112 10,60"/><line x1="100" y1="8" x2="100" y2="112" stroke-dasharray="5 4"/><line x1="10" y1="60" x2="190" y2="60" stroke-dasharray="5 4"/></svg>';
    let d1, d2;
    do { d1 = r.int(4, 10 + lv * 6); d2 = r.int(4, 10 + lv * 6); } while ((d1 * d2) % 2 !== 0 || d1 === d2);
    const A = (d1 * d2) / 2;
    if (lv < 2) return { text: `A rhombus has diagonals of ${d1} cm and ${d2} cm. What is its area in cm²?`, svg, ans: A, explain: `Area = ${d1} × ${d2} ÷ 2 = ${A}.` };
    if (lv === 2) return { text: `A rhombus has area ${A} cm² and one diagonal of ${d1} cm. How long is the other diagonal in cm?`, svg, ans: d2, explain: `Area = d1 × d2 ÷ 2, so d2 = 2 × ${A} ÷ ${d1} = ${d2}.` };
    const big = Math.max(d1, d2), small = Math.min(d1, d2);
    return { text: `The two diagonals of a rhombus add up to ${big + small} cm and differ by ${big - small} cm. What is the area of the rhombus in cm²?`, svg, ans: A, explain: `The diagonals are (${big + small} + ${big - small}) ÷ 2 = ${big} cm and (${big + small} − ${big - small}) ÷ 2 = ${small} cm. Area = ${big} × ${small} ÷ 2 = ${A}.` };
  });
  add('6m', 6, (r, lv) => {
    const w = r.int(5, 18), l = r.int(w + 3, w + 20);
    if (l === 2 * w) return { text: 'A square has side 9 cm. What is its area in cm²?', ans: 81, explain: '9 × 9 = 81.' };
    const P = 2 * (l + w), T = P + 2 * w;
    chk(((T - P) / 2) === w, '6m');
    return {
      text: `A rectangular field has perimeter ${P} m. It is divided by a straight line into a square field and a smaller rectangular field. The perimeters of the two small fields add up to ${T} m. What is the area of the original field in m²?`,
      ans: l * w, distract: D(l * w, [w * w, (l - w) * w, (l + 1) * w]),
      explain: `The dividing line is counted twice in the two small perimeters, so it is (${T} − ${P}) ÷ 2 = ${w} m long: this is the side of the square and the width of the field. The length is ${P} ÷ 2 − ${w} = ${l} m. Area = ${l} × ${w} = ${l * w}.`,
    };
  });
  add('6n', 6, (r, lv) => {
    const S = r.int(8, 24), b = r.int(1, Math.floor((S - 2) / 2)), s = S - 2 * b, ans = S * S - s * s;
    const px = 140, sc = px / S, bw = b * sc;
    const svg = `<svg viewBox="0 0 150 150" width="150" height="150" stroke="#334" stroke-width="2"><rect x="5" y="5" width="${px}" height="${px}" fill="#9db4ff"/><rect x="${5 + bw}" y="${5 + bw}" width="${px - 2 * bw}" height="${px - 2 * bw}" fill="#fff"/></svg>`;
    return {
      text: `A square tile of side ${S} cm has a white square hole in the middle. The shaded border is ${b} cm wide on every side. What is the area of the shaded border in cm²?`,
      svg, ans, distract: D(ans, [S * S - (S - b) * (S - b), 4 * b * S, 4 * S * b - 4 * b]),
      explain: `The white square has side ${S} − 2 × ${b} = ${s} cm. Shaded area = ${S}² − ${s}² = ${S * S} − ${s * s} = ${ans}.`,
    };
  });

  /* ---- 7. Counting ---- */
  add('7i', 7, (r, lv) => {
    const k = lv < 2 ? 3 : lv === 2 ? 4 : r.pick([4, 5]), a = r.int(1, 9);
    let b = r.int(0, 9); if (b === a) b = (a % 9) + 1;
    const pat = `${a}${b}`, lo = Math.pow(10, k - 1), hi = Math.pow(10, k) - 1;
    let c = 0;
    for (let n = lo; n <= hi; n++) if (String(n).includes(pat)) c++;
    return {
      text: `How many ${k}-digit numbers have the digit ${b} written immediately after the digit ${a}? (So the number contains "${pat}" somewhere, for example ${k === 3 ? '1' + pat : k === 4 ? '2' + pat + '1' : '3' + pat + '12'}.)`,
      ans: c, explain: `Treat "${pat}" as one block. The block can start in ${k - 1} different positions; fill the remaining ${k - 2} place${k > 3 ? 's' : ''} with digits (the first digit cannot be 0) and avoid counting a number twice. Total: ${c}.`,
    };
  });
  add('7j', 7, (r, lv) => {
    const n = r.int(4, 5 + lv), nm = r.shuffle(NAMES).slice(0, n);
    let c = 0;
    perms(nm.map((_, i) => i)).forEach((p) => { if (Math.abs(p.indexOf(0) - p.indexOf(1)) === 1) c++; });
    return {
      text: `${n} friends (${nm.join(', ')}) stand in a line for a photo. ${nm[0]} and ${nm[1]} insist on standing next to each other. In how many different orders can the line be arranged?`,
      ans: c, explain: `Glue ${nm[0]} and ${nm[1]} together as one block: there are ${n - 1} objects to arrange in ${n - 1}! ways, and the two friends can swap inside the block (× 2). Total ${c}.`,
    };
  });

  /* ---- 8. Logic ---- */
  add('8g', 8, (r, lv) => {
    const m = r.pick([[7, 'day of the week'], [12, 'month of the year']]), per = r.int(2, 5), n = m[0] * (per - 1) + r.int(1, m[0]);
    const ans = Math.ceil(n / m[0]);
    return {
      text: `There are ${n} children in a school. What is the largest number k for which we can be sure that at least k of them were born in the same ${m[1]}?`,
      ans, explain: `If at most ${ans - 1} children were born in each of the ${m[0]} possible ones, there would be at most ${m[0] * (ans - 1)} children, which is fewer than ${n}. So some ${m[1]} has at least ${ans} children.`,
    };
  }, { minLv: 2 });

  /* ---- 9. Time ---- */
  add('9f', 9, (r, lv) => {
    const dd = (d, m) => MDAYS.slice(0, m).reduce((a, b) => a + b, 0) + d;
    const m1 = r.int(2, 11), m2 = r.int(2, 11);
    if (m1 === m2) return { text: 'Today is Monday. What day of the week will it be in 14 days?', ans: 'Monday', distract: ['Tuesday', 'Sunday', 'Wednesday'], explain: '14 days is exactly 2 weeks.' };
    const d1 = r.int(1, 28), d2 = r.int(1, 28), w = r.int(0, 6);
    const diff = dd(d2, m2) - dd(d1, m1), idx = (((w + diff) % 7) + 7) % 7, ans = DAYS[idx];
    return {
      text: `In a certain year, ${d1} ${MONTHS[m1]} is a ${DAYS[w]}. What day of the week is ${d2} ${MONTHS[m2]} in the same year? (Both dates are after February.)`,
      ans, distract: [DAYS[(idx + 1) % 7], DAYS[(idx + 6) % 7], DAYS[(idx + 2) % 7]],
      explain: `The two dates are ${Math.abs(diff)} days apart. ${Math.abs(diff)} = 7 × ${Math.floor(Math.abs(diff) / 7)} + ${Math.abs(diff) % 7}, so we move ${diff >= 0 ? 'forward' : 'back'} ${Math.abs(diff) % 7} day(s) in the week from ${DAYS[w]} to ${ans}.`,
    };
  }, { fillOk: false });
  add('9g', 9, (r, lv) => {
    const yr = r.pick([2024, 2025]), m = r.int(0, 11), d = r.int(1, MDAYS[m]), n = r.int(5, 25 + lv * 30);
    const end = new Date(Date.UTC(yr, m, d + n)), f = (x) => `${x.getUTCDate()} ${MONTHS[x.getUTCMonth()]}`;
    const ans = f(end), alt = [1, -1, 2, -2].map((k) => f(new Date(Date.UTC(yr, m, d + n + k))));
    return {
      text: `A family checks into a hotel on ${d} ${MONTHS[m]} ${yr} and stays for ${n} nights. On which date do they check out? (${yr} ${yr === 2024 ? 'is' : 'is not'} a leap year.)`,
      ans, distract: alt.filter((x) => x !== ans).slice(0, 3), explain: `Counting ${n} days forward from ${d} ${MONTHS[m]} ${yr}, month lengths included, gives ${ans}.`,
    };
  }, { fillOk: false });
  add('9h', 9, (r, lv) => {
    const b = r.pick([3, 4, 5, 6, 8, 12]), a = r.int(1, b - 1), kk = r.int(Math.ceil(24 / b), Math.floor(130 / b)), trip = b * kk;
    const dep = r.int(10, 15) * 60 + r.pick([0, 5, 10, 15, 20, 30, 40, 45]), t = dep + a * kk, ans = hhmm(t);
    const th = Math.floor(trip / 60), tm = trip % 60;
    const dur = `${th ? th + ' hour' + (th > 1 ? 's' : '') : ''}${th && tm ? ' ' : ''}${tm ? tm + ' minutes' : ''}`;
    const ds = [dep + (b - a) * kk, dep + trip, t + kk, t - kk, t + 10, t - 10, t + 60, t - 5].map(hhmm).filter((x) => x !== ans);
    return {
      text: `A ferry leaves the harbour at ${Math.floor(dep / 60)}:${String(dep % 60).padStart(2, '0')} and the whole trip takes ${dur}. After ${a}/${b} of the trip the captain makes a radio call. At what time is the call? Write the answer as 4 digits (for example 1330 for 1:30 p.m.).`,
      ans, distract: Array.from(new Set(ds)).slice(0, 3),
      explain: `${a}/${b} of ${trip} minutes = ${a} × ${kk} = ${a * kk} minutes. Add that to the departure time: ${ans}.`,
    };
  }, { minLv: 2 });

  add('9i', 9, (r, lv) => {
    const t1 = r.int(6, 11) * 60 + r.pick(MIN5), t2 = t1 + r.int(50, 90 + lv * 150);
    return {
      text: `A museum opens at ${clk(t1)} and closes at ${clk(t2)}. For how many minutes is it open?`,
      ans: t2 - t1,
      explain: `From ${clk(t1)} to ${clk(t2)} is ${Math.floor((t2 - t1) / 60)} hour${Math.floor((t2 - t1) / 60) === 1 ? '' : 's'} ${(t2 - t1) % 60} minutes = ${Math.floor((t2 - t1) / 60)} × 60 + ${(t2 - t1) % 60} = ${t2 - t1} minutes.`,
    };
  });

  add('9j', 9, (r, lv) => {
    const dep = r.int(19, 23) * 60 + r.pick(MIN5), dh = r.int(3, 9), dm = r.pick(MIN5.slice(1));
    const tot = dep + dh * 60 + dm, ans = clk4(tot % 1440);
    const dis = [tot, tot - 60, tot + 60, tot - 10, tot + 10].map((x) => clk4(((x % 1440) + 1440) % 1440));
    return {
      text: `A night bus leaves at ${clk(dep)} and the journey takes ${dh} hours ${dm} minutes. At what time does it arrive the next day? Write the answer as 4 digits in the 24-hour clock (for example 6:05 a.m. is written 0605).`,
      ans, hint: 'Write 4 digits, 24-hour clock', distract: Array.from(new Set(dis.filter((x) => x !== ans))).slice(0, 3),
      explain: `${clk(dep)} + ${dh} h ${dm} min = ${Math.floor(tot / 60)}:${String(tot % 60).padStart(2, '0')}. That is past midnight, so take away 24 hours: ${clk(tot % 1440)} → ${ans}.`,
    };
  }, { minLv: 2 });

  add('9k', 9, (r, lv) => {
    const now = r.int(7, 22) * 60 + r.pick(MIN5), N = r.int(150, 400 + lv * 900);
    const tot = now + N, ans = clk4(tot % 1440), days = Math.floor(tot / 1440);
    const dis = [tot, tot - 60, tot + 60, tot - 100, tot + 100].map((x) => clk4(((x % 1440) + 1440) % 1440));
    return {
      text: `A digital clock shows ${clk(now)}. What time will it show in ${N} minutes? Write the answer as 4 digits in the 24-hour clock (for example 1:30 p.m. is written 1330).`,
      ans, hint: 'Write 4 digits, 24-hour clock', distract: Array.from(new Set(dis.filter((x) => x !== ans))).slice(0, 3),
      explain: `${N} minutes = ${Math.floor(N / 60)} hours ${N % 60} minutes. ${clk(now)} + ${Math.floor(N / 60)} h ${N % 60} min lands ${days ? `${days} day${days > 1 ? 's' : ''} later at ` : 'at '}${clk(tot % 1440)} → ${ans}.`,
    };
  }, { minLv: 2 });

  /* ---- 10. Data ---- */
  add('10d', 10, (r, lv) => {
    const m1 = r.int(2, 4), m2 = r.int(2, 4), parts = 1 + m1 + m1 * m2;
    let x;
    do { x = r.int(2, 8 + lv * 8); } while ((x * parts) % 3 !== 0);
    const A = (x * parts) / 3, big = x * m1 * m2;
    chk(x + x * m1 + big === 3 * A, '10d');
    return {
      text: `The average of three numbers is ${A}. The second number is ${timesW(m1)} the first number and the third number is ${timesW(m2)} the second number. What is the largest of the three numbers?`,
      ans: big, distract: D(big, [x * m1, A * 3 - x, x]),
      explain: `The three numbers add up to 3 × ${A} = ${3 * A}. If the first is x, the numbers are x, ${m1}x and ${m1 * m2}x, so ${parts}x = ${3 * A} and x = ${x}. The largest is ${m1 * m2} × ${x} = ${big}.`,
    };
  });
  add('10e', 10, (r, lv) => {
    const n = r.int(4, 7), c = [];
    for (let b = 8; b <= 40; b++) for (let x = 1; x <= 60; x++) { if ((x + (n - 1) * b) % n === 0 && (x + (n - 1) * b) / n !== b) c.push([b, x]); }
    const [b, x] = r.pick(c), a = (x + (n - 1) * b) / n;
    chk(n * a - (n - 1) * b === x, '10e');
    return {
      text: `The average of ${n} numbers is ${a}. When one of the numbers is removed, the average of the remaining ${n - 1} numbers is ${b}. What number was removed?`,
      ans: x, distract: D(x, [a, b, Math.abs(a - b)]),
      explain: `All ${n} numbers add up to ${n} × ${a} = ${n * a}. The remaining ${n - 1} add up to ${n - 1} × ${b} = ${(n - 1) * b}. The removed number is ${n * a} − ${(n - 1) * b} = ${x}.`,
    };
  });

  /* ---- 11. Bonus ---- */
  add('11g', 11, (r, lv) => {
    const a = r.int(12, 99), t = r.int(1, 9);
    let t2 = r.int(1, 9); if (t2 === t) t2 = (t % 9) + 1;
    const u = r.int(0, 9), b = 10 * t + u, W = a * (10 * t2 + u), ans = a * b;
    chk(W - 10 * (t2 - t) * a === ans, '11g');
    return {
      text: `Mia had to multiply ${a} by a two-digit number. She misread its tens digit ${t} as ${t2}, and her answer was ${W}. What is the correct product?`,
      ans, distract: D(ans, [W + 10 * (t2 - t) * a, W - 10 * a, W]),
      explain: `Misreading the tens digit changed the number by ${Math.abs(t2 - t)} × 10 = ${Math.abs(t2 - t) * 10}, so her product was off by ${a} × ${Math.abs(t2 - t) * 10} = ${a * Math.abs(t2 - t) * 10}. Correct product: ${W} ${t2 > t ? '−' : '+'} ${a * Math.abs(t2 - t) * 10} = ${ans}.`,
    };
  });
  add('11h', 11, (r, lv) => {
    const m = r.int(3, 6), ds = Array.from({ length: m }, (_, i) => (i === 0 ? r.int(1, 9) : r.int(1, 9)));
    const N = BigInt(ds.map((d) => String(d).repeat(3)).join('')), Q = N / 111n;
    chk(Q * 111n === N, '11h');
    const qs = Q.toString(), byDigits = r.chance(0.5);
    return {
      text: `The number ${N} is divided by 111. ${byDigits ? 'How many digits does the quotient have?' : 'What is the sum of the digits of the quotient?'}`,
      ans: byDigits ? qs.length : digits(qs).reduce((a, c) => a + c, 0),
      explain: `${N} = 111 × ${qs}: each block of three equal digits ddd is d × 111, so the quotient is ${qs}. ${byDigits ? `It has ${qs.length} digits.` : `Its digits add up to ${digits(qs).reduce((a, c) => a + c, 0)}.`}`,
    };
  });
  let bagCache = null;
  add('11i', 11, (r, lv) => {
    if (!bagCache) {
      bagCache = [];
      for (let a = 1; a <= 7; a++) for (let b = 1; b <= 7; b++) for (let c = 1; c <= 7; c++) for (let d = 1; d <= 7; d++) {
        if (a * d <= b * c || gcd(a, b) !== 1 || gcd(c, d) !== 1) continue;
        for (let m = 2; m <= 9; m++) {
          const num = m * (a + b) * (c + d), den = a * d - b * c;
          if (num % den) continue;
          const T = num / den;
          if (T % (a + b) === 0 && T % (c + d) === 0 && T <= 400) bagCache.push({ a, b, c, d, m, T });
        }
      }
    }
    const { a, b, c, d, m, T } = r.pick(bagCache), A = (T * a) / (a + b), B = T - A;
    chk(A - m > 0 && (A - m) * (c + d) === T * c, '11i');
    const it = r.pick(['corn cobs', 'apples', 'sweets']);
    const askA = r.chance(0.5);
    return {
      text: `Two bags contain ${it} in the ratio ${a} : ${b}. After ${m} ${it} are moved from the first bag to the second bag, the ratio becomes ${c} : ${d}. ${askA ? 'How many were in the first bag at the start?' : `How many ${it} are there altogether?`}`,
      ans: askA ? A : T, distract: D(askA ? A : T, [A - m, B, T + m]),
      explain: `The total ${T} stays the same. At the start the first bag is ${a}/${a + b} of the total = ${A}; afterwards it is ${c}/${c + d} of the total = ${A - m}. The ${m} moved ${it} are the difference: ${a}/${a + b} − ${c}/${c + d} = ${a * (c + d) - c * (a + b)}/${(a + b) * (c + d)} of the total. So the total is ${T}, and the first bag had ${A}.`,
    };
  });

  /* ---- 12. Fractions ---- */
  const FR = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [1, 6], [5, 6], [3, 8], [1, 10], [3, 10], [2, 7]];
  const dstr = (ans, list) => { const out = []; list.forEach((x) => { if (x !== ans && !out.includes(x)) out.push(x); }); return out.slice(0, 3); };
  add('12a', 12, (r, lv) => {
    const [a, b] = r.pick(FR), N = b * r.int(3, 8 + lv * 12), part = (N * a) / b, left = N - part, ask = r.pick(['part', 'left']);
    const it = r.pick(['stickers', 'marbles', 'apples', 'pages']), who = r.pick(NAMES);
    chk(Number.isInteger(part), '12a');
    return {
      text: `${who} has ${N} ${it}. ${who} gives away ${a}/${b} of them. How many ${it} ${ask === 'part' ? 'does ' + who + ' give away' : 'does ' + who + ' have left'}?`,
      ans: ask === 'part' ? part : left, distract: D(ask === 'part' ? part : left, [part + left === N ? (ask === 'part' ? left : part) : 0, N / b, N - a, part + a]),
      explain: `1/${b} of ${N} is ${N} ÷ ${b} = ${N / b}. So ${a}/${b} is ${N / b} × ${a} = ${part} ${it}, and ${N} − ${part} = ${left} are left.`,
    };
  });
  add('12b', 12, (r, lv) => {
    const [a, b] = r.pick([[1, 2], [1, 3], [1, 4], [2, 5], [3, 4], [2, 3], [1, 5]]), [c, d] = r.pick([[1, 2], [1, 3], [1, 4], [3, 5], [2, 3], [1, 5]]);
    const N = b * d * r.int(1, 2 + lv * 3), s1 = (N * a) / b, rest1 = N - s1, s2 = (rest1 * c) / d, left = rest1 - s2;
    chk(Number.isInteger(s1) && Number.isInteger(s2) && left > 0, '12b');
    return {
      text: `Mai has ${N * 1000} dong. She spends ${a}/${b} of it on a book, then spends ${c}/${d} of the money that is left on lunch. How many dong does she have left?`,
      ans: left * 1000, distract: D(left * 1000, [s2 * 1000, rest1 * 1000, (N - s1 - (N * c) / d) * 1000 > 0 ? (N - s1 - (N * c) / d) * 1000 : 0]),
      explain: `Book: ${a}/${b} × ${N * 1000} = ${s1 * 1000}, so ${rest1 * 1000} is left. Lunch: ${c}/${d} of ${rest1 * 1000} = ${s2 * 1000}. Left: ${rest1 * 1000} − ${s2 * 1000} = ${left * 1000} dong.`,
    };
  });
  add('12c', 12, (r, lv) => {
    const [a, b] = r.pick([[1, 2], [2, 3], [1, 3], [3, 4], [1, 4]]), [c, d] = r.pick([[3, 4], [2, 3], [5, 7], [1, 2], [3, 5], [2, 5]]);
    const k = r.int(1, 2 + lv), N = b * d * k, ans = (N * a * c) / (b * d);
    chk(Number.isInteger(ans), '12c');
    return {
      text: `${N} equal small squares make up a figure. To shade ${a}/${b} of ${c}/${d} of the whole figure, how many small squares must be shaded?`,
      ans, distract: D(ans, [(N * a) / b, (N * c) / d, ans * 2]),
      explain: `${c}/${d} of ${N} is ${(N * c) / d}. Then ${a}/${b} of ${(N * c) / d} is ${ans}. (A fraction "of" a fraction means multiply: ${a}/${b} × ${c}/${d} = ${frac(a * c, b * d)}.)`,
    };
  });
  add('12d', 12, (r, lv) => {
    const n = r.pick([2, 3, 4, 5, 6, 7, 9]), ks = [];
    for (let k = 5; k <= 12 + lv * 8; k++) if (((k * (k + 1)) / 2) % n === 0) ks.push(k);
    const k = r.pick(ks), ans = (k * (k + 1)) / 2 / n;
    return {
      text: `Let T = 1/${n} + 2/${n} + 3/${n} + … + ${k}/${n}. Find the value of T.`,
      ans, distract: D(ans, [(k * (k + 1)) / 2, ans + n, k * (k - 1) / 2 / n]),
      explain: `All the fractions have the same denominator, so add the numerators: 1 + 2 + … + ${k} = ${k} × ${k + 1} ÷ 2 = ${(k * (k + 1)) / 2}. Then T = ${(k * (k + 1)) / 2}/${n} = ${ans}.`,
    };
  });
  add('12e', 12, (r, lv) => {
    for (let t = 0; t < 200; t++) {
      const set = [];
      while (set.length < 4) { const d = r.int(3, 9 + lv * 3), n = r.int(1, d - 1); if (!set.some(([x, y]) => x * d === y * n)) set.push([n, d]); }
      const vals = set.map(([n, d]) => n / d), top = Math.max(...vals);
      if (vals.filter((v) => Math.abs(v - top) < 0.04).length > 1) continue;
      const best = set[vals.indexOf(top)], ans = best[0] + '/' + best[1], dis = set.filter((x) => x !== best).map(([n, d]) => n + '/' + d);
      return {
        text: `Which of these fractions is the greatest: ${set.map(([n, d]) => n + '/' + d).join(', ')}?`,
        ans, distract: dis,
        explain: `Turn them into decimals: ${set.map(([n, d]) => `${n}/${d} ≈ ${(n / d).toFixed(3)}`).join(', ')}. The greatest is ${ans}. (Or use a common denominator.)`,
      };
    }
    throw new Error('12e');
  }, { fillOk: false });
  add('12f', 12, (r, lv) => {
    for (let t = 0; t < 200; t++) {
      const bo = r.int(8, 20 + lv * 10), gi = r.int(8, 20 + lv * 10), z = r.int(2, 10);
      const tot = bo + gi + z, ans = frac(gi + z, tot);
      const dis = dstr(ans, [frac(gi, bo + gi), frac(gi + z, bo + gi), frac(bo, tot), frac(z, tot), frac(gi, tot)]);
      if (dis.length < 3 || ans === '1/1') continue;
      return {
        text: `A group has ${bo} boys and ${gi} girls. Then ${z} more girls join the group. What fraction of the group are girls now? (Answer in simplest form.)`,
        ans, distract: dis,
        explain: `Girls now: ${gi} + ${z} = ${gi + z}. Everyone: ${bo} + ${gi} + ${z} = ${tot}. Fraction = ${gi + z}/${tot}${ans !== (gi + z) + '/' + tot ? ' = ' + ans : ''}.`,
      };
    }
    throw new Error('12f');
  }, { fillOk: false });
  add('12g', 12, (r, lv) => {
    const sets = [[3, 2, 10], [4, 2, 5], [3, 4, 12], [2, 5, 10], [3, 6, 9], [4, 8, 16], [2, 3, 12]];
    const [x, y, z] = r.pick(sets), L = lcm(lcm(x, y), z), rest = L - L / x - L / y - L / z;
    chk(rest > 0, '12g');
    const k = r.int(2, 6 + lv * 4), N = L * k, W = rest * k, ds = [x, y, z], pick = r.pick(ds), ans = N / pick;
    const names = { red: x, blue: y, green: z };
    const asked = r.pick(Object.keys(names)), a2 = N / names[asked];
    return {
      text: `A bag holds some marbles. 1/${x} of them are red, 1/${y} are blue, 1/${z} are green and the other ${W} marbles are white. How many ${asked} marbles are there?`,
      ans: a2, distract: D(a2, [N, W, a2 * 2]),
      explain: `Red + blue + green = 1/${x} + 1/${y} + 1/${z} = ${L / x + L / y + L / z}/${L} of the bag, so the white marbles are ${rest}/${L}. ${W} white marbles ÷ ${rest} × ${L} = ${N} marbles in all. ${asked[0].toUpperCase() + asked.slice(1)}: ${N} ÷ ${names[asked]} = ${a2}.`,
    };
  });
  add('12h', 12, (r, lv) => {
    const [p, q] = r.pick([[1, 3], [1, 2], [1, 4], [2, 5], [1, 5]]), k = r.pick(lv >= 2 ? [3, 3, 4] : [2, 3]);
    const left = Math.pow(q - p, k), whole = Math.pow(q, k), ans = frac(whole - left, whole);
    const dis = dstr(ans, [frac(left, whole), frac(k * p, q), frac(p, q), frac(whole - left - 1, whole), frac(whole - 1, whole)]);
    const ords = ['first', 'second', 'third', 'fourth'], dogs = r.shuffle(['Ann', 'Ben', 'Cara', 'Dan']).slice(0, k);
    return {
      text: `${k} children find a plate of cakes one after another. The ${ords[0]} child eats ${p}/${q} of all the cakes, then each next child eats ${p}/${q} of the cakes that are left. What fraction of all the cakes have the children eaten altogether? (Answer in simplest form.)`,
      ans, distract: dis,
      explain: `After each child, ${q - p}/${q} of the cakes remain. After ${k} children the remaining fraction is (${q - p}/${q})^${k} = ${frac(left, whole)}. So they ate 1 − ${frac(left, whole)} = ${ans}.`,
    };
  }, { fillOk: false });
  add('12i', 12, (r, lv) => {
    const [a, b] = r.pick([[2, 5], [3, 4], [1, 2], [2, 3], [3, 5], [3, 10]]), M = b * r.int(40, 120 + lv * 100), d = r.int(10, Math.min(90, (M * a) / b - 5)), B = (M * a) / b - d;
    chk(Number.isInteger(B) && B > 0, '12i');
    return {
      text: `Tom has ${M} baht. Sam has ${d} baht less than ${a}/${b} of Tom's money. How many baht does Sam have?`,
      ans: B, distract: D(B, [(M * a) / b, (M * a) / b + d, M - d]),
      explain: `${a}/${b} of ${M} = ${M} ÷ ${b} × ${a} = ${(M * a) / b}. Sam has ${(M * a) / b} − ${d} = ${B} baht.`,
    };
  });
  add('12j', 12, (r, lv) => {
    for (let t = 0; t < 200; t++) {
      const b = r.int(3, 9 + lv * 3), d = r.int(3, 9 + lv * 3), a = r.int(1, b - 1), c = r.int(1, d - 1);
      if (b === d) continue;
      const n = a * d + c * b, m = b * d, ans = frac(n, m);
      const dis = dstr(ans, [frac(a + c, b + d), frac(a * c, m), frac(Math.abs(a * d - c * b) || 1, m), frac(n + 1, m), frac(n, m + b)]);
      if (dis.length < 3 || n >= m * 2) continue;
      return {
        text: `Work out ${a}/${b} + ${c}/${d}. (Answer in simplest form.)`,
        ans, distract: dis,
        explain: `Use the common denominator ${m}: ${a}/${b} = ${a * d}/${m} and ${c}/${d} = ${c * b}/${m}. Sum = ${n}/${m}${ans !== n + '/' + m ? ' = ' + ans : ''}. Never add the denominators.`,
      };
    }
    throw new Error('12j');
  }, { fillOk: false });

  /* =================== 13. Date & time calculation =================== */
  const DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const dow = (y, m, d) => new Date(Date.UTC(y, m, d)).getUTCDay();
  const dAdd = (y, m, d, n) => { const t = new Date(Date.UTC(y, m, d + n)); return [t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()]; };
  const dBetween = (y1, m1, d1, y2, m2, d2) => Math.round((Date.UTC(y2, m2, d2) - Date.UTC(y1, m1, d1)) / 86400000);
  const dTxt = (y, m, d) => `${d} ${MONTHS[m]}`;
  const wdDis = (r, ans) => r.shuffle(DOW.filter((x) => x !== ans)).slice(0, 3);
  const clk = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  const clk4 = (t) => String(Math.floor(t / 60)).padStart(2, '0') + String(t % 60).padStart(2, '0');
  const ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth'];
  const MIN5 = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

  add('13a', 13, (r, lv) => {
    const i = r.int(0, 6), back = lv > 1 && r.int(0, 1) === 1;
    let N = r.int(15, 40 + lv * 150); if (N % 7 === 0) N += r.int(1, 6);
    const idx = back ? (((i - N) % 7) + 7) % 7 : (i + N) % 7, ans = DOW[idx];
    return {
      text: `Today is ${DOW[i]}. What day of the week ${back ? `was it ${N} days ago` : `will it be ${N} days from today`}?`,
      ans, distract: wdDis(r, ans),
      explain: `A week has 7 days, and ${N} = 7 × ${Math.floor(N / 7)} + ${N % 7}. Whole weeks change nothing, so count ${N % 7} day${N % 7 === 1 ? '' : 's'} ${back ? 'back' : 'on'} from ${DOW[i]} → ${ans}.`,
    };
  }, { fillOk: false });

  add('13b', 13, (r, lv) => {
    const y = r.pick([2024, 2025, 2026, 2027, 2028]);
    const m1 = r.int(0, 7), m2 = m1 + r.int(1, Math.min(4, 11 - m1)), d1 = r.int(1, 28), d2 = r.int(1, 28);
    const w1 = dow(y, m1, d1), ans = DOW[dow(y, m2, d2)], diff = dBetween(y, m1, d1, y, m2, d2);
    return {
      text: `In ${y}, ${d1} ${MONTHS[m1]} is a ${DOW[w1]}. What day of the week is ${d2} ${MONTHS[m2]} in the same year? (${y} ${isLeap(y) ? 'is' : 'is not'} a leap year.)`,
      ans, distract: wdDis(r, ans),
      explain: `From ${d1} ${MONTHS[m1]} to ${d2} ${MONTHS[m2]} is ${diff} days. ${diff} = 7 × ${Math.floor(diff / 7)} + ${diff % 7}, so move ${diff % 7} day${diff % 7 === 1 ? '' : 's'} on from ${DOW[w1]} → ${ans}.`,
    };
  }, { fillOk: false });

  add('13c', 13, (r, lv) => {
    const leap = r.int(0, 1) === 1, y = leap ? 2024 : 2026, N = r.int(35, leap ? 366 : 365);
    const [, m, d] = dAdd(y, 0, 1, N - 1), ans = dTxt(y, m, d);
    const dis = [1, -1, 2, -2].map((k) => { const [, m2, d2] = dAdd(y, 0, 1, N - 1 + k); return dTxt(y, m2, d2); });
    const before = Array.from({ length: m }, (_, k) => (k === 1 && leap ? 29 : MDAYS[k]));
    const sum = before.reduce((a, b) => a + b, 0);
    return {
      text: `A year has ${leap ? 366 : 365} days: day 1 is 1 January and day ${leap ? 366 : 365} is 31 December. What is the date of day ${N} of that year? (It ${leap ? 'is' : 'is not'} a leap year, so February has ${leap ? 29 : 28} days.)`,
      ans, distract: Array.from(new Set(dis.filter((x) => x !== ans))).slice(0, 3),
      explain: `${m ? `January to ${MONTHS[m - 1]} use ${before.join(' + ')} = ${sum} days, so day ${N} is day ${N - sum} of ${MONTHS[m]}` : `Day ${N} is still in January`} → ${ans}.`,
    };
  }, { fillOk: false });

  add('13f', 13, (r, lv) => {
    const y = r.pick([2024, 2026]), m1 = r.int(0, 8), m2 = m1 + r.int(1, Math.min(3, 11 - m1));
    const d1 = r.int(1, 28), d2 = r.int(1, 28), diff = dBetween(y, m1, d1, y, m2, d2), both = r.int(0, 1) === 1;
    const months = Array.from({ length: m2 - m1 - 1 }, (_, k) => (m1 + 1 + k === 1 && isLeap(y) ? 29 : MDAYS[m1 + 1 + k]));
    const firstLeft = (m1 === 1 && isLeap(y) ? 29 : MDAYS[m1]) - d1;
    return {
      text: `In ${y}, how many days are there from ${d1} ${MONTHS[m1]} to ${d2} ${MONTHS[m2]}${both ? ', counting both of those days' : ', not counting the first day'}? (${y} ${isLeap(y) ? 'is' : 'is not'} a leap year.)`,
      ans: diff + (both ? 1 : 0),
      explain: `Days left in ${MONTHS[m1]}: ${firstLeft}.${months.length ? ` Whole months in between: ${months.length > 1 ? `${months.join(' + ')} = ` : ''}${months.reduce((a, b) => a + b, 0)}.` : ''} Days in ${MONTHS[m2]}: ${d2}. Total ${diff}${both ? `, and counting the first day as well gives ${diff + 1}` : ''}.`,
    };
  });

  add('13g', 13, (r, lv) => {
    const y = r.pick([2024, 2025, 2026, 2027]), m = r.int(0, 11), wd = r.int(0, 6), k = r.int(1, 3);
    const w1 = dow(y, m, 1), first = 1 + (((wd - w1) % 7) + 7) % 7, ans = first + 7 * (k - 1);
    if (ans > (m === 1 && isLeap(y) ? 29 : MDAYS[m])) return { text: `In ${y}, 1 ${MONTHS[m]} is a ${DOW[w1]}. On which date is the first ${DOW[wd]} of ${MONTHS[m]}?`, ans: first, explain: `From ${DOW[w1]} on the 1st, count on to the next ${DOW[wd]}: the ${first}${first === 1 ? 'st' : 'th'}.` };
    return {
      text: `In ${y}, 1 ${MONTHS[m]} is a ${DOW[w1]}. A club meets on the ${ORD[k]} ${DOW[wd]} of ${MONTHS[m]}. On which date does the club meet?`,
      ans,
      explain: `The first ${DOW[wd]} of ${MONTHS[m]} ${y} is the ${first}${first === 1 ? 'st' : first === 2 ? 'nd' : first === 3 ? 'rd' : 'th'}. Each later ${DOW[wd]} is 7 days on, so the ${ORD[k]} one is ${first} + 7 × ${k - 1} = ${ans}.`,
    };
  });

  add('13h', 13, (r, lv) => {
    const g = (x, z) => (z ? g(z, x % z) : x);
    let a = r.pick([4, 5, 6]), b = r.pick([8, 9, 10, 12, 15]);
    while (b % a === 0) b = r.pick([9, 10, 12, 15]);
    const L = (a * b) / g(a, b);
    const y = 2026, m = r.int(0, 8), d = r.int(1, 20), [, m2, d2] = dAdd(y, m, d, L);
    const ans = dTxt(y, m2, d2);
    const dis = [1, -1, 7, a + b].map((kk) => { const [, m3, d3] = dAdd(y, m, d, L + kk); return dTxt(y, m3, d3); });
    return {
      text: `Nam waters the plants every ${a} days and Lan waters them every ${b} days. They both water the plants on ${d} ${MONTHS[m]} ${y}. On which date do they next water the plants on the same day?`,
      ans, distract: Array.from(new Set(dis.filter((x) => x !== ans))).slice(0, 3),
      explain: `They meet again after the lowest common multiple of ${a} and ${b}, which is ${L} days. ${d} ${MONTHS[m]} + ${L} days = ${ans}.`,
    };
  }, { fillOk: false, minLv: 2 });

  add('13i', 13, (r, lv) => {
    const y = r.int(2016, 2032), m = r.int(0, 11), d = r.int(1, 28);
    const w1 = dow(y, m, d), ans = DOW[dow(y + 1, m, d)], n = dBetween(y, m, d, y + 1, m, d);
    return {
      text: `If ${d} ${MONTHS[m]} ${y} is a ${DOW[w1]}, what day of the week is ${d} ${MONTHS[m]} ${y + 1}?`,
      ans, distract: wdDis(r, ans),
      explain: `There are ${n} days between the two dates because ${n === 366 ? 'a 29 February falls in between' : 'no 29 February falls in between'}. ${n} = 7 × ${Math.floor(n / 7)} + ${n % 7}, so the day moves on ${n % 7} → ${ans}.`,
    };
  }, { fillOk: false });

  add('13j', 13, (r, lv) => {
    const y = r.int(2014, 2034), m = r.int(0, 11), d = r.int(1, 28);
    const k = r.int(2, 3 + lv * 2), back = lv > 1 && r.int(0, 1) === 1, y2 = back ? y - k : y + k;
    const w1 = dow(y, m, d), ans = DOW[dow(y2, m, d)];
    const n = Math.abs(dBetween(y, m, d, y2, m, d));
    const leaps = n - 365 * k;
    return {
      text: `If ${d} ${MONTHS[m]} ${y} is a ${DOW[w1]}, what day of the week ${back ? 'was' : 'is'} ${d} ${MONTHS[m]} ${y2}?`,
      ans, distract: wdDis(r, ans),
      explain: `${k} years hold ${n} days: ${k} × 365 = ${365 * k}${leaps ? `, plus ${leaps} day${leaps === 1 ? '' : 's'} for the ${leaps === 1 ? '29 February' : `${leaps} 29 Februarys`} in between` : ', and no 29 February falls in between'}. ${n} = 7 × ${Math.floor(n / 7)} + ${n % 7}, so the day moves ${back ? 'back' : 'on'} ${n % 7} from ${DOW[w1]} → ${ans}.`,
    };
  }, { fillOk: false });

  add('13k', 13, (r, lv) => {
    const y = r.pick([2024, 2025, 2026, 2027, 2028, 2032, 2036]), leap = isLeap(y);
    const w1 = dow(y, 0, 1), ans = DOW[dow(y, 11, 31)], n = leap ? 366 : 365;
    return {
      text: `1 January ${y} is a ${DOW[w1]}. What day of the week is 31 December of the same year? (${y} ${leap ? 'is' : 'is not'} a leap year.)`,
      ans, distract: wdDis(r, ans),
      explain: `${y} has ${n} days, so 31 December is ${n - 1} days after 1 January. ${n - 1} = 7 × ${Math.floor((n - 1) / 7)}${(n - 1) % 7 ? ` + ${(n - 1) % 7}, so move ${(n - 1) % 7} day${(n - 1) % 7 === 1 ? '' : 's'} on from ${DOW[w1]}` : ' exactly, a whole number of weeks, so the weekday does not change'} → ${ans}. In a${leap ? ' leap' : 'n ordinary'} year the last day of the year is ${leap ? 'one day further on than' : 'the same weekday as'} the first.`,
    };
  }, { fillOk: false });

  add('13l', 13, (r, lv) => {
    const leap = r.int(0, 1) === 1, y = leap ? 2024 : 2026, N = r.int(40, leap ? 366 : 365);
    const w1 = dow(y, 0, 1), ans = DOW[dow(y, 0, N)];
    const [, m2, d2] = dAdd(y, 0, 1, N - 1);
    return {
      text: `In a year of ${leap ? 366 : 365} days, 1 January is a ${DOW[w1]}. What day of the week is day ${N} of that year? (It ${leap ? 'is' : 'is not'} a leap year.)`,
      ans, distract: wdDis(r, ans),
      explain: `Day ${N} is ${N - 1} days after day 1. ${N - 1} = 7 × ${Math.floor((N - 1) / 7)}${(N - 1) % 7 ? ` + ${(N - 1) % 7}, so count ${(N - 1) % 7} day${(N - 1) % 7 === 1 ? '' : 's'} on from ${DOW[w1]}` : ' exactly, a whole number of weeks, so the weekday does not change'} → ${ans}. (Day ${N} is ${dTxt(y, m2, d2)}.)`,
    };
  }, { fillOk: false });

  add('13m', 13, (r, lv) => {
    const y = r.pick([2024, 2025, 2026, 2027, 2028]), m = r.int(0, 11), wd = r.int(0, 6);
    const len = m === 1 && isLeap(y) ? 29 : MDAYS[m], w1 = dow(y, m, 1);
    const first = 1 + (((wd - w1) % 7) + 7) % 7, ans = Math.floor((len - first) / 7) + 1;
    const dates = []; for (let d = first; d <= len; d += 7) dates.push(d);
    return {
      text: `In ${y}, 1 ${MONTHS[m]} is a ${DOW[w1]} and ${MONTHS[m]} has ${len} days${m === 1 ? ` (${y} ${isLeap(y) ? 'is' : 'is not'} a leap year)` : ''}. How many ${DOW[wd]}s are there in ${MONTHS[m]} ${y}?`,
      ans, distract: [3, 4, 5, 6].filter((x) => x !== ans).map(String),
      explain: `The first ${DOW[wd]} is the ${first}${first === 1 ? 'st' : first === 2 ? 'nd' : first === 3 ? 'rd' : 'th'}, then every 7 days: ${dates.join(', ')}. That is ${ans} ${DOW[wd]}s.`,
    };
  });

  add('13n', 13, (r, lv) => {
    const cen = lv > 1 && r.int(0, 1) === 1;
    const ans = cen ? r.pick([1600, 2000, 2400, 1200]) : r.pick([2024, 2028, 2032, 2036, 2016, 2012]);
    const wrong = cen ? [1700, 1800, 1900, 2100, 2200, 2300] : [2025, 2026, 2027, 2030, 2031, 2034, 2035];
    return {
      text: `Which of these years is a leap year?`,
      ans: String(ans), distract: r.shuffle(wrong).slice(0, 3).map(String),
      explain: `A year is a leap year when it divides by 4, except a century year, which must divide by 400. ${ans} ÷ 4 = ${ans / 4}${ans % 100 === 0 ? ` and ${ans} ÷ 400 = ${ans / 400}` : ''}, so ${ans} is a leap year.${cen ? ' The other century years here divide by 4 but not by 400, so they are ordinary years of 365 days.' : ''}`,
    };
  }, { fillOk: false });

  add('13o', 13, (r, lv) => {
    const y = r.pick([2024, 2025, 2026, 2028]), m = r.int(3, 11), d = r.int(1, 28);
    let N = r.int(30, 60 + lv * 150); if (N % 7 === 0) N += r.int(1, 6);
    const [y2, m2, d2] = dAdd(y, m, d, -N), w = dow(y, m, d), ans = DOW[dow(y2, m2, d2)];
    return {
      text: `${d} ${MONTHS[m]} ${y} is a ${DOW[w]}. What day of the week was it ${N} days earlier?`,
      ans, distract: wdDis(r, ans),
      explain: `${N} = 7 × ${Math.floor(N / 7)} + ${N % 7}, so count ${N % 7} day${N % 7 === 1 ? '' : 's'} back from ${DOW[w]} → ${ans}. (The date is ${dTxt(y2, m2, d2)} ${y2}.)`,
    };
  }, { fillOk: false });

  add('13p', 13, (r, lv) => {
    const y = r.int(2015, 2030), m = r.int(0, 11), d = r.int(1, 28), w1 = dow(y, m, d);
    let y2 = y + 1; while (dow(y2, m, d) !== w1) y2++;
    const gap = y2 - y, leaps = Math.abs(dBetween(y, m, d, y2, m, d)) - 365 * gap;
    return {
      text: `${d} ${MONTHS[m]} ${y} is a ${DOW[w1]}. In which year does ${d} ${MONTHS[m]} next fall on a ${DOW[w1]} again?`,
      ans: String(y2), distract: r.shuffle([y + 1, y + 5, y + 6, y + 7, y + 11, y + 12].filter((x) => x !== y2)).slice(0, 3).map(String),
      explain: `Each ordinary year moves the weekday on 1 and each leap day moves it on 1 more. From ${y} to ${y2} there are ${gap} years with ${leaps} leap day${leaps === 1 ? '' : 's'}, a total shift of ${gap + leaps} = 7 × ${(gap + leaps) / 7} days — a whole number of weeks, so the weekday repeats in ${y2}.`,
    };
  }, { fillOk: false, minLv: 3 });

  /* ---------- exports ---------- */
  ITMC.gensFor = (topic) => G.filter((x) => x.topic === topic);
})(globalThis);

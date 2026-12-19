/* Question builder, exam blueprints, practice sets, scoring */
(function (g) {
  const ITMC = (g.ITMC = g.ITMC || {});
  const L = 'ABCDEFGH';

  /* Scoring per ITMC 2024–2027 structure (max 175) */
  ITMC.PARTS = {
    1: { name: 'Part 1', range: 'questions 1–12', type: 'Multiple choice', right: 4, wrong: 0, blank: 1 },
    2: { name: 'Part 2', range: 'questions 13–24', type: 'Multiple choice', right: 6, wrong: 0, blank: 1.5 },
    3: { name: 'Part 3', range: 'questions 25–29', type: 'Fill-in answer', right: 7, wrong: 0, blank: 0 },
    4: { name: 'Bonus', range: 'question 30', type: 'Fill-in answer', right: 20, wrong: -7, blank: 0 },
  };
  ITMC.MAX_SCORE = 175;
  ITMC.EXAM_MINUTES = 90;
  ITMC.MEDALS = [[108.5, 'Gold'], [93, 'Silver'], [77.5, 'Bronze'], [62, 'Merit']];

  function numDistract(n, r) {
    const cand = [n + 1, n - 1, n + 2, n - 2, n + 10, n - 10, n + 5, n - 5, n * 2, Math.round(n / 2), n + 3, n - 3, n + 11, n - 11, n + 100, n - 100];
    const ok = cand.filter((x) => x !== n && Number.isInteger(x) && (n === 0 ? x >= 0 : x >= 1));
    return r.shuffle(Array.from(new Set(ok)));
  }

  ITMC.makeQuestion = function (gen, r, lv, type) {
    const o = gen.fn(r, lv);
    const ans = String(o.ans);
    const q = { gen: gen.id, topic: gen.topic, lv, text: o.text, svg: o.svg || '', explain: o.explain || '', ans, type };
    if (type === 'mc') {
      let ds;
      if (o.distract) ds = o.distract.map(String);
      else if (/^-?\d+$/.test(ans)) ds = numDistract(Number(ans), r).map(String);
      else ds = [];
      ds = Array.from(new Set(ds.filter((x) => x !== ans))).slice(0, 3);
      let opts = [ans].concat(ds);
      if (opts.every((x) => /^-?\d+$/.test(x))) opts.sort((a, b) => Number(a) - Number(b));
      else opts = r.shuffle(opts);
      q.options = opts;
    } else {
      q.hint = o.hint || 'Type your answer';
    }
    return q;
  };

  /* use = { genId: times shown } (this student's earlier diagnostics + this test so far). When given, pick the
     least-used question type of the topic (this test weighs 10x), so every attempt shows new types. */
  const pickGen = (r, topic, lv, used, needFill, use, spread) => {
    let pool = ITMC.gensFor(topic).filter((x) => (!needFill || x.fillOk !== false) && (x.minLv || 1) <= lv);
    if (!pool.length) pool = ITMC.gensFor(topic);
    if (use && spread) {
      const sc = (x) => (use.past[x.id] || 0) + 10 * (use.now[x.id] || 0);
      const lo = Math.min(...pool.map(sc));
      return r.pick(pool.filter((x) => sc(x) === lo));
    }
    const fresh = pool.filter((x) => !used.has(x.id));
    return r.pick(fresh.length ? fresh : pool);
  };

  const BLUEPRINTS = {
    diag: {
      // Topic mix follows the real papers (2019 + 3 past papers): ~45% word problems & geometry,
      // easy arithmetic/geometry/time/data in Part 1, word problems in Part 2, every topic at least once.
      p1: [1, 1, 2, 3, 4, 5, 6, 6, 6, 9, 9, 10],
      p2: [1, 2, 3, 3, 5, 5, 5, 5, 6, 6, 7, 10],
      p3: [1, 5, 5, 6, 8],
      p4: [11],
    },
  };

  /* Diagnostic blueprint: copy the exact topic-by-position structure of one real paper
     (Official 2019, Past papers 1-4 added 12 Dec, ITMC 2011-2025 added 14 Dec, ITMC 2025 National round added 17 Dec, ITMC 2024 Preliminary added 18 Dec), chosen at random per test. */
  ITMC.REAL_PLAN_KEYS = ['official2019', 'paper1', 'paper2', 'paper3', 'paper4', 'itmc2011', 'itmc2012', 'itmc2013', 'itmc2020', 'itmc2021', 'itmc2022', 'itmc2023', 'itmc2025', 'itmc2025nat', 'itmc2024pre'];
  /* The topic-by-question layout of one real paper, so a generated paper can follow it exactly. */
  ITMC.planFrom = function (key) {
    const qs = (ITMC.PAPERS || {})[key] || [];
    if (qs.length !== 30) return null;
    const of = (a, b) => qs.filter((q) => q.no >= a && q.no <= b).sort((x, y) => x.no - y.no).map((q) => q.topic);
    const p3 = of(25, 29).map((t) => (t === 11 ? 8 : t)); // part 3 uses ordinary topics; 11 is reserved for the bonus
    return { p1: of(1, 12), p2: of(13, 24), p3, p4: [11], from: key };
  };
  ITMC.realPlan = function (r) {
    const P = ITMC.PAPERS || {}, keys = ITMC.REAL_PLAN_KEYS.filter((k) => (P[k] || []).length === 30);
    if (!keys.length) return BLUEPRINTS.diag;
    return ITMC.planFrom(r.pick(keys)) || BLUEPRINTS.diag;
  };

  ITMC.buildExam = function (seed, bp, avoid, genPast) {
    const use = genPast ? { past: genPast, now: {} } : null;
    const r = ITMC.rng(seed);
    const plan = bp === 'diag' ? ITMC.realPlan(r) : typeof bp === 'string' && bp.slice(0, 5) === 'like:' ? ITMC.planFrom(bp.slice(5)) || BLUEPRINTS.diag : bp ? BLUEPRINTS[bp] : {
      p1: r.shuffle([1, 1, 2, 3, 9, 10, 5, 6, 4, 7, 8, 3]),
      p2: r.shuffle([2, 4, 5, 5, 6, 6, 7, 7, 8, 8, 3, 4]),
      p3: r.shuffle([2, 4, 5, 6, 7, 8, 3]).slice(0, 5),
      p4: [11],
    };
    const qs = [];
    const seen = new Set(avoid || []);
    [[1, plan.p1], [2, plan.p2], [3, plan.p3], [4, plan.p4]].forEach(([part, topics]) => {
      const used = new Set();
      topics.forEach((t) => {
        const fill = part >= 3;
        const lv = part === 1 ? 1 : part === 2 ? 2 : 3;
        let q = null;
        for (let tries = 0; tries < (avoid ? 60 : 12); tries++) {
          const gen = pickGen(r, t, part === 1 ? 1 : lv, used, fill, use, tries < 8);
          const cand = ITMC.makeQuestion(gen, r, lv, fill ? 'fill' : 'mc');
          if (!seen.has(cand.text)) { q = cand; used.add(gen.id); if (use) use.now[gen.id] = (use.now[gen.id] || 0) + 1; break; }
        }
        if (!q) q = ITMC.makeQuestion(pickGen(r, t, lv, used, fill), r, lv, fill ? 'fill' : 'mc');
        if (!q.gen) q.gen = '';
        seen.add(q.text);
        q.part = part;
        q.no = qs.length + 1;
        q.id = `s${seed}-q${q.no}`;
        qs.push(q);
      });
    });
    return qs;
  };

  ITMC.EXAMS = [
    { id: 'diag', added: '2026-12-11', title: 'Diagnostic test', desc: 'Every new attempt copies the exact topic-by-question structure of one of the 15 real papers (2011-2025, Official 2019 and Past papers 1-4) with brand-new questions. Each attempt favours question types the student has not met yet, so repeated tests cover every type that can appear.', seed: 2026, bp: 'diag', fresh: true },
    { id: 'mock1', added: '2026-12-11', title: 'Mock exam 1', desc: 'Full 90-minute practice paper.', seed: 101 },
    { id: 'mock2', added: '2026-12-11', title: 'Mock exam 2', desc: 'Full 90-minute practice paper.', seed: 202 },
    { id: 'mock3', added: '2026-12-11', title: 'Mock exam 3', desc: 'Full 90-minute practice paper.', seed: 303 },
    { id: 'mock4', added: '2026-12-11', title: 'Mock exam 4', desc: 'Full 90-minute practice paper.', seed: 404 },
    { id: 'mock5', added: '2026-12-11', title: 'Mock exam 5', desc: 'Full 90-minute practice paper.', seed: 505 },
    { id: 'mock6', added: '2026-12-11', title: 'Mock exam 6', desc: 'Full 90-minute practice paper.', seed: 606 },
    { id: 'official2019', added: '2026-12-12', title: 'Official ITMC 2019 (Grade 4)', desc: 'The real 2019 national paper (29 questions + 1 bonus). Questions 1-29 are the same as Past paper 1. Medal estimate uses the ITMC rule thresholds (2019 cut-offs are not published).', paper: 'official2019', cutBasis: 'rule' },
    { id: 'paper1', added: '2026-12-12', title: 'Past paper 1', desc: 'Real ITMC 2018 Preliminary paper (CodeMath collection), with figures.', paper: 'paper1' },
    { id: 'paper2', added: '2026-12-12', title: 'Past paper 2', desc: 'Real past ITMC Grade 4 paper (CodeMath collection).', paper: 'paper2' },
    { id: 'paper3', added: '2026-12-12', title: 'Past paper 3', desc: 'Real past ITMC Grade 4 paper (CodeMath collection); multi-part items adapted to one answer.', paper: 'paper3' },
    { id: 'paper4', added: '2026-12-12', title: 'Past paper 4', desc: 'Real past ITMC Grade 4 paper (CodeMath collection); multi-part items adapted to one answer.', paper: 'paper4' },
    { id: 'itmc2011', added: '2026-12-14', title: 'ITMC 2011 (Grade 4)', desc: 'Real ITMC 2011 Grade 4 paper (29 questions + 1 bonus), with figures. Scored with the standard ITMC rules used in this app.', paper: 'itmc2011', cutBasis: 'rule' },
    { id: 'itmc2012', added: '2026-12-14', title: 'ITMC 2012 (Grade 4)', desc: 'Real ITMC 2012 Grade 4 paper (29 questions + 1 bonus), with figures. Scored with the standard ITMC rules used in this app.', paper: 'itmc2012', cutBasis: 'rule' },
    { id: 'itmc2013', added: '2026-12-14', title: 'ITMC 2013 (Grade 4)', desc: 'Real ITMC 2013 Grade 4 paper (29 questions + 1 bonus), with figures. Scored with the standard ITMC rules used in this app.', paper: 'itmc2013', cutBasis: 'rule' },
    { id: 'itmc2020', added: '2026-12-14', title: 'ITMC 2020 (Grade 4)', desc: 'Real ITMC 2020 Grade 4 paper (29 questions + 1 bonus), with figures. Scored with the standard ITMC rules used in this app.', paper: 'itmc2020', cutBasis: 'rule' },
    { id: 'itmc2021', added: '2026-12-14', title: 'ITMC 2021 (Grade 4)', desc: 'Real ITMC 2021 Grade 4 paper (29 questions + 1 bonus), with figures. Scored with the standard ITMC rules used in this app.', paper: 'itmc2021', cutBasis: 'rule' },
    { id: 'itmc2022', added: '2026-12-14', title: 'ITMC 2022 (Grade 4)', desc: 'Real ITMC 2022 Grade 4 paper (29 questions + 1 bonus), with figures. Scored with the standard ITMC rules used in this app.', paper: 'itmc2022', cutBasis: 'rule' },
    { id: 'itmc2023', added: '2026-12-14', title: 'ITMC 2023 (Grade 4)', desc: 'Real ITMC 2023 Grade 4 paper (29 questions + 1 bonus), with figures. Scored with the standard ITMC rules used in this app.', paper: 'itmc2023', cutBasis: 'rule' },
    { id: 'itmc2025', added: '2026-12-14', title: 'ITMC 2025 (Grade 4)', desc: 'Real ITMC 2025 Grade 4 paper (29 questions + 1 bonus), with figures. Scored with the standard ITMC rules used in this app.', paper: 'itmc2025', cutBasis: 'rule' },
    { id: 'mock7', added: '2026-12-19', title: 'Mock exam 7 (2025 National round pattern)', desc: 'Brand-new questions every attempt, laid out question by question like the ITMC 2025 National round paper: the same topic in the same place, the same 12 + 12 + 5 + bonus shape.', seed: 707, bp: 'like:itmc2025nat' },
    { id: 'mock8', added: '2026-12-19', title: 'Mock exam 8 (2024 Preliminary pattern)', desc: 'Brand-new questions every attempt, laid out question by question like the ITMC 2024 Preliminary paper: the same topic in the same place, the same 12 + 12 + 5 + bonus shape.', seed: 808, bp: 'like:itmc2024pre' },
    { id: 'mock9', added: '2026-12-19', title: 'Mock exam 9 (2025 National round pattern)', desc: 'Brand-new questions every attempt, laid out question by question like the ITMC 2025 National round paper: the same topic in the same place, the same 12 + 12 + 5 + bonus shape.', seed: 909, bp: 'like:itmc2025nat' },
    { id: 'mock10', added: '2026-12-19', title: 'Mock exam 10 (2024 Preliminary pattern)', desc: 'Brand-new questions every attempt, laid out question by question like the ITMC 2024 Preliminary paper: the same topic in the same place, the same 12 + 12 + 5 + bonus shape.', seed: 1010, bp: 'like:itmc2024pre' },
    { id: 'mock11', added: '2026-12-19', title: 'Mock exam 11 (2025 National round pattern)', desc: 'Brand-new questions every attempt, laid out question by question like the ITMC 2025 National round paper: the same topic in the same place, the same 12 + 12 + 5 + bonus shape.', seed: 1111, bp: 'like:itmc2025nat' },
    { id: 'itmc2024pre', added: '2026-12-18', title: 'ITMC 2024 Preliminary round (Grade 4)', desc: 'The real ITMC 2024 Preliminary Round Grade 4 paper (29 questions + 1 bonus) from the CodeMath.vn collection, with figures. Answers and worked explanations added for this app; three printing mistakes in the source are corrected and flagged in the explanations. Scored with the standard ITMC rules.', paper: 'itmc2024pre', cutBasis: 'rule' },
    { id: 'comp01', added: '2026-12-17', title: 'Compilation paper 01 (2018 Pre-NE)', desc: 'Paper \u0110\u1ec0 S\u1ed0 01 of the \u201cT\u1ed5ng h\u1ee3p \u0111\u1ec1 thi ITMC kh\u1ed1i 4\u201d collection: the 2018 Preliminary National Examination. Same questions as Past paper 1, offered again as a separate sitting so a fresh attempt can be scored on its own.', paper: 'paper1', cutBasis: 'rule' },
    { id: 'comp02', added: '2026-12-17', title: 'Compilation paper 02', desc: 'Paper \u0110\u1ec0 S\u1ed0 02 of the \u201cT\u1ed5ng h\u1ee3p \u0111\u1ec1 thi ITMC kh\u1ed1i 4\u201d collection. Same questions as Past paper 2, offered again as a separate sitting so a fresh attempt can be scored on its own.', paper: 'paper2', cutBasis: 'rule' },
    { id: 'comp03', added: '2026-12-17', title: 'Compilation paper 03', desc: 'Paper \u0110\u1ec0 S\u1ed0 03 of the \u201cT\u1ed5ng h\u1ee3p \u0111\u1ec1 thi ITMC kh\u1ed1i 4\u201d collection. Same questions as Past paper 3; multi-part items are adapted to one answer. Offered again as a separate sitting so a fresh attempt can be scored on its own.', paper: 'paper3', cutBasis: 'rule' },
    { id: 'comp04', added: '2026-12-17', title: 'Compilation paper 04', desc: 'Paper \u0110\u1ec0 S\u1ed0 04 of the \u201cT\u1ed5ng h\u1ee3p \u0111\u1ec1 thi ITMC kh\u1ed1i 4\u201d collection. Same questions as Past paper 4; multi-part items are adapted to one answer. Offered again as a separate sitting so a fresh attempt can be scored on its own.', paper: 'paper4', cutBasis: 'rule' },
    { id: 'itmc2025nat', added: '2026-12-17', title: 'ITMC 2025 National round (Grade 4)', desc: 'The 2025 National round Grade 4 paper (29 questions + 1 bonus), reconstructed from students\u2019 recollections by MATHX.vn, with figures. Answers and worked explanations added for this app. Scored with the standard ITMC rules.', paper: 'itmc2025nat', cutBasis: 'rule' },
  ];
  ITMC.getExam = (id) => ITMC.EXAMS.find((e) => e.id === id);
  /* Real past papers (static data in js/papers/*.js) -> the same question objects the generators produce */
  ITMC.paperQuestions = function (key) {
    return ((ITMC.PAPERS || {})[key] || []).map((p) => {
      const q = { gen: 'paper', topic: p.topic, lv: 0, text: p.text, svg: '', img: p.img || '', explain: p.explain || '', ans: String(p.ans), type: p.type, part: p.part, no: p.no, id: `${key}-q${p.no}` };
      if (p.type === 'mc') q.options = p.options.slice(); else q.hint = 'Type your answer';
      return q;
    });
  };
  /* A real paper is the source of truth for its own answers. If one is corrected after a test was
     sat, the attempt still carries the old answer in its saved question list, so refresh it from the
     paper and mark the paper again. Only answers and explanations are touched, and only when the
     saved options still match the paper's, so stored option numbers keep their meaning. */
  ITMC.remark = function (at) {
    if (!at || !at.qs || !at.answers) return false;
    const exam = ITMC.getExam(at.examId);
    const paper = exam && exam.paper ? (ITMC.PAPERS || {})[exam.paper] : null;
    if (!paper) return false;
    let touched = false;
    at.qs.forEach((q) => {
      const p = paper.find((x) => x.no === q.no);
      if (!p || p.type !== q.type) return;
      if (q.type === 'mc' && (!q.options || !p.options || q.options.length !== p.options.length || q.options.some((o, i) => o !== p.options[i]))) return;
      if (String(p.ans) !== String(q.ans)) { q.ans = String(p.ans); touched = true; }
      if (p.explain && p.explain !== q.explain) { q.explain = p.explain; touched = true; }
    });
    if (!touched) return false;
    const sc = ITMC.scoreExam(at.qs, at.answers);
    at.remarked = true;
    if (sc.total === at.score) return false;
    at.score = sc.total; at.parts = sc.parts; at.byTopic = sc.byTopic;
    return true;
  };

  ITMC.questionsOf = (exam, seed, avoid, genPast) => (exam.paper ? ITMC.paperQuestions(exam.paper) : ITMC.buildExam(seed === undefined ? exam.seed : seed, exam.bp, avoid, genPast));

  /* Practice set for a topic: cycles generators with rising difficulty */
  ITMC.practiceSet = function (topic, round, n) {
    const r = ITMC.rng(topic * 7919 + round * 104729 + 17);
    const gens = r.shuffle(ITMC.gensFor(topic));
    const out = [];
    for (let i = 0; i < (n || 8); i++) {
      const gen = gens[i % gens.length];
      const lv = [1, 2, 3][Math.floor(i / gens.length) % 3] === undefined ? 1 : Math.min(3, 1 + Math.floor((i * 3) / (n || 8)));
      const eff = Math.max(lv, gen.minLv || 1);
      const fill = eff >= 3 && gen.fillOk !== false;
      const q = ITMC.makeQuestion(gen, r, eff, fill ? 'fill' : 'mc');
      q.id = `p${topic}-${round}-${i}`; q.no = i + 1; q.part = 0;
      out.push(q);
    }
    return out;
  };

  ITMC.isCorrect = function (q, v) {
    if (v === undefined || v === null || v === '') return false;
    const norm = (s) => String(s).trim().toLowerCase().replace(/\s+/g, '');
    if (q.type === 'mc') return q.options[v] === q.ans;
    return norm(v) === norm(q.ans);
  };
  ITMC.isBlank = (v) => v === undefined || v === null || v === '';

  ITMC.scoreExam = function (qs, answers) {
    let total = 0;
    const parts = { 1: 0, 2: 0, 3: 0, 4: 0 };
    const byTopic = {};
    qs.forEach((q) => {
      const rule = ITMC.PARTS[q.part], v = answers[q.id];
      const bt = (byTopic[q.topic] = byTopic[q.topic] || { ok: 0, n: 0 });
      bt.n++;
      let pts;
      if (ITMC.isBlank(v)) pts = rule.blank;
      else if (ITMC.isCorrect(q, v)) { pts = rule.right; bt.ok++; }
      else pts = rule.wrong;
      parts[q.part] += pts; total += pts;
    });
    return { total, parts, byTopic };
  };

  /* Published National Round cut-offs (source: CodeMath summary of organiser results; the
     organiser has used the same scale for 2025 and 2026; earlier seasons are not available). */
  ITMC.PAST_CUTOFFS = [
    { year: 2025, gold: 108.5, silver: 93, bronze: 77.5, merit: 62, top4: 171 },
    { year: 2026, gold: 108.5, silver: 93, bronze: 77.5, merit: 62, top4: 169 },
  ];
  /* No published 2019 Grade 4 cut-offs were found; papers flagged cutBasis:'rule' use the organiser's minimum-percentage rules instead (Gold >= 70%, Silver >= 50%, Bronze >= 35% of 175). */
  ITMC.RULE_CUTOFFS = { label: 'ITMC rule thresholds (Gold 70%, Silver 50%, Bronze 35% of 175)', gold: 122.5, silver: 87.5, bronze: 61.25, merit: null };
  ITMC.cutoffsFor = (examId) => { const e = ITMC.getExam(examId); return e && e.cutBasis === 'rule' ? ITMC.RULE_CUTOFFS : ITMC.PAST_CUTOFFS[ITMC.PAST_CUTOFFS.length - 1]; };
  ITMC.AWARDS = [['Gold', 'gold'], ['Silver', 'silver'], ['Bronze', 'bronze'], ['Merit', 'merit']];

  /* points earned for one question */
  ITMC.qResult = function (q, v) {
    const rule = ITMC.PARTS[q.part];
    if (ITMC.isBlank(v)) return { status: 'blank', pts: rule.blank, max: rule.right };
    if (ITMC.isCorrect(q, v)) return { status: 'correct', pts: rule.right, max: rule.right };
    return { status: 'wrong', pts: rule.wrong, max: rule.right };
  };
  ITMC.showAnswer = function (q, v) {
    if (ITMC.isBlank(v)) return '— (blank)';
    return q.type === 'mc' ? `${L[v]}. ${q.options[v]}` : String(v);
  };
  ITMC.showCorrect = function (q) {
    return q.type === 'mc' ? `${L[q.options.indexOf(q.ans)]}. ${q.ans}` : q.ans;
  };

  /* Rough chance of reaching each cut-off on exam day, from the student's recent full-paper scores.
     Normal model: mean of the last 5 scores, spread = max(sample sd, 10 points). */
  const erf = (x) => { const t = 1 / (1 + 0.3275911 * Math.abs(x)); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
  const cdf = (z) => 0.5 * (1 + erf(z / Math.SQRT2));
  ITMC.medalChance = function (scores, cutOverride) {
    const xs = scores.slice(-5);
    if (!xs.length) return null;
    const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
    const sd0 = xs.length > 1 ? Math.sqrt(xs.reduce((a, b) => a + (b - mean) * (b - mean), 0) / (xs.length - 1)) : 0;
    const sd = Math.max(sd0, 10);
    const cut = cutOverride || ITMC.PAST_CUTOFFS[ITMC.PAST_CUTOFFS.length - 1];
    return {
      n: xs.length, mean, sd,
      rows: ITMC.AWARDS.filter(([, k]) => cut[k] != null).map(([name, k]) => ({ name, cut: cut[k], p: 1 - cdf((cut[k] - mean) / sd) })),
      confidence: xs.length >= 4 ? 'moderate' : xs.length >= 2 ? 'low' : 'very low',
    };
  };
})(globalThis);

/* Portal: routing + pages. State is kept in localStorage (progress survives a refresh). */
(function () {
  const $app = document.getElementById('app');
  const KEY = 'itmc.v1';
  const EXAM_DAY = new Date(2026, 11, 20);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  S = Object.assign({ attempts: [], practice: {}, plan: {}, runs: {}, studentName: '' }, S);
  const save = () => {
    const o = Object.assign({}, S);
    if (ITMC.store.enabled()) delete o.attempts; // shared history lives online, not in this browser
    localStorage.setItem(KEY, JSON.stringify(o));
  };
  S.pending = S.pending || [];
  const store = ITMC.store;
  const same = (a, b) => store.key(a) === store.key(b);
  /* attempts that belong to the current student (all attempts when no name is set yet) */
  const mine = () => (S.studentName ? S.attempts.filter((a) => !a.name || same(a.name, S.studentName)) : S.attempts);
  let netMsg = '';
  const banner = document.createElement('div');
  banner.id = 'net-banner'; banner.hidden = true;
  document.body.insertBefore(banner, document.getElementById('app'));
  const setNet = (m) => { netMsg = m; banner.textContent = m; banner.hidden = !m; };
  async function syncRemote() {
    if (!store.enabled()) return;
    try {
      const legacy = S.attempts.filter((a) => a.answers && a.id);          // old browser-only history -> upload once
      const queue = legacy.concat(S.pending);
      if (queue.length) { await store.add(queue); S.pending = []; }
      S.attempts = await store.list();
      setNet('');
    } catch (e) {
      setNet('Could not reach the shared history (' + e.message.slice(0, 60) + '). Showing what is saved on this device.');
    }
    save();
  }
  let cleanup = null;

  const topicName = (id) => ITMC.TOPICS.find((t) => t.id === id).name;
  const fmt = (n) => (Math.round(n * 10) / 10).toString().replace('.', ',');
  const mmss = (s) => { s = Math.max(0, Math.round(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };

  /* ---------- strength per topic (exam attempts + practice) ---------- */
  function strength() {
    const t = {};
    ITMC.TOPICS.forEach((x) => (t[x.id] = { ok: 0, n: 0 }));
    mine().forEach((a) => Object.entries(a.byTopic || {}).forEach(([k, v]) => { t[k].ok += v.ok; t[k].n += v.n; }));
    Object.entries(S.practice).forEach(([k, v]) => { t[k].ok += v.ok; t[k].n += v.n; });
    return t;
  }
  const level = (v) => (v.n === 0 ? 'none' : v.ok / v.n >= 0.75 ? 'good' : v.ok / v.n >= 0.5 ? 'mid' : 'low');
  function strengthBars(links) {
    const st = strength();
    return `<div class="bars">${ITMC.TOPICS.map((t) => {
      const v = st[t.id], p = v.n ? Math.round((100 * v.ok) / v.n) : 0;
      return `<a class="bar ${level(v)}" ${links ? `href="#/itmc/topic/${t.id}"` : ''}><span class="bar-l">${t.icon} ${t.id}. ${esc(t.name)}</span><span class="bar-t"><i style="width:${p}%"></i></span><span class="bar-v">${v.n ? `${p}% (${v.ok}/${v.n})` : 'no data yet'}</span></a>`;
    }).join('')}</div>`;
  }

  /* ---------- plan ---------- */
  const T = (id) => [`#/itmc/topic/${id}`, `${ITMC.TOPICS.find((x) => x.id === id).icon} ${id}. ${topicName(id)}`];
  const PLAN = [
    { d: '11 Dec', title: 'Take the diagnostic test', note: 'Timed, 90 minutes, no prior revision needed. The result shows which topics are strong or weak.', links: [['#/itmc/exam/diag', '🧪 Diagnostic test']] },
    { d: '12 Dec', title: 'Topics 1, 2, 9', note: 'Read the theory, do all the exercises of each topic, learn the vocabulary.', links: [T(1), T(2), T(9)] },
    { d: '13 Dec', title: 'Topics 3, 4', note: 'Sequences and divisibility.', links: [T(3), T(4)] },
    { d: '14 Dec', title: 'Topic 5 + Mock exam 1', note: 'Word problems carry the most marks. Do Mock 1 against the clock.', links: [T(5), ['#/itmc/exam/mock1', '📄 Mock exam 1']] },
    { d: '15 Dec', title: 'Topics 6, 7', note: 'Geometry, counting figures, combinatorics.', links: [T(6), T(7)] },
    { d: '16 Dec', title: 'Topics 8, 10, 11 + Mock exam 2', note: 'Logic, data, bonus questions.', links: [T(8), T(10), T(11), ['#/itmc/exam/mock2', '📄 Mock exam 2']] },
    { d: '17 Dec', title: 'Mock exam 3 + fix mistakes', note: 'Go through every wrong answer and note the question types that cause errors.', links: [['#/itmc/exam/mock3', '📄 Mock exam 3']] },
    { d: '18 Dec', title: 'Mock exam 4 + weak topics', note: 'Practise strategy: leave unsure questions blank and attempt the bonus only when certain.', links: [['#/itmc/exam/mock4', '📄 Mock exam 4']] },
    { d: '19 Dec', title: 'Light review, early night', note: 'Review mistakes and vocabulary. Mocks 5 and 6 are optional extras.', links: [['#/itmc/exam/mock5', '📄 Mock exam 5'], ['#/itmc/exam/mock6', '📄 Mock exam 6']] },
  ];

  /* ---------- pages ---------- */
  function pageHome() {
    const days = Math.ceil((EXAM_DAY - new Date(new Date().toDateString())) / 86400000);
    const hasDiag = mine().some((a) => a.examId === 'diag');
    const done = PLAN.filter((_, i) => S.plan[i]).length;
    const weak = ITMC.TOPICS.map((t) => [t, strength()[t.id]]).filter(([, v]) => v.n && v.ok / v.n < 0.6).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n).slice(0, 3);
    $app.innerHTML = `
      <section class="hero">
        <div><h1>${days > 0 ? `<b>${days}</b> day${days === 1 ? '' : 's'} to the exam on 20 Dec` : days === 0 ? 'Exam day – good luck!' : 'The exam has taken place'}</h1>
        <p>National Round ITMC · 90 minutes · 29 questions + 1 bonus · max 175 points.</p></div>
        <a class="btn primary big" href="${hasDiag ? '#/itmc/exams' : '#/itmc/exam/diag'}">${hasDiag ? 'Choose a mock exam' : '🧪 Start the diagnostic test'}</a>
      </section>
      ${weak.length ? `<section class="card warn"><h2>Review these first</h2><p>${weak.map(([t, v]) => `<a href="#/itmc/topic/${t.id}">${t.icon} ${esc(t.name)} (${Math.round((100 * v.ok) / v.n)}%)</a>`).join(' · ')}</p></section>` : ''}
      <section class="card"><h2>9-day crash-course plan <small>${done}/${PLAN.length} days done</small></h2>
        <ol class="plan">${PLAN.map((p, i) => `
          <li class="${S.plan[i] ? 'done' : ''}">
            <label class="chk"><input type="checkbox" data-plan="${i}" ${S.plan[i] ? 'checked' : ''}><span></span></label>
            <div class="plan-body"><div class="plan-title"><b>${p.d}</b> · ${esc(p.title)}</div><div class="muted">${esc(p.note)}</div>
            <div class="chips">${p.links.map(([h, l]) => `<a class="chip" href="${h}">${esc(l)}</a>`).join('')}</div></div>
          </li>`).join('')}</ol></section>
      <section class="card"><h2>Mastery by topic</h2>${strengthBars(true)}<p class="muted">Based on exams and exercises completed. Green ≥ 75% · amber 50–75% · red &lt; 50%.</p></section>`;
    $app.querySelectorAll('[data-plan]').forEach((c) => c.addEventListener('change', () => { S.plan[c.dataset.plan] = c.checked; save(); c.closest('li').classList.toggle('done', c.checked); }));
  }

  function pageTopics() {
    const st = strength();
    $app.innerHTML = `<h1>Revision topics</h1><p class="muted">Each topic has a short theory summary, worked examples and self-marked exercises. Work through all 11 topics once.</p>
      <div class="grid">${ITMC.TOPICS.map((t) => `<a class="card topic ${level(st[t.id])}" href="#/itmc/topic/${t.id}"><div class="ti">${t.icon}</div><div><b>${t.id}. ${esc(t.name)}</b><div class="muted">${esc(t.en)}</div><div class="muted small">${st[t.id].n ? `${st[t.id].n} answered · ${Math.round((100 * st[t.id].ok) / st[t.id].n)}% correct` : 'Not started'}</div></div></a>`).join('')}</div>`;
  }

  function pageTopic(id) {
    id = Number(id);
    const t = ITMC.TOPICS.find((x) => x.id === id), th = ITMC.THEORY[id];
    if (!t) return (location.hash = '#/itmc/topics');
    let round = 0;
    const counted = new Set();
    $app.innerHTML = `
      <p class="crumb"><a href="#/itmc/topics">← All topics</a></p>
      <h1>${t.icon} ${t.id}. ${esc(t.name)} <small>${esc(t.en)}</small></h1>
      <section class="card"><h2>Key ideas</h2><ul class="key">${th.key.map((k) => `<li>${esc(k)}</li>`).join('')}</ul>
        <h3>Worked examples (tap to reveal)</h3>${th.ex.map(([q, a]) => `<details class="ex"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}
        <h3>Exam vocabulary <a class="small" href="#/itmc/glossary">(full glossary)</a></h3><dl class="vocab">${th.vocab.map((v) => vocabItem(ITMC.GLOSSARY.find((x) => x[0] === v))).join('')}</dl></section>
      <section><div class="row"><h2>Exercises</h2><button class="btn" id="newset">🔄 New set</button></div><div id="qs"></div></section>`;
    const draw = () => {
      const box = $app.querySelector('#qs'); box.innerHTML = '';
      ITMC.practiceSet(id, round, 8).forEach((q) => {
        const el = document.createElement('itmc-question'); box.appendChild(el);
        el.setup({ q, mode: 'practice', badge: q.type === 'fill' ? 'Fill-in' : 'Multiple choice', onChange: (v, revealed) => {
          if (revealed && !counted.has(q.id)) {
            counted.add(q.id);
            const p = (S.practice[id] = S.practice[id] || { ok: 0, n: 0 });
            p.n++; if (ITMC.isCorrect(q, v)) p.ok++;
            save();
          }
        } });
      });
    };
    $app.querySelector('#newset').addEventListener('click', () => { round++; draw(); window.scrollTo({ top: $app.querySelector('#qs').offsetTop - 80, behavior: 'smooth' }); });
    draw();
  }

  function pageExams() {
    $app.innerHTML = `<h1>Mock exams</h1><p class="muted">Each paper follows the ITMC structure: Part 1 (12 questions), Part 2 (12), Part 3 (5 fill-in) and 1 bonus. 90 minutes. Results are saved.</p>
      <div class="grid">${ITMC.EXAMS.map((e) => {
        const at = mine().filter((a) => a.examId === e.id), run = S.runs[e.id];
        const best = at.length ? Math.max(...at.map((a) => a.score)) : null;
        const left = run && run.timed ? ITMC.EXAM_MINUTES * 60 - (Date.now() - run.start) / 1000 : null;
        return `<div class="card exam"><h3>${esc(e.title)}</h3><p class="muted">${esc(e.desc)}</p>
          ${best !== null ? `<p>Best score: <b>${fmt(best)}</b>/175 · attempts: ${at.length}</p>` : ''}
          <a class="btn primary" href="#/itmc/exam/${e.id}">${run ? `Resume${left !== null ? ` (${mmss(left)} left)` : ''}` : 'Start'}</a>
          ${at.length ? `<details><summary>History</summary><ul class="hist">${at.slice().reverse().map((a) => `<li>${new Date(a.ts).toLocaleString('en-GB')} · ${esc(a.name || '—')} · <b>${fmt(a.score)}</b> points · <a href="#/itmc/review/${a.id}">review</a></li>`).join('')}</ul></details>` : ''}</div>`;
      }).join('')}</div>`;
  }

  const vocabItem = ([t, d, e]) => `<div class="vocab-i"><dt>${esc(t)}</dt><dd>${esc(d)}<em>“${esc(e)}”</em></dd></div>`;

  function pageGlossary() {
    $app.innerHTML = `<h1>Maths glossary</h1><p class="muted">${ITMC.GLOSSARY.length} common terms from ITMC papers: operations, word-problem phrases, geometry and time. Learn a few every day.</p>
      <input id="gs" class="search" type="search" placeholder="Search a term, e.g. quotient, perimeter, both ends…" autocomplete="off">
      <dl class="vocab" id="gl"></dl>`;
    const draw = (q) => {
      const k = q.trim().toLowerCase();
      $app.querySelector('#gl').innerHTML = ITMC.GLOSSARY.filter(([t, d]) => !k || t.toLowerCase().includes(k) || d.toLowerCase().includes(k)).map(vocabItem).join('') || '<p class="muted">No matching term.</p>';
    };
    $app.querySelector('#gs').addEventListener('input', (e) => draw(e.target.value));
    draw('');
  }

  /* ---------- exam flow ---------- */
  function pageExam(id) {
    const exam = ITMC.getExam(id);
    if (!exam) return (location.hash = '#/itmc/exams');
    let run = S.runs[id];
    if (run && exam.fresh && !run.qs && !Object.keys(run.answers || {}).length) { delete S.runs[id]; save(); run = null; }
    if (!run) return examIntro(exam);
    examRun(exam, run);
  }

  function examIntro(exam) {
    $app.innerHTML = `<p class="crumb"><a href="#/itmc/exams">← Mock exams</a></p><h1>${esc(exam.title)}</h1>
      <section class="card"><h2>Before you start</h2>
        <table class="rules"><thead><tr><th>Part</th><th>Type</th><th>Correct</th><th>Wrong</th><th>Blank</th></tr></thead><tbody>
        ${[1, 2, 3, 4].map((k) => { const p = ITMC.PARTS[k]; return `<tr><td>${p.name} (${p.range})</td><td>${p.type}</td><td>+${fmt(p.right)}</td><td>${fmt(p.wrong)}</td><td>${p.blank ? '+' + fmt(p.blank) : '0'}</td></tr>`; }).join('')}
        </tbody></table>
        <ul class="key"><li>29 questions + 1 bonus question, maximum 175 points.</li><li>Every question has a <b>✎ Scratch</b> button that opens a scratch area (use Apple Pencil on iPad).</li><li>In Parts 1–2 only guess if you can rule out at least 2 options. Attempt the bonus only when sure (a wrong answer costs 7 points).</li></ul>
        <p><label class="namefield"><b>Student name</b> <span class="req">(required)</span><input id="sname" type="text" maxlength="60" autocomplete="name" placeholder="Type the student's name" value="${esc(S.studentName || '')}"></label><span class="err" id="nerr" hidden>Please enter the student's name before starting.</span></p>
        <label class="inline"><input type="checkbox" id="timed" checked> Timed: ${ITMC.EXAM_MINUTES} minutes (auto-submits when time is up)</label>
        <p><button class="btn primary big" id="go">▶ Start the exam</button></p></section>`;
    $app.querySelector('#go').addEventListener('click', async () => {
      const nm = $app.querySelector('#sname').value.trim().replace(/\s+/g, ' ');
      if (!nm) { $app.querySelector('#nerr').hidden = false; $app.querySelector('#sname').focus(); return; }
      S.studentName = nm;
      const run0 = { start: Date.now(), timed: $app.querySelector('#timed').checked, answers: {}, name: nm };
      if (exam.fresh) {
        // brand-new question list every attempt, avoiding every question already used in this exam
        const avoid = new Set(ITMC.questionsOf(exam).map((q) => q.text));
        S.attempts.filter((a) => a.examId === exam.id && a.qs && same(a.name, nm)).forEach((a) => a.qs.forEach((q) => avoid.add(q.text)));
        if (store.enabled()) { try { (await store.seen(nm, exam.id)).forEach((t) => avoid.add(t)); } catch (e) { /* offline: fall back to local knowledge */ } }
        run0.qs = ITMC.questionsOf(exam, Math.floor(Math.random() * 1e9) + 1, avoid);
      }
      S.runs[exam.id] = run0;
      save(); pageExam(exam.id);
    });
  }

  function examRun(exam, run) {
    const qs = run.qs || ITMC.questionsOf(exam);
    const total = ITMC.EXAM_MINUTES * 60;
    $app.innerHTML = `
      <div class="run-bar"><div class="run-title">${esc(exam.title)}</div>
        <div class="run-prog"><span id="done">0</span>/${qs.length} answered</div>
        ${run.timed ? '<div class="timer" id="timer">90:00</div>' : '<div class="timer off">Untimed</div>'}
        <button class="btn primary" id="submit">Submit</button></div>
      <div id="qs"></div><p class="end"><button class="btn primary big" id="submit2">Submit exam</button></p>`;
    const box = $app.querySelector('#qs');
    const updateDone = () => { $app.querySelector('#done').textContent = qs.filter((q) => !ITMC.isBlank(run.answers[q.id])).length; };
    qs.forEach((q) => {
      if ([1, 13, 25, 30].includes(q.no)) {
        const p = ITMC.PARTS[q.part];
        box.insertAdjacentHTML('beforeend', `<div class="part-h"><b>${p.name}</b> · ${p.range} · ${p.type}<span>Correct +${fmt(p.right)} · Wrong ${fmt(p.wrong)} · Blank ${p.blank ? '+' + fmt(p.blank) : '0'}</span></div>`);
      }
      const el = document.createElement('itmc-question'); box.appendChild(el);
      el.setup({ q, mode: 'exam', value: run.answers[q.id], badge: q.part === 4 ? 'BONUS 20 points' : q.type === 'fill' ? 'Fill-in' : 'Multiple choice', onChange: (v) => {
        if (v === undefined) delete run.answers[q.id]; else run.answers[q.id] = v;
        save(); updateDone();
      } });
    });
    updateDone();
    const submit = async (auto) => {
      const blanks = qs.filter((q) => ITMC.isBlank(run.answers[q.id])).length;
      if (!auto && !confirm(blanks ? `${blanks} question${blanks > 1 ? 's are' : ' is'} unanswered. Submit now?` : 'Submit the exam?')) return;
      const sc = ITMC.scoreExam(qs, run.answers);
      const used = Math.min(total, (Date.now() - run.start) / 1000);
      const att = { id: 'a' + Date.now(), examId: exam.id, ts: Date.now(), score: sc.total, parts: sc.parts, byTopic: sc.byTopic, answers: run.answers, timed: run.timed, used, qs, name: run.name || S.studentName || '' };
      S.attempts.push(att); delete S.runs[exam.id];
      if (store.enabled()) {
        try { await store.add(att); } catch (e) { S.pending.push(att); setNet('Result saved on this device; it will upload to the shared history next time (' + e.message.slice(0, 50) + ').'); }
      }
      save();
      location.hash = '#/itmc/review/' + att.id;
    };
    $app.querySelector('#submit').addEventListener('click', () => submit(false));
    $app.querySelector('#submit2').addEventListener('click', () => submit(false));
    if (run.timed) {
      const el = $app.querySelector('#timer');
      const tick = () => {
        const left = total - (Date.now() - run.start) / 1000;
        el.textContent = mmss(left);
        el.classList.toggle('warn', left < 600); el.classList.toggle('danger', left < 300);
        if (left <= 0) { clearInterval(iv); alert('Time is up! Your paper is being submitted.'); submit(true); }
      };
      const iv = setInterval(tick, 1000); tick();
      cleanup = () => clearInterval(iv);
    }
  }

  function breakdown(qs, at) {
    const g = { correct: [0, 0], wrong: [0, 0], blank: [0, 0] };
    qs.forEach((q) => { const r = ITMC.qResult(q, at.answers[q.id]); g[r.status][0]++; g[r.status][1] += r.pts; });
    return `<p class="muted"><b>How the score adds up:</b> ${g.correct[0]} correct = ${fmt(g.correct[1])} · ${g.wrong[0]} wrong = ${fmt(g.wrong[1])} · ${g.blank[0]} blank = ${fmt(g.blank[1])} → <b>${fmt(g.correct[1] + g.wrong[1] + g.blank[1])}</b>. Blank answers earn +1 in Part 1 and +1.5 in Part 2 (0 in Part 3 and the bonus); a wrong answer earns 0 (−7 for the bonus).</p>`;
  }

  function medalSection(at) {
    const scores = S.attempts.filter((a) => a.ts <= at.ts && same(a.name, at.name)).map((a) => a.score);
    const mc = ITMC.medalChance(scores);
    const cut = ITMC.PAST_CUTOFFS;
    const ach = ITMC.AWARDS.filter(([, k]) => at.score >= cut[cut.length - 1][k]).map(([n]) => n)[0];
    return `<section class="card"><h2>Medal outlook</h2>
      <p>This paper: <b>${fmt(at.score)}</b> / ${ITMC.MAX_SCORE} → ${ach ? `at or above the <b>${ach}</b> cut-off` : 'below the Merit cut-off'} of past years.</p>
      <h3>Past National Round cut-offs</h3>
      <div class="tbl-wrap"><table class="rules"><thead><tr><th>Year</th><th>Gold</th><th>Silver</th><th>Bronze</th><th>Merit</th><th>Top Grade 4 score</th></tr></thead><tbody>${cut.map((c) => `<tr><td>${c.year}</td><td>${c.gold}</td><td>${c.silver}</td><td>${c.bronze}</td><td>${c.merit}</td><td>${c.top4}</td></tr>`).join('')}</tbody></table></div>
      <p class="muted small">Only 2025 and 2026 are published (same scale both years); earlier seasons are not available. Source: CodeMath summary of organiser results – confirm with the organiser.</p>
      <h3>Estimated chance on exam day</h3>
      <div class="tbl-wrap"><table class="rules"><thead><tr><th>Award</th><th>Cut-off</th><th>Estimated chance</th></tr></thead><tbody>${mc.rows.map((r) => `<tr><td>${r.name}</td><td>${r.cut}</td><td><div class="prob"><i style="width:${Math.round(r.p * 100)}%"></i><b>${Math.round(r.p * 100)}%</b></div></td></tr>`).join('')}</tbody></table></div>
      <p class="muted small">Based on your last ${mc.n} paper${mc.n > 1 ? 's' : ''} (average ${fmt(mc.mean)}, assumed spread ±${Math.round(mc.sd)}). Confidence: ${mc.confidence}. Practice papers are generated, not real past papers, so treat this as a rough guide; it gets more reliable with more attempts.</p></section>`;
  }

  let histFilter = null; // null = default (current student), '' = everyone
  async function pageHistory() {
    if (store.enabled()) { $app.innerHTML = '<p class="card">Loading shared history…</p>'; await syncRemote(); }
    if (histFilter === null) histFilter = ''; // global history: show everyone by default
    const names = Array.from(new Map(S.attempts.filter((a) => a.name).map((a) => [store.key(a.name), a.name])).values()).sort((x, y) => x.localeCompare(y));
    const list = S.attempts.filter((a) => !histFilter || same(a.name, histFilter)).slice().reverse();
    const scores = histFilter ? list.slice().reverse().map((a) => a.score) : [];
    const mc = scores.length ? ITMC.medalChance(scores) : null;
    const cut = ITMC.PAST_CUTOFFS[ITMC.PAST_CUTOFFS.length - 1];
    $app.innerHTML = `<h1>Completed exams</h1>
      <div class="row"><p class="muted">${store.enabled() ? 'Shared history – everyone using this site sees the same list.' : 'History saved in this browser only.'} ${S.attempts.length} result${S.attempts.length === 1 ? '' : 's'}.</p>
        <label class="inline">Student <select id="hf" class="sel"><option value="">All students</option>${names.map((n) => `<option value="${esc(n)}" ${histFilter && same(n, histFilter) ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label></div>
      ${list.length ? `<section class="card"><div class="tbl-wrap"><table class="rules"><thead><tr><th>Date</th><th>Student</th><th>Paper</th><th>Score</th><th>Correct</th><th>Award level</th><th></th></tr></thead><tbody>${list.map((a) => { const lv = ITMC.AWARDS.find(([, k]) => a.score >= cut[k]); const n = Object.values(a.byTopic || {}).reduce((x, v) => x + v.ok, 0); const ex = ITMC.getExam(a.examId); return `<tr><td>${new Date(a.ts).toLocaleString('en-GB')}</td><td>${esc(a.name || '—')}</td><td>${esc(ex ? ex.title : a.examId)}</td><td><b>${fmt(a.score)}</b> / ${ITMC.MAX_SCORE}</td><td>${n} / 30</td><td>${lv ? lv[0] : '—'}</td><td><a class="btn" href="#/itmc/review/${a.id}">Review</a></td></tr>`; }).join('')}</tbody></table></div></section>
      ${mc ? `<section class="card"><h2>Chance of an award on exam day – ${esc(histFilter)}</h2><div class="tbl-wrap"><table class="rules"><thead><tr><th>Award</th><th>Cut-off</th><th>Estimated chance</th></tr></thead><tbody>${mc.rows.map((r) => `<tr><td>${r.name}</td><td>${r.cut}</td><td><div class="prob"><i style="width:${Math.round(r.p * 100)}%"></i><b>${Math.round(r.p * 100)}%</b></div></td></tr>`).join('')}</tbody></table></div><p class="muted small">From the last ${mc.n} paper${mc.n > 1 ? 's' : ''}; confidence ${mc.confidence}. Cut-offs: 2025 and 2026 national rounds.</p></section>` : '<p class="muted">Pick a student above to see their chance of an award.</p>'}` : '<p class="card">No completed exams yet. <a href="#/itmc/exam/diag">Take the diagnostic test</a>.</p>'}`;
    const sel = $app.querySelector('#hf');
    if (sel) sel.addEventListener('change', () => { histFilter = sel.value; pageHistory(); });
  }

  async function pageReview(aid) {
    let at = S.attempts.find((a) => a.id === aid);
    if ((!at || !at.answers) && store.enabled()) {
      $app.innerHTML = '<p class="card">Loading result…</p>';
      try {
        const full = await store.get(aid);
        if (full) { if (at) Object.assign(at, full); else { at = full; S.attempts.push(at); } }
      } catch (e) { $app.innerHTML = '<p class="card">Could not load this result: ' + esc(e.message) + '</p>'; return; }
    }
    if (!at || !at.answers) return (location.hash = '#/itmc/exams');
    const exam = ITMC.getExam(at.examId), qs = at.qs || ITMC.questionsOf(exam);
    const medal = ITMC.MEDALS.find(([min]) => at.score >= min);
    const bad = qs.filter((q) => !ITMC.isCorrect(q, at.answers[q.id]));
    $app.innerHTML = `
      <p class="crumb"><a href="#/itmc/exams">← Mock exams</a></p>
      <section class="card result"><h1>${esc(exam.title)} · results</h1>
        <p class="muted">Student: <b>${esc(at.name || '—')}</b> · ${new Date(at.ts).toLocaleString('en-GB')}</p>
        <div class="score"><b>${fmt(at.score)}</b><span>/ ${ITMC.MAX_SCORE} points</span></div>
        <p>${medal ? `Equivalent to a <b>${medal[1]}</b> award at the 2025–2026 cut-offs.` : 'Below the Merit cut-off (62 points) of 2025–2026.'} Time used: ${mmss(at.used || 0)}${at.timed ? '' : ' (untimed)'}.</p>
        <table class="rules"><thead><tr><th>Part</th><th>Score</th><th>Maximum</th></tr></thead><tbody>${[1, 2, 3, 4].map((k) => `<tr><td>${ITMC.PARTS[k].name}</td><td>${fmt(at.parts[k])}</td><td>${[48, 72, 35, 20][k - 1]}</td></tr>`).join('')}</tbody></table>
        <h3>By topic</h3><div class="bars">${ITMC.TOPICS.filter((t) => at.byTopic[t.id]).map((t) => { const v = at.byTopic[t.id], p = Math.round((100 * v.ok) / v.n); return `<a class="bar ${level(v)}" href="#/itmc/topic/${t.id}"><span class="bar-l">${t.icon} ${t.id}. ${esc(t.name)}</span><span class="bar-t"><i style="width:${p}%"></i></span><span class="bar-v">${v.ok}/${v.n}</span></a>`; }).join('')}</div>
        <p><a class="btn" href="#/itmc/exam/${exam.id}">Retake this paper</a> <a class="btn" href="#/itmc/topics">Revise topics</a></p></section>
      ${medalSection(at)}
      <section class="card"><h2>Question-by-question</h2><div class="tbl-wrap"><table class="rules qtable"><thead><tr><th>#</th><th>Topic</th><th>Your answer</th><th>Correct answer</th><th>Result</th><th>Score</th></tr></thead><tbody>${qs.map((q) => { const v = at.answers[q.id], r = ITMC.qResult(q, v); return `<tr class="r-${r.status}"><td>${q.no}</td><td>${esc(topicName(q.topic))}</td><td>${esc(ITMC.showAnswer(q, v))}</td><td>${esc(ITMC.showCorrect(q))}</td><td>${r.status === 'correct' ? '✅ Correct' : r.status === 'wrong' ? '❌ Wrong' : '⚪ Blank'}</td><td>${r.pts > 0 ? '+' : ''}${fmt(r.pts)} / ${r.max}</td></tr>`; }).join('')}</tbody><tfoot><tr><td colspan="5"><b>Overall score</b></td><td><b>${fmt(at.score)} / ${ITMC.MAX_SCORE}</b></td></tr></tfoot></table></div>${breakdown(qs, at)}</section>
      <div class="row"><h2>Review your answers</h2><label class="inline"><input type="checkbox" id="onlybad"> Show only wrong/blank (${bad.length})</label></div>
      <div id="qs"></div>`;
    const box = $app.querySelector('#qs');
    const draw = () => {
      box.innerHTML = '';
      const only = $app.querySelector('#onlybad').checked;
      qs.filter((q) => !only || bad.includes(q)).forEach((q) => {
        const el = document.createElement('itmc-question'); box.appendChild(el);
        el.setup({ q, mode: 'review', value: at.answers[q.id], badge: q.part === 4 ? 'BONUS' : ITMC.PARTS[q.part].name });
      });
      if (!box.children.length) box.innerHTML = '<p class="card">🎉 No mistakes!</p>';
    };
    $app.querySelector('#onlybad').addEventListener('change', draw);
    draw();
  }

  /* ---------- router ---------- */
  function pageSpaces() {
    document.body.classList.add('landing');
    $app.innerHTML = `<section class="hero spaces-hero"><div><h1>Practice spaces</h1><p>Choose what you want to practise. Each space has its own exams, topics and history; all results are stored in one shared database and filtered by space.</p></div></section>
      <div class="grid spaces">${ITMC.SPACES.map((sp) => `<a class="card topic space" href="#/${sp.id}"><div class="ti">${sp.icon}</div><div><b>${esc(sp.name)}</b><div class="muted">${esc(sp.desc)}</div></div></a>`).join('')}
        <div class="card topic space soon"><div class="ti">➕</div><div><b>More spaces coming</b><div class="muted">New practice types will appear here.</div></div></div></div>`;
  }
  function route() {
    if (cleanup) { cleanup(); cleanup = null; }
    const parts = location.hash.split('/'); // '#', space, page, arg
    const space = ITMC.SPACES.find((x) => x.id === parts[1]);
    document.body.classList.toggle('landing', !space);
    document.title = space ? space.title : 'Practice spaces';
    window.scrollTo(0, 0);
    if (!space) return pageSpaces();
    ITMC.currentSpace = space.id;
    const page = parts[2], arg = parts[3];
    document.querySelectorAll('nav a').forEach((a) => a.classList.toggle('on', a.dataset.nav === ({ '': 'home', topics: 'topics', topic: 'topics', exams: 'exams', review: 'exams', glossary: 'glossary', history: 'history', exam: arg === 'diag' ? 'diag' : 'exams' }[page || ''] || 'home')));
    if (page === 'topics') pageTopics();
    else if (page === 'topic') pageTopic(arg);
    else if (page === 'exams') pageExams();
    else if (page === 'glossary') pageGlossary();
    else if (page === 'history') pageHistory();
    else if (page === 'exam') pageExam(arg);
    else if (page === 'review') pageReview(arg);
    else pageHome();
  }
  window.addEventListener('hashchange', route);
  (async function boot() {
    if (store.enabled()) { $app.innerHTML = '<p class="card">Loading shared history…</p>'; await syncRemote(); }
    route();
  })();
})();

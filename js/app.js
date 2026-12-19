/* Portal: routing + pages. State is kept in localStorage (progress survives a refresh). */
(function () {
  const $app = document.getElementById('app');
  const sess0 = ITMC.store.enabled() ? ITMC.auth.session() : null;
  const KEY = sess0 ? 'itmc.v1.' + sess0.username : 'itmc.v1';
  if (sess0 && !localStorage.getItem(KEY) && localStorage.getItem('itmc.v1')) localStorage.setItem(KEY, localStorage.getItem('itmc.v1')); // first login on this device keeps old progress
  const EXAM_DAY = new Date(2026, 11, 20);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  S = Object.assign({ attempts: [], practice: {}, plan: {}, runs: {}, studentName: '' }, S);
  S.attempts.forEach((a) => ITMC.remark(a));   // a paper's answer key may have been corrected since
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
      S.attempts.forEach((a) => ITMC.remark(a));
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
    mine().forEach((a) => Object.entries(a.byTopic || {}).forEach(([k, v]) => { if (t[k]) { t[k].ok += v.ok; t[k].n += v.n; } }));
    Object.entries(S.practice).forEach(([k, v]) => { if (t[k]) { t[k].ok += v.ok; t[k].n += v.n; } });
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
    const st = strength(), mk = mistakeCount();
    $app.innerHTML = `<h1>Revision topics</h1><p class="muted">Each topic has a short theory summary, worked examples and self-marked exercises. Work through all ${ITMC.TOPICS.length} topics once. The cards at the top collect the questions you got wrong.</p>
      <div class="grid">${(ITMC.MISTAKE_TOPICS || []).map((m) => `<a class="card topic low" href="#/itmc/mistakes/set:${m.key}"><div class="ti">${m.icon}</div><div><b>${esc(m.name)}</b><div class="muted">${esc(m.en)}</div><div class="muted small">${m.attempts.length} result${m.attempts.length === 1 ? '' : 's'} only</div></div></a>`).join('')}<a class="card topic ${mk ? 'low' : 'none'}" href="#/itmc/mistakes"><div class="ti">🎯</div><div><b>My mistakes</b><div class="muted">Every question you got wrong or left blank</div><div class="muted small">${mk ? `${mk} question${mk === 1 ? '' : 's'} to practise` : 'Nothing saved yet'}</div></div></a>${ITMC.TOPICS.map((t) => `<a class="card topic ${level(st[t.id])}" href="#/itmc/topic/${t.id}"><div class="ti">${t.icon}</div><div><b>${t.id}. ${esc(t.name)}</b><div class="muted">${esc(t.en)}</div><div class="muted small">${st[t.id].n ? `${st[t.id].n} answered · ${Math.round((100 * st[t.id].ok) / st[t.id].n)}% correct` : 'Not started'}</div></div></a>`).join('')}</div>`;
  }

  function samplesHtml(id) {
    const rows = ITMC.TOPIC_SAMPLES[id].map(([k, no]) => { const p = ((ITMC.PAPERS || {})[k] || []).find((x) => x.no === no), e = ITMC.EXAMS.find((x) => x.paper === k); return p && e ? [e, p] : null; }).filter(Boolean);
    return `<section class="card"><h2>Samples from the real papers <small>(${rows.length} questions)</small></h2><p class="muted small">Real questions on this topic, taken from the past papers in this app. Tap a question to see the answer and the working.</p>
      ${rows.map(([e, p]) => `<details class="ex"><summary><b>${esc(e.title.replace(' (Grade 4)', ''))} · Q${p.no}</b> – ${esc(p.text)}</summary>${p.img ? `<p><img src="${esc(p.img)}" alt="figure" style="max-width:100%"></p>` : ''}${p.options ? `<p class="small">${p.options.map((o, i) => `${'ABCDEFGH'[i]}. ${esc(o)}`).join(' · ')}</p>` : ''}<p><b>Answer: ${esc(String(p.ans))}</b></p><p>${esc(p.explain || '')}</p><p class="small"><a href="#/itmc/preview/${e.id}">Open the whole paper</a></p></details>`).join('')}</section>`;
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
      ${(ITMC.TOPIC_SAMPLES || {})[id] ? samplesHtml(id) : ''}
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

  /* ---------- custom topic: my mistakes ---------- */
  /* Every question answered wrongly or left blank in the student's own results, gathered for
     practice. #/itmc/mistakes takes them from every result; #/itmc/mistakes/<id>,<id> only from
     the results named. A result keeps its own copy of the questions, so nothing is regenerated. */
  async function loadAttempt(a) {
    if (a.qs && a.answers) { ITMC.remark(a); return a; }
    if (!store.enabled()) return null;
    try { const full = await store.get(a.id); if (full) { Object.assign(a, full); ITMC.remark(a); } } catch (e) { return null; }
    return a.qs && a.answers ? a : null;
  }
  function mistakesOf(list) {
    const out = [], seen = new Set();
    list.forEach((a) => {
      const exam = ITMC.getExam(a.examId);
      (a.qs || []).slice().sort((x, y) => x.no - y.no).forEach((q) => {
        const v = (a.answers || {})[q.id];
        if (ITMC.isCorrect(q, v)) return;
        const k = q.text.trim() + '|' + q.ans;
        if (seen.has(k)) return;
        seen.add(k);
        out.push({ q, given: v, at: a, exam });
      });
    });
    return out;
  }
  const mistakeCount = () => mistakesOf(mine().filter((a) => a.qs && a.answers)).length;

  async function pageMistakes(arg) {
    const set = String(arg || '').slice(0, 4) === 'set:' ? ITMC.mistakeTopic(String(arg).slice(4)) : null;
    if (String(arg || '').slice(0, 4) === 'set:' && !set) return (location.hash = '#/itmc/mistakes');
    const ids = (set ? set.attempts : String(arg || '').split(',')).map((s) => String(s).trim()).filter(Boolean);
    let list = ids.length ? S.attempts.filter((a) => ids.includes(a.id)) : mine();
    if (ids.length) {
      const have = new Set(list.map((a) => a.id));
      ids.forEach((id) => { if (!have.has(id)) list.push({ id }); });   // a result this browser has not seen yet
    }
    if (!list.length) {
      $app.innerHTML = '<p class="crumb"><a href="#/itmc/topics">← All topics</a></p><p class="card">No results yet. <a href="#/itmc/exams">Sit a paper</a> first, then every question you get wrong lands here.</p>';
      return;
    }
    $app.innerHTML = '<p class="card">Collecting the questions you got wrong…</p>';
    const loaded = (await Promise.all(list.map(loadAttempt))).filter(Boolean);
    const rows = mistakesOf(loaded);
    const byTopic = {};
    rows.forEach((x) => { byTopic[x.q.topic] = (byTopic[x.q.topic] || 0) + 1; });
    const from = loaded.map((a) => { const e = ITMC.getExam(a.examId); return `<a href="#/itmc/review/${a.id}">${esc(e ? e.title : a.examId)}${a.ts ? ` · ${new Date(a.ts).toLocaleDateString('en-GB')}` : ''}</a>`; }).join(' · ');
    $app.innerHTML = `
      <p class="crumb"><a href="#/itmc/topics">← All topics</a></p>
      <h1>${set ? `${set.icon} ${esc(set.name)}` : '🎯 My mistakes'} <small>${set ? esc(set.en) : 'Practise what went wrong'}</small></h1>
      <section class="card">
        <p>${rows.length ? `<b>${rows.length}</b> question${rows.length === 1 ? '' : 's'} answered wrongly or left blank` : 'Nothing to practise — every question in these results is right. 🎉'}${ids.length ? '' : ', from every result of yours'}.</p>
        <p class="muted small">From: ${from || '—'}</p>
        ${set && set.note ? `<p class="muted small">${esc(set.note)}</p>` : ''}
        ${rows.length ? `<div class="bars">${ITMC.TOPICS.filter((t) => byTopic[t.id]).map((t) => `<a class="bar low" href="#/itmc/topic/${t.id}"><span class="bar-l">${t.icon} ${t.id}. ${esc(t.name)}</span><span class="bar-t"><i style="width:${Math.round((100 * byTopic[t.id]) / rows.length)}%"></i></span><span class="bar-v">${byTopic[t.id]}</span></a>`).join('')}</div>
        <p class="muted small">Answer each one again and tap “Check answer”. The working is shown when you do, and the attempt counts towards that topic's bar. Tap a topic above to revise its theory first.</p>` : ''}
      </section>
      <div id="qs"></div>`;
    const box = $app.querySelector('#qs');
    const counted = new Set();
    rows.forEach((x, i) => {
      const q = Object.assign({}, x.q, { id: 'mk' + i + '-' + x.q.id });   // a fresh id per card, so option groups stay apart
      const wrap = document.createElement('div');
      wrap.innerHTML = `<p class="muted small">${esc(x.exam ? x.exam.title : x.at.examId)} · Q${x.q.no} · you ${ITMC.isBlank(x.given) ? 'left this blank' : `answered ${esc(ITMC.showAnswer(x.q, x.given))}`}</p>`;
      box.appendChild(wrap);
      const el = document.createElement('itmc-question');
      box.appendChild(el);
      el.setup({ q, mode: 'practice', badge: q.type === 'fill' ? 'Fill-in' : 'Multiple choice', onChange: (v, revealed) => {
        if (!revealed || counted.has(q.id)) return;
        counted.add(q.id);
        const p = (S.practice[q.topic] = S.practice[q.topic] || { ok: 0, n: 0 });
        p.n++; if (ITMC.isCorrect(q, v)) p.ok++;
        save();
      } });
    });
  }

  function pageExams() {
    const card = (e) => {
      const real = !!e.paper, at = mine().filter((a) => a.examId === e.id), run = S.runs[e.id];
      const best = at.length ? Math.max(...at.map((a) => a.score)) : null;
      const left = run && run.timed ? ITMC.EXAM_MINUTES * 60 - (Date.now() - run.start) / 1000 : null;
      return `<div class="card exam ${real ? 'real' : 'gen'}"><h3>${esc(e.title)} ${real ? '<span class="tag new">NEW · real paper</span>' : '<span class="tag old">Generated</span>'}</h3><p class="muted">${esc(e.desc)}</p>
          ${best !== null ? `<p>Best score: <b>${fmt(best)}</b>/175 · attempts: ${at.length}</p>` : ''}
          <a class="btn primary" href="#/itmc/exam/${e.id}">${run ? `Resume${left !== null ? ` (${mmss(left)} left)` : ''}` : 'Start'}</a>${e.fresh ? '' : ` <a class="btn" href="#/itmc/preview/${e.id}">Preview</a>`}
          ${at.length ? `<details><summary>History</summary><ul class="hist">${at.slice().reverse().map((a) => `<li>${new Date(a.ts).toLocaleString('en-GB')} · ${esc(a.name || '—')} · <b>${fmt(a.score)}</b> points · <a href="#/itmc/review/${a.id}">review</a></li>`).join('')}</ul></details>` : ''}</div>`;
    };
    const fmtD = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    const dates = Array.from(new Set(ITMC.EXAMS.map((e) => e.added || '2026-12-11'))).sort().reverse();
    $app.innerHTML = `<h1>Mock exams</h1><p class="muted">Each paper follows the ITMC structure: Part 1 (12 questions), Part 2 (12), Part 3 (5 fill-in) and 1 bonus. 90 minutes. Results are saved. Papers are grouped by the date they were added, newest first.</p>
      ${dates.map((d, i) => { const list = ITMC.EXAMS.filter((e) => (e.added || '2026-12-11') === d); const nReal = list.filter((e) => e.paper).length; return `<section class="date-sec"><h2 class="sec-h">📅 Added ${fmtD(d)} ${i === 0 ? '<span class="tag new">Latest</span>' : ''} <span class="muted small">${list.length} paper${list.length === 1 ? '' : 's'}${nReal ? ` · ${nReal} real` : ''}</span></h2><div class="grid">${list.map(card).join('')}</div></section>`; }).join('')}`;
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
  function pageDebug() {
    const rows = ITMC.logRead().slice().reverse();
    const txt = ITMC.deviceInfo() + '\npending uploads: ' + S.pending.length + '\n\n' + rows.map((r) => `${r.t}  ${r.ev}  ${r.d}  ${r.h}`).join('\n');
    $app.innerHTML = `<h1>Diagnostics</h1><section class="card"><p class="muted">Events recorded on this device (newest first). Send a screenshot or the copied text to the teacher if something did not work.</p>
      <p><button class="btn primary" id="dcopy">Copy</button> <button class="btn" id="dclear">Clear</button></p><div class="debug-log">${esc(txt)}</div></section>`;
    $app.querySelector('#dcopy').addEventListener('click', () => { try { navigator.clipboard.writeText(txt); } catch (e) { /* ignore */ } });
    $app.querySelector('#dclear').addEventListener('click', () => { ITMC.logClear(); pageDebug(); });
  }

  function pageExam(id) {
    const exam = ITMC.getExam(id);
    if (!exam) return (location.hash = '#/itmc/exams');
    let run = S.runs[id];
    if (run && exam.fresh && !run.qs && !Object.keys(run.answers || {}).length) { delete S.runs[id]; save(); run = null; }
    if (!run) return examIntro(exam);
    if (store.enabled() && run.start && Date.now() - run.start < 6 * 3600 * 1000) store.runStart(exam.id, run.testId || ''); // (re)register an unfinished test as in-progress, e.g. one started before tracking existed
    examRun(exam, run);
  }

  function examIntro(exam) {
    const sid = sharedTestId(exam);
    $app.innerHTML = `<p class="crumb"><a href="#/itmc/exams">← Mock exams</a></p><h1>${esc(exam.title)}</h1>
      ${sid ? `<p class="card shared-note">🔗 <b>Shared test</b> (ID ${esc(sid.slice(-8))}): you will get exactly the same questions as the student who shared it, so results can be compared.</p>` : ''}
      <section class="card"><h2>Before you start</h2>
        <table class="rules"><thead><tr><th>Part</th><th>Type</th><th>Correct</th><th>Wrong</th><th>Blank</th></tr></thead><tbody>
        ${[1, 2, 3, 4].map((k) => { const p = ITMC.PARTS[k]; return `<tr><td>${p.name} (${p.range})</td><td>${p.type}</td><td>+${fmt(p.right)}</td><td>${fmt(p.wrong)}</td><td>${p.blank ? '+' + fmt(p.blank) : '0'}</td></tr>`; }).join('')}
        </tbody></table>
        <ul class="key"><li>29 questions + 1 bonus question, maximum 175 points.</li><li>Every question has a <b>✎ Scratch</b> button that opens a scratch area (use Apple Pencil on iPad).</li><li>In Parts 1–2 only guess if you can rule out at least 2 options. Attempt the bonus only when sure (a wrong answer costs 7 points).</li></ul>
        <p><label class="namefield"><b>Student name</b> <span class="req">(required)</span><input id="sname" type="text" maxlength="60" autocomplete="name" placeholder="Type the student's name" value="${esc(store.enabled() && ITMC.auth.session() ? ITMC.auth.session().username : S.studentName || '')}" ${ITMC.auth.session() && store.enabled() ? 'readonly' : ''}></label><span class="err" id="nerr" hidden>Please enter the student's name before starting.</span></p>
        <label class="inline"><input type="checkbox" id="timed" checked> Timed: ${ITMC.EXAM_MINUTES} minutes (auto-submits when time is up)</label>
        <p><button class="btn primary big" id="go">▶ Start the exam</button></p></section>`;
    $app.querySelector('#go').addEventListener('click', async () => {
      const nm = $app.querySelector('#sname').value.trim().replace(/\s+/g, ' ');
      if (!nm) { $app.querySelector('#nerr').hidden = false; $app.querySelector('#sname').focus(); return; }
      S.studentName = nm;
      const run0 = { start: Date.now(), timed: $app.querySelector('#timed').checked, answers: {}, name: nm };
      if (exam.fresh && sid) {
        $app.querySelector('#go').disabled = true;
        try { const r = store.enabled() ? await store.qs(sid) : (() => { const x = S.attempts.find((y) => (y.id === sid || y.testId === sid) && y.qs); return x ? { exam_id: x.examId, qs: x.qs } : null; })(); if (!r || !r.qs || r.exam_id !== exam.id) throw new Error('This shared test was not found.'); run0.qs = r.qs; run0.testId = sid; }
        catch (e) { $app.querySelector('#go').disabled = false; alert('Could not load the shared test: ' + e.message); return; }
      } else if (exam.fresh) {
        // brand-new question list every attempt, avoiding every question already used in this exam
        const avoid = new Set(ITMC.questionsOf(exam).map((q) => q.text));
        S.attempts.filter((a) => a.examId === exam.id && a.qs && same(a.name, nm)).forEach((a) => a.qs.forEach((q) => avoid.add(q.text)));
        if (store.enabled()) { try { (await store.seen(nm, exam.id)).forEach((t) => avoid.add(t)); } catch (e) { /* offline: fall back to local knowledge */ } }
        // how often each question type (generator) already appeared for this student -> next test favours unseen types
        const genPast = {};
        const addGen = (id) => { if (id && id !== 'paper') genPast[id] = (genPast[id] || 0) + 1; };
        S.attempts.filter((a) => a.examId === exam.id && a.qs && same(a.name, nm)).forEach((a) => a.qs.forEach((q) => addGen(q.gen)));
        if (store.enabled()) { try { const gp = await store.seenGens(exam.id); Object.keys(gp).forEach((k) => { genPast[k] = Math.max(genPast[k] || 0, gp[k]); }); } catch (e) { /* RPC not installed yet: local history only */ } }
        run0.qs = ITMC.questionsOf(exam, Math.floor(Math.random() * 1e9) + 1, avoid, genPast);
      }
      if (exam.fresh && !run0.testId) run0.testId = 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      S.runs[exam.id] = run0;
      if (store.enabled()) store.runStart(exam.id, run0.testId || '');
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
    let submitting = false;
    const btns = () => [$app.querySelector('#submit'), $app.querySelector('#submit2')].filter(Boolean);
    const setBusy = (b, label) => btns().forEach((x) => { x.classList.toggle('busy', b); x.disabled = b; if (label) x.textContent = label; });
    const submit = async (auto) => {
      if (submitting) { ITMC.log('submit-ignored', 'already submitting'); return; }
      submitting = true;
      try {
        ITMC.log('submit-tap', `${exam.id} auto=${!!auto} answered=${qs.filter((q) => !ITMC.isBlank(run.answers[q.id])).length}/${qs.length}`);
        const blanks = qs.filter((q) => ITMC.isBlank(run.answers[q.id])).length;
        if (!auto) {
          const ok = await ITMC.ask(blanks ? `${blanks} question${blanks > 1 ? 's are' : ' is'} unanswered. Submit now?` : 'Submit the exam?', 'Submit', 'Keep working');
          ITMC.log('submit-confirm', ok);
          if (!ok) { submitting = false; return; }
        }
        setBusy(true, 'Submitting…');
        const sc = ITMC.scoreExam(qs, run.answers);
        const used = Math.min(total, (Date.now() - run.start) / 1000);
        const att = { id: 'a' + Date.now(), examId: exam.id, ts: Date.now(), score: sc.total, parts: sc.parts, byTopic: sc.byTopic, answers: run.answers, timed: run.timed, used, qs, name: run.name || S.studentName || '' };
        att.testId = run.testId || (exam.fresh ? att.id : '');
        // 1) keep the result on this device first (queued for upload), so nothing can lose it
        S.attempts.push(att); delete S.runs[exam.id];
        if (store.enabled()) S.pending.push(att);
        save();
        ITMC.log('submit-saved-local', `${att.id} score=${sc.total}`);
        // 2) show the result straight away; upload in the background (timeout, retried on next visit)
        if (store.enabled()) {
          store.add(att).then(() => { S.pending = S.pending.filter((x) => x.id !== att.id); save(); setNet(''); ITMC.log('submit-uploaded', att.id); },
            (e) => { setNet('Result saved on this device; it will upload to the shared history next time (' + String(e.message).slice(0, 50) + ').'); ITMC.log('submit-upload-failed', e); });
        }
        location.hash = '#/itmc/review/' + att.id;
      } catch (e) {
        submitting = false; setBusy(false);
        ITMC.log('submit-error', e);
        alert('Submit failed: ' + (e && e.message) + '\nYour answers are still saved. Please tap Submit again; if it keeps failing, tell your teacher.');
      }
    };
    $app.querySelector('#submit').addEventListener('click', () => submit(false));
    $app.querySelector('#submit2').addEventListener('click', () => submit(false));
    if (run.timed) {
      const el = $app.querySelector('#timer');
      const tick = () => {
        const left = total - (Date.now() - run.start) / 1000;
        el.textContent = mmss(left);
        el.classList.toggle('warn', left < 600); el.classList.toggle('danger', left < 300);
        if (left <= 0) { clearInterval(iv); ITMC.log('time-up'); submit(true); }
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
    const rule = (ITMC.getExam(at.examId) || {}).cutBasis === 'rule';
    const cu = ITMC.cutoffsFor(at.examId);
    const mc = ITMC.medalChance(scores, cu);
    const cut = ITMC.PAST_CUTOFFS;
    const ach = ITMC.AWARDS.filter(([, k]) => cu[k] != null && at.score >= cu[k]).map(([n]) => n)[0];
    if (rule) return `<section class="card"><h2>Medal outlook</h2>
      <p>This paper: <b>${fmt(at.score)}</b> / ${ITMC.MAX_SCORE} → ${ach ? `at or above the <b>${ach}</b> threshold` : 'below the Bronze threshold'}.</p>
      <div class="tbl-wrap"><table class="rules"><thead><tr><th>Award</th><th>Minimum score</th><th>Your score</th></tr></thead><tbody>${ITMC.AWARDS.filter(([, k]) => cu[k] != null).map(([n, k]) => `<tr><td>${n}</td><td>${cu[k]}</td><td>${at.score >= cu[k] ? '✅ reached' : `${fmt(cu[k] - at.score)} points short`}</td></tr>`).join('')}</tbody></table></div>
      <p class="muted small">The 2019 Grade 4 cut-offs are not published, so this uses the organiser's minimum-percentage rules: ${esc(cu.label)}. Actual medals also depend on ranking (Gold = top 7%, Silver = next 15%, Bronze = next 20%), so the real cut-off can be higher.</p></section>`;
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
    const me = ITMC.auth.session(), admin = !store.enabled() || ITMC.auth.isAdmin();
    if (histFilter === null || !admin) histFilter = admin || !me ? '' : me.username;
    const names = Array.from(new Map(S.attempts.filter((a) => a.name).map((a) => [store.key(a.name), a.name])).values()).sort((x, y) => x.localeCompare(y));
    const list = S.attempts.filter((a) => !histFilter || same(a.name, histFilter)).slice().reverse();
    const scores = histFilter ? list.slice().reverse().map((a) => a.score) : [];
    const mc = scores.length ? ITMC.medalChance(scores) : null;
    const cut = ITMC.PAST_CUTOFFS[ITMC.PAST_CUTOFFS.length - 1];
    $app.innerHTML = `<h1>Completed exams</h1>
      <div class="row"><p class="muted">${store.enabled() ? (admin ? 'All students in this space.' : 'Your results.') : 'History saved in this browser only.'} ${S.attempts.length} result${S.attempts.length === 1 ? '' : 's'}.</p>
        ${admin ? '' : '<!--'}<label class="inline">Student <select id="hf" class="sel"><option value="">All students</option>${names.map((n) => `<option value="${esc(n)}" ${histFilter && same(n, histFilter) ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>${admin ? '' : '-->'}</div>
      ${list.length ? `<section class="card"><div class="tbl-wrap"><table class="rules"><thead><tr><th>Date</th><th>Student</th><th>Paper</th><th>Score</th><th>Correct</th><th>Award level</th><th></th></tr></thead><tbody>${list.map((a) => { const cu2 = ITMC.cutoffsFor(a.examId); const lv = ITMC.AWARDS.find(([, k]) => cu2[k] != null && a.score >= cu2[k]); const n = Object.values(a.byTopic || {}).reduce((x, v) => x + v.ok, 0); const ex = ITMC.getExam(a.examId); return `<tr><td>${new Date(a.ts).toLocaleString('en-GB')}</td><td>${esc(a.name || '—')}</td><td>${esc(ex ? ex.title : a.examId)}</td><td><b>${fmt(a.score)}</b> / ${ITMC.MAX_SCORE}</td><td>${n} / 30</td><td>${lv ? lv[0] : '—'}</td><td><a class="btn" href="#/itmc/review/${a.id}">Review</a> <button class="btn" data-copy="${esc(a.id)}" title="Copy a link so another student takes exactly this test">🔗 Copy link</button></td></tr>`; }).join('')}</tbody></table></div></section>
      ${mc ? `<section class="card"><h2>Chance of an award on exam day – ${esc(histFilter)}</h2><div class="tbl-wrap"><table class="rules"><thead><tr><th>Award</th><th>Cut-off</th><th>Estimated chance</th></tr></thead><tbody>${mc.rows.map((r) => `<tr><td>${r.name}</td><td>${r.cut}</td><td><div class="prob"><i style="width:${Math.round(r.p * 100)}%"></i><b>${Math.round(r.p * 100)}%</b></div></td></tr>`).join('')}</tbody></table></div><p class="muted small">From the last ${mc.n} paper${mc.n > 1 ? 's' : ''}; confidence ${mc.confidence}. Cut-offs: 2025 and 2026 national rounds.</p></section>` : '<p class="muted">Pick a student above to see their chance of an award.</p>'}` : '<p class="card">No completed exams yet. <a href="#/itmc/exam/diag">Take the diagnostic test</a>.</p>'}`;
    const sel = $app.querySelector('#hf');
    if (sel) sel.addEventListener('change', () => { histFilter = sel.value; pageHistory(); });
    $app.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
      const at = S.attempts.find((x) => x.id === b.dataset.copy); if (!at) return;
      await copyText(shareLink(at)); const t = b.textContent; b.textContent = '✓ Copied'; setTimeout(() => (b.textContent = t), 2000);
    }));
  }

  async function pageReview(aid) {
    let at = S.attempts.find((a) => a.id === aid);
    if ((!at || !at.answers) && store.enabled()) {
      $app.innerHTML = '<p class="card">Loading result…</p>';
      try {
        const full = await store.get(aid);
        if (full) { if (at) Object.assign(at, full); else { at = full; S.attempts.push(at); } }
        ITMC.remark(at);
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
        ${at.remarked ? '<p class="muted small">⚠️ An answer in this paper was corrected after this test was sat. The result below has been marked again with the corrected answer key; the total kept in the shared history may still be the old one.</p>' : ''}
        <p>${exam.cutBasis === 'rule' ? '' : medal ? `Equivalent to a <b>${medal[1]}</b> award at the 2025–2026 cut-offs.` : 'Below the Merit cut-off (62 points) of 2025–2026.'} Time used: ${mmss(at.used || 0)}${at.timed ? '' : ' (untimed)'}.</p>
        <table class="rules"><thead><tr><th>Part</th><th>Score</th><th>Maximum</th></tr></thead><tbody>${[1, 2, 3, 4].map((k) => `<tr><td>${ITMC.PARTS[k].name}</td><td>${fmt(at.parts[k])}</td><td>${[48, 72, 35, 20][k - 1]}</td></tr>`).join('')}</tbody></table>
        <h3>By topic</h3><div class="bars">${ITMC.TOPICS.filter((t) => at.byTopic[t.id]).map((t) => { const v = at.byTopic[t.id], p = Math.round((100 * v.ok) / v.n); return `<a class="bar ${level(v)}" href="#/itmc/topic/${t.id}"><span class="bar-l">${t.icon} ${t.id}. ${esc(t.name)}</span><span class="bar-t"><i style="width:${p}%"></i></span><span class="bar-v">${v.ok}/${v.n}</span></a>`; }).join('')}</div>
        <p><a class="btn" href="#/itmc/exam/${exam.id}">Retake this paper</a> ${bad.length ? `<a class="btn primary" href="#/itmc/mistakes/${at.id}">🎯 Practise these ${bad.length} mistakes</a>` : ''} <button class="btn" id="cplink">🔗 Copy test link</button> <a class="btn" href="#/itmc/topics">Revise topics</a></p></section>
      ${medalSection(at)}
      ${compareSection(at, exam)}
      <section class="card"><h2>Question-by-question</h2><div class="tbl-wrap"><table class="rules qtable"><thead><tr><th>#</th><th>Topic</th><th>Your answer</th><th>Correct answer</th><th>Result</th><th>Score</th></tr></thead><tbody>${qs.map((q) => { const v = at.answers[q.id], r = ITMC.qResult(q, v); return `<tr class="r-${r.status}"><td>${q.no}</td><td>${esc(topicName(q.topic))}</td><td>${esc(ITMC.showAnswer(q, v))}</td><td>${esc(ITMC.showCorrect(q))}</td><td>${r.status === 'correct' ? '✅ Correct' : r.status === 'wrong' ? '❌ Wrong' : '⚪ Blank'}</td><td>${r.pts > 0 ? '+' : ''}${fmt(r.pts)} / ${r.max}</td></tr>`; }).join('')}</tbody><tfoot><tr><td colspan="5"><b>Overall score</b></td><td><b>${fmt(at.score)} / ${ITMC.MAX_SCORE}</b></td></tr></tfoot></table></div>${breakdown(qs, at)}</section>
      <div class="row"><h2>Review your answers</h2><label class="inline"><input type="checkbox" id="onlybad"> Show only wrong/blank (${bad.length})</label></div>
      <div id="qs"></div>`;
    const cpb = $app.querySelector('#cplink'); if (cpb) cpb.addEventListener('click', async () => { await copyText(shareLink(at)); cpb.textContent = '✓ Link copied'; setTimeout(() => (cpb.textContent = '🔗 Copy test link'), 2000); });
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
  const ERR = { invalid_credentials: 'Wrong username or password.', locked: 'Too many failed attempts. Try again in 10 minutes.', weak_password: 'Password must be at least 8 characters.', wrong_password: 'Current password is wrong.', exists: 'That username already exists.', bad_username: 'Username: 3–30 characters, a–z, 0–9, dot, dash or underscore.', last_admin: 'There must be at least one admin.', cannot_delete_self: 'You cannot delete your own account.', forbidden: 'You do not have permission for that.', not_found: 'Account not found.' };
  const errText = (e) => ERR[e.code] || ('Something went wrong: ' + e.message);
  function pageLogin() {
    $app.innerHTML = `<section class="card login"><h1>Sign in</h1>
      <form id="lf"><label class="namefield"><b>Username</b><input id="lu" autocomplete="username" autocapitalize="none" required></label>
      <label class="namefield"><b>Password</b><input id="lp" type="password" autocomplete="current-password" required></label>
      <p class="err" id="le" hidden></p><p><button class="btn primary big" id="lb">Sign in</button></p></form></section>`;
    $app.querySelector('#lu').focus();
    $app.querySelectorAll('#lu,#lp').forEach((el) => el.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      const f = $app.querySelector('#lf');
      if (f.checkValidity()) f.requestSubmit(); else f.reportValidity();
    }));
    $app.querySelector('#lf').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const b = $app.querySelector('#lb'), er = $app.querySelector('#le'); b.disabled = true; er.hidden = true;
      try { await ITMC.auth.login($app.querySelector('#lu').value, $app.querySelector('#lp').value); if (!location.hash) location.hash = '#/'; location.reload(); }
      catch (e) { er.textContent = errText(e); er.hidden = false; b.disabled = false; }
    });
  }
  function pageAccount() {
    const me = ITMC.auth.session();
    $app.innerHTML = `<h1>My account</h1><section class="card login"><p>Signed in as <b>${esc(me.username)}</b> ${me.is_admin ? '(admin)' : ''}</p><h2>Change password</h2>
      <form id="pf"><label class="namefield"><b>Current password</b><input id="po" type="password" autocomplete="current-password" required></label>
      <label class="namefield"><b>New password</b> <span class="muted">(min. 8 characters)</span><input id="pn" type="password" autocomplete="new-password" required minlength="8"></label>
      <p class="err" id="pe" hidden></p><p><button class="btn primary">Change password</button></p></form></section>`;
    $app.querySelector('#pf').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const er = $app.querySelector('#pe');
      try { await ITMC.auth.changePassword($app.querySelector('#po').value, $app.querySelector('#pn').value); er.className = 'ok'; er.textContent = 'Password changed.'; ev.target.reset(); }
      catch (e) { er.className = 'err'; er.textContent = errText(e); }
      er.hidden = false;
    });
  }
  async function pageAdmin() {
    if (!ITMC.auth.isAdmin()) { $app.innerHTML = '<p class="card">Admins only.</p>'; return; }
    $app.innerHTML = '<p class="card">Loading accounts…</p>';
    let list;
    try { list = await store.accounts.list(); } catch (e) { $app.innerHTML = `<p class="card err">${esc(errText(e))}</p>`; return; }
    const meName = ITMC.auth.session().username;
    $app.innerHTML = `<h1>Accounts</h1>
      <section class="card"><div class="tbl-wrap"><table class="rules"><thead><tr><th>Username</th><th>Role</th><th>Allowed spaces</th><th></th></tr></thead><tbody>
      ${list.map((a) => `<tr><td><b>${esc(a.username)}</b></td><td>${a.is_admin ? 'Admin' : 'Student'}</td><td>${a.is_admin ? 'All spaces (including future ones)' : (a.spaces.length ? a.spaces.map((x) => esc((ITMC.SPACES.find((sp) => sp.id === x) || { name: x }).name)).join(', ') : '<span class="muted">none</span>')}</td>
        <td><button class="btn" data-edit="${esc(a.username)}">Edit</button> <button class="btn" data-reset="${esc(a.username)}">Reset password</button> ${a.username === meName ? '' : `<button class="btn" data-del="${esc(a.username)}">Delete</button>`}</td></tr>`).join('')}</tbody></table></div></section>
      <section class="card login"><h2 id="ft">Add account</h2><form id="af">
        <label class="namefield"><b>Username</b><input id="au" autocapitalize="none" maxlength="30" required></label>
        <label class="namefield"><b>Password</b> <span class="muted" id="ph">(min. 8 characters)</span><input id="ap" type="text" autocomplete="off"></label>
        <p><label class="inline"><input type="checkbox" id="aa"> Admin (full access to every space, including future ones)</label></p>
        <fieldset id="as"><legend><b>Allowed spaces</b></legend>${ITMC.SPACES.map((sp) => `<label class="inline"><input type="checkbox" value="${sp.id}"> ${sp.icon} ${esc(sp.name)}</label>`).join(' ')}</fieldset>
        <p class="err" id="ae" hidden></p><p><button class="btn primary" id="sb">Create account</button> <button type="button" class="btn" id="cb" hidden>Cancel edit</button></p></form></section>`;
    const f = $app.querySelector('#af'), u = f.querySelector('#au'), p = f.querySelector('#ap'), ad = f.querySelector('#aa'), fs = f.querySelector('#as'), er = f.querySelector('#ae');
    let editing = null;
    const boxes = () => fs.querySelectorAll('input');
    const sync = () => boxes().forEach((b) => { b.disabled = ad.checked; });
    ad.addEventListener('change', sync);
    const reset = () => { editing = null; f.reset(); u.readOnly = false; $app.querySelector('#ft').textContent = 'Add account'; $app.querySelector('#sb').textContent = 'Create account'; $app.querySelector('#cb').hidden = true; $app.querySelector('#ph').textContent = '(min. 8 characters)'; p.required = true; sync(); };
    p.required = true;
    $app.querySelector('#cb').addEventListener('click', reset);
    $app.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => {
      const a = list.find((x) => x.username === b.dataset.edit); reset(); editing = a.username;
      u.value = a.username; u.readOnly = true; ad.checked = a.is_admin; boxes().forEach((x) => { x.checked = a.spaces.includes(x.value); }); sync();
      p.required = false; $app.querySelector('#ph').textContent = '(leave empty to keep the current password)';
      $app.querySelector('#ft').textContent = 'Edit ' + a.username; $app.querySelector('#sb').textContent = 'Save changes'; $app.querySelector('#cb').hidden = false; f.scrollIntoView({ behavior: 'smooth' });
    }));
    $app.querySelectorAll('[data-reset]').forEach((b) => b.addEventListener('click', async () => {
      const a = list.find((x) => x.username === b.dataset.reset);
      const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', rnd = crypto.getRandomValues(new Uint8Array(10));
      const suggest = Array.from(rnd, (n) => chars[n % chars.length]).join('');
      const pw = prompt('New password for "' + a.username + '" (min. 8 characters).\nKeep the suggested one or type your own:', suggest);
      if (pw === null) return;
      try {
        await store.accounts.update(a.username, pw, a.spaces, a.is_admin);
        alert('Password for "' + a.username + '" is now:\n\n' + pw + '\n\nThey are signed out everywhere and must sign in again. Share it with them privately.');
      } catch (e) { alert(errText(e)); }
    }));
    $app.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
      if (!confirm('Delete account "' + b.dataset.del + '"? Their saved results stay in the database.')) return;
      try { await store.accounts.remove(b.dataset.del); pageAdmin(); } catch (e) { alert(errText(e)); }
    }));
    f.addEventListener('submit', async (ev) => {
      ev.preventDefault(); er.hidden = true;
      const spaces = Array.from(boxes()).filter((x) => x.checked).map((x) => x.value);
      try {
        if (editing) await store.accounts.update(editing, p.value, spaces, ad.checked); else await store.accounts.create(u.value, p.value, spaces, ad.checked);
        pageAdmin();
      } catch (e) { er.textContent = errText(e); er.hidden = false; }
    });
  }
  function renderUserBox() {
    const box = document.getElementById('userbox'), me = store.enabled() ? ITMC.auth.session() : null;
    if (!box) return;
    box.innerHTML = me ? `<span>👤 <b>${esc(me.username)}</b>${me.is_admin ? ' · admin' : ''}</span>${me.is_admin ? '<a href="#/admin">Accounts</a>' : ''}<a href="#/account">Password</a><a href="#" id="logout">Sign out</a>` : '';
    const lo = box.querySelector('#logout');
    if (lo) lo.addEventListener('click', async (e) => { e.preventDefault(); await ITMC.auth.logout(); location.hash = '#/'; location.reload(); });
  }
  let loadedSpace = null;
  const navEl = document.querySelector('header.top nav'), nameEl = document.querySelector('header.top .space-name');
  const itmcNav = navEl ? navEl.innerHTML : '', itmcName = nameEl ? nameEl.innerHTML : '';
  let navFor = null;
  function setNav(space, page) {
    if (!navEl) return;
    if (navFor !== space.id) {
      navFor = space.id;
      navEl.innerHTML = space.nav ? space.nav.map(([slug, label]) => `<a href="#/${space.id}${slug ? '/' + slug : ''}" data-nav="${slug}">${esc(label)}</a>`).join('') : itmcNav;
      if (nameEl) { nameEl.href = '#/' + space.id; nameEl.innerHTML = space.nav ? `${space.icon} ${esc(space.name)} <small>${esc(space.tag || '')}</small>` : itmcName; }
    }
    if (space.nav) navEl.querySelectorAll('a').forEach((a) => a.classList.toggle('on', a.dataset.nav === (page || '')));
  }

  function pageSpaces() {
    document.body.classList.add('landing');
    $app.innerHTML = `<section class="hero spaces-hero"><div><h1>Practice spaces</h1><p>Choose what you want to practise. Each space has its own exams, topics and history; all results are stored in one shared database and filtered by space.</p></div></section>
      <div class="grid spaces">${ITMC.SPACES.filter((sp) => ITMC.auth.canAccess(sp.id)).map((sp) => `<a class="card topic space" href="#/${sp.id}"><div class="ti">${sp.icon}</div><div><b>${esc(sp.name)}</b><div class="muted">${esc(sp.desc)}</div></div></a>`).join('')}
        ${ITMC.auth.isAdmin() || !store.enabled() ? '' : ITMC.SPACES.filter((sp) => ITMC.auth.canAccess(sp.id)).length ? '' : '<p class="card">Your account has no spaces yet. Ask an admin to give you access.</p>'}
        <div class="card topic space soon"><div class="ti">➕</div><div><b>More spaces coming</b><div class="muted">New practice types will appear here.</div></div></div></div>`;
  }
  /* Read-only look at the questions of a fixed paper (no timer, nothing saved) */
  function pagePreview(id) {
    const exam = ITMC.getExam(id);
    if (!exam || exam.fresh) return (location.hash = '#/itmc/exams');
    const qs = ITMC.questionsOf(exam);
    $app.innerHTML = `<p class="crumb"><a href="#/itmc/exams">← Mock exams</a></p><div class="row"><h1>${esc(exam.title)} · preview</h1><a class="btn primary" href="#/itmc/exam/${exam.id}">▶ Take this test</a></div>
      <p class="muted">${qs.length} questions. Nothing is timed or saved here. Use <b>Check answer</b> on a question to see the answer and explanation.</p><div id="qs"></div>
      <p class="end"><a class="btn primary big" href="#/itmc/exam/${exam.id}">▶ Take this test</a></p>`;
    const box = $app.querySelector('#qs');
    qs.forEach((q) => {
      if ([1, 13, 25, 30].includes(q.no)) { const p = ITMC.PARTS[q.part]; box.insertAdjacentHTML('beforeend', `<div class="part-h"><b>${p.name}</b> · ${p.range} · ${p.type}</div>`); }
      const el = document.createElement('itmc-question'); box.appendChild(el);
      el.setup({ q, mode: 'practice', badge: q.part === 4 ? 'BONUS' : q.type === 'fill' ? 'Fill-in' : 'Multiple choice' });
    });
  }

  /* ---------- Performance (admin only): insights per test across all students ---------- */
  const testKey = (a) => { const ex = ITMC.getExam(a.examId); return a.examId + (ex && ex.fresh ? ':' + (a.testId || a.id) : ''); };
  async function pagePerformance(arg) {
    if (!(!store.enabled() || ITMC.auth.isAdmin())) { $app.innerHTML = '<p class="card">Admins only.</p>'; return; }
    if (store.enabled()) { $app.innerHTML = '<p class="card">Loading…</p>'; await syncRemote(); }
    let runs = [], runsErr = '';
    if (store.enabled()) { try { runs = await store.runs(); } catch (e) { runsErr = e.message || 'error'; } }
    else runs = Object.entries(S.runs || {}).map(([exam_id, r]) => ({ exam_id, test_id: r.testId || '', username: r.name || S.studentName || 'me', started_at: r.start }));
    let admins = new Set(['admin', 'qa test']); // hidden from Performance: admin accounts and the QA test row
    if (store.enabled()) { try { (await store.accounts.list()).filter((x) => x.is_admin).forEach((x) => admins.add(x.username)); } catch (e) { /* keep default */ } }
    const isAdm = (n) => admins.has(String(n || '').toLowerCase());
    const atts = S.attempts.filter((x) => !isAdm(x.name));
    runs = runs.filter((r) => !isAdm(r.username));
    const runKey = (r) => { const ex = ITMC.getExam(r.exam_id); return r.exam_id + (ex && ex.fresh ? ':' + r.test_id : ''); };
    const groups = new Map();
    const grp = (k) => { if (!groups.has(k)) groups.set(k, { list: [], runs: [] }); return groups.get(k); };
    atts.forEach((a) => grp(testKey(a)).list.push(a));
    runs.forEach((r) => { if (ITMC.getExam(r.exam_id)) grp(runKey(r)).runs.push(r); });
    if (arg) { const g = groups.get(decodeURIComponent(arg)) || { list: [], runs: [] }; return performanceDetail(decodeURIComponent(arg), g.list, g.runs); }
    const users = Array.from(new Set([...atts.map((a) => a.name || '—'), ...runs.map((r) => r.username)])).sort((x, y) => x.localeCompare(y));
    const rows = Array.from(groups.entries()).map(([k, g]) => {
      const ex = ITMC.getExam((g.list[0] || g.runs[0]).examId || (g.list[0] || g.runs[0]).exam_id);
      const times = [...g.list.map((a) => a.ts), ...g.runs.map((r) => Number(r.started_at))];
      return { k, ex, g, last: Math.max(...times) };
    }).sort((x, y) => y.last - x.last);
    const cell = (g, u) => {
      const mine = g.list.filter((a) => (a.name || '—') === u).sort((x, y) => y.score - x.score), run = g.runs.some((r) => r.username === u);
      if (!mine.length && !run) return '<td class="pc">–</td>';
      return `<td class="pc">${mine.map((a, i) => `<a href="#/itmc/review/${a.id}" title="${new Date(a.ts).toLocaleString('en-GB')}">${i ? '<span class="muted">' : '<b>'}${fmt(a.score)}${i ? '</span>' : '</b>'}</a>`).join(' · ')}${run ? `${mine.length ? ' ' : ''}<span class="tag inprog">in-progress</span>` : ''}</td>`;
    };
    $app.innerHTML = `<h1>Performance</h1><p class="muted">Each row is one test; each column is a student (username). Cells show the score (best first; older attempts in grey) or <span class="tag inprog">in-progress</span> for a student who started but has not submitted. Students who open the same shared link are on the same row.</p>
      ${rows.length ? `<section class="card"><div class="tbl-wrap"><table class="rules perf"><thead><tr><th>Test ID</th><th>Test</th>${users.map((u) => `<th class="stu" title="${esc(u)}">${esc(u)}</th>`).join('')}<th>Last activity</th><th></th></tr></thead><tbody>${rows.map((r) => `<tr><td><code>${esc(r.ex && r.ex.fresh ? r.k.split(':')[1].slice(-8) : r.ex ? r.ex.id : r.k)}</code></td><td>${esc(r.ex ? r.ex.title : r.k)}</td>${users.map((u) => cell(r.g, u)).join('')}<td>${new Date(r.last).toLocaleString('en-GB')}</td><td><a class="btn primary" href="#/itmc/performance/${encodeURIComponent(r.k)}">Insights</a></td></tr>`).join('')}</tbody></table></div></section>` : '<p class="card">No tests yet.</p>'}
      <section class="card"><h2>Currently in progress</h2>${runsErr ? `<p class="muted">In-progress tracking is not available yet (${esc(runsErr.slice(0, 90))}). Run the latest supabase-setup.sql in Supabase.</p>` : runs.length ? `<div class="tbl-wrap"><table class="rules"><thead><tr><th>Student</th><th>Test</th><th>Test ID</th><th>Started</th><th>Elapsed</th><th>Status</th></tr></thead><tbody>${runs.slice().sort((x, y) => Number(y.started_at) - Number(x.started_at)).map((r) => { const ex = ITMC.getExam(r.exam_id); return `<tr><td><b>${esc(r.username)}</b></td><td>${esc(ex ? ex.title : r.exam_id)}</td><td><code>${esc(ex && ex.fresh ? String(r.test_id).slice(-8) : r.exam_id)}</code></td><td>${new Date(Number(r.started_at)).toLocaleString('en-GB')}</td><td>${mmss(Math.max(0, (Date.now() - Number(r.started_at)) / 1000))}</td><td><span class="tag inprog">in-progress</span></td></tr>`; }).join('')}</tbody></table></div>` : '<p class="muted">Nobody is taking a test right now.</p>'}<p class="muted small">A student appears here from the moment they press Start until they submit (entries expire after 6 hours).</p></section>`;
  }
  async function performanceDetail(key, list, running) {
    running = running || [];
    if (!list.length && !running.length) { $app.innerHTML = '<p class="card">Test not found. <a href="#/itmc/performance">← All tests</a></p>'; return; }
    if (!list.length) { const ex0 = ITMC.getExam(running[0].exam_id); $app.innerHTML = `<p class="crumb"><a href="#/itmc/performance">← All tests</a></p><h1>${esc(ex0.title)}</h1><section class="card"><p>No one has submitted yet.</p><p>${running.map((r) => `${esc(r.username)} <span class="tag inprog">in-progress</span>`).join(' · ')}</p></section>`; return; }
    $app.innerHTML = '<p class="card">Loading answers of all students…</p>';
    const full = [];
    await Promise.all(list.map(async (a) => { let x = a; if (!(a.answers && a.qs) && store.enabled()) { try { x = Object.assign({}, a, (await store.get(a.id)) || {}); } catch (e) { /* keep list data */ } } full.push(x); }));
    full.sort((x, y) => y.score - x.score);
    const ex = ITMC.getExam(full[0].examId);
    const qs = (full.find((x) => x.qs) || {}).qs || ITMC.questionsOf(ex);
    const withAns = full.filter((x) => x.answers);
    const res = (a, q) => (a.answers ? ITMC.qResult(q, a.answers[q.id]).status : 'na');
    const topicRows = ITMC.TOPICS.map((t) => { const tq = qs.filter((q) => q.topic === t.id); if (!tq.length) return null; const cells = full.map((a) => { if (!a.answers) return null; const ok = tq.filter((q) => res(a, q) === 'correct').length; return { ok, n: tq.length }; }); const tot = cells.filter(Boolean).reduce((s, c) => ({ ok: s.ok + c.ok, n: s.n + c.n }), { ok: 0, n: 0 }); return { t, cells, tot }; }).filter(Boolean);
    const pctCell = (c) => (c ? `<td class="pc ${level(c)}">${c.ok}/${c.n}</td>` : '<td>–</td>');
    const qRows = qs.map((q) => { const c = full.map((a) => res(a, q)); const ok = c.filter((s) => s === 'correct').length; return { q, c, ok, rate: withAns.length ? ok / withAns.length : 0 }; });
    const hardest = qRows.slice().sort((x, y) => x.rate - y.rate).slice(0, 5);
    const sym = { correct: '✅', wrong: '❌', blank: '⚪', na: '–' };
    const head = full.map((a) => `<th class="stu"><a href="#/itmc/review/${a.id}" title="Open full review">${esc(a.name || '—')}</a></th>`).join('');
    const tid = ex && ex.fresh ? (full[0].testId || full[0].id) : ex.id;
    $app.innerHTML = `<p class="crumb"><a href="#/itmc/performance">← All tests</a></p><h1>${esc(ex ? ex.title : key)} <code>${esc(String(tid).slice(-8))}</code></h1>
      <section class="card"><h2>Scores</h2><div class="tbl-wrap"><table class="rules"><thead><tr><th>#</th><th>Student</th><th>Total</th><th>Part 1</th><th>Part 2</th><th>Part 3</th><th>Bonus</th><th>Date</th><th>Time</th><th></th></tr></thead><tbody>${full.map((a, i) => `<tr><td>${i + 1}</td><td>${esc(a.name || '—')}</td><td><b>${fmt(a.score)}</b></td>${[1, 2, 3, 4].map((k) => `<td>${fmt((a.parts || {})[k] || 0)}</td>`).join('')}<td>${new Date(a.ts).toLocaleDateString('en-GB')}</td><td>${mmss(a.used || 0)}</td><td><a class="btn" href="#/itmc/review/${a.id}">Review</a></td></tr>`).join('')}${running.filter((r) => !full.some((a) => (a.name || '—') === r.username)).map((r) => `<tr><td>–</td><td>${esc(r.username)}</td><td colspan="8"><span class="tag inprog">in-progress</span> since ${new Date(Number(r.started_at)).toLocaleString('en-GB')}</td></tr>`).join('')}</tbody></table></div></section>
      <section class="card"><h2>By topic (correct / questions)</h2><div class="tbl-wrap"><table class="rules"><thead><tr><th>Topic</th><th>All students</th>${head}</tr></thead><tbody>${topicRows.map((r) => `<tr><td>${r.t.icon} ${esc(r.t.name)}</td><td class="pc ${level(r.tot)}"><b>${r.tot.n ? Math.round((100 * r.tot.ok) / r.tot.n) : 0}%</b></td>${r.cells.map(pctCell).join('')}</tr>`).join('')}</tbody></table></div></section>
      ${withAns.length ? `<section class="card"><h2>Hardest questions</h2><ol>${hardest.map((r) => `<li><b>Q${r.q.no}</b> (${esc(topicName(r.q.topic))}) – ${Math.round(r.rate * 100)}% correct</li>`).join('')}</ol></section>` : ''}
      <section class="card"><h2>By question</h2><p class="muted small">✅ correct · ❌ wrong · ⚪ blank. Click a question to see its text and each student's answer.</p><div class="tbl-wrap"><table class="rules qmatrix"><thead><tr><th>Q</th><th>Topic</th><th>Correct</th><th>Right</th>${head}</tr></thead><tbody>${qRows.map((r) => `<tr class="qrow" data-q="${r.q.no}"><td><a href="#" class="qopen">${r.q.no}</a></td><td>${esc(topicName(r.q.topic))}</td><td>${esc(ITMC.showCorrect(r.q))}</td><td class="pc ${level({ ok: r.ok, n: withAns.length })}">${Math.round(r.rate * 100)}%</td>${r.c.map((s) => `<td>${sym[s]}</td>`).join('')}</tr><tr class="qdet" data-for="${r.q.no}" hidden><td colspan="${4 + full.length}"><p>${esc(r.q.text)}</p>${r.q.options ? `<p class="small">${r.q.options.map((o, i) => `${'ABCDEFGH'[i]}. ${esc(o)}`).join(' · ')}</p>` : ''}<p class="small"><b>Correct: ${esc(ITMC.showCorrect(r.q))}</b>${r.q.explain ? ' – ' + esc(r.q.explain) : ''}</p><p class="small">${full.map((a) => `${esc(a.name || '—')}: <b>${a.answers ? esc(ITMC.showAnswer(r.q, a.answers[r.q.id])) : '–'}</b>`).join(' · ')}</p></td></tr>`).join('')}</tbody></table></div></section>`;
    $app.querySelectorAll('.qopen').forEach((l) => l.addEventListener('click', (e) => { e.preventDefault(); const d = $app.querySelector(`tr.qdet[data-for="${l.closest('tr').dataset.q}"]`); d.hidden = !d.hidden; }));
  }

  let hashQuery = new URLSearchParams('');
  const shareLink = (a) => { const ex = ITMC.getExam(a.examId); return location.origin + location.pathname + '#/itmc/exam/' + a.examId + (ex && ex.fresh ? '?t=' + encodeURIComponent(a.testId || a.id) : ''); };
  async function copyText(txt) { try { await navigator.clipboard.writeText(txt); return true; } catch (e) { const t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e2) { /* ignore */ } t.remove(); if (!ok) prompt('Copy this link:', txt); return ok; } }
  function sharedTestId(exam) { return exam.fresh ? hashQuery.get('t') || '' : ''; }
  function compareSection(at, exam) {
    const same2 = (x) => x.examId === at.examId && (!exam.fresh || (x.testId || x.id) === (at.testId || at.id));
    const list = S.attempts.filter(same2).sort((x, y) => y.score - x.score);
    if (list.length < 2) return `<section class="card"><h2>Compare students on this test</h2><p class="muted">No one else has taken this exact test yet. Use <b>Copy link</b> in the History page to share it.</p></section>`;
    return `<section class="card"><h2>Compare students on this test</h2><div class="tbl-wrap"><table class="rules"><thead><tr><th>#</th><th>Student</th><th>Score</th><th>Part 1</th><th>Part 2</th><th>Part 3</th><th>Bonus</th><th>Time</th><th></th></tr></thead><tbody>${list.map((x, i) => `<tr class="${x.id === at.id ? 'me' : ''}"><td>${i + 1}</td><td>${esc(x.name || '—')}</td><td><b>${fmt(x.score)}</b></td>${[1, 2, 3, 4].map((k) => `<td>${fmt((x.parts || {})[k] || 0)}</td>`).join('')}<td>${mmss(x.used || 0)}</td><td><a class="btn" href="#/itmc/review/${x.id}">Review</a></td></tr>`).join('')}</tbody></table></div><p class="muted small">Same questions for everyone${ITMC.auth.isAdmin() || !store.enabled() ? '' : ' (you only see your own attempts here)'}.</p></section>`;
  }
  function route() {
    if (cleanup) { cleanup(); cleanup = null; }
    renderUserBox();
    const parts = location.hash.split('/'); // '#', space, page, arg
    if (store.enabled() && !ITMC.auth.session()) { document.body.classList.add('landing'); document.title = 'Sign in'; return pageLogin(); }
    if (parts[1] === 'admin') { document.body.classList.add('landing'); return pageAdmin(); }
    if (parts[1] === 'account') { document.body.classList.add('landing'); return pageAccount(); }
    const space = ITMC.SPACES.find((x) => x.id === parts[1]);
    document.body.classList.toggle('landing', !space);
    document.title = space ? space.title : 'Practice spaces';
    window.scrollTo(0, 0);
    if (!space) return pageSpaces();
    if (!ITMC.auth.canAccess(space.id)) { document.body.classList.add('landing'); $app.innerHTML = '<p class="card err">You do not have access to this space.</p><p><a class="btn" href="#/">← Back to my spaces</a></p>'; return; }
    ITMC.currentSpace = space.id;
    if (store.enabled() && loadedSpace !== space.id) { loadedSpace = space.id; S.attempts = []; $app.innerHTML = '<p class="card">Loading…</p>'; syncRemote().then(route); return; }
    const page = parts[2], qi = (parts[3] || '').indexOf('?'), arg = qi < 0 ? parts[3] : parts[3].slice(0, qi);
    hashQuery = new URLSearchParams(qi < 0 ? '' : parts[3].slice(qi + 1));
    if (space.render) {
      setNav(space, page);
      space.render({ $app, esc, fmt, S, save, store, syncRemote, same, mine, mmss }, page || '', arg);
      return;
    }
    setNav(space, page);
    { // admin-only tab: added/removed by script so it never depends on a cached index.html
      const isAdm = !store.enabled() || ITMC.auth.isAdmin(); let pl = navEl && navEl.querySelector('a[data-nav="performance"]');
      if (isAdm && navEl && !pl) { pl = document.createElement('a'); pl.href = '#/itmc/performance'; pl.dataset.nav = 'performance'; pl.textContent = 'Performance'; navEl.appendChild(pl); }
      if (!isAdm && pl) pl.remove();
    }
    document.querySelectorAll('nav a').forEach((a) => a.classList.toggle('on', a.dataset.nav === ({ '': 'home', topics: 'topics', topic: 'topics', mistakes: 'topics', exams: 'exams', review: 'exams', glossary: 'glossary', history: 'history', performance: 'performance', preview: 'exams', exam: arg === 'diag' ? 'diag' : 'exams' }[page || ''] || 'home')));
    if (page === 'topics') pageTopics();
    else if (page === 'topic') pageTopic(arg);
    else if (page === 'exams') pageExams();
    else if (page === 'glossary') pageGlossary();
    else if (page === 'history') pageHistory();
    else if (page === 'performance') pagePerformance(arg);
    else if (page === 'debug') pageDebug();
    else if (page === 'preview') pagePreview(arg);
    else if (page === 'exam') pageExam(arg);
    else if (page === 'review') pageReview(arg);
    else if (page === 'mistakes') pageMistakes(arg);
    else pageHome();
  }
  window.addEventListener('hashchange', route);
  (async function boot() {
    if (store.enabled() && ITMC.auth.session()) {
      $app.innerHTML = '<p class="card">Loading…</p>';
      try { await ITMC.auth.refresh(); } catch (e) { /* offline: keep the cached session */ }
    }
    route();
  })();
})();

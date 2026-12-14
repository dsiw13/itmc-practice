/* Scratch space: pages (overview, learn, block dictionary, practice, contest simulator, history, websites).
   Heavy data/engine files are loaded lazily the first time the space is opened. */
(function (g) {
  const ITMC = (g.ITMC = g.ITMC || {});
  const V = '3';
  const loaded = {};
  const loadScript = (src) => loaded[src] || (loaded[src] = new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = src + '?v=' + V; s.onload = res; s.onerror = () => rej(new Error('Could not load ' + src)); document.head.appendChild(s);
  }));
  const DATA = ['js/scratch/blocks.js', 'js/scratch/knowledge.js', 'js/scratch/resources.js', 'js/scratch/questions-a.js', 'js/scratch/questions-b.js'];
  const loadData = () => Promise.all(DATA.map((f) => loadScript(f).catch(() => null)));
  const loadJudge = async () => { await loadScript('vendor/scratch-vm.js'); await loadScript('js/scratch/judge.js'); };
  const SC = () => (ITMC.SCRATCH = ITMC.SCRATCH || {});
  const sub = {}; // helpers set per render

  function cat(id) { return (SC().CATEGORIES || []).find((c) => c.id === id) || { name: id, color: '#888', vi: '' }; }
  function type(id) { return (SC().TYPES || []).find((t) => t.id === id) || { id, name: id, vi: '' }; }
  const fmtN = (n) => (Math.round(n * 10) / 10).toString();

  /* Draw a block like the Scratch editor from its label: (n) number slot, [t] text/menu slot, <> boolean slot */
  function blockImg(b, esc) {
    const k = cat(b.cat), lab = b.label || '';
    const parts = []; const re = /\(([^()]*)\)|\[([^\]]*)\]|<([^<>]*)>/g; let m, i = 0;
    while ((m = re.exec(lab))) {
      if (m.index > i) parts.push(`<span class="bt">${esc(lab.slice(i, m.index))}</span>`);
      if (m[1] !== undefined) parts.push(`<span class="bi num">${esc(m[1].trim() || ' ')}</span>`);
      else if (m[2] !== undefined) parts.push(`<span class="bi txt">${esc(m[2].trim() || ' ')}${/^[a-z\- ]+$/i.test(m[2]) && m[2].length > 1 ? ' <i>▾</i>' : ''}</span>`);
      else parts.push(`<span class="bi bool">${esc(m[3].trim() || ' ')}</span>`);
      i = m.index + m[0].length;
    }
    if (i < lab.length) parts.push(`<span class="bt">${esc(lab.slice(i))}</span>`);
    const inner = parts.join('');
    const sh = b.shape || 'stack';
    const col = `style="--c:${k.color}"`;
    if (sh === 'c') {
      const j = inner.search(/<span class="bt">\s*else/i);
      return `<div class="bimg c" ${col}><div class="brow">${inner}</div><div class="barm"></div><div class="bbot"></div></div>`;
    }
    return `<div class="bimg ${esc(sh)}" ${col}><div class="brow">${inner}</div></div>`;
  }

  /* ---------------- pages ---------------- */
  function overview(c) {
    const { $app, esc } = c, d = SC();
    const stat = (n, l) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`;
    $app.innerHTML = `<section class="hero spaces-hero"><div><h1>🐱 Scratch programming – Grade 4</h1><p>Learn the blocks, practise typical contest question types, then upload your <b>.sb3</b> file and let the simulator grade it against test cases.</p></div><a class="btn primary big" href="#/scratch/contest">Contest simulator</a></section>
      <div class="statrow">${stat((d.LESSONS || []).length, 'lessons')}${stat((d.BLOCKS || []).length, 'blocks in the dictionary')}${stat((d.PRACTICE || []).length, 'practice questions')}${stat((d.QUESTIONS || []).length, 'contest questions')}</div>
      <div class="grid">
        <a class="card topic" href="#/scratch/learn"><div class="ti">📚</div><div><b>Learn</b><div class="muted">Grade 4 knowledge: sequence, loops, conditions, variables, events…</div></div></a>
        <a class="card topic" href="#/scratch/blocks"><div class="ti">🧩</div><div><b>Block dictionary</b><div class="muted">Every Scratch block, how it works, grouped by the question types it appears in.</div></div></a>
        <a class="card topic" href="#/scratch/practice"><div class="ti">✍️</div><div><b>Practice</b><div class="muted">Predict the output, find the bug, pick the right block.</div></div></a>
        <a class="card topic" href="#/scratch/contest"><div class="ti">🏆</div><div><b>Contest simulator</b><div class="muted">Read the question, upload your .sb3, get a score and the failed test cases.</div></div></a>
        <a class="card topic" href="#/scratch/resources"><div class="ti">🌐</div><div><b>Websites</b><div class="muted">Popular Vietnamese sites to learn Scratch (primary school).</div></div></a>
      </div>
      <section class="card"><h2>Typical question types</h2><div class="chips">${(d.TYPES || []).filter((t) => t.grade4 !== false).sort((a, b) => (b.freq || 0) - (a.freq || 0)).map((t) => `<a class="chip" href="#/scratch/blocks?type=${t.id}">${esc(t.name)}</a>`).join('') || '<span class="muted">Loading…</span>'}</div></section>`;
  }

  function learn(c) {
    const { $app, esc } = c, d = SC();
    const L = d.LESSONS || [];
    $app.innerHTML = `<h1>📚 Learn Scratch</h1>
      <section class="card"><h2>How to solve a contest question</h2><ol>${(d.WORKFLOW || []).map((w) => `<li>${esc(w)}</li>`).join('')}</ol></section>
      ${(d.CURRICULUM || []).length ? `<section class="card"><h2>What Grade 4 covers (Vietnam)</h2><ul>${d.CURRICULUM.map((x) => `<li><b>${esc(x.source)}</b> – ${esc(x.topic)}: ${esc(x.vi)}</li>`).join('')}</ul></section>` : ''}
      ${L.map((l) => `<details class="card lesson" id="l-${l.id}"><summary><b>${esc(l.title)}</b> <span class="tag old">${esc(type(l.typeId).name)}</span></summary>
        <p>${esc(l.vi)}</p><ul>${(l.points || []).map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
        ${l.example ? `<p class="code">${esc(l.example)}</p>` : ''}
        ${(l.pitfalls || []).length ? `<h4>Common mistakes</h4><ul>${l.pitfalls.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
        <p><a class="btn" href="#/scratch/blocks?type=${l.typeId}">Blocks for this topic</a> <a class="btn" href="#/scratch/practice?type=${l.typeId}">Practice</a></p></details>`).join('') || '<p class="card">Loading lessons…</p>'}`;
  }

  function blocks(c, arg) {
    const { $app, esc } = c, d = SC();
    const qs = new URLSearchParams((location.hash.split('?')[1] || ''));
    const st = { cat: qs.get('cat') || '', type: qs.get('type') || '', q: '', g4: false };
    const B = d.BLOCKS || [];
    $app.innerHTML = `<h1>🧩 Block dictionary</h1>
      <section class="card"><h2>Question types</h2><p class="muted small">The most common ways Scratch contest questions use blocks. Click a type to filter the dictionary.</p>
        <div class="tbl-wrap"><table class="rules"><thead><tr><th>Type</th><th>What it asks</th><th>Common</th><th>Blocks</th><th>Exam tips</th></tr></thead><tbody>${(d.TYPES || []).slice().sort((a, b) => (b.freq || 0) - (a.freq || 0)).map((t) => `<tr><td><a href="#" data-type="${t.id}"><b>${esc(t.name)}</b></a><div class="muted small">${esc(t.vi || '')}</div></td><td>${esc(t.videsc || t.desc || '')}</td><td>${'★'.repeat(t.freq || 0)}</td><td>${B.filter((b) => (b.types || []).includes(t.id)).length}</td><td class="small">${((d.TYPE_TIPS || {})[t.id] || []).map((x) => `• ${esc(x)}`).join('<br>')}</td></tr>`).join('')}</tbody></table></div></section>
      <section class="card"><div class="row"><input id="bq" class="search" type="search" placeholder="Search blocks (English or Vietnamese)…"><label class="inline"><input type="checkbox" id="bg4"> Grade 4 blocks only</label></div>
        <div class="chips" id="bcat">${(d.CATEGORIES || []).map((k) => `<a class="chip cat" href="#" data-cat="${k.id}" style="--c:${k.color}">${esc(k.name)}</a>`).join('')}<a class="chip" href="#" data-cat="">All</a></div>
        <p class="muted small" id="bcount"></p><div id="blist"></div></section>`;
    const draw = () => {
      const q = st.q.toLowerCase();
      const list = B.filter((b) => (!st.cat || b.cat === st.cat) && (!st.type || (b.types || []).includes(st.type)) && (!st.g4 || b.grade4) && (!q || [b.label, b.vi, b.how, b.op].join(' ').toLowerCase().includes(q)));
      $app.querySelector('#bcount').textContent = `${list.length} block${list.length === 1 ? '' : 's'}${st.type ? ' · type: ' + type(st.type).name : ''}${st.cat ? ' · category: ' + cat(st.cat).name : ''}`;
      $app.querySelector('#blist').innerHTML = list.map((b) => { const k = cat(b.cat); return `<div class="blk" style="--c:${k.color}"><div class="blk-h">${blockImg(b, esc)}<span class="muted">${esc(b.vi || '')}</span>${b.grade4 ? '<span class="tag new">Grade 4</span>' : ''}</div>
        <p>${esc(b.how || '')}</p>${b.example ? `<p class="small"><b>Example:</b> ${esc(b.example)}</p>` : ''}${b.tips ? `<p class="small">💡 ${esc(b.tips)}</p>` : ''}
        <p class="small muted">${esc(k.name)} · ${(b.types || []).map((t) => `<a href="#" data-type="${t}">${esc(type(t).name)}</a>`).join(', ')} · <code>${esc(b.op || b.id)}</code></p></div>`; }).join('') || '<p class="muted">No blocks match.</p>';
    };
    $app.onclick = (e) => {
      const t = e.target.closest('[data-type]'), k = e.target.closest('[data-cat]');
      if (t) { e.preventDefault(); st.type = st.type === t.dataset.type ? '' : t.dataset.type; draw(); $app.querySelector('#bq').scrollIntoView({ behavior: 'smooth' }); }
      if (k) { e.preventDefault(); st.cat = k.dataset.cat; draw(); }
    };
    $app.querySelector('#bq').addEventListener('input', (e) => { st.q = e.target.value; draw(); });
    $app.querySelector('#bg4').addEventListener('change', (e) => { st.g4 = e.target.checked; draw(); });
    draw();
  }

  function practice(c) {
    const { $app, esc } = c, d = SC();
    const qs0 = new URLSearchParams((location.hash.split('?')[1] || ''));
    let tid = qs0.get('type') || '';
    const all = (d.PRACTICE || []).map((q, i) => Object.assign({}, q, { no: i + 1, part: 0, topic: 0, topicName: type(q.typeId).name, noHighlight: true, id: 'sp-' + q.id }));
    $app.innerHTML = `<h1>✍️ Practice</h1><div class="row"><p class="muted">Predict the output, find the bug, choose the right block. Click <b>Check answer</b> to see the explanation.</p>
      <label class="inline">Type <select id="pt" class="sel"><option value="">All types</option>${(d.TYPES || []).map((t) => `<option value="${t.id}" ${t.id === tid ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></label></div><div id="pq"></div>`;
    const draw = () => {
      const box = $app.querySelector('#pq'); box.innerHTML = '';
      const list = all.filter((q) => !tid || q.typeId === tid);
      if (!list.length) box.innerHTML = '<p class="card">No questions yet for this type.</p>';
      list.forEach((q, i) => { const el = document.createElement('itmc-question'); box.appendChild(el); el.setup({ q: Object.assign({}, q, { no: i + 1 }), mode: 'practice', badge: 'Multiple choice' }); });
    };
    $app.querySelector('#pt').addEventListener('change', (e) => { tid = e.target.value; draw(); });
    draw();
  }

  function contestList(c) {
    const { $app, esc, mine, fmt } = c, d = SC();
    const Q = d.QUESTIONS || [];
    const best = (id) => { const a = mine().filter((x) => x.examId === id); return a.length ? Math.max(...a.map((x) => x.score)) : null; };
    $app.innerHTML = `<h1>🏆 Contest simulator</h1><p class="muted">Pick a question, build the program in Scratch, save it as <b>.sb3</b> (File → Save to your computer), then upload it here. The simulator runs your project against hidden and visible test cases and shows what is missing or wrong.</p>
      <div class="grid">${Q.map((q) => { const b = best(q.id); return `<div class="card exam"><h3>${esc(q.title)} <span class="tag old">${esc(type(q.typeId).name)}</span></h3><p class="muted">Level: ${esc(q.level || '—')} · ${q.points} points · ${(q.tests || []).length} test cases</p>${b !== null ? `<p>Best score: <b>${fmt(b)}</b> / ${q.points}</p>` : ''}<a class="btn primary" href="#/scratch/contest/${q.id}">Open question</a></div>`; }).join('') || '<p class="card">Contest questions are being prepared.</p>'}</div>`;
  }

  function contestRun(c, id) {
    const { $app, esc, fmt } = c, d = SC();
    const q = (d.QUESTIONS || []).find((x) => x.id === id);
    if (!q) { location.hash = '#/scratch/contest'; return; }
    const lang = { vi: false };
    const sample = (s) => `<tr><td><code>${esc((s.input || []).join(' ⏎ ') || '—')}</code></td><td><code>${esc(s.output)}</code></td></tr>`;
    $app.innerHTML = `<p class="crumb"><a href="#/scratch/contest">← All questions</a></p>
      <section class="card"><h1>${esc(q.title)}</h1><p class="muted">${esc(type(q.typeId).name)} · level ${esc(q.level || '—')} · ${q.points} points</p>
        <div id="stmt"></div>
        ${(q.samples || []).length ? `<h3>Examples</h3><div class="tbl-wrap"><table class="rules"><thead><tr><th>Answers typed in</th><th>Expected output</th></tr></thead><tbody>${q.samples.map(sample).join('')}</tbody></table></div>` : ''}
        ${q.hint ? `<details><summary>💡 Hint</summary><p>${esc(q.hint)}</p></details>` : ''}</section>
      <section class="card"><h2>Submit your project</h2>
        <label class="drop" id="drop"><input type="file" id="file" accept=".sb3" hidden><span>📁 Click or drop your <b>.sb3</b> file here</span><small id="fname" class="muted"></small></label>
        <p><button class="btn primary big" id="run" disabled>▶ Run evaluation</button> <span id="busy" class="muted" hidden>Running…</span></p><div id="res"></div></section>`;
    const stmt = () => { $app.querySelector('#stmt').innerHTML = `<p>${esc(lang.vi && q.vi ? q.vi : q.statement)}</p>${q.vi ? `<button class="btn" id="tl">${lang.vi ? 'Show English' : 'Xem tiếng Việt'}</button>` : ''}`; const b = $app.querySelector('#tl'); if (b) b.addEventListener('click', () => { lang.vi = !lang.vi; stmt(); }); };
    stmt();
    let buf = null;
    const file = $app.querySelector('#file'), run = $app.querySelector('#run'), drop = $app.querySelector('#drop');
    const take = async (f) => {
      if (!f) return;
      if (!/\.sb3$/i.test(f.name)) { $app.querySelector('#res').innerHTML = '<p class="err">Please choose a .sb3 file (Scratch 3 project).</p>'; return; }
      if (f.size > 5 * 1024 * 1024) { $app.querySelector('#res').innerHTML = '<p class="err">File is larger than 5 MB.</p>'; return; }
      buf = await f.arrayBuffer(); $app.querySelector('#fname').textContent = f.name + ' · ' + Math.round(f.size / 1024) + ' KB'; run.disabled = false; run.dataset.name = f.name;
    };
    file.addEventListener('change', () => take(file.files[0]));
    ['dragover', 'dragenter'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
    ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
    drop.addEventListener('drop', (e) => take(e.dataTransfer.files[0]));
    drop.addEventListener('click', (e) => { if (e.target !== file) file.click(); });
    run.addEventListener('click', async () => {
      const res = $app.querySelector('#res'), busy = $app.querySelector('#busy');
      run.disabled = true; busy.hidden = false; res.innerHTML = '';
      try {
        await loadJudge();
        const r = await ITMC.scratchJudge.evaluate(buf, q, {});
        busy.hidden = true; run.disabled = false;
        showResult(c, q, r, res, run.dataset.name);
      } catch (e) { busy.hidden = true; run.disabled = false; res.innerHTML = `<p class="err">Could not run the evaluation: ${esc(e.message)}</p>`; }
    });
  }

  async function showResult(c, q, r, res, fname) {
    const { esc, fmt, S, save, store } = c;
    if (r.error) { res.innerHTML = `<div class="card warn"><b>Your file could not be evaluated.</b><p>${esc(r.error)}</p></div>`; return; }
    const total = r.total || q.points, bad = r.cases.filter((x) => !x.pass), badS = (r.static || []).filter((x) => !x.pass);
    const pct = Math.round((100 * r.score) / (total || 1));
    res.innerHTML = `<div class="score big-score ${pct === 100 ? 'ok' : pct >= 50 ? 'mid' : 'low'}"><b>${fmt(r.score)}</b><span>/ ${total} points · ${pct}%</span></div>
      <p>${r.cases.filter((x) => x.pass).length} / ${r.cases.length} test cases passed${(r.static || []).length ? ` · ${(r.static || []).filter((x) => x.pass).length} / ${r.static.length} structure checks` : ''}.</p>
      <h3>Test cases</h3><div class="tbl-wrap"><table class="rules qtable"><thead><tr><th>#</th><th>Test</th><th>Result</th><th>Points</th><th>Details</th></tr></thead><tbody>${r.cases.map((x, i) => `<tr class="${x.pass ? '' : 'bad'}"><td>${i + 1}</td><td>${esc(x.name)}${x.hidden ? ' <span class="tag old">hidden</span>' : ''}</td><td>${x.pass ? '✅ passed' : '❌ failed'}</td><td>${fmt(x.pass ? x.points : 0)} / ${x.points}</td><td class="small">${x.pass ? '' : esc(x.message || '') + (x.expected !== undefined && !x.hidden ? `<br>Expected: <code>${esc(String(x.expected))}</code> · Got: <code>${esc(String(x.got))}</code>` : '')}</td></tr>`).join('')}</tbody></table></div>
      ${(r.static || []).length ? `<h3>Program structure</h3><ul>${r.static.map((x) => `<li>${x.pass ? '✅' : '❌'} ${esc(x.name)}${x.pass ? '' : ' – ' + esc(x.message || '')}</li>`).join('')}</ul>` : ''}
      <div class="card ${bad.length || badS.length ? 'warn' : ''}"><h3>${bad.length || badS.length ? 'Missing / wrong' : 'All test cases passed 🎉'}</h3>${bad.length || badS.length ? `<ul>${bad.map((x) => `<li><b>${esc(x.name)}</b>${x.hidden ? ' (hidden case)' : ''}: ${esc(x.message || 'wrong result')}</li>`).join('')}${badS.map((x) => `<li><b>${esc(x.name)}</b>: ${esc(x.message || '')}</li>`).join('')}</ul>` : ''}
        <p><button class="btn" id="showans">👁 View full answer</button></p><div id="ans" hidden></div></div>`;
    res.querySelector('#showans').addEventListener('click', () => {
      const a = res.querySelector('#ans'); a.hidden = !a.hidden; if (a.hidden || a.dataset.done) return; a.dataset.done = 1;
      a.innerHTML = `<h4>Full answer</h4>${q.solutionVi ? `<p>${esc(q.solutionVi)}</p>` : ''}${(q.solutionSteps || []).length ? `<ol class="code">${q.solutionSteps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}${q.referenceSb3 ? `<p><a class="btn" href="${esc(q.referenceSb3)}" download>⬇ Download reference .sb3</a></p>` : ''}`;
    });
    // save the attempt (shared history when signed in)
    const att = { id: 'a' + Date.now(), examId: q.id, ts: Date.now(), score: r.score, parts: {}, byTopic: {}, answers: { file: fname, total, cases: r.cases.map((x) => ({ id: x.id, name: x.name, pass: x.pass, points: x.points })) }, timed: false, used: 0, name: (S.studentName || '') };
    S.attempts.push(att);
    if (store.enabled()) { try { await store.add(att); } catch (e) { S.pending.push(att); } }
    save();
  }

  let hFilter = null;
  async function history(c) {
    const { $app, esc, fmt, S, store, syncRemote, same } = c;
    if (store.enabled()) { $app.innerHTML = '<p class="card">Loading…</p>'; await syncRemote(); }
    const Q = SC().QUESTIONS || [];
    const admin = !store.enabled() || ITMC.auth.isAdmin();
    const me = ITMC.auth.session();
    if (hFilter === null || !admin) hFilter = admin || !me ? '' : me.username;
    const all = S.attempts.filter((a) => Q.some((x) => x.id === a.examId));
    const names = Array.from(new Map(all.filter((a) => a.name).map((a) => [store.key(a.name), a.name])).values()).sort((x, y) => x.localeCompare(y));
    const list = all.filter((a) => !hFilter || same(a.name, hFilter)).sort((a, b) => b.ts - a.ts);
    const summary = admin && !hFilter ? names.map((n) => {
      const mine = all.filter((a) => same(a.name, n)), qs = new Set(mine.map((a) => a.examId));
      const best = [...qs].reduce((t, id) => t + Math.max(...mine.filter((a) => a.examId === id).map((a) => a.score)), 0);
      return { n, runs: mine.length, qs: qs.size, best, last: Math.max(...mine.map((a) => a.ts)) };
    }) : [];
    $app.innerHTML = `<h1>${admin ? 'All submissions' : 'My submissions'}</h1>
      <div class="row"><p class="muted">${admin && store.enabled() ? 'All students in this space.' : 'Your submissions.'} ${list.length} result${list.length === 1 ? '' : 's'}.</p>
        ${admin ? `<label class="inline">Student <select id="hf" class="sel"><option value="">All students</option>${names.map((n) => `<option value="${esc(n)}" ${hFilter && same(n, hFilter) ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>` : ''}</div>
      ${summary.length ? `<section class="card"><h2>Students</h2><div class="tbl-wrap"><table class="rules"><thead><tr><th>Student</th><th>Submissions</th><th>Questions tried</th><th>Sum of best scores</th><th>Last active</th><th></th></tr></thead><tbody>${summary.sort((x, y) => y.best - x.best).map((r) => `<tr><td><b>${esc(r.n)}</b></td><td>${r.runs}</td><td>${r.qs} / ${Q.length}</td><td>${fmt(r.best)}</td><td>${new Date(r.last).toLocaleString('en-GB')}</td><td><a class="btn" href="#" data-stu="${esc(r.n)}">View</a></td></tr>`).join('')}</tbody></table></div></section>` : ''}
      ${list.length ? `<section class="card"><div class="tbl-wrap"><table class="rules"><thead><tr><th>Date</th><th>Student</th><th>Question</th><th>Score</th><th>Test cases</th><th></th></tr></thead><tbody>${list.map((a) => { const q = Q.find((x) => x.id === a.examId), cs = (a.answers && a.answers.cases) || [], tot = (a.answers && a.answers.total) || (q && q.points) || '?'; return `<tr data-id="${esc(a.id)}"><td>${new Date(a.ts).toLocaleString('en-GB')}</td><td>${esc(a.name || '—')}</td><td>${q ? `<a href="#/scratch/contest/${q.id}">${esc(q.title)}</a>` : esc(a.examId)}</td><td><b>${fmt(a.score)}</b> / ${tot}</td><td class="small">${cs.length ? cs.filter((x) => x.pass).length + ' / ' + cs.length + ' passed' : '—'}</td><td><a class="btn" href="#" data-det="${esc(a.id)}">Details</a></td></tr><tr class="det" data-for="${esc(a.id)}" hidden><td colspan="6"></td></tr>`; }).join('')}</tbody></table></div></section>` : '<p class="card">No submissions yet. <a href="#/scratch/contest">Try a contest question</a>.</p>'}`;
    const sel = $app.querySelector('#hf');
    if (sel) sel.addEventListener('change', () => { hFilter = sel.value; history(c); });
    $app.onclick = async (e) => {
      const st = e.target.closest('[data-stu]'); if (st) { e.preventDefault(); hFilter = st.dataset.stu; history(c); return; }
      const d = e.target.closest('[data-det]'); if (!d) return; e.preventDefault();
      const row = $app.querySelector(`tr.det[data-for="${CSS.escape(d.dataset.det)}"]`), cell = row.firstElementChild;
      row.hidden = !row.hidden; if (row.hidden || row.dataset.done) return; row.dataset.done = 1; cell.textContent = 'Loading…';
      let a = S.attempts.find((x) => x.id === d.dataset.det);
      if (!(a.answers && a.answers.cases) && store.enabled()) { try { a = (await store.get(a.id)) || a; } catch (err) { /* keep summary */ } }
      const cs = (a.answers && a.answers.cases) || [];
      cell.innerHTML = cs.length ? `<p class="small">File: <b>${esc((a.answers && a.answers.file) || '—')}</b></p><ul class="small">${cs.map((x) => `<li>${x.pass ? '✅' : '❌'} ${esc(x.name)} – ${fmt(x.pass ? x.points : 0)} / ${x.points}</li>`).join('')}</ul>` : '<span class="muted small">No test-case details stored.</span>';
    };
  }

  function resources(c) {
    const { $app, esc } = c, R = (SC().RESOURCES || []).slice().sort((a, b) => (a.rank || 99) - (b.rank || 99));
    $app.innerHTML = `<h1>🌐 Websites for learning Scratch (Vietnam)</h1><p class="muted">Popular places for primary-school pupils. Free means no payment is needed for the basics.</p>
      <div class="grid">${R.map((r) => `<a class="card exam" href="${esc(r.url)}" target="_blank" rel="noopener"><h3>${esc(r.name)} <span class="tag old">${esc(r.kind || '')}</span></h3><p>${esc(r.vi || '')}</p><p class="muted small">${esc(r.en || '')} · ${esc(r.lang || '')} · ${r.free ? 'free' : 'paid / partly paid'}</p><p class="small muted">${esc(r.url)}</p></a>`).join('') || '<p class="card">Loading…</p>'}</div>`;
  }

  ITMC.scratchSpace = {
    async render(c, page, arg) {
      c.$app.innerHTML = '<p class="card">Loading…</p>';
      await loadData();
      const f = { '': overview, learn, blocks, practice, contest: arg ? (cc) => contestRun(cc, arg.split('?')[0]) : contestList, history, resources }[page];
      (f || overview)(c, arg);
    },
  };
})(globalThis);

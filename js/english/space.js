/* English space: a learning path for a 6-year-old beginner (Get ready -> Starters -> Movers -> Flyers),
   four skills (listening, speaking, reading, writing) and a short daily practice. Progress is kept in this browser (per login). */
(function (g) {
  const ITMC = (g.ITMC = g.ITMC || {});
  const { LEVELS, UNITS } = ITMC.ENGLISH;
  const SKILLS = [['listening', '👂', 'Listening', 'Listen and choose'], ['speaking', '🗣️', 'Speaking', 'Listen and say'], ['reading', '👀', 'Reading', 'Read and choose'], ['writing', '✏️', 'Writing', 'Spell and build']];
  const SK = Object.fromEntries(SKILLS.map((s) => [s[0], s]));
  const ABS = new Set(['u24', 'u25', 'u26', 'u29', 'u30']); // abstract words: no picture questions
  const BOX_DAYS = [0, 1, 2, 4, 7, 14];
  const DAYS_PER_UNIT = 3;
  const SESSION_N = 6;
  const uOf = (id) => UNITS.find((u) => u.id === id);
  const idx = (id) => UNITS.findIndex((u) => u.id === id);
  const clean = (s) => s.replace(/[\[\]]/g, '');
  const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const dayNum = (d) => { d = d || new Date(); return Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86400000); };
  const dayKey = (n) => { const d = new Date(n * 86400000 + 43200000); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0'); };
  const rnd = (n) => Math.floor(Math.random() * n);
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pickN = (a, n) => shuffle(a).slice(0, n);

  /* ---------- progress (per login, localStorage via the app's S object) ---------- */
  let C = null; // current ctx
  const eng = () => {
    const S = C.S;
    S.eng = Object.assign({ unit: 'u1', words: {}, days: {}, unitDays: {}, finished: {}, stars: 0, count: {} }, S.eng || {});
    return S.eng;
  };
  const sync = () => C.save();
  const today = () => dayNum();
  const dayRec = (n) => { const e = eng(); return (e.days[dayKey(n)] = e.days[dayKey(n)] || { skills: {}, stars: 0 }); };
  const dayComplete = (n) => { const r = eng().days[dayKey(n)]; return !!(r && SKILLS.every((s) => r.skills[s[0]])); };
  const streak = () => {
    let n = today(); if (!dayComplete(n)) n--;
    let c = 0; while (dayComplete(n)) { c++; n--; }
    return c;
  };
  const wordRec = (w) => eng().words[w.toLowerCase()];
  const boxOf = (w) => { const r = wordRec(w); return r ? r.box : -1; };
  function mark(word, ok) {
    const e = eng(), k = word.toLowerCase(), r = (e.words[k] = e.words[k] || { box: 0, due: 0 });
    r.box = ok ? Math.min(5, r.box + 1) : 0;
    r.due = today() + BOX_DAYS[r.box];
    r.seen = (r.seen || 0) + 1;
  }
  const dueWords = (limit) => {
    const e = eng(), t = today(), out = [];
    Object.keys(e.words).forEach((k) => { if (e.words[k].due <= t) out.push(k); });
    return shuffle(out).slice(0, limit);
  };
  const wordInfo = (word) => { for (const u of UNITS) { const w = u.w.find((x) => x.w.toLowerCase() === word.toLowerCase()); if (w) return { u, w }; } return null; };

  /* ---------- speech ---------- */
  const synth = g.speechSynthesis;
  const voice = () => { const v = (synth && synth.getVoices()) || []; return v.find((x) => /en-GB/i.test(x.lang)) || v.find((x) => /^en/i.test(x.lang)) || null; };
  function say(text, rate) {
    if (!synth) return false;
    synth.cancel();
    const u = new g.SpeechSynthesisUtterance(clean(text));
    const v = voice(); if (v) u.voice = v;
    u.lang = (v && v.lang) || 'en-GB'; u.rate = rate || 0.8; u.pitch = 1.05;
    synth.speak(u);
    return true;
  }
  const SR = g.SpeechRecognition || g.webkitSpeechRecognition;
  function hear() {
    return new Promise((res) => {
      const r = new SR(); r.lang = 'en-US'; r.maxAlternatives = 3; r.interimResults = false;
      let done = false;
      const fin = (t) => { if (!done) { done = true; res(t); } };
      r.onresult = (e) => fin(Array.from(e.results[0]).map((a) => a.transcript).join(' | '));
      r.onerror = () => fin(null); r.onend = () => fin(''); r.onnomatch = () => fin('');
      try { r.start(); } catch (e) { fin(null); }
      setTimeout(() => { try { r.stop(); } catch (e) { /* ignore */ } }, 6000);
    });
  }
  const closeEnough = (said, target) => {
    const t = norm(target).split(' '), s = ' ' + norm(said) + ' ';
    return t.filter((w) => s.includes(' ' + w + ' ')).length >= Math.ceil(t.length * 0.6);
  };

  /* ---------- question pools ---------- */
  const picWords = (u) => (ABS.has(u.id) ? [] : u.w.filter((w) => w.e));
  const poolUpTo = (u) => UNITS.slice(0, idx(u.id) + 1).filter((x) => !ABS.has(x.id)).flatMap((x) => x.w.filter((w) => w.e));
  const allSentences = (u) => UNITS.slice(0, idx(u.id) + 1).flatMap((x) => x.s.map(clean));
  const allQA = (u) => UNITS.slice(0, idx(u.id) + 1).flatMap((x) => x.q);
  const distinctEmoji = (target, pool, n) => {
    const used = new Set([target.e]), out = [];
    shuffle(pool).forEach((w) => { if (out.length < n && !used.has(w.e) && w.w !== target.w) { used.add(w.e); out.push(w); } });
    return out;
  };
  const wordsForSession = (u) => {
    // mostly the current unit, with a few due review words mixed in
    const base = shuffle(u.w);
    const rev = dueWords(2).map(wordInfo).filter((x) => x && x.u.id !== u.id).map((x) => ({ w: x.w, u: x.u }));
    return base.map((w) => ({ w, u })).concat(rev);
  };

  /* ---------- question makers: each returns {skill, word?, prompt, render(box, done)} ---------- */
  const optsHtml = (list) => `<div class="eopts">${list.map((o, i) => `<button class="eopt ${o.cls || ''}" data-i="${i}">${o.html}</button>`).join('')}</div>`;
  function choose(box, done, opts, correctIdx, word) {
    box.querySelectorAll('.eopt').forEach((b) => b.addEventListener('click', () => {
      if (box.dataset.done) return; box.dataset.done = '1';
      const i = Number(b.dataset.i), ok = i === correctIdx;
      b.classList.add(ok ? 'ok' : 'bad');
      if (!ok) box.querySelectorAll('.eopt')[correctIdx].classList.add('ok');
      done(ok, word);
    }));
  }
  const replay = (text, rate) => `<button class="btn big say" data-say="${C.esc(clean(text))}" data-rate="${rate || ''}" type="button">🔊 Listen</button>`;
  const wireSay = (box) => box.querySelectorAll('.say').forEach((b) => b.addEventListener('click', () => say(b.dataset.say, b.dataset.rate ? Number(b.dataset.rate) : 0)));

  function qListenWord(u, item) {
    const w = item.w, d = distinctEmoji(w, poolUpTo(u), 3);
    if (!w.e || d.length < 3) return null;
    const list = shuffle([w].concat(d));
    return { skill: 'listening', word: w.w, render(box, done) {
      box.innerHTML = `<p class="eq">Listen. Which picture is it?</p>${replay(w.w)}${optsHtml(list.map((x) => ({ html: `<span class="big-e">${x.e}</span>` })))}`;
      wireSay(box); setTimeout(() => say(w.w), 250); choose(box, done, list, list.indexOf(w), w.w);
    } };
  }
  function qListenSentence(u) {
    const all = allSentences(u), own = u.s.map(clean);
    if (!own.length || all.length < 3) return null;
    const s = own[rnd(own.length)], opts = shuffle([s].concat(pickN(all.filter((x) => x !== s), 2)));
    return { skill: 'listening', render(box, done) {
      box.innerHTML = `<p class="eq">Listen. Which sentence do you hear?</p>${replay(s, 0.75)}${optsHtml(opts.map((x) => ({ html: C.esc(x), cls: 'txt' })))}`;
      wireSay(box); setTimeout(() => say(s, 0.75), 250); choose(box, done, opts, opts.indexOf(s));
    } };
  }
  function qListenQA(u) {
    if (u.lv < 1 || !u.q.length) return null;
    const qa = u.q[rnd(u.q.length)], others = allQA(u).filter((x) => x[1] !== qa[1]).map((x) => x[1]);
    if (others.length < 2) return null;
    const opts = shuffle([qa[1]].concat(pickN([...new Set(others)], 2)));
    return { skill: 'listening', render(box, done) {
      box.innerHTML = `<p class="eq">Listen to the question. Choose the answer.</p>${replay(qa[0], 0.75)}${optsHtml(opts.map((x) => ({ html: C.esc(x), cls: 'txt' })))}`;
      wireSay(box); setTimeout(() => say(qa[0], 0.75), 250); choose(box, done, opts, opts.indexOf(qa[1]));
    } };
  }
  function qReadPic(u, item) {
    const w = item.w, d = distinctEmoji(w, poolUpTo(u), 3);
    if (!w.e || d.length < 3) return null;
    const list = shuffle([w].concat(d));
    return { skill: 'reading', word: w.w, render(box, done) {
      box.innerHTML = `<p class="eq">Read the word. Find the picture.</p><div class="eword">${C.esc(w.w)}</div>${optsHtml(list.map((x) => ({ html: `<span class="big-e">${x.e}</span>` })))}`;
      choose(box, done, list, list.indexOf(w), w.w);
    } };
  }
  function qReadFirst(u, item) {
    const w = item.w;
    if (u.lv > 0 || !w.e || !/^[a-z]/i.test(w.w)) return null;
    const L = w.w[0].toLowerCase(), others = pickN('abcdefghijklmnopqrstuvwxyz'.split('').filter((c) => c !== L), 3), list = shuffle([L].concat(others));
    return { skill: 'reading', word: w.w, render(box, done) {
      box.innerHTML = `<p class="eq">Which letter does this start with?</p><div class="big-e">${w.e}</div><div class="eword">${C.esc(w.w)}</div>${optsHtml(list.map((x) => ({ html: `<b>${x.toUpperCase()}</b> ${x}` })))}`;
      choose(box, done, list, list.indexOf(L), w.w);
    } };
  }
  function qCloze(u) {
    const cands = u.s.filter((s) => /\[(.+?)\]/.test(s));
    if (!cands.length) return null;
    const s = cands[rnd(cands.length)], target = s.match(/\[(.+?)\]/)[1];
    const pool = [...new Set(u.w.map((x) => x.w).concat(UNITS.slice(Math.max(0, idx(u.id) - 2), idx(u.id)).flatMap((x) => x.w.map((y) => y.w))))].filter((x) => x.toLowerCase() !== target.toLowerCase());
    const list = shuffle([target].concat(pickN(pool, 3)));
    const shown = s.replace(/\[(.+?)\]/, '_____').replace(/\[|\]/g, '');
    return { skill: 'reading', word: target, render(box, done) {
      box.innerHTML = `<p class="eq">Read. Choose the missing word.</p><div class="esent">${C.esc(shown)}</div>${optsHtml(list.map((x) => ({ html: C.esc(x), cls: 'txt' })))}`;
      choose(box, done, list, list.indexOf(target), target);
    } };
  }
  function qReadTF(u) {
    if (!u.p) return null;
    const [st, val] = u.p.q[rnd(u.p.q.length)];
    return { skill: 'reading', render(box, done) {
      box.innerHTML = `<p class="eq">Read the text. Is the sentence true?</p><div class="epass">${C.esc(u.p.t)}</div><div class="esent">${C.esc(st)}</div>${optsHtml([{ html: '✅ True', cls: 'txt' }, { html: '❌ False', cls: 'txt' }])}`;
      choose(box, done, null, val ? 0 : 1);
    } };
  }
  function qReadQA(u) {
    if (u.lv < 1 || !u.q.length) return null;
    const qa = u.q[rnd(u.q.length)], others = [...new Set(allQA(u).filter((x) => x[1] !== qa[1]).map((x) => x[1]))];
    if (others.length < 2) return null;
    const opts = shuffle([qa[1]].concat(pickN(others, 2)));
    return { skill: 'reading', render(box, done) {
      box.innerHTML = `<p class="eq">Read the question. Choose the answer.</p><div class="esent">${C.esc(qa[0])}</div>${optsHtml(opts.map((x) => ({ html: C.esc(x), cls: 'txt' })))}`;
      choose(box, done, opts, opts.indexOf(qa[1]));
    } };
  }
  function tiles(box, letters, target, onDone, extraCls) {
    // tap tiles in order to build `target`; letters is the shuffled list of tokens
    const built = [];
    const draw = () => {
      box.querySelector('.ebuilt').innerHTML = built.map((t) => `<span class="et">${C.esc(t.t)}</span>`).join('') || '<span class="muted">Tap the pieces in order</span>';
      box.querySelectorAll('.etile').forEach((b) => { b.disabled = built.some((t) => t.i === Number(b.dataset.i)); });
    };
    box.querySelectorAll('.etile').forEach((b) => b.addEventListener('click', () => {
      if (box.dataset.done) return;
      built.push({ i: Number(b.dataset.i), t: letters[Number(b.dataset.i)] }); draw();
      if (built.length === letters.length) { box.dataset.done = '1'; const got = built.map((t) => t.t).join(target.includes(' ') && extraCls === 'words' ? ' ' : ''); const ok = got === target; box.querySelector('.ebuilt').classList.add(ok ? 'ok' : 'bad'); if (!ok) box.querySelector('.ebuilt').insertAdjacentHTML('afterend', `<p class="small">Correct: <b>${C.esc(target)}</b></p>`); onDone(ok); }
    }));
    box.querySelector('.eundo').addEventListener('click', () => { if (!box.dataset.done) { built.pop(); draw(); } });
    draw();
  }
  function qSpellTiles(u, item) {
    const w = item.w;
    if (!w.e || /[^a-z]/i.test(w.w) || w.w.length < 2 || w.w.length > 8) return null;
    const letters = shuffle(w.w.toLowerCase().split(''));
    return { skill: 'writing', word: w.w, render(box, done) {
      box.innerHTML = `<p class="eq">Spell the word. Tap the letters in order.</p><div class="big-e">${w.e}</div>${replay(w.w)}<div class="ebuilt"></div><div class="etiles">${letters.map((l, i) => `<button class="etile" data-i="${i}">${l}</button>`).join('')}</div><button class="link eundo" type="button">↩ Undo</button>`;
      wireSay(box); tiles(box, letters, w.w.toLowerCase(), (ok) => done(ok, w.w));
    } };
  }
  function qOrder(u) {
    const cands = u.s.map(clean).filter((s) => s.split(' ').length >= 3 && s.split(' ').length <= 8);
    if (!cands.length) return null;
    const s = cands[rnd(cands.length)], toks = s.split(' ');
    let sh = shuffle(toks); if (sh.join(' ') === s) sh = toks.slice().reverse();
    return { skill: 'writing', render(box, done) {
      box.innerHTML = `<p class="eq">Put the words in order.</p>${replay(s, 0.75)}<div class="ebuilt words"></div><div class="etiles">${sh.map((l, i) => `<button class="etile" data-i="${i}">${C.esc(l)}</button>`).join('')}</div><button class="link eundo" type="button">↩ Undo</button>`;
      wireSay(box); tiles(box, sh, s, (ok) => done(ok), 'words');
    } };
  }
  function typeBox(box, target, done, word) {
    const inp = box.querySelector('.etype'), go = box.querySelector('.ego');
    const check = () => {
      if (box.dataset.done || !inp.value.trim()) return; box.dataset.done = '1';
      const ok = norm(inp.value) === norm(target); inp.disabled = true; go.disabled = true; inp.classList.add(ok ? 'ok' : 'bad');
      if (!ok) go.insertAdjacentHTML('afterend', `<p class="small">Correct: <b>${C.esc(target)}</b></p>`);
      done(ok, word);
    };
    go.addEventListener('click', check); inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); }); setTimeout(() => inp.focus(), 100);
  }
  function qSpellType(u, item) {
    const w = item.w;
    if (!w.e || ABS.has(u.id) || u.lv < 1) return null;
    return { skill: 'writing', word: w.w, render(box, done) {
      box.innerHTML = `<p class="eq">What is it? Write the word.</p><div class="big-e">${w.e}</div>${replay(w.w)}<p class="small muted">Starts with <b>${C.esc(w.w[0])}</b> · ${w.w.length} letters</p><div class="erow"><input class="etype" autocomplete="off" autocapitalize="none" spellcheck="false"><button class="btn primary ego" type="button">Check</button></div>`;
      wireSay(box); typeBox(box, w.w, done, w.w);
    } };
  }
  function qDictation(u, item) {
    const w = item.w;
    if (u.lv < 1) return null;
    return { skill: 'writing', word: w.w, render(box, done) {
      box.innerHTML = `<p class="eq">Listen. Write the word you hear.</p>${replay(w.w, 0.7)}<div class="erow"><input class="etype" autocomplete="off" autocapitalize="none" spellcheck="false"><button class="btn primary ego" type="button">Check</button></div>`;
      wireSay(box); setTimeout(() => say(w.w, 0.7), 250); typeBox(box, w.w, done, w.w);
    } };
  }
  function qFill(u) {
    const cands = u.s.filter((s) => /\[(.+?)\]/.test(s));
    if (u.lv < 2 || !cands.length) return null;
    const s = cands[rnd(cands.length)], target = s.match(/\[(.+?)\]/)[1], shown = s.replace(/\[(.+?)\]/, '_____').replace(/\[|\]/g, '');
    return { skill: 'writing', word: target, render(box, done) {
      box.innerHTML = `<p class="eq">Write the missing word.</p><div class="esent">${C.esc(shown)}</div>${replay(clean(s), 0.75)}<div class="erow"><input class="etype" autocomplete="off" autocapitalize="none" spellcheck="false"><button class="btn primary ego" type="button">Check</button></div>`;
      wireSay(box); typeBox(box, target, done, target);
    } };
  }
  /* Speaking: hear the model, say it, (speech recognition judges it when the browser supports it, otherwise self-check) */
  function speak(box, done, target, word, shownHtml, prompt) {
    const can = !!SR;
    box.innerHTML = `<p class="eq">${prompt}</p>${shownHtml}${replay(target, 0.75)}
      <div class="esay">${can ? '<button class="btn primary big emic" type="button">🎤 Say it</button>' : '<p class="small muted">Say it out loud, then tap a button.</p>'}
      <button class="btn big egood" type="button">😊 I said it</button><button class="btn big eretry" type="button">🔁 Try again</button></div><p class="small efeed"></p>`;
    wireSay(box);
    const feed = box.querySelector('.efeed'), fin = (ok) => { if (box.dataset.done) return; box.dataset.done = '1'; box.querySelectorAll('.esay button').forEach((b) => { b.disabled = true; }); feed.innerHTML = ok ? '🌟 Great speaking!' : `Say it like this: <b>${C.esc(clean(target))}</b>`; done(ok, word); };
    box.querySelector('.egood').addEventListener('click', () => fin(true));
    box.querySelector('.eretry').addEventListener('click', () => { say(target, 0.7); feed.textContent = 'Listen again, then say it.'; });
    const mic = box.querySelector('.emic');
    if (mic) mic.addEventListener('click', async () => {
      mic.disabled = true; mic.textContent = '🎧 Listening…'; feed.textContent = '';
      const t = await hear(); mic.disabled = false; mic.textContent = '🎤 Say it';
      if (t === null) { feed.textContent = 'The microphone is not available. Use the buttons instead.'; mic.hidden = true; return; }
      if (t && closeEnough(t, target)) { feed.innerHTML = `I heard: “${C.esc(t.split(' | ')[0])}”`; fin(true); } else feed.innerHTML = t ? `I heard: “${C.esc(t.split(' | ')[0])}”. Try again, or tap “I said it”.` : 'I did not hear anything. Try again.';
    });
  }
  function qSayWord(u, item) { const w = item.w; return { skill: 'speaking', word: w.w, render: (box, done) => speak(box, done, w.w, w.w, `${w.e ? `<div class="big-e">${w.e}</div>` : ''}<div class="eword">${C.esc(w.w)}</div>`, 'Listen, then say the word.') }; }
  function qSaySee(u, item) { const w = item.w; if (!w.e || ABS.has(u.id)) return null; return { skill: 'speaking', word: w.w, render: (box, done) => speak(box, done, w.w, w.w, `<div class="big-e">${w.e}</div>`, 'What is it? Say the word.') }; }
  function qSaySentence(u) {
    const own = u.s.map(clean); if (!own.length) return null;
    const s = own[rnd(own.length)];
    return { skill: 'speaking', render: (box, done) => speak(box, done, s, null, `<div class="esent">${C.esc(s)}</div>`, 'Listen, then say the sentence.') };
  }
  function qSayAnswer(u) {
    if (!u.q.length) return null;
    const [qq, a] = u.q[rnd(u.q.length)];
    return { skill: 'speaking', render: (box, done) => speak(box, done, a, null, `<div class="esent">❓ ${C.esc(qq)}</div><p class="small muted">Answer: ?</p>${replay(qq, 0.75).replace('Listen', 'Hear the question')}`, 'Answer the question. Say a whole sentence.') };
  }
  const MAKERS = {
    listening: { word: [qListenWord], any: [qListenSentence, qListenQA] },
    reading: { word: [qReadPic, qReadFirst], any: [qCloze, qReadTF, qReadQA] },
    writing: { word: [qSpellTiles, qSpellType, qDictation], any: [qOrder, qFill] },
    speaking: { word: [qSayWord, qSaySee], any: [qSaySentence, qSayAnswer] },
  };
  function buildSession(skill, u) {
    const items = wordsForSession(u), out = [], m = MAKERS[skill];
    let guard = 0;
    while (out.length < SESSION_N && guard++ < 80) {
      const useWord = Math.random() < (u.lv === 0 ? 0.8 : 0.6);
      const item = items[out.length % items.length] || items[rnd(items.length)];
      const maker = useWord ? m.word[rnd(m.word.length)] : m.any[rnd(m.any.length)];
      const q = useWord ? maker(item.u, item) : maker(u, item); // item.u: unit the word belongs to
      if (q) out.push(q);
    }
    return out;
  }

  /* ---------- pages ---------- */
  const esc = (s) => C.esc(s);
  const unitDone = (id) => !!eng().finished[id];
  const unitCard = (u, cur) => {
    const e = eng(), d = e.unitDays[u.id] || 0, known = u.w.filter((w) => boxOf(w.w) >= 3).length;
    return `<a class="card topic eunit ${unitDone(u.id) ? 'good' : cur ? 'mid' : ''}" href="#/english/unit/${u.id}"><div class="ti">${u.e}</div><div><b>${esc(u.t)}</b>${cur ? ' <span class="tag inprog">now</span>' : ''}${unitDone(u.id) ? ' <span class="tag ok">done ✓</span>' : ''}<div class="muted small">${u.w.length} words · ${known} known${d ? ' · ' + d + '/' + DAYS_PER_UNIT + ' days' : ''}</div></div></a>`;
  };
  const stepsHtml = (u) => {
    const r = dayRec(today());
    return SKILLS.map((s) => `<a class="card estep ${r.skills[s[0]] ? 'done' : ''}" href="#/english/play/${s[0]}.${u.id}"><div class="ti">${s[1]}</div><div><b>${s[2]}</b><div class="muted small">${s[3]} · about 3 minutes</div></div><div class="estat">${r.skills[s[0]] ? '✅' : '▶'}</div></a>`).join('');
  };
  function pageToday() {
    const e = eng(), u = uOf(e.unit) || UNITS[0], n = today(), rec = dayRec(n), done = SKILLS.filter((s) => rec.skills[s[0]]).length, st = streak();
    const lv = LEVELS[u.lv], due = dueWords(99).length, finished = Object.keys(e.finished).length;
    C.$app.innerHTML = `<div class="hero ehero"><div><h1>Hi Peter! 👋</h1><p>${done === 4 ? 'You did all your practice today. Super job! 🌟' : 'Let us practise English today. 15 minutes is enough!'}</p></div>
      <div class="estats"><div><b>🔥 ${st}</b><span>day${st === 1 ? '' : 's'} in a row</span></div><div><b>⭐ ${e.stars}</b><span>stars</span></div><div><b>${finished}/${UNITS.length}</b><span>units done</span></div></div></div>
      <section class="card"><div class="row"><h2>Today's unit <small>${esc(lv.name)}</small></h2><a class="btn" href="#/english/unit/${u.id}">📘 Learn the words</a></div>
      <div class="eunitbig"><span>${u.e}</span><div><h3>${esc(u.t)}</h3><p class="muted">${u.w.slice(0, 6).map((w) => esc(w.w)).join(' · ')}${u.w.length > 6 ? ' …' : ''}</p><p class="small">Day ${Math.min(DAYS_PER_UNIT, (e.unitDays[u.id] || 0) + (done === 4 ? 0 : 1))} of ${DAYS_PER_UNIT} for this unit${due ? ` · 🔁 ${due} word${due === 1 ? '' : 's'} to review` : ''}</p></div></div>
      <ol class="small muted"><li>First open <b>Learn the words</b> and tap each card to hear it (on a new unit).</li><li>Then do the four steps below. Each one has ${SESSION_N} questions.</li></ol></section>
      <section><h2>Today's 4 steps <small>${done}/4 done</small></h2>${stepsHtml(u)}</section>
      ${done === 4 ? `<section class="card ecel">🎉 Today's practice is complete! Come back tomorrow to keep your fire 🔥 going. You can also <a href="#/english/unit/${u.id}">practise this unit again</a> or <a href="#/english/path">choose another unit</a>.</section>` : ''}
      <details class="card"><summary><b>For the parent: how to use this every day</b></summary><ul class="small"><li>Sit with Peter for the first week. Let him tap the 🔊 button as many times as he likes.</li><li>Speaking: if the browser has a microphone, he taps 🎤 and the app checks. Otherwise he says it out loud and taps “I said it”. Use Chrome or Edge for the best voice.</li><li>Praise effort. A wrong answer shows the right one, and the word comes back for review on another day.</li><li>One unit takes ${DAYS_PER_UNIT} days. Progress is saved in this browser for this login.</li></ul></details>`;
  }
  function pagePath() {
    const e = eng(), fin = Object.keys(e.finished).length;
    C.$app.innerHTML = `<h1>Learning path <small>from beginner to Flyers</small></h1>
      <p class="muted">${UNITS.length} units in four stages. Do one unit every ${DAYS_PER_UNIT} days (about ${UNITS.length * DAYS_PER_UNIT} days of 15 minutes) to reach the start of Cambridge Flyers. You can open any unit at any time.</p>
      <div class="bars"><a class="bar" href="#/english/progress"><span class="bar-l">Path completed</span><span class="bar-t"><i style="width:${Math.round((100 * fin) / UNITS.length)}%"></i></span><span class="bar-v">${fin}/${UNITS.length}</span></a></div>
      ${LEVELS.map((L) => `<section><h2>${esc(L.name)} <small>${esc(L.cam)}</small></h2><p class="muted small">${esc(L.desc)}</p><div class="grid">${UNITS.filter((u) => u.lv === L.id).map((u) => unitCard(u, u.id === e.unit)).join('')}</div></section>`).join('')}`;
  }
  function pageUnit(id) {
    const u = uOf(id); if (!u) return (location.hash = '#/english/path');
    const e = eng(), L = LEVELS[u.lv], cur = e.unit === u.id;
    C.$app.innerHTML = `<p class="crumb"><a href="#/english/path">← Learning path</a></p>
      <h1>${u.e} ${esc(u.t)} <small>${esc(L.name)}</small></h1>
      <div class="row"><p class="muted">Tap a card to hear the word.</p>${cur ? '<span class="tag inprog">This is your unit now</span>' : '<button class="btn" id="setcur">Make this my unit now</button>'}</div>
      <div class="ecards">${u.w.map((w) => `<button class="ecard" data-w="${esc(w.w)}"><span class="big-e">${w.e || '🔤'}</span><b>${esc(w.w)}</b><span class="small muted">${boxOf(w.w) >= 3 ? 'known ✓' : boxOf(w.w) >= 0 ? 'learning' : 'new'}</span></button>`).join('')}</div>
      <section class="card"><h2>Sentences</h2>${u.s.map((s) => `<p class="esl"><button class="btn say" data-say="${esc(clean(s))}" data-rate="0.75" type="button">🔊</button> ${esc(clean(s))}</p>`).join('')}</section>
      ${u.q.length ? `<section class="card"><h2>Questions and answers</h2>${u.q.map(([q, a]) => `<p class="esl"><button class="btn say" data-say="${esc(q)}" data-rate="0.75" type="button">🔊</button> <b>${esc(q)}</b><br><button class="btn say" data-say="${esc(a)}" data-rate="0.75" type="button">🔊</button> ${esc(a)}</p>`).join('')}</section>` : ''}
      ${u.p ? `<section class="card"><h2>Read</h2><p class="epass">${esc(u.p.t)}</p><button class="btn say" data-say="${esc(u.p.t)}" data-rate="0.75" type="button">🔊 Read it to me</button></section>` : ''}
      <section><h2>Practise this unit</h2>${SKILLS.map((s) => `<a class="chip" href="#/english/play/${s[0]}.${u.id}">${s[1]} ${s[2]}</a>`).join(' ')}</section>`;
    wireSay(C.$app);
    C.$app.querySelectorAll('.ecard').forEach((b) => b.addEventListener('click', () => { say(b.dataset.w, 0.75); b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 400); }));
    const sc = C.$app.querySelector('#setcur'); if (sc) sc.addEventListener('click', () => { e.unit = u.id; sync(); pageUnit(id); });
    if (!synth) C.$app.insertAdjacentHTML('afterbegin', '<p class="card err">This browser cannot read words aloud. Please use Chrome, Edge or Safari.</p>');
  }
  function pagePlay(arg) {
    const [skill, uid] = String(arg || '').split('.'), u = uOf(uid), sk = SK[skill];
    if (!u || !sk) return (location.hash = '#/english');
    const qs = buildSession(skill, u); let i = 0, ok = 0, stars = 0;
    const e = eng();
    const bar = () => `<div class="bars"><span class="bar"><span class="bar-l">${sk[1]} ${sk[2]} · ${esc(u.t)}</span><span class="bar-t"><i style="width:${Math.round((100 * i) / qs.length)}%"></i></span><span class="bar-v">${i}/${qs.length}</span></span></div>`;
    const show = () => {
      if (i >= qs.length) return finish();
      C.$app.innerHTML = `<p class="crumb"><a href="#/english">← Stop</a></p>${bar()}<section class="card eq-card"><div id="qbox"></div><div id="fb" class="efb"></div></section>`;
      const box = C.$app.querySelector('#qbox'), fb = C.$app.querySelector('#fb');
      qs[i].render(box, (good, word) => {
        if (good) { ok++; stars++; }
        if (word) mark(word, good);
        fb.innerHTML = `<p class="${good ? 'good-t' : 'bad-t'}">${good ? '🌟 Great!' : '💪 Nice try!'}</p><button class="btn primary big" id="nx">${i + 1 >= qs.length ? 'Finish' : 'Next ▶'}</button>`;
        if (good && synth) say(['Great!', 'Well done!', 'Super!', 'Good job!'][rnd(4)], 1);
        fb.querySelector('#nx').addEventListener('click', () => { i++; show(); });
        fb.querySelector('#nx').focus();
      });
    };
    const finish = () => {
      const n = today(), rec = dayRec(n), was = dayComplete(n), pct = Math.round((100 * ok) / qs.length);
      e.stars += stars; rec.stars += stars; e.count[skill] = (e.count[skill] || 0) + 1;
      if (pct >= 50) rec.skills[skill] = true;
      let msg = '';
      if (!was && dayComplete(n) && u.id === e.unit) {
        e.unitDays[u.id] = (e.unitDays[u.id] || 0) + 1;
        if (e.unitDays[u.id] >= DAYS_PER_UNIT) {
          e.finished[u.id] = true; const nx = UNITS[idx(u.id) + 1];
          if (nx) { e.unit = nx.id; msg = `🎓 Unit “${u.t}” is finished! Next unit: <b>${esc(nx.t)}</b>.`; } else msg = '🏆 You finished the whole path to Flyers!';
        }
      }
      sync();
      const next = SKILLS.find((s) => !rec.skills[s[0]]);
      C.$app.innerHTML = `<section class="card ecel"><div class="big-e">${pct >= 80 ? '🏆' : pct >= 50 ? '🌟' : '💪'}</div><h1>${ok} / ${qs.length} correct</h1><p>+${stars} ⭐ · ${pct >= 50 ? 'Step done!' : 'Try this step again to finish it.'}</p>${msg ? `<p>${msg}</p>` : ''}${dayComplete(n) ? '<p>🎉 All 4 steps done today! 🔥 ' + streak() + ' day streak.</p>' : ''}
        <p>${next && pct >= 50 ? `<a class="btn primary big" href="#/english/play/${next[0]}.${eng().unit}">${next[1]} Next: ${next[2]}</a> ` : `<a class="btn primary big" href="#/english/play/${skill}.${u.id}">🔁 Again</a> `}<a class="btn big" href="#/english">Back to today</a></p></section>`;
    };
    show();
  }
  function pageWords() {
    const total = UNITS.reduce((a, u) => a + u.w.length, 0), seen = Object.keys(eng().words).length, known = Object.values(eng().words).filter((r) => r.box >= 3).length;
    C.$app.innerHTML = `<h1>My words <small>${known} known · ${seen} met · ${total} on the path</small></h1><p class="muted">🟢 known · 🟡 learning · ⚪ new. Tap a word to hear it.</p>
      ${UNITS.map((u) => `<section><h3>${u.e} ${esc(u.t)} <small class="muted">${esc(LEVELS[u.lv].name)}</small></h3><div class="ewords">${u.w.map((w) => { const b = boxOf(w.w); return `<button class="eword-b ${b >= 3 ? 'k' : b >= 0 ? 'l' : ''}" data-w="${esc(w.w)}">${w.e ? `<span>${w.e}</span>` : ''}${esc(w.w)}</button>`; }).join('')}</div></section>`).join('')}`;
    C.$app.querySelectorAll('.eword-b').forEach((b) => b.addEventListener('click', () => say(b.dataset.w, 0.75)));
  }
  function pageProgress() {
    const e = eng(), n = today(), st = streak();
    const cal = []; for (let k = 27; k >= 0; k--) { const r = e.days[dayKey(n - k)], full = r && SKILLS.every((s) => r.skills[s[0]]); cal.push(`<span class="cd ${full ? 'full' : r && Object.keys(r.skills).length ? 'part' : ''}" title="${dayKey(n - k)}">${new Date((n - k) * 86400000 + 43200000).getUTCDate()}</span>`); }
    const known = Object.values(e.words).filter((r) => r.box >= 3).length, fin = Object.keys(e.finished).length;
    C.$app.innerHTML = `<h1>My progress</h1>
      <div class="estats card"><div><b>🔥 ${st}</b><span>day streak</span></div><div><b>⭐ ${e.stars}</b><span>stars</span></div><div><b>${known}</b><span>words known</span></div><div><b>${fin}/${UNITS.length}</b><span>units done</span></div></div>
      <section class="card"><h2>Last 4 weeks <small>green = all 4 steps done</small></h2><div class="ecal">${cal.join('')}</div></section>
      <section class="card"><h2>Four skills</h2><div class="bars">${SKILLS.map((s) => { const c = e.count[s[0]] || 0; return `<span class="bar"><span class="bar-l">${s[1]} ${s[2]}</span><span class="bar-t"><i style="width:${Math.min(100, c * 100 / 30)}%"></i></span><span class="bar-v">${c} sessions</span></span>`; }).join('')}</div></section>
      <section class="card"><h2>Path to Flyers</h2><div class="bars">${LEVELS.map((L) => { const us = UNITS.filter((u) => u.lv === L.id), d = us.filter((u) => e.finished[u.id]).length; return `<span class="bar"><span class="bar-l">${esc(L.name)}</span><span class="bar-t"><i style="width:${Math.round((100 * d) / us.length)}%"></i></span><span class="bar-v">${d}/${us.length}</span></span>`; }).join('')}</div>
      <p class="small muted">The last stage (Flyers) is the first level of Cambridge Flyers: when it is full, Peter is ready to start a Flyers course or sample test.</p>
      <p><button class="link" id="reset">Reset all English progress for this login</button></p></section>`;
    C.$app.querySelector('#reset').addEventListener('click', () => { if (confirm('Delete all English progress for this login?')) { delete C.S.eng; sync(); pageProgress(); } });
  }
  ITMC.englishSpace = {
    render(ctx, page, arg) {
      C = ctx;
      if (g.speechSynthesis && !g.speechSynthesis.__w) { g.speechSynthesis.__w = 1; g.speechSynthesis.getVoices(); }
      if (page === 'path') return pagePath();
      if (page === 'unit') return pageUnit(arg);
      if (page === 'play') return pagePlay(arg);
      if (page === 'words') return pageWords();
      if (page === 'progress') return pageProgress();
      return pageToday();
    },
  };
})(globalThis);

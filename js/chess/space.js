/* Chess space: the admin uploads lesson videos; every user can replay them and keep private notes beside the video. */
(function (g) {
  const ITMC = (g.ITMC = g.ITMC || {});
  const mmss = (s) => { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
  const size = (b) => (b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');
  const ytId = (u) => { const m = String(u || '').match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/); return m ? m[1] : ''; };
  const isAdmin = () => ITMC.auth.isAdmin();
  const meName = () => (ITMC.auth.session() || {}).username || 'me';
  let ytReady = null;
  const loadYT = () => ytReady || (ytReady = new Promise((res) => {
    if (g.YT && g.YT.Player) return res();
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s);
    const prev = g.onYouTubeIframeAPIReady; g.onYouTubeIframeAPIReady = () => { if (prev) prev(); res(); };
  }));
  const err = (e) => (e && e.message ? e.message : String(e));

  const attOf = (v) => (Array.isArray(v.attach) ? v.attach : []);
  const hasVideo = (v) => v.kind === 'file' || v.kind === 'link';

  /* ---------------- lesson list ---------------- */
  async function library(c) {
    const { $app, esc } = c, S = ITMC.store;
    if (!S.enabled()) { $app.innerHTML = '<p class="card">The Chess space needs the shared database. Sign in first.</p>'; return; }
    $app.innerHTML = '<p class="card">Loading lessons…</p>';
    let list = [], failed = '';
    try { list = await S.call('vid_list'); } catch (e) { failed = err(e); }
    const admin = isAdmin();
    $app.innerHTML = `<div class="row"><h1>♟️ Chess lessons</h1>${admin ? '<a class="btn primary" href="#/chess/edit/new">＋ Add new lesson</a>' : ''}</div>
      <p class="muted">Open a lesson to watch the video, look at the pictures, download the files and write your own notes next to the video. Notes are private to you${admin ? ' (as admin you can also read every student\'s notes)' : ''}.</p>
      ${failed ? `<p class="card err">Could not load the lessons: ${esc(failed)}. If this is new, the admin must run the latest supabase-setup.sql in Supabase.</p>` : ''}
      ${list.length ? `<div class="grid">${list.map((v) => { const at = attOf(v), im = at.filter((x) => x.k === 'image'), fl = at.filter((x) => x.k === 'file'); return `<div class="card exam vcard">
        ${im.length ? `<img class="vthumb" loading="lazy" src="${esc(S.publicUrl(im[0].path))}" alt="">` : ''}
        <h3>${esc(v.title)}</h3>${v.descr ? `<p class="muted">${esc(v.descr)}</p>` : ''}
        <p class="small">${hasVideo(v) ? `<span class="tag old">${v.kind === 'link' && ytId(v.url) ? 'YouTube' : '🎬 video'}</span> ` : ''}${im.length ? `<span class="tag old">🖼 ${im.length} image${im.length > 1 ? 's' : ''}</span> ` : ''}${fl.length ? `<span class="tag old">📎 ${fl.length} file${fl.length > 1 ? 's' : ''}</span>` : ''} <span class="muted">Added ${new Date(Number(v.created_at)).toLocaleDateString('en-GB')}</span></p>
        <a class="btn primary" href="#/chess/watch/${esc(v.id)}">▶ Open lesson</a>${admin ? ` <a class="btn" href="#/chess/edit/${esc(v.id)}">Edit</a>` : ''}</div>`; }).join('')}</div>` : (failed ? '' : '<p class="card">No lessons yet.' + (admin ? ' Click <b>Add new lesson</b> to create the first one.' : ' Please check back later.') + '</p>')}`;
  }

  /* ---------------- add / edit a lesson (admin) ---------------- */
  async function edit(c, id) {
    const { $app, esc } = c, S = ITMC.store;
    if (!isAdmin()) { $app.innerHTML = '<p class="card">Admins only.</p>'; return; }
    $app.innerHTML = '<p class="card">Loading…</p>';
    let cur = null;
    if (id !== 'new') { try { cur = (await S.call('vid_list')).find((x) => x.id === id); } catch (e) { $app.innerHTML = `<p class="card err">${esc(err(e))}</p>`; return; } if (!cur) { location.hash = '#/chess'; return; } }
    // working state: existing items keep their stored path; new ones carry a File until Save uploads them
    const st = {
      title: cur ? cur.title : '', desc: cur ? cur.descr : '',
      video: cur && hasVideo(cur) ? { kind: cur.kind, path: cur.path, url: cur.url, size: Number(cur.size) || 0, name: cur.kind === 'file' ? cur.path.split('/').pop() : cur.url } : null,
      items: cur ? attOf(cur).map((x) => Object.assign({}, x)) : [],
    };
    const blobs = [];
    const draw = () => {
      const imgs = st.items.filter((x) => x.k === 'image'), files = st.items.filter((x) => x.k === 'file');
      $app.innerHTML = `<p class="crumb"><a href="#/chess">← All lessons</a></p><h1>${cur ? 'Edit lesson' : 'New lesson'}</h1>
        <section class="card"><label class="fld">Lesson name <input id="lt" type="text" maxlength="120" value="${esc(st.title)}" placeholder="e.g. Opening principles – lesson 1"></label>
          <label class="fld">Description (optional) <textarea id="ld" rows="3" maxlength="1000">${esc(st.desc)}</textarea></label></section>
        <section class="card"><h2>🎬 Video</h2>
          ${st.video ? `<p><b>${esc(st.video.file ? st.video.file.name : st.video.name)}</b> <span class="muted small">${st.video.size ? size(st.video.size) : ''}${st.video.file ? ' · will upload on Save' : ''}</span> <button class="btn sm" id="vrm">Remove video</button></p>` : '<p class="muted">No video yet.</p>'}
          <div class="vid-up"><div><b>${st.video ? 'Replace with a file' : 'Upload a video file'}</b><label class="drop" id="vdrop"><input type="file" id="vf" accept="video/*" hidden><span>📁 Click or drop a video (mp4, webm, mov)</span></label>
            <div class="muted small">Free Supabase plan: up to 50 MB per file. For longer lessons use a link.</div></div>
            <div><b>…or use a link</b><label class="fld">https:// video link <input id="vu" type="url" value="${st.video && st.video.kind === 'link' ? esc(st.video.url) : ''}" placeholder="https://www.youtube.com/watch?v=…  or direct .mp4"></label></div></div></section>
        <section class="card"><h2>🖼 Images</h2>
          <div class="thumbs">${imgs.map((x) => `<div class="thumb"><img src="${esc(x.file ? x.url : S.publicUrl(x.path))}" alt=""><span class="small">${esc(x.name)}</span><button class="btn sm" data-rm="${st.items.indexOf(x)}">Remove</button></div>`).join('') || '<p class="muted">No images yet.</p>'}</div>
          <label class="drop small"><input type="file" id="fi" accept="image/*" multiple hidden><span>＋ Add images</span></label></section>
        <section class="card"><h2>📎 Files</h2>
          <ul class="flist">${files.map((x) => `<li>📄 <b>${esc(x.name)}</b> <span class="muted small">${size(x.size)}${x.file ? ' · will upload on Save' : ''}</span> <button class="btn sm" data-rm="${st.items.indexOf(x)}">Remove</button></li>`).join('') || '<li class="muted">No files yet.</li>'}</ul>
          <label class="drop small"><input type="file" id="ff" multiple hidden><span>＋ Add files (pdf, docx, pptx, zip, pgn…)</span></label></section>
        <p class="nbtns"><button class="btn primary big" id="lsave">💾 Save lesson</button><a class="btn big" href="#/chess">Cancel</a>${cur ? '<button class="btn big" id="ldel">Delete lesson</button>' : ''} <span id="lst" class="muted"></span></p>
        <div class="vprog" id="lpg" hidden><i></i></div>`;
      const q = (x) => $app.querySelector(x);
      const keep = () => { st.title = q('#lt').value; st.desc = q('#ld').value; };
      const bind = (labelSel, inputSel, fn) => { const lab = q(labelSel), inp = q(inputSel);
        inp.addEventListener('change', () => { keep(); fn(Array.from(inp.files)); });
        lab.addEventListener('click', (e) => { if (e.target !== inp) inp.click(); });
        ['dragover', 'dragenter'].forEach((ev) => lab.addEventListener(ev, (e) => { e.preventDefault(); lab.classList.add('over'); }));
        ['dragleave', 'drop'].forEach((ev) => lab.addEventListener(ev, (e) => { e.preventDefault(); lab.classList.remove('over'); }));
        lab.addEventListener('drop', (e) => { keep(); fn(Array.from(e.dataTransfer.files)); }); };
      bind('#vdrop', '#vf', (fs) => { if (fs[0]) { st.video = { kind: 'file', file: fs[0], size: fs[0].size, name: fs[0].name }; if (!st.title) st.title = fs[0].name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '); draw(); } });
      const addFiles = (kind) => (fs) => { fs.forEach((f) => { const it = { k: kind, name: f.name, size: f.size, file: f }; if (kind === 'image') { it.url = URL.createObjectURL(f); blobs.push(it.url); } st.items.push(it); }); draw(); };
      const li = q('#fi').closest('label'), lf = q('#ff').closest('label');
      [[li, '#fi', 'image'], [lf, '#ff', 'file']].forEach(([lab, sel, kind]) => { const inp = q(sel); inp.addEventListener('change', () => { keep(); addFiles(kind)(Array.from(inp.files)); }); lab.addEventListener('click', (e) => { if (e.target !== inp) inp.click(); }); });
      q('#vu').addEventListener('change', () => { keep(); const u = q('#vu').value.trim(); st.video = u ? { kind: 'link', url: u, size: 0, name: u } : null; draw(); });
      const vr = q('#vrm'); if (vr) vr.addEventListener('click', () => { keep(); st.video = null; draw(); });
      $app.querySelectorAll('[data-rm]').forEach((b) => b.addEventListener('click', () => { keep(); st.items.splice(Number(b.dataset.rm), 1); draw(); }));
      const del = q('#ldel'); if (del) del.addEventListener('click', async () => { if (!confirm('Delete this lesson and everyone\'s notes on it?')) return; try { await S.call('vid_delete', { p_id: id }); location.hash = '#/chess'; } catch (e) { alert(err(e)); } });
      q('#lsave').addEventListener('click', async () => {
        keep(); const status = q('#lst'), pg = q('#lpg'), btn = q('#lsave');
        if (!st.title.trim()) { status.textContent = 'Enter the lesson name.'; q('#lt').focus(); return; }
        const pend = [st.video && st.video.file ? st.video : null, ...st.items.filter((x) => x.file)].filter(Boolean);
        const total = pend.reduce((s2, x) => s2 + (x.file.size || 1), 0) || 1; let done = 0;
        btn.disabled = true; pg.hidden = !pend.length;
        try {
          for (const it of pend) {
            const ext = (it.file.name.split('.').pop() || 'bin').toLowerCase();
            status.textContent = 'Uploading ' + it.file.name + '…';
            const path = await S.call('vid_ticket', { p_ext: ext });
            await S.upload(path, it.file, (p) => { const pr = (done + p * (it.file.size || 1)) / total; pg.firstElementChild.style.width = Math.round(pr * 100) + '%'; });
            done += it.file.size || 1; it.path = path; delete it.file;
          }
          status.textContent = 'Saving…';
          const v = st.video;
          await S.call('lesson_save', { p_id: id === 'new' ? '' : id, p_title: st.title.trim(), p_desc: st.desc.trim(), p_kind: v ? v.kind : 'none', p_path: v && v.kind === 'file' ? v.path : '', p_url: v && v.kind === 'link' ? v.url : '', p_size: v && v.kind === 'file' ? v.size : 0,
            p_attach: st.items.map((x) => ({ k: x.k, path: x.path, name: x.name, size: x.size })) });
          blobs.forEach((u) => URL.revokeObjectURL(u));
          location.hash = '#/chess';
        } catch (e) { status.textContent = '❌ ' + err(e) + (/exceeded|too large|413|size/i.test(err(e)) ? ' – the file is too big for the plan; compress it or use a link.' : ''); pg.hidden = true; btn.disabled = false; }
      });
    };
    draw();
  }

  /* ---------------- watch + notes ---------------- */
  async function watch(c, id) {
    const { $app, esc } = c, S = ITMC.store, admin = isAdmin();
    $app.innerHTML = '<p class="card">Loading…</p>';
    let v;
    try { v = (await S.call('vid_list')).find((x) => x.id === id); } catch (e) { $app.innerHTML = `<p class="card err">${esc(err(e))}</p>`; return; }
    if (!v) { location.hash = '#/chess'; return; }
    const yid = v.kind === 'link' ? ytId(v.url) : '', vid = hasVideo(v), atts = attOf(v);
    const src = v.kind === 'file' ? S.publicUrl(v.path) : v.url;
    const posKey = 'chess.pos.' + meName() + '.' + id;
    let viewing = '', notes = [], editing = null;
    let player = null; // { time(), seek(t), pause(), rate(r) }
    $app.innerHTML = `<p class="crumb"><a href="#/chess">← All videos</a></p><h1>${esc(v.title)}</h1>${v.descr ? `<p class="muted">${esc(v.descr)}</p>` : ''}
      ${atts.length ? `<section class="card lres">${atts.filter((x) => x.k === 'image').length ? `<div class="thumbs gal">${atts.filter((x) => x.k === 'image').map((x) => `<a href="${esc(S.publicUrl(x.path))}" target="_blank" rel="noopener"><img loading="lazy" src="${esc(S.publicUrl(x.path))}" alt="${esc(x.name)}"></a>`).join('')}</div>` : ''}${atts.filter((x) => x.k === 'file').length ? `<ul class="flist">${atts.filter((x) => x.k === 'file').map((x) => `<li>📄 <a href="${esc(S.publicUrl(x.path))}" download="${esc(x.name)}" target="_blank" rel="noopener"><b>${esc(x.name)}</b></a> <span class="muted small">${size(Number(x.size) || 0)}</span></li>`).join('')}</ul>` : ''}</section>` : ''}
      <div class="watch${vid ? '' : ' novid'}">${vid ? `<div class="watch-v"><div class="vbox">${yid ? '<div id="ytp"></div>' : `<video id="vid" controls playsinline preload="metadata" src="${esc(src)}"></video>`}</div>
        <div class="vtools"><span class="muted small">Speed</span>${[0.5, 0.75, 1, 1.25, 1.5, 2].map((r) => `<button class="btn sm" data-rate="${r}">${r}×</button>`).join('')}<span class="muted small" id="vnow"></span></div>
        ${v.kind === 'link' && !yid ? `<p class="muted small">If the video does not play, <a href="${esc(src)}" target="_blank" rel="noopener">open the link</a>.</p>` : ''}</div>` : ''}
        <aside class="watch-n"><h2>📝 My notes</h2>
          ${admin ? '<label class="inline small">Show notes of <select id="nu" class="sel"><option value="">me</option></select></label>' : ''}
          <div id="nform"><textarea id="nb" rows="3" maxlength="2000" placeholder="Write a note…"></textarea>
            <div class="nbtns"><button class="btn primary" id="nadd" ${vid ? '' : 'hidden'}>＋ Add note at <span id="nt">0:00</span></button><button class="btn" id="ngen">Add general note</button></div>
            ${vid ? '<label class="inline small"><input type="checkbox" id="npause"> Pause the video while I type</label>' : ''}</div>
          <div id="nlist" class="nlist"></div></aside></div>`;
    const q = (s) => $app.querySelector(s);
    const cur = () => (player ? player.time() : 0);
    /* player adapters */
    if (!vid) { player = null; } else if (yid) {
      await loadYT();
      await new Promise((res) => { const p = new g.YT.Player('ytp', { videoId: yid, width: '100%', height: '100%', playerVars: { rel: 0, playsinline: 1 }, events: { onReady: () => { player = { time: () => p.getCurrentTime(), seek: (t) => { p.seekTo(t, true); p.playVideo(); }, pause: () => p.pauseVideo(), rate: (r) => p.setPlaybackRate(r) }; res(); } } }); });
    } else {
      const el = q('#vid');
      player = { time: () => el.currentTime, seek: (t) => { el.currentTime = t; el.play().catch(() => {}); }, pause: () => el.pause(), rate: (r) => { el.playbackRate = r; } };
      const saved = Number(localStorage.getItem(posKey) || 0);
      if (saved > 5) el.addEventListener('loadedmetadata', () => { el.currentTime = Math.min(saved, Math.max(0, el.duration - 3)); }, { once: true });
    }
    const tick = setInterval(() => {
      if (!document.body.contains($app.querySelector('.watch'))) { clearInterval(tick); return; }
      if (!vid) return;
      const t = cur(); q('#nt').textContent = mmss(t); q('#vnow').textContent = 'Now ' + mmss(t);
      if (Math.floor(t) % 5 === 0) localStorage.setItem(posKey, String(Math.floor(t)));
      let act = null; notes.forEach((n) => { if (n.t !== null && Number(n.t) <= t + 0.3) act = n.id; });
      $app.querySelectorAll('.note').forEach((el) => el.classList.toggle('now', el.dataset.id === act));
    }, 500);
    $app.querySelectorAll('[data-rate]').forEach((b) => b.addEventListener('click', () => { player && player.rate(Number(b.dataset.rate)); $app.querySelectorAll('[data-rate]').forEach((x) => x.classList.toggle('primary', x === b)); }));
    q('#nb').addEventListener('focus', () => { const p = q('#npause'); if (p && p.checked && player) player.pause(); });

    const draw = () => {
      const own = !viewing || viewing === meName();
      q('#nform').hidden = !own;
      q('#nlist').innerHTML = notes.length ? notes.map((n) => `<div class="note" data-id="${esc(n.id)}">
        ${n.t !== null ? `<button class="chip tstamp" data-seek="${Number(n.t)}">▶ ${mmss(Number(n.t))}</button>` : '<span class="chip">general</span>'}
        ${!own ? `<b class="small">${esc(n.username)}</b>` : ''}
        ${editing === n.id ? `<textarea class="ned" rows="3" maxlength="2000">${esc(n.body)}</textarea><div class="nbtns"><button class="btn primary sm" data-save="${esc(n.id)}">Save</button><button class="btn sm" data-cancel>Cancel</button></div>`
        : `<p>${esc(n.body).replace(/\n/g, '<br>')}</p>${own ? `<div class="nbtns"><button class="btn sm" data-edit="${esc(n.id)}">Edit</button><button class="btn sm" data-rm="${esc(n.id)}">Delete</button></div>` : ''}`}</div>`).join('')
        : '<p class="muted">No notes yet. Pause the video and add a note: it is stamped with the current time, and clicking the time jumps back to that moment.</p>';
    };
    const load = async () => {
      try { notes = (await S.call('note_list', { p_video: id, p_user: viewing || null })).map((n) => Object.assign(n, { t: n.t === null ? null : Number(n.t) })); } catch (e) { q('#nlist').innerHTML = `<p class="err">${esc(err(e))}</p>`; return; }
      draw();
    };
    if (admin) {
      try { const all = await S.call('note_list', { p_video: id, p_user: '*' }); const names = Array.from(new Set(all.map((n) => n.username))).filter((n) => n !== meName()).sort(); const sel = q('#nu'); names.forEach((n) => sel.insertAdjacentHTML('beforeend', `<option value="${esc(n)}">${esc(n)}</option>`)); sel.addEventListener('change', () => { viewing = sel.value; editing = null; load(); }); } catch (e) { /* optional */ }
    }
    const add = async (timed) => {
      const body = q('#nb').value.trim(); if (!body) { q('#nb').focus(); return; }
      try { await S.call('note_save', { p_video: id, p_id: '', p_t: timed ? Math.floor(cur()) : null, p_body: body }); q('#nb').value = ''; await load(); } catch (e) { alert(err(e)); }
    };
    q('#nadd').addEventListener('click', () => add(true));
    q('#ngen').addEventListener('click', () => add(false));
    q('#nb').addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); add(true); } });
    q('#nlist').addEventListener('click', async (e) => {
      const s = e.target.closest('[data-seek]'), ed = e.target.closest('[data-edit]'), sv = e.target.closest('[data-save]'), rm = e.target.closest('[data-rm]');
      if (s && player) player.seek(Number(s.dataset.seek));
      if (ed) { editing = ed.dataset.edit; draw(); }
      if (e.target.closest('[data-cancel]')) { editing = null; draw(); }
      if (sv) { const n = notes.find((x) => x.id === sv.dataset.save), body = $app.querySelector('.ned').value.trim(); if (!body) return; try { await S.call('note_save', { p_video: id, p_id: n.id, p_t: n.t, p_body: body }); editing = null; await load(); } catch (x) { alert(err(x)); } }
      if (rm && confirm('Delete this note?')) { try { await S.call('note_delete', { p_id: rm.dataset.rm }); await load(); } catch (x) { alert(err(x)); } }
    });
    await load();
  }

  ITMC.chessSpace = {
    async render(c, page, arg) {
      if (page === 'edit' && arg) return edit(c, arg);
      if (page === 'watch' && arg) return watch(c, arg);
      return library(c);
    },
  };
})(globalThis);

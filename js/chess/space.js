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

  /* ---------------- library ---------------- */
  async function library(c) {
    const { $app, esc } = c, S = ITMC.store;
    if (!S.enabled()) { $app.innerHTML = '<p class="card">The Chess space needs the shared database. Sign in first.</p>'; return; }
    $app.innerHTML = '<p class="card">Loading videos…</p>';
    let list = [], failed = '';
    try { list = await S.call('vid_list'); } catch (e) { failed = err(e); }
    const admin = isAdmin();
    $app.innerHTML = `<h1>♟️ Chess videos</h1><p class="muted">Watch a lesson, pause when you want, and write your own notes next to the video. Notes are private to you${admin ? ' (as admin you can also read every student\'s notes)' : ''}.</p>
      ${failed ? `<p class="card err">Could not load the videos: ${esc(failed)}. If this is new, the admin must run the latest supabase-setup.sql in Supabase.</p>` : ''}
      ${admin ? `<section class="card" id="up"><h2>Add a video <span class="tag new">Admin</span></h2>
        <div class="row"><label class="fld">Title <input id="vt" type="text" maxlength="120" placeholder="e.g. Opening principles – lesson 1"></label></div>
        <label class="fld">Description (optional) <textarea id="vd" rows="2" maxlength="1000"></textarea></label>
        <div class="vid-up"><div><b>Upload a file</b><label class="drop" id="vdrop"><input type="file" id="vf" accept="video/*" hidden><span>📁 Click or drop a video (mp4, webm, mov)</span><small id="vfn" class="muted"></small></label>
          <div class="muted small">The free Supabase plan accepts files up to 50 MB. For longer lessons compress the video or add a YouTube link instead.</div></div>
          <div><b>…or add a link</b><label class="fld">https:// video link <input id="vu" type="url" placeholder="https://www.youtube.com/watch?v=…  or a direct .mp4 link"></label></div></div>
        <p><button class="btn primary" id="vgo">Add video</button> <span id="vst" class="muted"></span></p>
        <div class="vprog" id="vpg" hidden><i></i></div></section>` : ''}
      ${list.length ? `<div class="grid">${list.map((v) => `<div class="card exam vcard"><h3>${esc(v.title)} <span class="tag old">${v.kind === 'link' ? (ytId(v.url) ? 'YouTube' : 'link') : 'video'}</span></h3>
        ${v.descr ? `<p class="muted">${esc(v.descr)}</p>` : ''}<p class="muted small">Added ${new Date(Number(v.created_at)).toLocaleDateString('en-GB')}${v.size ? ' · ' + size(Number(v.size)) : ''}</p>
        <a class="btn primary" href="#/chess/watch/${esc(v.id)}">▶ Watch &amp; take notes</a>${admin ? ` <button class="btn" data-del="${esc(v.id)}">Delete</button>` : ''}</div>`).join('')}</div>` : (failed ? '' : '<p class="card">No videos yet.' + (admin ? ' Add the first lesson above.' : ' Please check back later.') + '</p>')}`;
    if (!admin) return;
    const q = (s) => $app.querySelector(s);
    let file = null;
    const take = (f) => { if (!f) return; file = f; q('#vfn').textContent = f.name + ' · ' + size(f.size); if (!q('#vt').value) q('#vt').value = f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '); };
    q('#vf').addEventListener('change', () => take(q('#vf').files[0]));
    const dz = q('#vdrop');
    ['dragover', 'dragenter'].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add('over'); }));
    ['dragleave', 'drop'].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove('over'); }));
    dz.addEventListener('drop', (e) => take(e.dataTransfer.files[0]));
    q('#vgo').addEventListener('click', async () => {
      const title = q('#vt').value.trim(), desc = q('#vd').value.trim(), url = q('#vu').value.trim(), st = q('#vst'), pg = q('#vpg');
      if (!title) { st.textContent = 'Enter a title.'; return; }
      if (!file && !url) { st.textContent = 'Choose a video file or paste a link.'; return; }
      q('#vgo').disabled = true; st.textContent = '';
      try {
        if (file) {
          const ext = (file.name.split('.').pop() || 'mp4').toLowerCase();
          st.textContent = 'Preparing upload…';
          const path = await S.call('vid_ticket', { p_ext: ext });
          pg.hidden = false; st.textContent = 'Uploading…';
          await S.upload(path, file, (p) => { pg.firstElementChild.style.width = Math.round(p * 100) + '%'; st.textContent = 'Uploading… ' + Math.round(p * 100) + '%'; });
          st.textContent = 'Saving…';
          await S.call('vid_add', { p_title: title, p_desc: desc, p_kind: 'file', p_path: path, p_url: '', p_size: file.size });
        } else {
          await S.call('vid_add', { p_title: title, p_desc: desc, p_kind: 'link', p_path: '', p_url: url, p_size: 0 });
        }
        library(c);
      } catch (e) { st.textContent = '❌ ' + err(e) + (/exceeded|too large|413|size/i.test(err(e)) ? ' – the file is too big for the plan; compress it or use a link.' : ''); pg.hidden = true; q('#vgo').disabled = false; }
    });
    $app.onclick = async (e) => {
      const d = e.target.closest('[data-del]'); if (!d) return;
      if (!confirm('Delete this video and everyone\'s notes on it?')) return;
      try { await S.call('vid_delete', { p_id: d.dataset.del }); library(c); } catch (x) { alert(err(x)); }
    };
  }

  /* ---------------- watch + notes ---------------- */
  async function watch(c, id) {
    const { $app, esc } = c, S = ITMC.store, admin = isAdmin();
    $app.innerHTML = '<p class="card">Loading…</p>';
    let v;
    try { v = (await S.call('vid_list')).find((x) => x.id === id); } catch (e) { $app.innerHTML = `<p class="card err">${esc(err(e))}</p>`; return; }
    if (!v) { location.hash = '#/chess'; return; }
    const yid = v.kind === 'link' ? ytId(v.url) : '';
    const src = v.kind === 'file' ? S.publicUrl(v.path) : v.url;
    const posKey = 'chess.pos.' + meName() + '.' + id;
    let viewing = '', notes = [], editing = null;
    let player = null; // { time(), seek(t), pause(), rate(r) }
    $app.innerHTML = `<p class="crumb"><a href="#/chess">← All videos</a></p><h1>${esc(v.title)}</h1>${v.descr ? `<p class="muted">${esc(v.descr)}</p>` : ''}
      <div class="watch"><div class="watch-v"><div class="vbox">${yid ? '<div id="ytp"></div>' : `<video id="vid" controls playsinline preload="metadata" src="${esc(src)}"></video>`}</div>
        <div class="vtools"><span class="muted small">Speed</span>${[0.5, 0.75, 1, 1.25, 1.5, 2].map((r) => `<button class="btn sm" data-rate="${r}">${r}×</button>`).join('')}<span class="muted small" id="vnow"></span></div>
        ${v.kind === 'link' && !yid ? `<p class="muted small">If the video does not play, <a href="${esc(src)}" target="_blank" rel="noopener">open the link</a>.</p>` : ''}</div>
        <aside class="watch-n"><h2>📝 My notes</h2>
          ${admin ? '<label class="inline small">Show notes of <select id="nu" class="sel"><option value="">me</option></select></label>' : ''}
          <div id="nform"><textarea id="nb" rows="3" maxlength="2000" placeholder="Write a note…"></textarea>
            <div class="nbtns"><button class="btn primary" id="nadd">＋ Add note at <span id="nt">0:00</span></button><button class="btn" id="ngen">Add general note</button></div>
            <label class="inline small"><input type="checkbox" id="npause"> Pause the video while I type</label></div>
          <div id="nlist" class="nlist"></div></aside></div>`;
    const q = (s) => $app.querySelector(s);
    const cur = () => (player ? player.time() : 0);
    /* player adapters */
    if (yid) {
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
      const t = cur(); q('#nt').textContent = mmss(t); q('#vnow').textContent = 'Now ' + mmss(t);
      if (Math.floor(t) % 5 === 0) localStorage.setItem(posKey, String(Math.floor(t)));
      let act = null; notes.forEach((n) => { if (n.t !== null && Number(n.t) <= t + 0.3) act = n.id; });
      $app.querySelectorAll('.note').forEach((el) => el.classList.toggle('now', el.dataset.id === act));
    }, 500);
    $app.querySelectorAll('[data-rate]').forEach((b) => b.addEventListener('click', () => { player && player.rate(Number(b.dataset.rate)); $app.querySelectorAll('[data-rate]').forEach((x) => x.classList.toggle('primary', x === b)); }));
    q('#nb').addEventListener('focus', () => { if (q('#npause').checked && player) player.pause(); });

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
      if (page === 'watch' && arg) return watch(c, arg);
      return library(c);
    },
  };
})(globalThis);

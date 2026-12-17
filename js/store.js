/* Accounts + shared exam history. Talks to Supabase through server-side functions (RPC);
   every call carries the login session token and is checked on the server. */
(function (g) {
  const ITMC = (g.ITMC = g.ITMC || {});
  const cfg = () => ITMC.CONFIG || {};
  const enabled = () => !!(cfg().supabaseUrl && cfg().supabaseKey);
  const key = (n) => String(n || '').trim().toLowerCase();
  const space = () => ITMC.currentSpace || 'itmc';
  const SKEY = 'itmc.auth';

  const auth = (ITMC.auth = {
    session() { try { return JSON.parse(localStorage.getItem(SKEY)) || null; } catch (e) { return null; } },
    set(s) { localStorage.setItem(SKEY, JSON.stringify(s)); },
    clear() { localStorage.removeItem(SKEY); },
    canAccess(id) { const s = auth.session(); return !enabled() || !!(s && (s.is_admin || (s.spaces || []).includes(id))); },
    isAdmin() { const s = auth.session(); return !!(s && s.is_admin); },
  });

  async function rpc(name, args, opt) {
    const ctl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ctl && opt && opt.timeout ? setTimeout(() => ctl.abort(), opt.timeout) : 0;
    let r;
    try {
      r = await fetch(cfg().supabaseUrl.replace(/\/+$/, '') + '/rest/v1/rpc/' + name, {
        method: 'POST',
        headers: { apikey: cfg().supabaseKey, 'Content-Type': 'application/json' },
        body: JSON.stringify(args || {}),
        signal: ctl ? ctl.signal : undefined,
      });
    } catch (e) { throw new Error(e && e.name === 'AbortError' ? 'timed out' : (e && e.message) || 'network error'); } finally { clearTimeout(timer); }
    if (!r.ok) {
      let m = '';
      try { m = (await r.json()).message || ''; } catch (e) { /* ignore */ }
      if (m === 'unauthorized' && !(opt && opt.quiet)) { auth.clear(); location.reload(); }
      const err = new Error(m || 'HTTP ' + r.status); err.code = m; throw err;
    }
    const t = await r.text();
    return t ? JSON.parse(t) : null;
  }
  const tok = () => (auth.session() || {}).token || '';

  /* ---- login / session ---- */
  auth.login = async (u, p) => {
    const r = await rpc('auth_login', { p_username: u, p_password: p });
    if (r.error) { const e = new Error(r.error); e.code = r.error; throw e; }
    auth.set(r);
    return r;
  };
  auth.logout = async () => { try { await rpc('auth_logout', { p_token: tok() }, { quiet: true }); } catch (e) { /* ignore */ } auth.clear(); };
  /* refresh role/spaces from the server; null when the session is no longer valid */
  auth.refresh = async () => {
    const s = auth.session();
    if (!s) return null;
    const me = await rpc('auth_me', { p_token: s.token }, { quiet: true });
    if (!me) { auth.clear(); return null; }
    auth.set(Object.assign({}, s, me));
    return me;
  };
  auth.changePassword = (o, n) => rpc('auth_change_password', { p_token: tok(), p_old: o, p_new: n });

  /* ---- account management (admin) ---- */
  const accounts = {
    list: () => rpc('acct_list', { p_token: tok() }),
    create: (u, p, spaces, admin) => rpc('acct_save', { p_token: tok(), p_username: u, p_password: p, p_spaces: spaces, p_is_admin: admin, p_is_new: true }),
    update: (u, p, spaces, admin) => rpc('acct_save', { p_token: tok(), p_username: u, p_password: p || null, p_spaces: spaces, p_is_admin: admin, p_is_new: false }),
    remove: (u) => rpc('acct_delete', { p_token: tok(), p_username: u }),
  };

  /* ---- exam history of the current space ---- */
  const toRow = (a) => ({ id: a.id, space: a.space || space(), exam_id: a.examId, ts: a.ts, score: a.score, parts: a.parts, by_topic: a.byTopic, answers: a.answers || {}, qs: a.qs || null, test_id: a.testId || '', timed: !!a.timed, used: a.used || 0 });
  const fromRow = (r) => Object.assign({ id: r.id, examId: r.exam_id, ts: Number(r.ts), name: r.name, testId: r.test_id || '', score: Number(r.score), parts: r.parts, byTopic: r.by_topic, timed: r.timed, used: Number(r.used) }, r.answers ? { answers: r.answers } : {}, r.qs ? { qs: r.qs } : {});
  /* generic calls for other spaces (token + space added automatically) + file upload to the public 'videos' bucket */
  const call = (name, args) => rpc(name, Object.assign({ p_token: tok(), p_space: space() }, args || {}));
  const publicUrl = (path) => cfg().supabaseUrl.replace(/\/+$/, '') + '/storage/v1/object/public/videos/' + path.split('/').map(encodeURIComponent).join('/');
  const upload = (path, file, onProgress) => new Promise((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open('POST', cfg().supabaseUrl.replace(/\/+$/, '') + '/storage/v1/object/videos/' + path.split('/').map(encodeURIComponent).join('/'));
    x.setRequestHeader('apikey', cfg().supabaseKey);
    x.setRequestHeader('Content-Type', file.type || 'video/mp4');
    x.setRequestHeader('cache-control', '3600');
    x.upload.onprogress = (e) => { if (e.lengthComputable && onProgress) onProgress(e.loaded / e.total); };
    x.onload = () => { if (x.status >= 200 && x.status < 300) return resolve(); let m = ''; try { m = JSON.parse(x.responseText).message || ''; } catch (e) { /* ignore */ } reject(new Error(m || 'Upload failed (HTTP ' + x.status + ')')); };
    x.onerror = () => reject(new Error('Network error during upload'));
    x.send(file);
  });
  ITMC.store = {
    enabled,
    call,
    publicUrl,
    upload,
    key,
    accounts,
    async list() { return (await rpc('att_list', { p_token: tok(), p_space: space() })).map(fromRow).reverse(); },
    async get(id) { const r = await rpc('att_get', { p_token: tok(), p_space: space(), p_id: id }); return r ? fromRow(r) : null; },
    async add(list) {
      list = [].concat(list);
      if (list.length) await rpc('att_add', { p_token: tok(), p_rows: list.map(toRow) }, { quiet: true, timeout: 20000 }); // quiet: an expired session must never reload the page mid-submit
    },
    async qs(id) { return rpc('att_qs', { p_token: tok(), p_space: space(), p_id: id }); },
    async runStart(examId, testId) { try { await rpc('run_start', { p_token: tok(), p_space: space(), p_exam: examId, p_test: testId || '' }); } catch (e) { /* tracking only */ } },
    async runs() { return rpc('run_list', { p_token: tok(), p_space: space() }); },
    async seenGens(examId) { return (await rpc('att_seen_gens', { p_token: tok(), p_space: space(), p_exam: examId })) || {}; },
    async seen(_name, examId) { return new Set(await rpc('att_seen', { p_token: tok(), p_space: space(), p_exam: examId })); },
  };
})(globalThis);

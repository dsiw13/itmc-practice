/* Shared exam history in Supabase (REST). Falls back to browser-only history when not configured. */
(function (g) {
  const ITMC = (g.ITMC = g.ITMC || {});
  const cfg = () => ITMC.CONFIG || {};
  const enabled = () => !!(cfg().supabaseUrl && cfg().supabaseKey);
  const hdr = (extra) => Object.assign({ apikey: cfg().supabaseKey, Authorization: 'Bearer ' + cfg().supabaseKey }, extra);
  const url = (q) => cfg().supabaseUrl.replace(/\/+$/, '') + '/rest/v1/attempts' + (q || '');
  const key = (n) => String(n || '').trim().toLowerCase();
  const space = () => ITMC.currentSpace || 'itmc';
  const toRow = (a) => ({ space: a.space || space(), id: a.id, exam_id: a.examId, ts: a.ts, name: a.name || '', name_key: key(a.name), score: a.score, parts: a.parts, by_topic: a.byTopic, answers: a.answers || {}, qs: a.qs || null, timed: !!a.timed, used: a.used || 0 });
  const fromRow = (r) => Object.assign({ id: r.id, examId: r.exam_id, ts: Number(r.ts), name: r.name, score: Number(r.score), parts: r.parts, byTopic: r.by_topic, timed: r.timed, used: Number(r.used) }, r.answers ? { answers: r.answers } : {}, r.qs ? { qs: r.qs } : {});
  async function req(u, opt) {
    const r = await fetch(u, opt);
    if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + (await r.text()).slice(0, 160));
    return r;
  }
  ITMC.store = {
    enabled,
    key,
    /* light rows (no answers / questions), oldest first */
    async list() {
      const r = await req(url('?space=eq.' + encodeURIComponent(space()) + '&select=id,exam_id,ts,name,score,parts,by_topic,timed,used&order=ts.desc&limit=1000'), { headers: hdr() });
      return (await r.json()).map(fromRow).reverse();
    },
    async get(id) {
      const r = await req(url('?space=eq.' + encodeURIComponent(space()) + '&id=eq.' + encodeURIComponent(id) + '&select=*'), { headers: hdr() });
      const rows = await r.json();
      return rows.length ? fromRow(rows[0]) : null;
    },
    async add(list) {
      list = [].concat(list);
      if (!list.length) return;
      await req(url('?on_conflict=id'), { method: 'POST', headers: hdr({ 'Content-Type': 'application/json', Prefer: 'resolution=ignore-duplicates,return=minimal' }), body: JSON.stringify(list.map(toRow)) });
    },
    /* question texts this student already had in an exam (to avoid repeats) */
    async seen(name, examId) {
      const r = await req(url('?space=eq.' + encodeURIComponent(space()) + '&exam_id=eq.' + encodeURIComponent(examId) + '&name_key=eq.' + encodeURIComponent(key(name)) + '&select=qs&order=ts.desc&limit=30'), { headers: hdr() });
      const out = new Set();
      (await r.json()).forEach((row) => (row.qs || []).forEach((q) => out.add(q.text)));
      return out;
    },
  };
})(globalThis);

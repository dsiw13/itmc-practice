'use strict';
/**
 * Tests js/scratch/questions-a.js:  SCRATCH_VM_DIR=<dir with node_modules/scratch-vm> node tools/test-questions-a.js
 * - validateQuestion on every question, ids unique, points sum to `points`
 * - reference solution scores exactly `points`; every wrong variant scores < points and fails the intended cases
 * - sb3/ files in the repo equal what tools/build-questions-a.js builds
 * - every case finishes in < 3 s; no Vietnamese text without diacritics
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
try { require('minilog').disable(); } catch (e) { /* optional */ }
const J = require('../js/scratch/judge.js');
const B = require('./build-questions-a');

let failures = 0, checks = 0;
function ok(cond, msg) { checks++; if (!cond) { failures++; console.log('  FAIL: ' + msg); } }
const ab = (buf) => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);

/* ---- load the data file with a fake globalThis */
const file = path.join(__dirname, '..', 'js', 'scratch', 'questions-a.js');
const fake = {};
vm.runInThisContext('(function(globalThis){' + fs.readFileSync(file, 'utf8') + '\n})', { filename: file })(fake);
const QS = (fake.ITMC && fake.ITMC.SCRATCH && fake.ITMC.SCRATCH.QUESTIONS) || [];

/* ---- Vietnamese diacritics heuristic */
const VI_MARKS = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;
// common Vietnamese words written WITHOUT diacritics (unlikely to be English words)
const NO_DIACRITIC = ['nhan vat', 'khoi', 'hinh', 'vong lap', 'lap lai', 'buoc', 'nguoi', 'duoc', 'sau do', 'phim', 'toa do', 'trang phuc', 'phong nen',
  'ket thuc', 'di chuyen', 'cho nhan', 'quay phai', 'quay trai', 'bam co', 'cau thang', 'xuat phat', 'giay', 'cuoi cung', 'dau tien', 'chuong trinh',
  'noi ', 'nghi ', 'tang ', 'hoi ', 'doi ', 'dat ', 'bang ', 'cua ', 'khi bam', 'thu tu', 'goc', 'cach', 'mui ten', 'hay '];
function viProblems(text) {
  const out = [];
  const stripped = text.replace(/"[^"]*"/g, ' '); // quoted block names / texts stay English
  const letters = (stripped.match(/[A-Za-zÀ-ỹĐđ]/g) || []).length;
  const marks = (stripped.match(new RegExp(VI_MARKS.source, 'gi')) || []).length;
  if (letters && marks / letters < 0.08) out.push('too few diacritics (' + marks + '/' + letters + ')');
  const low = ' ' + stripped.toLowerCase().replace(/[^a-zà-ỹđ\s]/g, ' ') + ' ';
  NO_DIACRITIC.forEach((w) => { if (low.indexOf(' ' + w.trim() + (w.endsWith(' ') ? ' ' : ' ')) >= 0 || (!w.endsWith(' ') && low.indexOf(' ' + w + ' ') >= 0)) out.push('unaccented word "' + w.trim() + '"'); });
  return out;
}

(async () => {
  const t0 = Date.now();
  console.log('loaded ' + QS.length + ' questions');
  ok(QS.length === 12, 'expected 12 questions, got ' + QS.length);
  const ids = QS.map((q) => q.id);
  ok(new Set(ids).size === ids.length, 'ids are unique');
  ok(JSON.stringify(Object.keys(B.SETS).sort()) === JSON.stringify(ids.slice().sort()), 'build script covers exactly the question ids');
  const types = {}; QS.forEach((q) => { types[q.typeId] = (types[q.typeId] || 0) + 1; });
  console.log('  types:', JSON.stringify(types));

  for (const q of QS) {
    console.log('\n== ' + q.id + ' ' + q.title + ' [' + q.level + ', ' + q.typeId + ']');
    const v = J.validateQuestion(q);
    ok(v.ok, q.id + ' valid: ' + v.errors.join('; '));
    ok(v.warnings.length === 0 && v.total === q.points && q.points === 100, q.id + ' points sum ' + v.total + ' (points ' + q.points + ') ' + v.warnings.join(';'));
    ok(['Easy', 'Medium'].indexOf(q.level) >= 0, q.id + ' level');
    ok(q.tests.length >= 4, q.id + ' has >= 4 tests');
    const hidden = q.tests.filter((t) => t.hidden).length;
    ok(hidden >= 1 && hidden <= 2, q.id + ' has 1-2 hidden tests (' + hidden + ')');
    ['hint', 'solutionVi', 'vi', 'statement'].forEach((k) => ok(typeof q[k] === 'string' && q[k].length > 20, q.id + '.' + k + ' present'));
    ok(Array.isArray(q.solutionSteps) && q.solutionSteps.length >= 3, q.id + ' solutionSteps');
    ok(q.referenceSb3 === 'sb3/' + q.id + '.sb3', q.id + ' referenceSb3 path');
    ok(Array.isArray(q.samples) && q.samples.length >= 1, q.id + ' samples');
    ['vi', 'solutionVi'].forEach((k) => { const pr = viProblems(q[k] || ''); ok(pr.length === 0, q.id + '.' + k + ' diacritics: ' + pr.join('; ')); });
    ok(q.statement.indexOf('Sprite1') >= 0, q.id + ' statement names Sprite1');
    // every quoted prompt / text the tests check must appear in the statement
    q.tests.forEach((t) => t.checks.forEach((c) => {
      if ((c.kind === 'asked' || c.kind === 'backdrop') && typeof c.value === 'string') ok(q.statement.indexOf(c.value) >= 0 && q.vi.indexOf(c.value) >= 0, q.id + ' statement + vi mention "' + c.value + '"');
      if (c.kind === 'var') ok(q.statement.indexOf(c.name) >= 0 && q.vi.indexOf(c.name) >= 0, q.id + ' statement + vi mention variable ' + c.name);
      if ((c.kind === 'say-last' || c.kind === 'say-any') && isNaN(Number(c.value))) ok(q.statement.indexOf(c.value) >= 0, q.id + ' statement mentions "' + c.value + '"');
      if (c.kind === 'say-all-in-order') c.value.forEach((x) => { if (isNaN(Number(x))) ok(q.statement.indexOf(x) >= 0, q.id + ' statement mentions "' + x + '"'); });
    }));

    // repo sb3 matches the build
    const repoFile = path.join(__dirname, '..', q.referenceSb3);
    const exists = fs.existsSync(repoFile);
    ok(exists, q.id + ' ' + q.referenceSb3 + ' exists (run node tools/build-questions-a.js)');
    const refBuf = B.build(q.id);
    if (exists) ok(Buffer.compare(fs.readFileSync(repoFile), refBuf) === 0, q.id + ' sb3 file equals the build output');

    // reference scores exactly `points`
    let t = Date.now();
    let r = await J.evaluate(ab(refBuf), q, {});
    let dt = Date.now() - t;
    console.log('  reference: ' + r.score + '/' + r.total + ' in ' + dt + ' ms  ' + r.cases.map((c) => (c.pass ? 'P' : 'F')).join('') + ' static:' + r.static.map((c) => (c.pass ? 'P' : 'F')).join(''));
    ok(!r.error && r.score === q.points && r.passed, q.id + ' reference scores ' + q.points + ': ' + (r.error || JSON.stringify(r.cases.filter((c) => !c.pass).map((c) => c.id + ': ' + c.message).concat(r.static.filter((s) => !s.pass).map((s) => s.name + ': ' + s.message)))));
    r.cases.forEach((c) => ok(!c.timedOut, q.id + ' reference ' + c.id + ' did not time out'));

    // wrong variants
    const set = B.SETS[q.id];
    ok(Object.keys(set.wrong).length >= 2, q.id + ' has >= 2 wrong variants');
    for (const [name, w] of Object.entries(set.wrong)) {
      t = Date.now();
      const wr = await J.evaluate(ab(B.build(q.id, w.opt)), q, {});
      dt = Date.now() - t;
      const failed = wr.cases.filter((c) => !c.pass).map((c) => c.id);
      const sfailed = wr.static.filter((c) => !c.pass).map((c) => c.name);
      console.log('  wrong ' + name + ': ' + wr.score + '/' + wr.total + ' fails ' + failed.join(',') + (sfailed.length ? ' static:' + sfailed.join(',') : '') + ' (' + dt + ' ms)');
      ok(!wr.error && wr.score < q.points && !wr.passed, q.id + ' wrong ' + name + ' scores < ' + q.points + ' (got ' + wr.score + ')');
      (w.fails || []).forEach((id) => ok(failed.indexOf(id) >= 0, q.id + ' wrong ' + name + ' must fail ' + id));
      (w.staticFails || []).forEach((n) => ok(sfailed.indexOf(n) >= 0, q.id + ' wrong ' + name + ' must fail static "' + n + '"'));
    }
    // timing: each case of the reference < 3 s in total per case (whole evaluation / cases is a safe proxy; also run the worst case alone)
    for (const tc of q.tests) {
      const one = Object.assign({}, q, { tests: [tc], static: [] });
      t = Date.now();
      await J.evaluate(ab(refBuf), one, {});
      dt = Date.now() - t;
      ok(dt < 3000, q.id + ' case ' + tc.id + ' took ' + dt + ' ms (< 3000)');
    }
  }
  console.log('\n' + (failures ? failures + ' FAILURE(S)' : 'ALL ' + checks + ' CHECKS PASSED') + ' in ' + (Date.now() - t0) + ' ms');
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error('HARNESS ERROR', e); process.exit(2); });

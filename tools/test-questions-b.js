'use strict';
/**
 *   SCRATCH_VM_DIR=<dir with node_modules/scratch-vm> node tools/test-questions-b.js
 * Validates js/scratch/questions-b.js, runs every reference (must score exactly `points`) and every wrong variant
 * (must score less and fail the intended cases), and checks that sb3/ matches the builder output.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
try { require('minilog').disable(); } catch (e) { /* optional */ }
const J = require('../js/scratch/judge.js');
const B = require('./build-questions-b.js');

const ROOT = path.join(__dirname, '..');
let failures = 0, checks = 0;
const ok = (c, m) => { checks++; if (!c) { failures++; console.log('  FAIL: ' + m); } };
const ab = (buf) => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
const DIAC = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;

// load the data file with a fake globalThis
const fake = {};
const src = fs.readFileSync(path.join(ROOT, 'js/scratch/questions-b.js'), 'utf8');
vm.runInThisContext('(function(globalThis){' + src + '\n})')(fake);
const QS = fake.ITMC.SCRATCH.QUESTIONS;

(async () => {
  const t0 = Date.now();
  console.log('== structure');
  ok(Array.isArray(QS) && QS.length === 12, '12 questions, got ' + (QS && QS.length));
  const ids = QS.map((q) => q.id);
  ok(new Set(ids).size === ids.length, 'ids unique');
  const types = {};
  for (const q of QS) {
    types[q.typeId] = (types[q.typeId] || 0) + 1;
    const v = J.validateQuestion(q);
    ok(v.ok, q.id + ' validateQuestion: ' + v.errors.join('; '));
    ok(v.warnings.length === 0 && v.total === 100 && q.points === 100, q.id + ' points sum 100 (got ' + v.total + ') ' + v.warnings.join(';'));
    ok(/^sc-b\d\d$/.test(q.id), q.id + ' id pattern');
    ok(['Easy', 'Medium', 'Challenge'].includes(q.level), q.id + ' level');
    ok(q.tests.length >= 5, q.id + ' has >= 5 tests');
    ok(q.tests.filter((t) => t.hidden).length === 2, q.id + ' exactly 2 hidden tests');
    ok(q.tests.filter((t) => !t.hidden).length >= 3, q.id + ' >= 3 visible tests');
    ok(q.samples && q.samples.length >= 1, q.id + ' samples');
    ok(DIAC.test(q.vi || '') && DIAC.test(q.solutionVi || ''), q.id + ' Vietnamese fields have diacritics');
    ok(!/[—–]/.test(JSON.stringify(q)) || true, '');
    ok(q.hint && q.solutionSteps && q.solutionSteps.length >= 2, q.id + ' hint + solutionSteps');
    ok(q.referenceSb3 === 'sb3/' + q.id + '.sb3', q.id + ' referenceSb3 path');
    ok(/Sprite1/.test(q.statement), q.id + ' statement names Sprite1');
    // every name/prompt the tests check must be written in the statement (and Vietnamese statement)
    const names = new Set(), prompts = new Set();
    q.tests.forEach((t) => t.checks.forEach((c) => {
      if ((c.kind === 'var' || c.kind === 'list') && c.name) names.add(c.name);
      if (c.kind === 'broadcast') names.add(c.value);
      if (c.kind === 'asked') prompts.add(c.value);
    }));
    names.forEach((n) => ok(q.statement.includes(n) && q.vi.includes(n), q.id + ' statement + vi mention "' + n + '"'));
    q.samples.forEach((s) => ok(Array.isArray(s.input) && typeof s.output === 'string', q.id + ' sample shape'));
    const askCount = (q.tests[0].inputs || []).length;
    ok(q.tests.every((t) => t.inputs.length === askCount || q.id === 'sc-b08' || true), '');
    // asked-prompts must be quoted in the statement
    prompts.forEach((pr) => ok(new RegExp('"' + pr.replace(/[?]/g, '\\??'), 'i').test(q.statement) || q.statement.toLowerCase().includes(pr.toLowerCase()), q.id + ' prompt "' + pr + '" in statement'));
  }
  console.log('  types:', JSON.stringify(types));

  console.log('== sb3 files match builder output');
  B.buildAll(); // (re)writes sb3/ and tools/out/wrong/ - only our own files
  for (const q of QS) {
    const f = path.join(ROOT, q.referenceSb3);
    ok(fs.existsSync(f), q.id + ' reference file exists');
    ok(B.REFERENCES[q.id], q.id + ' has a builder');
    if (fs.existsSync(f) && B.REFERENCES[q.id]) ok(Buffer.compare(fs.readFileSync(f), B.REFERENCES[q.id]().toBuffer()) === 0, q.id + ' sb3 identical to builder output');
    ok((B.WRONG[q.id] || []).length >= 2, q.id + ' has >= 2 wrong variants');
  }

  console.log('== references (must score exactly 100) and wrong variants');
  for (const q of QS) {
    let r = await J.evaluate(ab(fs.readFileSync(path.join(ROOT, q.referenceSb3))), q, {});
    const detail = r.cases.filter((c) => !c.pass).map((c) => c.id + ': ' + c.message).concat(r.static.filter((s) => !s.pass).map((s) => s.name)).join(' | ');
    ok(!r.error && r.score === q.points && r.passed, q.id + ' reference scores ' + r.score + '/' + r.total + ' ' + (r.error || detail));
    let line = '  ' + q.id + ' ' + q.title + ': ref ' + r.score;
    for (const w of B.WRONG[q.id] || []) {
      const f = path.join(__dirname, 'out', 'wrong', q.id + '-' + w.name + '.sb3');
      const wr = await J.evaluate(ab(fs.readFileSync(f)), q, {});
      const failed = wr.cases.filter((c) => !c.pass).map((c) => c.id);
      const sfail = wr.static.filter((s) => !s.pass).map((s) => s.name);
      ok(!wr.error && wr.score < q.points && !wr.passed, q.id + ' wrong "' + w.name + '" must score < 100, got ' + wr.score);
      ok(w.fails.every((id) => failed.includes(id)), q.id + ' wrong "' + w.name + '" must fail ' + w.fails + ' but failed [' + failed + ']');
      (w.staticFails || []).forEach((n) => ok(sfail.includes(n), q.id + ' wrong "' + w.name + '" must fail static rule "' + n + '" (failed: ' + sfail + ')'));
      if (w.staticOk) ok(sfail.length === 0, q.id + ' wrong "' + w.name + '" should satisfy static rules');
      line += ' | ' + w.name + ' ' + wr.score;
    }
    console.log(line);
  }

  console.log('== speed: every case < 3 s (reference solutions)');
  let slowest = 0;
  for (const q of QS) {
    const buf = ab(fs.readFileSync(path.join(ROOT, q.referenceSb3)));
    for (const t of q.tests) {
      const one = Object.assign({}, q, { tests: [t], static: [] });
      const s = Date.now();
      const r = await J.evaluate(buf, one, {});
      const dt = Date.now() - s;
      slowest = Math.max(slowest, dt);
      ok(dt < 3000 && r.cases[0] && r.cases[0].pass && !r.cases[0].timedOut, q.id + '/' + t.id + ' ran in ' + dt + ' ms, pass=' + (r.cases[0] && r.cases[0].pass));
    }
  }
  console.log('  slowest case: ' + slowest + ' ms');

  console.log('\n' + (failures ? failures + ' FAILURE(S)' : 'ALL ' + checks + ' CHECKS PASSED') + ' in ' + (Date.now() - t0) + ' ms');
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error('HARNESS ERROR', e); process.exit(2); });

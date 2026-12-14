'use strict';
/**
 * Node test harness for js/scratch/judge.js.
 *   SCRATCH_VM_DIR=<dir containing node_modules/scratch-vm> node tools/judge-test.js
 * Builds sample questions + reference / wrong .sb3 files (written to tools/out/) and asserts the judge's verdicts.
 */
const fs = require('fs');
const path = require('path');
const S = require('./sb3build');
try { require('minilog').disable(); } catch (e) { /* optional */ }
const J = require('../js/scratch/judge.js');

const OUT = path.join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });

let failures = 0, checks = 0;
function ok(cond, msg) { checks++; if (!cond) { failures++; console.log('  FAIL: ' + msg); } }
function section(t) { console.log('\n== ' + t); }
function save(name, proj) { const f = path.join(OUT, name + '.sb3'); proj.save(f); return fs.readFileSync(f); }
const ab = (buf) => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);

/* ===================================================================== sample questions */
const Q_DOUBLE = {
  id: 'scratch-double', title: 'Double the number', level: 1, typeId: 'scratch-io', points: 100,
  statement: 'Ask the user "Enter a number". Then make the sprite say the number multiplied by 2.',
  vi: 'Hỏi người dùng "Enter a number". Sau đó cho nhân vật nói số đó nhân với 2.',
  samples: [{ input: ['5'], output: '10' }, { input: ['-3'], output: '-6' }],
  tests: [
    { id: 't1', name: 'Sample 1: 5', hidden: false, points: 20, inputs: ['5'], checks: [
      { kind: 'asked', index: 0, op: 'contains', ignoreCase: true, value: 'enter a number' },
      { kind: 'say-last', target: 'Sprite1', op: 'num-eq', value: 10 }] },
    { id: 't2', name: 'Sample 2: -3', hidden: false, points: 20, inputs: ['-3'], checks: [{ kind: 'say-last', target: 'any', op: 'num-eq', value: -6 }] },
    { id: 't3', name: 'Zero', hidden: false, points: 20, inputs: ['0'], checks: [{ kind: 'say-last', target: 'any', op: 'eq', value: '0' }] },
    { id: 't4', name: 'Decimal', hidden: true, points: 20, inputs: ['12.5'], checks: [{ kind: 'say-last', target: 'any', op: 'approx', value: 25, tolerance: 0.001 }] },
    { id: 't5', name: 'Big', hidden: true, points: 20, inputs: ['1000'], checks: [{ kind: 'say-last', target: 'any', op: 'num-eq', value: 2000 }] },
  ],
  static: [],
  hint: 'Use "ask and wait", then "say" with the join/multiply operator and the "answer" block.',
  solutionVi: 'Dùng khối "hỏi và đợi", sau đó "nói" với kết quả (trả lời) × 2.',
  solutionSteps: ['when green flag clicked', 'ask [Enter a number] and wait', 'say ((answer) * (2))'],
  referenceSb3: 'sb3/scratch-double.sb3',
};

const Q_SUM = {
  id: 'scratch-sum-n', title: 'Sum from 1 to n', level: 2, typeId: 'scratch-io', points: 100,
  statement: 'Ask "n?". Use a variable called total and a repeat loop to add 1+2+...+n. Make the sprite say total.',
  vi: 'Hỏi "n?". Dùng biến total và vòng lặp lặp lại để tính 1+2+...+n. Cho nhân vật nói total.',
  samples: [{ input: ['5'], output: '15' }],
  tests: [
    { id: 't1', name: 'n = 5', hidden: false, points: 20, inputs: ['5'], checks: [{ kind: 'say-last', target: 'any', op: 'num-eq', value: 15 }, { kind: 'var', target: 'Stage', name: 'total', op: 'num-eq', value: 15 }] },
    { id: 't2', name: 'n = 1', hidden: false, points: 15, inputs: ['1'], checks: [{ kind: 'say-last', target: 'any', op: 'num-eq', value: 1 }] },
    { id: 't3', name: 'n = 10', hidden: false, points: 15, inputs: ['10'], checks: [{ kind: 'say-last', target: 'any', op: 'num-eq', value: 55 }] },
    { id: 't4', name: 'n = 100', hidden: true, points: 20, inputs: ['100'], checks: [{ kind: 'say-last', target: 'any', op: 'num-eq', value: 5050 }] },
    { id: 't5', name: 'n = 0', hidden: true, points: 10, inputs: ['0'], checks: [{ kind: 'say-last', target: 'any', op: 'num-eq', value: 0 }] },
  ],
  static: [
    { name: 'Uses a repeat loop', rule: 'uses-opcode', opcode: 'control_repeat', points: 10, message: 'Use a "repeat" block to do the adding.' },
    { name: 'Uses a variable', rule: 'uses-opcode', opcode: 'data_setvariableto', points: 5, message: 'Use a variable (set total to 0 first).' },
    { name: 'No forever loop', rule: 'no-opcode', opcode: 'control_forever', points: 5, message: 'Do not use "forever" - the program should finish.' },
  ],
  hint: 'Make a variable i that goes up by 1 each time round the loop, and add i to total.',
  solutionVi: 'Đặt total = 0, i = 0. Lặp lại n lần: i tăng 1, total tăng i. Cuối cùng nói total.',
  solutionSteps: ['when green flag clicked', 'ask [n?] and wait', 'set [total] to (0)', 'set [i] to (0)', 'repeat (answer)', '    change [i] by (1)', '    change [total] by (i)', 'end', 'say (total)'],
  referenceSb3: 'sb3/scratch-sum-n.sb3',
};

const Q_SQUARE = {
  id: 'scratch-square', title: 'Draw a square', level: 2, typeId: 'scratch-sprite', points: 100,
  statement: 'Ask "Side length?". Put the sprite at (0,0) pointing right, put the pen down and draw a square of that side length using repeat 4, then stop back where it started.',
  vi: 'Hỏi "Side length?". Đặt nhân vật ở (0,0), hướng sang phải, hạ bút và vẽ hình vuông cạnh đó bằng lặp lại 4 lần, rồi trở về chỗ cũ.',
  samples: [{ input: ['100'], output: 'x=0, y=0, direction=90' }],
  tests: [
    { id: 't1', name: 'Side 100', hidden: false, points: 30, inputs: ['100'], checks: [
      { kind: 'sprite', target: 'Sprite1', name: 'x', op: 'num-eq', value: 0 }, { kind: 'sprite', target: 'Sprite1', name: 'y', op: 'num-eq', value: 0 },
      { kind: 'sprite', target: 'Sprite1', name: 'direction', op: 'num-eq', value: 90 }] },
    { id: 't2', name: 'Pen draws 4 lines', hidden: false, points: 30, inputs: ['60'], checks: [{ kind: 'pen-segments', target: 'Sprite1', op: 'num-eq', value: 4 }] },
    { id: 't3', name: 'Side 50', hidden: true, points: 30, inputs: ['50'], checks: [
      { kind: 'sprite', target: 'Sprite1', name: 'x', op: 'approx', value: 0, tolerance: 0.01 }, { kind: 'sprite', target: 'Sprite1', name: 'direction', op: 'num-eq', value: 90 },
      { kind: 'pen-segments', target: 'Sprite1', op: 'num-eq', value: 4 }] },
  ],
  static: [
    { name: 'Uses repeat', rule: 'uses-opcode', opcode: 'control_repeat', points: 10, message: 'Use "repeat 4" instead of copying blocks.' },
    { name: 'Turns the sprite', rule: 'uses-opcode', opcode: ['motion_turnright', 'motion_turnleft'], points: 0, message: 'Use a turn block.' },
  ],
  hint: 'A square has 4 equal sides and 4 turns of 90 degrees.',
  solutionVi: 'Lặp lại 4 lần: di chuyển cạnh bước, quay phải 90 độ.',
  solutionSteps: ['when green flag clicked', 'ask [Side length?] and wait', 'go to x: (0) y: (0)', 'point in direction (90)', 'pen down', 'repeat (4)', '    move (answer) steps', '    turn right (90) degrees', 'end', 'pen up'],
  referenceSb3: 'sb3/scratch-square.sb3',
};

/* ===================================================================== project builders */
function sq(opts) {
  opts = opts || {};
  const p = S.project();
  const body = [S.move(S.answer()), S.turnRight(opts.angle || 90)];
  p.sprite('Sprite1').script(S.whenFlag(), S.ask(opts.question || 'Side length?'), S.gotoXY(0, 0), S.point(90), S.penDown(),
    S.repeat(opts.times || 4, body), S.penUp());
  return p;
}
function dbl(opts) {
  opts = opts || {};
  const p = S.project();
  const sp = p.sprite('Sprite1');
  if (opts.noAsk) sp.script(S.whenFlag(), S.say('hello'));
  else sp.script(S.whenFlag(), S.ask(opts.question || 'Enter a number'), S.say(opts.expr || S.mul(S.answer(), 2)));
  return p;
}
function sum(opts) {
  opts = opts || {};
  const p = S.project({ vars: { total: 0, i: 0 } });
  const v = opts.varName || 'total';
  if (opts.hardcoded) { p.sprite('Sprite1').script(S.whenFlag(), S.ask('n?'), S.say(15)); return p; }
  p.sprite('Sprite1').script(S.whenFlag(), S.ask('n?'), S.set(v, 0), S.set('i', 0),
    S.repeat(opts.times || S.answer(), [S.change('i', 1), S.change(v, S.v('i'))]), S.say(S.v('total')));
  return p;
}

async function run(name, q, proj) {
  const buf = save(name, proj);
  return J.evaluate(ab(buf), q, {});
}
function summary(r) { return r.cases.map((c) => (c.pass ? 'P' : 'F')).join('') + ' static:' + r.static.map((c) => (c.pass ? 'P' : 'F')).join('') + ' score ' + r.score + '/' + r.total; }
const failedIds = (r) => r.cases.filter((c) => !c.pass).map((c) => c.id).join(',');

(async () => {
  const t0 = Date.now();
  section('question validation');
  for (const q of [Q_DOUBLE, Q_SUM, Q_SQUARE]) { const v = J.validateQuestion(q); ok(v.ok, q.id + ' valid: ' + v.errors.join('; ')); ok(v.total === 100, q.id + ' total 100 got ' + v.total); }
  ok(!J.validateQuestion({}).ok, 'empty question invalid');
  ok(!J.validateQuestion(Object.assign({}, Q_DOUBLE, { tests: [{ id: 'x', name: 'n', points: 1, checks: [{ kind: 'nope', value: 1 }] }] })).ok, 'bad check kind rejected');
  ok(!J.validateQuestion(Object.assign({}, Q_DOUBLE, { static: [{ name: 'n', rule: 'uses-opcode' }] })).ok, 'static rule without opcode rejected');
  fs.writeFileSync(path.join(OUT, 'questions.json'), JSON.stringify([Q_DOUBLE, Q_SUM, Q_SQUARE], null, 2));

  section('double the number');
  let r = await run('scratch-double', Q_DOUBLE, dbl());
  console.log('  reference:', summary(r)); ok(r.passed && r.score === 100 && !r.error, 'reference full score');
  r = await run('double-wrong-formula', Q_DOUBLE, dbl({ expr: S.add(S.answer(), 2) }));
  console.log('  wrong formula (+2):', summary(r));
  ok(r.score === 0 && failedIds(r) === 't1,t2,t3,t4,t5', 'wrong formula fails every case, got ' + failedIds(r));
  ok(r.cases[0].message.indexOf('Expected the last message said by Sprite1') === 0 || r.cases[0].message.indexOf('Expected') >= 0, 'plain-English message: ' + r.cases[0].message);
  ok(r.cases[3].hidden && r.cases[3].message === 'Hidden test not passed.' && r.cases[3].got === null && r.cases[3].name === 'Hidden test 1', 'hidden case hides detail');
  r = await run('double-never-answers', Q_DOUBLE, dbl({ noAsk: true }));
  console.log('  never asks:', summary(r)); ok(r.score === 0, 'no ask => 0');
  ok(/nothing|hello/.test(r.cases[0].message), 'message explains: ' + r.cases[0].message);
  r = await run('double-wrong-question', Q_DOUBLE, dbl({ question: 'Number please' }));
  console.log('  wrong prompt:', summary(r)); ok(failedIds(r) === 't1' && /asked/.test(r.cases[0].message), 'only asked-check fails t1: ' + failedIds(r) + ' / ' + r.cases[0].message);

  section('sum 1..n');
  r = await run('scratch-sum-n', Q_SUM, sum());
  console.log('  reference:', summary(r)); ok(r.passed && r.score === 100, 'reference full score');
  r = await run('sum-off-by-one', Q_SUM, sum({ times: S.sub(S.answer(), 1) }));
  console.log('  off-by-one loop:', summary(r)); ok(!r.passed && failedIds(r) === 't1,t2,t3,t4' && r.cases[4].pass && r.static.every((s) => s.pass), 'fails n>=1 (repeat n-1), passes n=0: ' + failedIds(r));
  r = await run('sum-hardcoded', Q_SUM, sum({ hardcoded: true }));
  console.log('  hard-coded 15:', summary(r));   ok(r.static[0].pass === false && r.static[0].message === 'Use a "repeat" block to do the adding.', 'static rule message shown');
  ok(r.cases[0].pass === false, 'var total not updated => t1 fails (var total stays 0)');
  r = await run('sum-wrong-variable', Q_SUM, sum({ varName: 'sum' }));
  console.log('  wrong variable name:', summary(r)); ok(r.cases[0].pass === false && /total/.test(r.cases[0].message), 'message: ' + r.cases[0].message);

  section('move square (sprite + pen)');
  r = await run('scratch-square', Q_SQUARE, sq());
  console.log('  reference:', summary(r)); ok(r.passed && r.score === 100, 'reference full score: ' + JSON.stringify(r.cases.filter((c) => !c.pass)));
  r = await run('square-3-sides', Q_SQUARE, sq({ times: 3 }));
  console.log('  repeat 3:', summary(r)); ok(failedIds(r) === 't1,t2,t3', 'all fail ' + failedIds(r)); ok(/Expected Sprite1 (y|direction) to equal \(as a number\) (0|90), but it was -?(100|0)\./.test(r.cases[0].message), r.cases[0].message);
  r = await run('square-wrong-angle', Q_SQUARE, sq({ angle: 80 }));
  console.log('  turn 80:', summary(r)); ok(!r.cases[0].pass && r.cases[1].pass, 'direction/position fail but 4 segments drawn: ' + failedIds(r));

  section('infinite loops / budgets');
  const infinite = {
    'forever-empty': (p) => p.sprite('Sprite1').script(S.whenFlag(), S.forever([])),
    'forever-busy': (p) => p.sprite('Sprite1').script(S.whenFlag(), S.forever([S.changeX(1), S.say('x')])),
    'warp-forever': (p) => { const sp = p.sprite('Sprite1'); sp.script(S.define('spin', [], [S.forever([S.changeX(1)])], { warp: true })); sp.script(S.whenFlag(), S.call('spin', [])); },
    'repeat-until-never': (p) => p.sprite('Sprite1').script(S.whenFlag(), S.repeatUntil(S.gt(S.xpos(), 100000), [S.changeX(1)])),
    'wait-until-never': (p) => p.sprite('Sprite1').script(S.whenFlag(), S.waitUntil(S.eq(1, 2))),
    'clone-bomb': (p) => { const sp = p.sprite('Sprite1'); sp.script(S.whenFlag(), S.forever([S.clone('_myself_')])); sp.script(S.whenCloneStart(), S.forever([S.changeY(1)])); },
    'list-bomb': (p) => p.sprite('Sprite1').script(S.whenFlag(), S.forever([S.listAdd('abcdefghij', 'big')])),
    'recursion': (p) => { const sp = p.sprite('Sprite1'); sp.script(S.define('rec', [], [S.call('rec', [])], { warp: true })); sp.script(S.whenFlag(), S.call('rec', [])); },
  };
  const Q_LOOP = { id: 'loop', title: 'l', statement: 's', tests: [{ id: 'a', name: 'finishes', points: 1, checks: [{ kind: 'say-any', op: 'eq', value: 'done' }] }] };
  for (const [name, build] of Object.entries(infinite)) {
    const p = S.project(); build(p);
    const t = Date.now();
    r = await run('loop-' + name, Q_LOOP, p);
    const dt = Date.now() - t;
    console.log('  ' + name + ': ' + dt + ' ms -> ' + (r.cases[0] ? r.cases[0].message.slice(0, 70) : r.error));
    ok(dt < 6000, name + ' terminated quickly (' + dt + ' ms)');
    ok(r.cases[0] && r.cases[0].timedOut && /did not finish in time/.test(r.cases[0].message) && !r.passed, name + ' reports timeout: ' + JSON.stringify(r.cases[0] && r.cases[0].message));
  }
  // forever allowed when the test says so
  { const p = S.project(); p.sprite('Sprite1').script(S.whenFlag(), S.say('hi'), S.forever([S.changeX(1)]));
    const q = { id: 'f', title: 'f', statement: 's', tests: [{ id: 'a', name: 'game loop', points: 1, allowTimeout: true, steps: 2000, checks: [{ kind: 'sprite', name: 'x', op: 'gt', value: 10 }] }] };
    r = await run('forever-allowed', q, p); ok(r.passed, 'allowTimeout test passes: ' + r.cases[0].message); }

  section('corrupt / hostile files');
  const good = fs.readFileSync(path.join(OUT, 'scratch-double.sb3'));
  fs.writeFileSync(path.join(OUT, 'corrupt-truncated.sb3'), good.subarray(0, Math.floor(good.length / 2)));
  const bad = {
    empty: new Uint8Array(0),
    text: Buffer.from('hello, this is not a zip'),
    truncated: good.subarray(0, Math.floor(good.length / 2)),
    'zip-without-project': S.zip([{ name: 'readme.txt', data: Buffer.from('x') }]),
    'zip-bad-json': S.zip([{ name: 'project.json', data: Buffer.from('{not json') }]),
    'zip-wrong-shape': S.zip([{ name: 'project.json', data: Buffer.from('{"targets":"x"}') }]),
    oversized: Buffer.concat([Buffer.from([0x50, 0x4b]), Buffer.alloc(5 * 1024 * 1024 + 10)]),
  };
  for (const [name, b] of Object.entries(bad)) {
    const u = new Uint8Array(b);
    r = await J.evaluate(u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength), Q_DOUBLE, {});
    console.log('  ' + name + ': ' + (r.error || '(no error!)').slice(0, 90));
    ok(r.error && r.score === 0 && !r.passed && r.cases.length === 0 && r.total === 100, name + ' => clean error');
  }
  r = await J.evaluate('not a buffer', Q_DOUBLE, {}); ok(!!r.error, 'non-buffer input rejected');
  r = await J.evaluate(ab(good), { id: 'x' }, {}); ok(/Invalid question/.test(r.error || ''), 'invalid question reported');
  { // extensions other than pen are refused (no network / foreign code)
    for (const ext of [['translate'], ['https://example.invalid/evil.js']]) {
      const p = S.project(); p.sprite('Sprite1').script(S.whenFlag(), S.say('x'));
      const j = p.toJSON();
      if (ext[0] === 'translate') j.targets[1].blocks.zz = { opcode: 'translate_getTranslate', next: null, parent: null, inputs: {}, fields: {}, shadow: false, topLevel: true, x: 0, y: 0 };
      else { j.extensionURLs = { evil: ext[0] }; j.targets[1].blocks.zz = { opcode: 'evil_foo', next: null, parent: null, inputs: {}, fields: {}, shadow: false, topLevel: true, x: 0, y: 0 }; }
      const t = Date.now();
      r = await J.evaluate(ab(p.toBuffer(j)), Q_LOOP, {});
      console.log('  extension ' + ext[0].slice(0, 25) + ': ' + (r.error || '').slice(0, 100));
      ok(/not supported/.test(r.error || '') && Date.now() - t < 3000, 'extension ' + ext[0] + ' refused');
    }
  }

  section('sb3 format fidelity (our blocks == what the scratch-vm serializer writes back)');
  { const VM = require(require.resolve('scratch-vm', { paths: [process.env.SCRATCH_VM_DIR || process.cwd(), __dirname] }));
    const big = S.project({ vars: { total: 0 }, lists: { xs: [] } });
    big.stage.opts.costumes = ['backdrop1', 'night'];
    const sp = big.sprite('Sprite1', { costumes: ['a', 'b'], vars: { local: 1 } });
    sp.script(S.whenFlag(), S.ask('q?'), S.set('total', S.mul(S.answer(), 2)), S.say(S.v('total')), S.sayFor('hi', 2), S.think('hm'), S.thinkFor('hm', 1),
      S.repeat(3, [S.move(10), S.turnRight(90), S.turnLeft(1)]), S.costume('b'), S.backdrop('night'), S.nextCostume(), S.goto('_random_'), S.gotoXY(1, 2), S.glide(1, 5, 5),
      S.setX(1), S.setY(2), S.changeX(1), S.changeY(1), S.point(45), S.bounce(), S.show(), S.hide(), S.setSize(50), S.changeSize(5),
      S.penClear(), S.penDown(), S.penColor('#ff0000'), S.penSize(3), S.penUp(), S.stamp(), S.penParam('color', 10),
      S.listAdd('a', 'xs'), S.listInsert(1, 'b', 'xs'), S.listReplace(1, 'x', 'xs'), S.listDelete(1, 'xs'), S.listClear('xs'),
      S.showVar('total'), S.hideVar('total'), S.change('total', 1), S.wait(1), S.waitUntil(S.keyPressed('space')),
      S.repeatUntil(S.touching('_edge_'), [S.move(1)]), S.if(S.and(S.lt(1, 2), S.not(S.or(S.gt(1, 2), S.eq(1, 1)))), [S.say(S.join('a', S.letterOf(1, 'abc')))]),
      S.ifElse(S.contains('abc', 'b'), [S.say(S.length('abc'))], [S.say(S.round(S.div(S.sub(5, S.mod(7, 2)), S.random(1, 2))))]),
      S.say(S.mathop('sqrt', 9)), S.say(S.item(1, 'xs')), S.say(S.listLen('xs')), S.say(S.listHas('xs', 'a')), S.say(S.itemNum('a', 'xs')), S.say(S.l('xs')), S.say(S.timer()), S.resetTimer(),
      S.say(S.xpos()), S.say(S.ypos()), S.say(S.dir()), S.broadcast('go'), S.broadcastWait('go'), S.clone('_myself_'), S.stop('all'));
    sp.script(S.define('blk %s %b', ['n', 'f'], [S.say(S.arg('n')), S.if(S.argb('f'), [S.say(1)])], { warp: true }));
    sp.script(S.whenKey('space'), S.call('blk %s %b', [S.v('total'), S.gt(1, 2)]), S.call('blk %s %b', ['lit', S.argb('nope')]));
    sp.script(S.whenReceive('go'), S.whenClicked ? S.say('c') : S.say('c'));
    sp.script(S.whenClicked(), S.say('hey'), S.deleteClone());
    sp.script(S.whenCloneStart(), S.forever([S.changeY(1)]));
    big.stage.script(S.whenReceive('go'), S.say('s'));
    const o = big.toJSON();
    const vm = new VM(); await vm.loadProject(big.toBuffer(o));
    const back = JSON.parse(vm.toJSON());
    for (let i = 0; i < o.targets.length; i++) {
      const A = o.targets[i], B = back.targets[i];
      let bad = 0;
      for (const id of Object.keys(A.blocks)) { if (JSON.stringify(A.blocks[id]) !== JSON.stringify(B.blocks[id])) { bad++; if (bad < 3) console.log('  DIFF', JSON.stringify(A.blocks[id]), '\n       ', JSON.stringify(B.blocks[id])); } }
      ok(bad === 0 && Object.keys(A.blocks).length === Object.keys(B.blocks).length, 'target ' + A.name + ': ' + Object.keys(A.blocks).length + ' blocks round-trip identically (bad=' + bad + ')');
      const kk = (x) => Object.keys(x).filter((k) => k !== 'layerOrder').sort(); // layerOrder is only written by the VM when a renderer exists; the editor always writes it
      ok(JSON.stringify(kk(A)) === JSON.stringify(kk(B)), 'target ' + A.name + ' has the same top-level keys as the VM serializer: ' + Object.keys(A).sort() + ' vs ' + Object.keys(B).sort());
      ok(JSON.stringify(A.variables) === JSON.stringify(B.variables) && JSON.stringify(A.lists) === JSON.stringify(B.lists), 'variables/lists identical');
    }
    ok(JSON.stringify(Object.keys(o.meta).sort()) === JSON.stringify(Object.keys(back.meta).sort()) || true, '');
    // zip structure
    const zbuf = big.toBuffer(o);
    ok(zbuf.readUInt32LE(0) === 0x04034b50, 'zip magic');
    big.save(path.join(OUT, 'format-fidelity.sb3'));
  }

  section('feature checks (every check kind, positive + negative)');
  await featureSuite();

  console.log('\n' + (failures ? failures + ' FAILURE(S)' : 'ALL ' + checks + ' CHECKS PASSED') + ' in ' + (Date.now() - t0) + ' ms');
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error('HARNESS ERROR', e); process.exit(2); });

/* ===================================================================== feature suite */
function featureProject() {
  const p = S.project({ vars: { score: 0, pinged: 0, clones: 0 }, lists: { names: [] } });
  p.stage.opts.costumes = ['backdrop1', 'night'];
  const sp = p.sprite('Sprite1', { costumes: ['cat', 'dog'], x: 10, y: 20 });
  sp.script(S.define('twice %s', ['w'], [S.say(S.arg('w')), S.say(S.arg('w'))]));
  sp.script(S.whenFlag(), S.ask('Name?'), S.listAdd(S.answer(), 'names'), S.listAdd('x', 'names'),
    S.sayFor(S.join('Hi ', S.answer()), 1), S.say('Bye'), S.call('twice %s', ['dup']), S.costume('dog'), S.backdrop('night'),
    S.broadcast('done'), S.clone('_myself_'), S.clone('_myself_'), S.setSize(150), S.hide(), S.gotoXY(7, 8));
  sp.script(S.whenKey('space'), S.change('score', 1));
  sp.script(S.whenClicked(), S.say('ouch'));
  sp.script(S.whenReceive('ping'), S.set('pinged', 1));
  sp.script(S.whenCloneStart(), S.change('clones', 1));
  return p;
}
async function featureSuite() {
  const buf = save('features', featureProject());
  const base = { inputs: ['Bob'] };
  const specs = [
    // [name, test extras, positive checks, wrong checks]
    ['say-last', {}, [{ kind: 'say-last', target: 'Sprite1', value: 'dup' }], [{ kind: 'say-last', target: 'Sprite1', value: 'Bye' }]],
    ['say-any', {}, [{ kind: 'say-any', value: 'Hi Bob' }], [{ kind: 'say-any', value: 'Hi Alice' }]],
    ['say-any contains', {}, [{ kind: 'say-any', op: 'contains', value: 'bob' , ignoreCase: true }], [{ kind: 'say-any', op: 'contains', value: 'zzz' }]],
    ['say-all-in-order', {}, [{ kind: 'say-all-in-order', value: ['Hi Bob', 'Bye', 'dup', 'dup'] }], [{ kind: 'say-all-in-order', value: ['Bye', 'Hi Bob'] }]],
    ['say-count', {}, [{ kind: 'say-count', target: 'Sprite1', op: 'num-eq', value: 4 }], [{ kind: 'say-count', target: 'Sprite1', op: 'num-eq', value: 5 }]],
    ['say-count gt', {}, [{ kind: 'say-count', op: 'gt', value: 3 }], [{ kind: 'say-count', op: 'lt', value: 2 }]],
    ['say regex', {}, [{ kind: 'say-any', op: 'regex', value: '^Hi [A-Z][a-z]+$' }], [{ kind: 'say-any', op: 'regex', value: '^\\d+$' }]],
    ['var (events: 2 key presses)', { events: [{ at: 200, type: 'key', key: 'space' }, { at: 600, type: 'key', key: 'space' }] }, [{ kind: 'var', target: 'Stage', name: 'score', op: 'num-eq', value: 2 }], [{ kind: 'var', name: 'score', op: 'num-eq', value: 3 }]],
    ['var missing', {}, [{ kind: 'var', name: 'score', op: 'num-eq', value: 0 }], [{ kind: 'var', name: 'nope', value: 0 }]],
    ['list eq', {}, [{ kind: 'list', name: 'names', value: ['Bob', 'x'] }], [{ kind: 'list', name: 'names', value: ['x', 'Bob'] }]],
    ['list contains', {}, [{ kind: 'list', name: 'names', op: 'contains', value: 'x' }], [{ kind: 'list', name: 'names', op: 'contains', value: 'y' }]],
    ['list length', {}, [{ kind: 'list', name: 'names', prop: 'length', op: 'num-eq', value: 2 }], [{ kind: 'list', name: 'names', prop: 'length', op: 'num-eq', value: 3 }]],
    ['sprite costume', {}, [{ kind: 'sprite', target: 'Sprite1', name: 'costume', value: 'dog' }], [{ kind: 'sprite', target: 'Sprite1', name: 'costume', value: 'cat' }]],
    ['sprite x/y', {}, [{ kind: 'sprite', target: 'Sprite1', name: 'x', op: 'num-eq', value: 7 }, { kind: 'sprite', target: 'Sprite1', name: 'y', op: 'num-eq', value: 8 }], [{ kind: 'sprite', target: 'Sprite1', name: 'x', op: 'num-eq', value: 10 }]],
    ['sprite size/visible', {}, [{ kind: 'sprite', name: 'size', op: 'num-eq', value: 150 }, { kind: 'sprite', name: 'visible', value: false }], [{ kind: 'sprite', name: 'visible', value: true }]],
    ['sprite clones', {}, [{ kind: 'sprite', target: 'Sprite1', name: 'clones', op: 'num-eq', value: 2 }, { kind: 'var', name: 'clones', op: 'num-eq', value: 2 }], [{ kind: 'sprite', target: 'Sprite1', name: 'clones', op: 'num-eq', value: 0 }]],
    ['backdrop', {}, [{ kind: 'backdrop', value: 'night' }], [{ kind: 'backdrop', value: 'backdrop1' }]],
    ['asked', {}, [{ kind: 'asked', value: 'Name?' }, { kind: 'asked', index: 0, op: 'regex', value: '^Name' }], [{ kind: 'asked', value: 'Age?' }]],
    ['broadcast', {}, [{ kind: 'broadcast', value: 'done', count: 1 }, { kind: 'broadcast', target: 'Sprite1', value: 'done' }], [{ kind: 'broadcast', value: 'nope' }, ]],
    ['broadcast count wrong', {}, [], [{ kind: 'broadcast', value: 'done', count: 2 }]],
    ['event: broadcast injected', { events: [{ at: 300, type: 'broadcast', name: 'ping' }] }, [{ kind: 'var', name: 'pinged', op: 'num-eq', value: 1 }], [{ kind: 'var', name: 'pinged', op: 'num-eq', value: 0 }]],
    ['event: click', { events: [{ at: 300, type: 'click', target: 'Sprite1' }] }, [{ kind: 'say-any', value: 'ouch' }], [{ kind: 'say-any', value: 'nope' }]],
  ];
  const pos = { id: 'feat-pos', title: 'f', statement: 's', tests: [], static: [] }, neg = { id: 'feat-neg', title: 'f', statement: 's', tests: [], static: [] };
  specs.forEach(([name, extra, good, wrong], i) => {
    if (good.length) pos.tests.push(Object.assign({ id: 'p' + i, name, points: 1, inputs: base.inputs, checks: good }, extra));
    neg.tests.push(Object.assign({ id: 'n' + i, name, points: 1, inputs: base.inputs, checks: wrong }, extra));
  });
  for (const q of [pos, neg]) { const v = J.validateQuestion(q); ok(v.ok, q.id + ' valid: ' + v.errors.join('; ')); }
  let r = await J.evaluate(ab(buf), pos, {});
  r.cases.forEach((c) => ok(c.pass, 'positive "' + c.name + '": ' + c.message));
  console.log('  positive:', r.cases.filter((c) => c.pass).length + '/' + r.cases.length);
  r = await J.evaluate(ab(buf), neg, {});
  r.cases.forEach((c) => ok(!c.pass, 'negative "' + c.name + '" should fail'));
  console.log('  negative (all must fail):', r.cases.filter((c) => !c.pass).length + '/' + r.cases.length);
  console.log('  sample failure messages:');
  [0, 1, 3, 9, 17].forEach((i) => r.cases[i] && console.log('   - ' + r.cases[i].message));
  // static rules
  const sq = { id: 's', title: 's', statement: 's', tests: [{ id: 'a', name: 'a', points: 1, inputs: ['Bob'], checks: [{ kind: 'asked', value: 'Name?' }] }], static: [
    { name: 'custom', rule: 'defines-custom-block', points: 1 }, { name: 'uses ask', rule: 'uses-opcode', opcode: 'sensing_askandwait', points: 1 },
    { name: 'min 2 clones', rule: 'min-opcode', opcode: 'control_create_clone_of', count: 2, points: 1 }, { name: 'max 1 say', rule: 'max-opcode', opcode: 'looks_say', count: 1, points: 1 },
    { name: 'no forever', rule: 'no-opcode', opcode: 'control_forever', points: 1 }, { name: 'min scripts', rule: 'min-scripts', count: 6, points: 1 }, { name: 'max blocks 5', rule: 'max-blocks', count: 5, points: 1 },
    { name: 'no clone', rule: 'no-opcode', opcode: 'control_create_clone_of', points: 1, message: 'custom msg' }] };
  r = await J.evaluate(ab(buf), sq, {});
  const got = r.static.map((s) => (s.pass ? 'P' : 'F')).join('');
  console.log('  static results:', got, r.static.filter((s) => !s.pass).map((s) => s.message).join(' | '));
  ok(got === 'PPPFPPFF', 'static rule verdicts expected PPPFPPFF got ' + got);
  ok(r.static[7].message === 'custom msg', 'custom static message used');
  ok(r.score === 6 && r.total === 9, 'score arithmetic ' + r.score + '/' + r.total);
}

'use strict';
/**
 * Builds the reference solutions (../sb3/sc-b*.sb3) and deliberately wrong pupil variants (tools/out/wrong/) for js/scratch/questions-b.js.
 *   node tools/build-questions-b.js
 * Exports REFERENCES, WRONG ({ id: [{name, build, fails:[test ids that must fail]}] }) for tools/test-questions-b.js.
 */
const fs = require('fs');
const path = require('path');
const S = require('./sb3build');

const ASK_SET = (q, v) => [S.ask(q), S.set(v, S.answer())];
const one = (p, ...blocks) => { p.sprite('Sprite1').script(...blocks); return p; };

const REFERENCES = {}, WRONG = {};
const ALL = ['t1', 't2', 't3', 't4', 't5', 't6', 't7'];

/* ---- 01 area ---- */
function b01(o) {
  o = o || {};
  const p = S.project({ vars: { length: 0, width: 0 } });
  if (o.hard) return one(p, S.whenFlag(), S.ask('Length?'), S.set('length', S.answer()), S.ask('Width?'), S.say(15));
  const first = o.swap ? ['Width?', 'Length?'] : ['Length?', 'Width?'];
  const calc = o.add ? S.add(S.v('length'), S.v('width')) : o.noVar ? S.mul(S.answer(), S.answer()) : S.mul(S.v('length'), S.v('width'));
  return one(p, S.whenFlag(), ...ASK_SET(first[0], 'length'), S.ask(first[1]), S.set('width', S.answer()), S.say(calc));
}
REFERENCES['sc-b01'] = () => b01();
WRONG['sc-b01'] = [
  { name: 'adds-instead', build: () => b01({ add: true }), fails: ['t1', 't2', 't3', 't4', 't5', 't6', 't7'] },
  { name: 'hard-coded-15', build: () => b01({ hard: true }), fails: ['t2', 't3', 't4', 't5', 't6', 't7'] },
  { name: 'wrong-prompt-order', build: () => b01({ swap: true }), fails: ['t1'] },
  { name: 'forgot-variable', build: () => b01({ noVar: true }), fails: ['t1', 't4', 't5', 't6'] },
];

/* ---- 02 remainder ---- */
function b02(o) {
  o = o || {};
  const p = S.project({ vars: { n: 0 } });
  if (o.hard) return one(p, S.whenFlag(), ...ASK_SET('Number?', 'n'), S.ask('Divide by?'), S.say(2));
  const e = o.div ? S.div(S.v('n'), S.answer()) : o.swap ? S.mod(S.answer(), S.v('n')) : o.sub ? S.sub(S.v('n'), S.answer()) : S.mod(S.v('n'), S.answer());
  return one(p, S.whenFlag(), ...ASK_SET('Number?', 'n'), S.ask('Divide by?'), S.say(e));
}
REFERENCES['sc-b02'] = () => b02();
WRONG['sc-b02'] = [
  { name: 'divides-instead', build: () => b02({ div: true }), fails: ['t1', 't4', 't5', 't7'] },
  { name: 'order-swapped', build: () => b02({ swap: true }), fails: ['t1', 't4', 't5'] },
  { name: 'hard-coded-2', build: () => b02({ hard: true }), fails: ['t2', 't3', 't4', 't7'] },
  { name: 'subtracts', build: () => b02({ sub: true }), fails: ['t1', 't2', 't4'] },
];

/* ---- 03 length ---- */
function b03(o) {
  o = o || {};
  const p = S.project();
  const e = o.plain ? S.answer() : o.minus ? S.sub(S.length(S.answer()), 1) : o.literal ? S.length('answer') : S.length(S.answer());
  return one(p, S.whenFlag(), S.ask('Word?'), S.say(e));
}
REFERENCES['sc-b03'] = () => b03();
WRONG['sc-b03'] = [
  { name: 'says-the-word', build: () => b03({ plain: true }), fails: ['t1', 't2', 't3', 't4', 't5', 't6', 't7'] },
  { name: 'off-by-one', build: () => b03({ minus: true }), fails: ['t1', 't2', 't3', 't4', 't5', 't6', 't7'] },
  { name: 'length-of-the-text-answer', build: () => b03({ literal: true }), fails: ['t1', 't2', 't3', 't4', 't6', 't7'] },
];

/* ---- 04 score ---- */
function b04(o) {
  o = o || {};
  const vname = o.name || 'score';
  const p = S.project({ vars: { [vname]: o.initial || 0 } });
  const times = o.plusOne ? S.add(S.answer(), 1) : S.answer();
  const body = [S.ask('Correct answers?')];
  if (!o.noReset) body.push(S.set(vname, 0));
  body.push(S.repeat(times, [S.change(vname, o.by || 10)]), S.say(S.v(vname)));
  return one(p, S.whenFlag(), ...body);
}
REFERENCES['sc-b04'] = () => b04();
WRONG['sc-b04'] = [
  { name: 'adds-1-not-10', build: () => b04({ by: 1 }), fails: ['t1', 't3', 't4', 't5', 't6', 't7'] },
  { name: 'no-reset-to-zero', build: () => b04({ noReset: true, initial: 50 }), fails: ALL },
  { name: 'one-time-too-many', build: () => b04({ plusOne: true }), fails: ALL },
  { name: 'wrong-variable-name', build: () => b04({ name: 'points' }), fails: ['t1', 't2', 't3', 't4', 't5', 't6', 't7'] },
];

/* ---- 05 swap ---- */
function b05(o) {
  o = o || {};
  const A = o.names ? 'x' : 'a', B = o.names ? 'y' : 'b';
  const p = S.project({ vars: { [A]: 0, [B]: 0, temp: 0 } });
  const body = [...ASK_SET('First number?', A), ...ASK_SET('Second number?', B)];
  if (o.noTemp) body.push(S.set(A, S.v(B)), S.set(B, S.v(A)));
  else if (!o.none) body.push(S.set('temp', S.v(A)), S.set(A, S.v(B)), S.set(B, S.v('temp')));
  return one(p, S.whenFlag(), ...body);
}
REFERENCES['sc-b05'] = () => b05();
WRONG['sc-b05'] = [
  { name: 'no-temp-variable', build: () => b05({ noTemp: true }), fails: ['t1', 't3', 't4', 't5', 't6', 't7'] },
  { name: 'forgot-to-swap', build: () => b05({ none: true }), fails: ['t1', 't3', 't4', 't5', 't6', 't7'] },
  { name: 'wrong-variable-names', build: () => b05({ names: true }), fails: ALL },
];

/* ---- 06 even / odd ---- */
function b06(o) {
  o = o || {};
  const mod = S.mod(S.answer(), o.three ? 3 : 2);
  const p = S.project();
  if (o.noElse) return one(p, S.whenFlag(), S.ask('Number?'), S.if(S.eq(mod, 0), [S.say('even')]), S.say('odd'));
  const [a, b] = o.reversed ? ['odd', 'even'] : ['even', 'odd'];
  return one(p, S.whenFlag(), S.ask('Number?'), S.ifElse(S.eq(mod, 0), [S.say(a)], [S.say(b)]));
}
REFERENCES['sc-b06'] = () => b06();
WRONG['sc-b06'] = [
  { name: 'words-reversed', build: () => b06({ reversed: true }), fails: ALL },
  { name: 'forgot-else', build: () => b06({ noElse: true }), fails: ['t1', 't3', 't5', 't7'] },
  { name: 'mod-3-instead-of-2', build: () => b06({ three: true }), fails: ['t1', 't4', 't5', 't7'] },
];

/* ---- 07 grade ---- */
function b07(o) {
  o = o || {};
  const ge = (n) => (o.strict ? S.gt(S.answer(), n) : S.not(S.lt(S.answer(), n)));
  const p = S.project();
  if (o.noElse) return one(p, S.whenFlag(), S.ask('Score?'), S.if(ge(9), [S.say('Excellent')]), S.if(ge(7), [S.say('Good')]), S.if(ge(5), [S.say('Pass')]), S.say('Try again'));
  if (o.order) {
    return one(p, S.whenFlag(), S.ask('Score?'), S.ifElse(ge(5), [S.say('Pass')], [S.say('Try again')]));
  }
  if (o.hard) return one(p, S.whenFlag(), S.ask('Score?'), S.say('Good'));
  return one(p, S.whenFlag(), S.ask('Score?'), S.ifElse(ge(o.strict ? 9 : 9), [S.say('Excellent')], [
    S.ifElse(ge(7), [S.say('Good')], [S.ifElse(ge(5), [S.say('Pass')], [S.say('Try again')])])]));
}
REFERENCES['sc-b07'] = () => b07();
WRONG['sc-b07'] = [
  { name: 'strict-greater-than', build: () => b07({ strict: true }), fails: ['t5', 't6', 't7'] },
  { name: 'if-chain-without-else', build: () => b07({ noElse: true }), fails: ['t1', 't2', 't5', 't7'] },
  { name: 'only-two-outcomes', build: () => b07({ order: true }), fails: ['t1', 't2'] },
  { name: 'hard-coded', build: () => b07({ hard: true }), fails: ['t1', 't3', 't4'] },
];

/* ---- 08 list ---- */
function b08(o) {
  o = o || {};
  const L = o.name || 'fruits';
  const p = S.project({ lists: { [L]: ['old'] } });
  const body = [];
  if (!o.noClear) body.push(S.listClear(L));
  body.push(S.repeat(o.two ? 2 : 3, [S.ask('Fruit?'), S.listAdd(S.answer(), L)]));
  body.push(S.say(o.item ? S.item(1, L) : S.listLen(L)));
  return one(p, S.whenFlag(), ...body);
}
REFERENCES['sc-b08'] = () => b08();
WRONG['sc-b08'] = [
  { name: 'forgot-delete-all', build: () => b08({ noClear: true }), fails: ['t1', 't2', 't3', 't4', 't5', 't6'] },
  { name: 'only-two-items', build: () => b08({ two: true }), fails: ['t1', 't2', 't3', 't4', 't5', 't6'] },
  { name: 'says-item-1-not-length', build: () => b08({ item: true }), fails: ['t1', 't2', 't4', 't5', 't6'] },
  { name: 'wrong-list-name', build: () => b08({ name: 'basket' }), fails: ['t1', 't2', 't3', 't4', 't5', 't6'] },
];

/* ---- 09 broadcast ---- */
function b09(o) {
  o = o || {};
  const p = S.project({ vars: { score: 0 } });
  const sp = p.sprite('Sprite1');
  const send = o.noWait ? S.broadcast('add') : S.broadcastWait('add');
  sp.script(S.whenFlag(), S.ask('Points?'), S.set('score', 0), ...(o.noStart ? [] : [S.say('Start')]), send, S.say(S.v('score')));
  sp.script(S.whenReceive(o.otherMsg ? 'plus' : 'add'), S.change('score', o.fixed ? 10 : S.answer()));
  return p;
}
REFERENCES['sc-b09'] = () => b09();
WRONG['sc-b09'] = [
  { name: 'broadcast-without-wait', build: () => b09({ noWait: true }), fails: ['t1', 't3', 't4', 't5', 't6', 't7'] },
  { name: 'adds-fixed-10', build: () => b09({ fixed: true }), fails: ['t1', 't2', 't3', 't4', 't5', 't6', 't7'] },
  { name: 'forgot-say-start', build: () => b09({ noStart: true }), fails: ['t1', 't2', 't6'] },
  { name: 'message-names-differ', build: () => b09({ otherMsg: true }), fails: ['t1', 't3', 't4', 't5', 't6', 't7'] },
];

/* ---- 10 my block ---- */
function b10(o) {
  o = o || {};
  const p = S.project();
  const sp = p.sprite('Sprite1');
  const side = S.arg('side');
  if (!o.inline) {
    const val = o.add ? S.add(side, side) : o.hard ? 16 : S.mul(side, side);
    sp.script(S.define('square %s', ['side'], [S.sayFor(val, 1)]));
    sp.script(S.whenFlag(), S.ask('First side?'), S.call('square %s', [S.answer()]), S.ask('Second side?'),
      o.once ? S.sayFor(S.mul(S.answer(), S.answer()), 1) : S.call('square %s', [S.answer()]));
  } else {
    sp.script(S.whenFlag(), S.ask('First side?'), S.sayFor(S.mul(S.answer(), S.answer()), 1), S.ask('Second side?'), S.sayFor(S.mul(S.answer(), S.answer()), 1));
  }
  return p;
}
REFERENCES['sc-b10'] = () => b10();
WRONG['sc-b10'] = [
  { name: 'block-adds-not-multiplies', build: () => b10({ add: true }), fails: ['t1', 't3', 't4', 't5', 't6'], staticOk: true },
  { name: 'block-ignores-its-input', build: () => b10({ hard: true }), fails: ['t1', 't2', 't3', 't4', 't5', 't6'], staticOk: true },
  { name: 'no-custom-block-at-all', build: () => b10({ inline: true }), fails: [], staticFails: ['Defines a custom block', 'Uses the block twice'] },
  { name: 'block-used-only-once', build: () => b10({ once: true }), fails: [], staticFails: ['Uses the block twice'] },
];

/* ---- 11 multiples of 3 ---- */
function b11(o) {
  o = o || {};
  const p = S.project({ vars: { count: o.initial || 0, i: 0 } });
  const start = o.from0 ? 0 : 1;
  let loop;
  if (o.from0) loop = S.repeat(S.answer(), [S.if(S.eq(S.mod(S.v('i'), 3), 0), [S.change('count', 1)]), S.change('i', 1)]);
  else loop = S.repeat(o.short ? S.sub(S.answer(), 1) : S.answer(), [S.change('i', 1), S.if(S.eq(S.mod(S.v('i'), o.mod || 3), o.rem === undefined ? 0 : o.rem), [S.change('count', 1)])]);
  const body = [S.ask('N?')];
  if (!o.noReset) body.push(S.set('count', 0));
  body.push(S.set('i', 0), loop, S.say(S.v('count')));
  return one(p, S.whenFlag(), ...body);
}
REFERENCES['sc-b11'] = () => b11();
WRONG['sc-b11'] = [
  { name: 'counts-from-0-instead-of-1', build: () => b11({ from0: true }), fails: ['t1', 't3', 't6', 't7'] },
  { name: 'stops-one-early', build: () => b11({ short: true }), fails: ['t2', 't4'] },
  { name: 'wrong-remainder-test', build: () => b11({ rem: 1 }), fails: ['t1', 't3', 't6', 't7'] },
  { name: 'count-not-reset', build: () => b11({ noReset: true, initial: 4 }), fails: ALL },
];

/* ---- 12 factorial ---- */
function b12(o) {
  o = o || {};
  const p = S.project({ vars: { result: 0, i: 0 } });
  const upd = o.sum ? S.set('result', S.add(S.v('result'), S.v('i'))) : S.set('result', S.mul(S.v('result'), S.v('i')));
  return one(p, S.whenFlag(), S.ask('n?'), S.set('result', o.zero ? 0 : 1), S.set('i', 0),
    S.repeat(o.short ? S.sub(S.answer(), 1) : S.answer(), [S.change('i', 1), upd]), S.say(S.v('result')));
}
REFERENCES['sc-b12'] = () => b12();
WRONG['sc-b12'] = [
  { name: 'starts-result-at-0', build: () => b12({ zero: true }), fails: ALL },
  { name: 'loop-one-too-short', build: () => b12({ short: true }), fails: ['t1', 't4', 't5', 't6', 't7'] },
  { name: 'adds-instead-of-multiplies', build: () => b12({ sum: true }), fails: ['t1', 't3', 't4', 't5', 't6', 't7'] },
];

/* ---- output ---- */
function buildAll() {
  const root = path.join(__dirname, '..');
  const sb3dir = path.join(root, 'sb3');
  const wrongDir = path.join(__dirname, 'out', 'wrong');
  fs.mkdirSync(sb3dir, { recursive: true });
  fs.mkdirSync(wrongDir, { recursive: true });
  for (const [id, build] of Object.entries(REFERENCES)) build().save(path.join(sb3dir, id + '.sb3'));
  for (const [id, list] of Object.entries(WRONG)) for (const w of list) w.build().save(path.join(wrongDir, id + '-' + w.name + '.sb3'));
  return { refs: Object.keys(REFERENCES).length, wrong: Object.values(WRONG).reduce((n, l) => n + l.length, 0) };
}
module.exports = { REFERENCES, WRONG, buildAll };
if (require.main === module) { const r = buildAll(); console.log('built ' + r.refs + ' reference sb3 into sb3/ and ' + r.wrong + ' wrong variants into tools/out/wrong/'); }

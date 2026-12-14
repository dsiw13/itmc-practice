'use strict';
/**
 * Builds the reference solutions of js/scratch/questions-a.js with tools/sb3build.js.
 *   node tools/build-questions-a.js
 * Writes ../sb3/<id>.sb3 (served by the site) and tools/out/wrong/<id>-<variant>.sb3 (deliberately wrong, not served)
 * plus tools/out/wrong/manifest.json (which test ids / static rules each wrong variant must fail).
 * Also exports { SETS, build } for tools/test-questions-a.js.
 */
const fs = require('fs');
const path = require('path');
const S = require('./sb3build');

const SB3_DIR = path.join(__dirname, '..', 'sb3');
const WRONG_DIR = path.join(__dirname, 'out', 'wrong');

/* each set: ref(options) -> project; wrong: { name: { opt, fails:[test ids], staticFails:[rule names] } } */
const SETS = {};

/* ---- a01 staircase */
SETS['sc-a01'] = {
  ref: (o) => {
    o = o || {};
    const p = S.project(); const step = o.noY ? [S.changeX(40)] : [S.changeX(40), S.changeY(40)];
    const body = o.copy ? [].concat(step, step, step) : null;
    p.sprite('Sprite1').script(S.whenFlag(), S.gotoXY(-60, -60), ...(o.copy ? body : [S.repeat(o.n || 3, step)]), S.say('Top!'));
    return p;
  },
  wrong: {
    'four-steps': { opt: { n: 4 }, fails: ['t1', 't2', 't4'] },
    'forgot-y': { opt: { noY: true }, fails: ['t2', 't4'] },
    'copy-paste': { opt: { copy: true }, fails: [], staticFails: ['Uses repeat'] },
  },
};

/* ---- a02 four corners */
const CORNERS = [[-120, 80, '1'], [120, 80, '2'], [120, -80, '3'], [-120, -80, '4']];
SETS['sc-a02'] = {
  ref: (o) => {
    o = o || {}; const c = o.c || CORNERS; const p = S.project();
    p.sprite('Sprite1').script(S.whenFlag(), ...[].concat(...c.map(([x, y, t]) => [S.gotoXY(x, y), S.sayFor(t, 1)])));
    return p;
  },
  wrong: {
    'last-corner-wrong': { opt: { c: [CORNERS[0], CORNERS[1], CORNERS[2], [-120, 80, '4']] }, fails: ['t2', 't4'] },
    'wrong-numbers': { opt: { c: [CORNERS[0], [120, 80, '3'], [120, -80, '2'], CORNERS[3]] }, fails: ['t1', 't4'] },
    'three-corners': { opt: { c: CORNERS.slice(0, 3) }, fails: ['t1', 't2', 't3', 't4'], staticFails: ['Uses go to x y four times'] },
  },
};

/* ---- a03 say and think */
SETS['sc-a03'] = {
  ref: (o) => {
    o = o || {}; const p = S.project();
    p.sprite('Sprite1').script(S.whenFlag(), S.sayFor('Hello!', 2), o.noThink ? S.sayFor('Hmm...', 2) : S.thinkFor('Hmm...', 2), S.say(o.last || 'I am Sprite1'));
    return p;
  },
  wrong: {
    'say-not-think': { opt: { noThink: true }, fails: ['t2'], staticFails: ['Uses think for seconds'] },
    'wrong-last': { opt: { last: 'I am Cat' }, fails: ['t1', 't3', 't4'] },
    'wrong-order': { opt: { swap: true }, fails: ['t1', 't4'] },
  },
};
const a03ref = SETS['sc-a03'].ref;
SETS['sc-a03'].ref = (o) => {
  if (o && o.swap) { const p = S.project(); p.sprite('Sprite1').script(S.whenFlag(), S.thinkFor('Hmm...', 2), S.sayFor('Hello!', 2), S.say('I am Sprite1')); return p; }
  return a03ref(o);
};

/* ---- a04 growing sprite */
SETS['sc-a04'] = {
  ref: (o) => {
    o = o || {}; const p = S.project(); const sc = [S.whenFlag()];
    if (!o.noInit) sc.push(S.setSize(o.init === undefined ? 50 : o.init));
    sc.push(S.ask('How many times?'), S.repeat(o.times || S.answer(), [S.changeSize(o.step || 20)]), S.say('Big!'));
    p.sprite('Sprite1').script(sc);
    return p;
  },
  wrong: {
    'no-initial-size': { opt: { noInit: true }, fails: ['t1', 't2', 't3', 't4'] },
    'step-10': { opt: { step: 10 }, fails: ['t1', 't2', 't4'] },
    'one-time-short': { opt: { times: S.sub(S.answer(), 1) }, fails: ['t1', 't2', 't4'] },
  },
};

/* ---- a05 day and night */
SETS['sc-a05'] = {
  ref: (o) => {
    o = o || {};
    const p = S.project(); p.stage.opts.costumes = ['backdrop1', 'night'];
    const sp = p.sprite('Sprite1', { costumes: ['costume1', 'costume2'] });
    sp.script(S.whenFlag(), S.costume('costume1'), S.backdrop('backdrop1'));
    sp.script(S.whenKey('n'), S.costume(o.nCostume || 'costume2'), ...(o.noBackdrop ? [] : [S.backdrop('night')]), S.say(o.nSay || 'Good night!'));
    sp.script(S.whenKey('d'), S.costume('costume1'), S.backdrop('backdrop1'), S.say(o.dSay || 'Good morning!'));
    return p;
  },
  wrong: {
    'n-no-backdrop': { opt: { noBackdrop: true }, fails: ['t2', 't4'], staticFails: [] },
    'n-wrong-costume': { opt: { nCostume: 'costume1' }, fails: ['t2', 't4'] },
    'swapped-messages': { opt: { nSay: 'Good morning!', dSay: 'Good night!' }, fails: ['t2', 't3', 't4'] },
  },
};

/* ---- a06 arrow keys */
SETS['sc-a06'] = {
  ref: (o) => {
    o = o || {}; const p = S.project(); const sp = p.sprite('Sprite1'); const st = o.step || 10;
    sp.script(S.whenFlag(), S.gotoXY(0, 0));
    sp.script(S.whenKey('right arrow'), S.changeX(st));
    sp.script(S.whenKey('left arrow'), S.changeX(o.leftPlus ? st : -st));
    sp.script(S.whenKey('up arrow'), S.changeY(o.upMinus ? -st : st));
    if (!o.noDown) sp.script(S.whenKey('down arrow'), S.changeY(-st));
    return p;
  },
  wrong: {
    'left-goes-right': { opt: { leftPlus: true }, fails: ['t3', 't4'] },
    'up-goes-down': { opt: { upMinus: true }, fails: ['t2', 't4'] },
    'step-5': { opt: { step: 5 }, fails: ['t1', 't2', 't3', 't4'] },
    'no-down-key': { opt: { noDown: true }, fails: ['t3', 't4'], staticFails: ['Four key scripts'] },
  },
};

/* ---- a07 click counter */
SETS['sc-a07'] = {
  ref: (o) => {
    o = o || {}; const p = S.project({ vars: { score: 0 } }); const sp = p.sprite('Sprite1');
    sp.script(S.whenFlag(), ...(o.noReset ? [] : [S.set('score', 0)]), S.say('Click me!'));
    sp.script(S.whenClicked(), S.change('score', o.by || 1), S.say(o.sayText ? 'score' : S.v('score')));
    return p;
  },
  wrong: {
    'adds-two': { opt: { by: 2 }, fails: ['t2', 't3', 't4', 't5'] },
    'no-reset': { opt: { noReset: true }, fails: ['t5'] },
    'says-the-word-score': { opt: { sayText: true }, fails: ['t2', 't3', 't4', 't5'] },
  },
};

/* ---- a08 score by twos */
SETS['sc-a08'] = {
  ref: (o) => {
    o = o || {}; const p = S.project({ vars: { score: 0 } });
    p.sprite('Sprite1').script(S.whenFlag(), S.ask('How many times?'), ...(o.noReset ? [] : [S.set('score', 0)]),
      ...(o.hard ? [] : [S.repeat(o.times || S.answer(), [S.change('score', o.by || 2)])]), S.say(o.hard ? 10 : S.v('score')));
    return p;
  },
  wrong: {
    'adds-one': { opt: { by: 1 }, fails: ['t1', 't2', 't3', 't5'] },
    'no-reset': { opt: { noReset: true }, fails: ['t5'] },
    'one-time-short': { opt: { times: S.sub(S.answer(), 1) }, fails: ['t1', 't2', 't3', 't5'] },
    'hard-coded': { opt: { hard: true }, fails: ['t2', 't3'], staticFails: ['Uses repeat', 'Uses change by'] },
  },
};

/* ---- a09 countdown */
SETS['sc-a09'] = {
  ref: (o) => {
    o = o || {}; const p = S.project({ vars: { count: 0 } });
    let cond = S.eq(S.v('count'), 0), body = [S.sayFor(S.v('count'), 1), S.change('count', -1)], after = [S.say('Blast off!')];
    if (o.lt) cond = S.lt(S.v('count'), 0);
    if (o.up) body = [S.sayFor(S.v('count'), 1), S.change('count', 1)];
    if (o.inside) { body = [S.sayFor(S.v('count'), 1), S.change('count', -1), S.say('Blast off!')]; after = []; }
    p.sprite('Sprite1').script(S.whenFlag(), S.ask('Start from?'), S.set('count', S.answer()), S.repeatUntil(cond, body), ...after);
    return p;
  },
  wrong: {
    'stops-at-minus-one': { opt: { lt: true }, fails: ['t1', 't2', 't3', 't4'] },
    'counts-up': { opt: { up: true }, fails: ['t1', 't2', 't3'] },
    'blast-off-inside-loop': { opt: { inside: true }, fails: ['t1', 't2'] },
  },
};

/* ---- a10 robot walk */
SETS['sc-a10'] = {
  ref: (o) => {
    o = o || {}; const p = S.project();
    const first = [S.gotoXY(0, 0), S.point(90)];
    let steps = [S.sayFor('Walk', 1), S.move(50), S.sayFor('Turn', 1), S.turnRight(90), S.move(50), S.say('Stop')];
    if (o.turnFirst) steps = [S.sayFor('Walk', 1), S.turnRight(90), S.move(50), S.sayFor('Turn', 1), S.move(50), S.say('Stop')];
    if (o.left) steps = [S.sayFor('Walk', 1), S.move(50), S.sayFor('Turn', 1), S.turnLeft(90), S.move(50), S.say('Stop')];
    if (o.swapSay) steps = [S.sayFor('Turn', 1), S.move(50), S.sayFor('Walk', 1), S.turnRight(90), S.move(50), S.say('Stop')];
    p.sprite('Sprite1').script(S.whenFlag(), ...first, ...steps);
    return p;
  },
  wrong: {
    'turn-before-first-move': { opt: { turnFirst: true }, fails: ['t2', 't4'] },
    'turn-left': { opt: { left: true }, fails: ['t2', 't3', 't4'], staticFails: ['Uses turn right'] },
    'messages-swapped': { opt: { swapSay: true }, fails: ['t1', 't4'] },
  },
};

/* ---- a11 triangle */
SETS['sc-a11'] = {
  ref: (o) => {
    o = o || {}; const p = S.project();
    const draw = S.repeat(o.n || 3, [S.move(100), S.turnRight(o.angle || 120)]);
    const sc = [S.whenFlag()];
    if (o.penFirst) sc.push(S.penDown(), S.gotoXY(-50, -30), S.point(90));
    else sc.push(S.gotoXY(-50, -30), S.point(90), ...(o.noPen ? [] : [S.penDown()]));
    sc.push(draw, S.penUp());
    p.sprite('Sprite1').script(sc);
    return p;
  },
  wrong: {
    'no-pen-down': { opt: { noPen: true }, fails: ['t1', 't4'], staticFails: ['Uses pen down'] },
    'turn-90': { opt: { angle: 90 }, fails: ['t2', 't3', 't4'] },
    'four-sides': { opt: { n: 4 }, fails: ['t1', 't2', 't3', 't4'] },
    'pen-down-too-early': { opt: { penFirst: true }, fails: ['t1', 't4'] },
  },
};

/* ---- a12 polygon */
SETS['sc-a12'] = {
  ref: (o) => {
    o = o || {}; const p = S.project();
    const turn = o.fixed90 ? 90 : S.div(360, S.answer());
    p.sprite('Sprite1').script(S.whenFlag(), S.ask('How many sides?'), S.gotoXY(0, 0), S.point(90), ...(o.noPen ? [] : [S.penDown()]),
      S.repeat(o.four ? 4 : S.answer(), [S.move(60), S.turnRight(turn)]), S.penUp());
    return p;
  },
  wrong: {
    'always-turn-90': { opt: { fixed90: true }, fails: ['t1', 't3', 't4', 't5'] },
    'always-four-sides': { opt: { four: true }, fails: ['t1', 't3', 't4', 't5'] },
    'pen-never-down': { opt: { noPen: true }, fails: ['t1', 't2', 't3', 't4', 't5'] },
  },
};

function build(id, opt) { return SETS[id].ref(opt).toBuffer(); }

function main() {
  fs.mkdirSync(SB3_DIR, { recursive: true });
  fs.rmSync(WRONG_DIR, { recursive: true, force: true });
  fs.mkdirSync(WRONG_DIR, { recursive: true });
  const manifest = [];
  for (const id of Object.keys(SETS)) {
    fs.writeFileSync(path.join(SB3_DIR, id + '.sb3'), build(id));
    for (const [name, w] of Object.entries(SETS[id].wrong)) {
      const file = id + '-' + name + '.sb3';
      fs.writeFileSync(path.join(WRONG_DIR, file), build(id, w.opt));
      manifest.push({ id, variant: name, file, fails: w.fails || [], staticFails: w.staticFails || [] });
    }
  }
  fs.writeFileSync(path.join(WRONG_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log('wrote ' + Object.keys(SETS).length + ' reference files to sb3/ and ' + manifest.length + ' wrong variants to tools/out/wrong/');
}

module.exports = { SETS, build, SB3_DIR, WRONG_DIR };
if (require.main === module) main();

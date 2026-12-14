'use strict';
/**
 * sb3build.js - repo-side dev tool (NOT loaded by the site).
 * Builds valid Scratch 3 (.sb3) projects from a compact block-script DSL, using only node built-ins.
 *
 *   const S = require('./sb3build');
 *   const p = S.project({ vars: { total: 0 } });
 *   p.sprite('Sprite1').script(
 *     S.whenFlag(),
 *     S.ask('Number?'),
 *     S.set('total', S.mul(S.answer(), 2)),
 *     S.say(S.v('total')));
 *   p.save('out/double.sb3');          // or p.toBuffer()
 *
 * Positional helpers:  S.repeat(times, [substack]),  S.ifElse(cond, [then], [else]) ...
 * A script is a hat/stack list: p.sprite('X').script(hat, block, block ...).
 * Values: JS number/string = literal, nested helper call = reporter, S.v('name') = variable reporter.
 */
const fs = require('fs');
const zlib = require('zlib');
const crypto = require('crypto');

/* ---------- block specification table ---------- */
// input kinds: n(math_number 4) pn(5) w(6) i(7) a(8) c(9) t(text 10) b(boolean) s(substack) bc(broadcast 11)
// {m:'menu_opcode', f:'FIELD', d:'default'} = shadow menu block; F:* = field kinds
const SPEC = {
  event_whenflagclicked: {},
  event_whenkeypressed: { KEY_OPTION: 'F' },
  event_whenthisspriteclicked: {},
  event_whenbroadcastreceived: { BROADCAST_OPTION: 'Fbc' },
  event_broadcast: { BROADCAST_INPUT: 'bc' },
  event_broadcastandwait: { BROADCAST_INPUT: 'bc' },
  control_wait: { DURATION: 'pn' },
  control_repeat: { TIMES: 'w', SUBSTACK: 's' },
  control_forever: { SUBSTACK: 's' },
  control_if: { CONDITION: 'b', SUBSTACK: 's' },
  control_if_else: { CONDITION: 'b', SUBSTACK: 's', SUBSTACK2: 's' },
  control_wait_until: { CONDITION: 'b' },
  control_repeat_until: { CONDITION: 'b', SUBSTACK: 's' },
  control_stop: { STOP_OPTION: 'F' },
  control_start_as_clone: {},
  control_create_clone_of: { CLONE_OPTION: { m: 'control_create_clone_of_menu', f: 'CLONE_OPTION', d: '_myself_' } },
  control_delete_this_clone: {},
  data_setvariableto: { VARIABLE: 'Fvar', VALUE: 't' },
  data_changevariableby: { VARIABLE: 'Fvar', VALUE: 'n' },
  data_showvariable: { VARIABLE: 'Fvar' },
  data_hidevariable: { VARIABLE: 'Fvar' },
  data_addtolist: { ITEM: 't', LIST: 'Flist' },
  data_deleteoflist: { INDEX: 'i', LIST: 'Flist' },
  data_deletealloflist: { LIST: 'Flist' },
  data_insertatlist: { INDEX: 'i', ITEM: 't', LIST: 'Flist' },
  data_replaceitemoflist: { INDEX: 'i', ITEM: 't', LIST: 'Flist' },
  data_itemoflist: { INDEX: 'i', LIST: 'Flist' },
  data_itemnumoflist: { ITEM: 't', LIST: 'Flist' },
  data_lengthoflist: { LIST: 'Flist' },
  data_listcontainsitem: { ITEM: 't', LIST: 'Flist' },
  operator_add: { NUM1: 'n', NUM2: 'n' },
  operator_subtract: { NUM1: 'n', NUM2: 'n' },
  operator_multiply: { NUM1: 'n', NUM2: 'n' },
  operator_divide: { NUM1: 'n', NUM2: 'n' },
  operator_mod: { NUM1: 'n', NUM2: 'n' },
  operator_round: { NUM: 'n' },
  operator_random: { FROM: 'n', TO: 'n' },
  operator_mathop: { OPERATOR: 'F', NUM: 'n' },
  operator_join: { STRING1: 't', STRING2: 't' },
  operator_lt: { OPERAND1: 't', OPERAND2: 't' },
  operator_gt: { OPERAND1: 't', OPERAND2: 't' },
  operator_equals: { OPERAND1: 't', OPERAND2: 't' },
  operator_and: { OPERAND1: 'b', OPERAND2: 'b' },
  operator_or: { OPERAND1: 'b', OPERAND2: 'b' },
  operator_not: { OPERAND: 'b' },
  operator_length: { STRING: 't' },
  operator_letter_of: { LETTER: 'w', STRING: 't' },
  operator_contains: { STRING1: 't', STRING2: 't' },
  sensing_askandwait: { QUESTION: 't' },
  sensing_answer: {},
  sensing_keypressed: { KEY_OPTION: { m: 'sensing_keyoptions', f: 'KEY_OPTION', d: 'space' } },
  sensing_touchingobject: { TOUCHINGOBJECTMENU: { m: 'sensing_touchingobjectmenu', f: 'TOUCHINGOBJECTMENU', d: '_edge_' } },
  sensing_timer: {},
  sensing_resettimer: {},
  looks_say: { MESSAGE: 't' },
  looks_sayforsecs: { MESSAGE: 't', SECS: 'n' },
  looks_think: { MESSAGE: 't' },
  looks_thinkforsecs: { MESSAGE: 't', SECS: 'n' },
  looks_switchcostumeto: { COSTUME: { m: 'looks_costume', f: 'COSTUME', d: 'costume1' } },
  looks_switchbackdropto: { BACKDROP: { m: 'looks_backdrops', f: 'BACKDROP', d: 'backdrop1' } },
  looks_nextcostume: {},
  looks_show: {},
  looks_hide: {},
  looks_changesizeby: { CHANGE: 'n' },
  looks_setsizeto: { SIZE: 'n' },
  motion_movesteps: { STEPS: 'n' },
  motion_turnright: { DEGREES: 'n' },
  motion_turnleft: { DEGREES: 'n' },
  motion_gotoxy: { X: 'n', Y: 'n' },
  motion_goto: { TO: { m: 'motion_goto_menu', f: 'TO', d: '_random_' } },
  motion_pointindirection: { DIRECTION: 'a' },
  motion_glidesecstoxy: { SECS: 'n', X: 'n', Y: 'n' },
  motion_setx: { X: 'n' },
  motion_sety: { Y: 'n' },
  motion_changexby: { DX: 'n' },
  motion_changeyby: { DY: 'n' },
  motion_ifonedgebounce: {},
  motion_xposition: {},
  motion_yposition: {},
  motion_direction: {},
  pen_clear: {},
  pen_penDown: {},
  pen_penUp: {},
  pen_stamp: {},
  pen_setPenColorToColor: { COLOR: 'c' },
  pen_setPenSizeTo: { SIZE: 'n' },
  pen_changePenSizeBy: { SIZE: 'n' },
  pen_setPenColorParamTo: { COLOR_PARAM: { m: 'pen_menu_colorParam', f: 'colorParam', d: 'color' }, VALUE: 'n' },
  argument_reporter_string_number: { VALUE: 'F' },
  argument_reporter_boolean: { VALUE: 'F' },
};
const PRIM = { n: 4, pn: 5, w: 6, i: 7, a: 8, c: 9, t: 10 };
const REPORTERS = new Set(['sensing_answer', 'sensing_timer', 'motion_xposition', 'motion_yposition', 'motion_direction',
  'data_itemoflist', 'data_itemnumoflist', 'data_lengthoflist', 'data_listcontainsitem', 'operator_add', 'operator_subtract',
  'operator_multiply', 'operator_divide', 'operator_mod', 'operator_round', 'operator_random', 'operator_mathop',
  'operator_join', 'operator_lt', 'operator_gt', 'operator_equals', 'operator_and', 'operator_or', 'operator_not',
  'operator_length', 'operator_letter_of', 'operator_contains', 'sensing_keypressed', 'sensing_touchingobject',
  'argument_reporter_string_number', 'argument_reporter_boolean']);

// helper name -> [opcode, positional arg names]
const HELPERS = {
  whenFlag: ['event_whenflagclicked', []],
  whenKey: ['event_whenkeypressed', ['KEY_OPTION']],
  whenClicked: ['event_whenthisspriteclicked', []],
  whenReceive: ['event_whenbroadcastreceived', ['BROADCAST_OPTION']],
  broadcast: ['event_broadcast', ['BROADCAST_INPUT']],
  broadcastWait: ['event_broadcastandwait', ['BROADCAST_INPUT']],
  wait: ['control_wait', ['DURATION']],
  repeat: ['control_repeat', ['TIMES', 'SUBSTACK']],
  forever: ['control_forever', ['SUBSTACK']],
  if: ['control_if', ['CONDITION', 'SUBSTACK']],
  ifElse: ['control_if_else', ['CONDITION', 'SUBSTACK', 'SUBSTACK2']],
  waitUntil: ['control_wait_until', ['CONDITION']],
  repeatUntil: ['control_repeat_until', ['CONDITION', 'SUBSTACK']],
  stop: ['control_stop', ['STOP_OPTION']],
  whenCloneStart: ['control_start_as_clone', []],
  clone: ['control_create_clone_of', ['CLONE_OPTION']],
  deleteClone: ['control_delete_this_clone', []],
  set: ['data_setvariableto', ['VARIABLE', 'VALUE']],
  change: ['data_changevariableby', ['VARIABLE', 'VALUE']],
  showVar: ['data_showvariable', ['VARIABLE']],
  hideVar: ['data_hidevariable', ['VARIABLE']],
  listAdd: ['data_addtolist', ['ITEM', 'LIST']],
  listDelete: ['data_deleteoflist', ['INDEX', 'LIST']],
  listClear: ['data_deletealloflist', ['LIST']],
  listInsert: ['data_insertatlist', ['INDEX', 'ITEM', 'LIST']],
  listReplace: ['data_replaceitemoflist', ['INDEX', 'LIST', 'ITEM']],
  item: ['data_itemoflist', ['INDEX', 'LIST']],
  itemNum: ['data_itemnumoflist', ['ITEM', 'LIST']],
  listLen: ['data_lengthoflist', ['LIST']],
  listHas: ['data_listcontainsitem', ['LIST', 'ITEM']],
  add: ['operator_add', ['NUM1', 'NUM2']],
  sub: ['operator_subtract', ['NUM1', 'NUM2']],
  mul: ['operator_multiply', ['NUM1', 'NUM2']],
  div: ['operator_divide', ['NUM1', 'NUM2']],
  mod: ['operator_mod', ['NUM1', 'NUM2']],
  round: ['operator_round', ['NUM']],
  random: ['operator_random', ['FROM', 'TO']],
  mathop: ['operator_mathop', ['OPERATOR', 'NUM']],
  join: ['operator_join', ['STRING1', 'STRING2']],
  lt: ['operator_lt', ['OPERAND1', 'OPERAND2']],
  gt: ['operator_gt', ['OPERAND1', 'OPERAND2']],
  eq: ['operator_equals', ['OPERAND1', 'OPERAND2']],
  and: ['operator_and', ['OPERAND1', 'OPERAND2']],
  or: ['operator_or', ['OPERAND1', 'OPERAND2']],
  not: ['operator_not', ['OPERAND']],
  length: ['operator_length', ['STRING']],
  letterOf: ['operator_letter_of', ['LETTER', 'STRING']],
  contains: ['operator_contains', ['STRING1', 'STRING2']],
  ask: ['sensing_askandwait', ['QUESTION']],
  answer: ['sensing_answer', []],
  keyPressed: ['sensing_keypressed', ['KEY_OPTION']],
  touching: ['sensing_touchingobject', ['TOUCHINGOBJECTMENU']],
  timer: ['sensing_timer', []],
  resetTimer: ['sensing_resettimer', []],
  say: ['looks_say', ['MESSAGE']],
  sayFor: ['looks_sayforsecs', ['MESSAGE', 'SECS']],
  think: ['looks_think', ['MESSAGE']],
  thinkFor: ['looks_thinkforsecs', ['MESSAGE', 'SECS']],
  costume: ['looks_switchcostumeto', ['COSTUME']],
  backdrop: ['looks_switchbackdropto', ['BACKDROP']],
  nextCostume: ['looks_nextcostume', []],
  show: ['looks_show', []],
  hide: ['looks_hide', []],
  changeSize: ['looks_changesizeby', ['CHANGE']],
  setSize: ['looks_setsizeto', ['SIZE']],
  move: ['motion_movesteps', ['STEPS']],
  turnRight: ['motion_turnright', ['DEGREES']],
  turnLeft: ['motion_turnleft', ['DEGREES']],
  gotoXY: ['motion_gotoxy', ['X', 'Y']],
  goto: ['motion_goto', ['TO']],
  point: ['motion_pointindirection', ['DIRECTION']],
  glide: ['motion_glidesecstoxy', ['SECS', 'X', 'Y']],
  setX: ['motion_setx', ['X']],
  setY: ['motion_sety', ['Y']],
  changeX: ['motion_changexby', ['DX']],
  changeY: ['motion_changeyby', ['DY']],
  bounce: ['motion_ifonedgebounce', []],
  xpos: ['motion_xposition', []],
  ypos: ['motion_yposition', []],
  dir: ['motion_direction', []],
  penClear: ['pen_clear', []],
  penDown: ['pen_penDown', []],
  penUp: ['pen_penUp', []],
  stamp: ['pen_stamp', []],
  penColor: ['pen_setPenColorToColor', ['COLOR']],
  penSize: ['pen_setPenSizeTo', ['SIZE']],
  penChangeSize: ['pen_changePenSizeBy', ['SIZE']],
  penParam: ['pen_setPenColorParamTo', ['COLOR_PARAM', 'VALUE']],
  arg: ['argument_reporter_string_number', ['VALUE']],
  argb: ['argument_reporter_boolean', ['VALUE']],
};
const S = {};
for (const [name, [op, argNames]] of Object.entries(HELPERS)) {
  S[name] = (...vals) => {
    if (vals.length > argNames.length) throw new Error(`${name}: too many arguments (expects ${argNames.join(', ')})`);
    const a = {};
    argNames.forEach((k, i) => { if (vals[i] !== undefined) a[k] = vals[i]; });
    return { __b: true, op, a };
  };
}
/** variable reporter / list reporter */
S.v = (name) => ({ __var: name });
S.l = (name) => ({ __list: name });
/** custom block definition: S.define('square %s', ['size'], [body...], {warp:true}) */
S.define = (proccode, argNames, body, opts) => ({ __def: true, proccode, argNames, body: body || [], warp: !!(opts && opts.warp) });
S.call = (proccode, args) => ({ __call: true, proccode, args: args || [] });

/* ---------- compiler ---------- */
let svgCache = {};
function svgAsset(kind) {
  if (svgCache[kind]) return svgCache[kind];
  let svg;
  if (kind === 'backdrop') {
    svg = '<svg version="1.1" width="2" height="2" viewBox="-1 -1 2 2" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><defs/><g data-paper-data="{&quot;isPaintingLayer&quot;:true}" fill="none" fill-rule="nonzero" stroke="none" stroke-width="0" stroke-linecap="butt" stroke-linejoin="miter" stroke-miterlimit="10" stroke-dasharray="" stroke-dashoffset="0" font-family="none" font-weight="none" font-size="none" text-anchor="none" style="mix-blend-mode: normal"/></svg>';
  } else {
    svg = '<svg version="1.1" width="48" height="40" viewBox="0 0 48 40" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><g><path d="M4,36 L8,4 L18,14 L30,14 L40,4 L44,36 Z" fill="#FFAB19" stroke="#CF8B17" stroke-width="2"/><circle cx="17" cy="24" r="3" fill="#000"/><circle cx="31" cy="24" r="3" fill="#000"/></g></svg>';
  }
  const data = Buffer.from(svg, 'utf8');
  const md5 = crypto.createHash('md5').update(data).digest('hex');
  return (svgCache[kind] = { md5, data, md5ext: md5 + '.svg', cx: kind === 'backdrop' ? 0 : 24, cy: kind === 'backdrop' ? 0 : 20 });
}

class Target {
  constructor(project, name, isStage, opts) {
    this.project = project; this.name = name; this.isStage = isStage; this.opts = opts || {};
    this.vars = {}; this.lists = {}; this.scripts = [];
    this.varIds = {}; this.listIds = {};
  }
  /** add one script (hat + stack as varargs or a single array) */
  script(...blocks) {
    const flat = blocks.length === 1 && Array.isArray(blocks[0]) ? blocks[0] : blocks;
    this.scripts.push(flat);
    return this;
  }
  variable(name, value) { this.vars[name] = value === undefined ? 0 : value; return this; }
  list(name, items) { this.lists[name] = items || []; return this; }
}

class Project {
  constructor(opts) {
    opts = opts || {};
    this.stage = new Target(this, 'Stage', true);
    this.sprites = [];
    this.bcast = {};      // name -> id
    this.nextId = 0;
    this.extensions = new Set();
    for (const [k, v] of Object.entries(opts.vars || {})) this.stage.variable(k, v);
    for (const [k, v] of Object.entries(opts.lists || {})) this.stage.list(k, v);
    if (opts.sprite !== false) this.sprite('Sprite1');
  }
  sprite(name, opts) {
    let s = this.sprites.find((x) => x.name === name);
    if (s && opts) { s.opts = Object.assign(s.opts || {}, opts); }
    if (s && opts && opts.vars) for (const [k, v] of Object.entries(opts.vars)) s.variable(k, v);
    if (s && opts && opts.lists) for (const [k, v] of Object.entries(opts.lists)) s.list(k, v);
    if (!s) {
      s = new Target(this, name, false, opts);
      if (opts && opts.vars) for (const [k, v] of Object.entries(opts.vars)) s.variable(k, v);
      if (opts && opts.lists) for (const [k, v] of Object.entries(opts.lists)) s.list(k, v);
      this.sprites.push(s);
    }
    return s;
  }
  id(prefix) { return (prefix || 'id') + (++this.nextId).toString(36) + crypto.createHash('md5').update(String(this.nextId)).digest('hex').slice(0, 6); }
  broadcastId(name) { return this.bcast[name] || (this.bcast[name] = this.id('bc')); }
  _lookup(target, name, kind) {
    const tbl = kind === 'var' ? 'varIds' : 'listIds';
    const src = kind === 'var' ? 'vars' : 'lists';
    if (!target.isStage && target[src][name] !== undefined) return target[tbl][name] || (target[tbl][name] = this.id(kind));
    const st = this.stage;
    if (st[src][name] === undefined) { // auto-declare globals for convenience
      if (kind === 'var') st.variable(name, 0); else st.list(name, []);
    }
    return st[tbl][name] || (st[tbl][name] = this.id(kind));
  }

  /* compile one target's scripts */
  _compileTarget(t) {
    const blocks = {};
    const self = this;
    function put(id, blk) { blocks[id] = blk; return id; }

    // returns input array for a value of given kind
    function inputFor(kind, val, ownerId) {
      if (kind === 's') {
        if (!val || !val.length) return null;
        const first = compileStack(val, ownerId);
        return [2, first];
      }
      if (kind === 'b') {
        if (val === undefined || val === null) return null;
        const id = compileBlock(val, ownerId, false);
        return [2, id];
      }
      if (kind === 'bc') {
        if (val && typeof val === 'object') {
          const id = compileBlock(val, ownerId, false);
          return [3, id, [11, 'message1', self.broadcastId('message1')]];
        }
        return [1, [11, String(val), self.broadcastId(String(val))]];
      }
      if (typeof kind === 'object') { // menu
        const v = val === undefined ? kind.d : val;
        const sid = self.id('menu');
        if (v && typeof v === 'object') {
          const id = compileBlock(v, ownerId, false);
          put(sid, { opcode: kind.m, next: null, parent: ownerId, inputs: {}, fields: { [kind.f]: [kind.d, null] }, shadow: true, topLevel: false });
          return [3, id, sid];
        }
        put(sid, { opcode: kind.m, next: null, parent: ownerId, inputs: {}, fields: { [kind.f]: [String(v), null] }, shadow: true, topLevel: false });
        return [1, sid];
      }
      const pt = PRIM[kind];
      if (val === undefined || val === null) val = '';
      if (val && typeof val === 'object') {
        if (val.__var !== undefined) return [3, [12, val.__var, self._lookup(t, val.__var, 'var')], [pt, '']];
        if (val.__list !== undefined) return [3, [13, val.__list, self._lookup(t, val.__list, 'list')], [pt, '']];
        const id = compileBlock(val, ownerId, false);
        return [3, id, [pt, '']];
      }
      return [1, [pt, String(val)]];
    }

    function fieldFor(kind, val, opcode, name) {
      if (kind === 'Fvar') return [String(val), self._lookup(t, String(val), 'var')];
      if (kind === 'Flist') return [String(val), self._lookup(t, String(val), 'list')];
      if (kind === 'Fbc') return [String(val), self.broadcastId(String(val))];
      return [String(val), null];
    }

    function compileBlock(node, parentId, topLevel, prevId) {
      if (node === null || typeof node !== 'object') throw new Error('Invalid block node: ' + JSON.stringify(node));
      if (node.__var !== undefined || node.__list !== undefined) {
        // variable reporter used as a stack/boolean slot: emit real block
        const id = self.id('b');
        const isVar = node.__var !== undefined;
        const nm = isVar ? node.__var : node.__list;
        put(id, { opcode: isVar ? 'data_variable' : 'data_listcontents', next: null, parent: parentId, inputs: {},
          fields: { [isVar ? 'VARIABLE' : 'LIST']: [nm, self._lookup(t, nm, isVar ? 'var' : 'list')] }, shadow: false, topLevel: false });
        return id;
      }
      if (node.__call) return compileCall(node, parentId, topLevel, prevId);
      if (!node.__b) throw new Error('Unknown node ' + JSON.stringify(node));
      const spec = SPEC[node.op];
      if (!spec) throw new Error('No spec for ' + node.op);
      const id = self.id('b');
      const blk = { opcode: node.op, next: null, parent: parentId || null, inputs: {}, fields: {}, shadow: false, topLevel: !!topLevel };
      put(id, blk);
      for (const [name, kind] of Object.entries(spec)) {
        const val = node.a[name];
        if (typeof kind === 'string' && kind[0] === 'F') {
          if (val === undefined) throw new Error(`${node.op}: missing field ${name}`);
          blk.fields[name] = fieldFor(kind, val, node.op, name);
        } else {
          const inp = inputFor(kind, val, id);
          if (inp) blk.inputs[name] = inp;
        }
      }
      if (node.op === 'control_stop') {
        const opt = String(node.a.STOP_OPTION);
        blk.mutation = { tagName: 'mutation', children: [], hasnext: String(opt === 'other scripts in sprite') };
      }
      if (node.op.startsWith('argument_reporter')) blk.shadow = false;
      return id;
    }

    function protoInfo(proccode) {
      const types = (proccode.match(/%[sb]/g) || []);
      return types;
    }
    function compileDefine(node, topLevel, x, y) {
      const types = protoInfo(node.proccode);
      if (types.length !== node.argNames.length) throw new Error('define: argument count mismatch for ' + node.proccode);
      const argIds = self._procs[t.name][node.proccode].argIds;
      const defId = self.id('def'), protoId = self.id('proto');
      const mutation = { tagName: 'mutation', children: [], proccode: node.proccode, argumentids: JSON.stringify(argIds),
        argumentnames: JSON.stringify(node.argNames), argumentdefaults: JSON.stringify(types.map((x) => (x === '%b' ? 'false' : ''))), warp: String(node.warp) };
      const proto = { opcode: 'procedures_prototype', next: null, parent: defId, inputs: {}, fields: {}, shadow: true, topLevel: false, mutation };
      put(protoId, proto);
      node.argNames.forEach((an, i) => {
        const rid = self.id('argrep');
        put(rid, { opcode: types[i] === '%b' ? 'argument_reporter_boolean' : 'argument_reporter_string_number', next: null, parent: protoId,
          inputs: {}, fields: { VALUE: [an, null] }, shadow: true, topLevel: false });
        proto.inputs[argIds[i]] = [1, rid];
      });
      put(defId, { opcode: 'procedures_definition', next: null, parent: null, inputs: { custom_block: [1, protoId] }, fields: {}, shadow: false, topLevel: true, x, y });
      if (node.body.length) {
        const first = compileStack(node.body, defId);
        blocks[defId].next = first;
      }
      return defId;
    }
    function compileCall(node, parentId, topLevel) {
      const info = self._procs && self._procs[t.name] && self._procs[t.name][node.proccode];
      if (!info) throw new Error('call to undefined custom block: ' + node.proccode + ' (define it before the call in sprite ' + t.name + ')');
      const id = self.id('call');
      const blk = { opcode: 'procedures_call', next: null, parent: parentId || null, inputs: {}, fields: {}, shadow: false, topLevel: !!topLevel,
        mutation: { tagName: 'mutation', children: [], proccode: node.proccode, argumentids: JSON.stringify(info.argIds), warp: String(info.warp) } };
      put(id, blk);
      info.argIds.forEach((aid, i) => {
        const v = node.args[i];
        const inp = info.types[i] === '%b' ? inputFor('b', v, id) : inputFor('t', v, id);
        if (inp) blk.inputs[aid] = inp;
      });
      return id;
    }

    function compileStack(stack, parentId) {
      let prev = null, first = null;
      for (const node of stack) {
        const id = compileBlock(node, prev === null ? parentId : prev, false);
        if (prev === null) first = id; else blocks[prev].next = id;
        blocks[id].parent = prev === null ? parentId : prev;
        prev = id;
      }
      return first;
    }

    // define scripts first so calls can resolve (order independent)
    const defs = t.scripts.filter((s) => s[0] && s[0].__def);
    const rest = t.scripts.filter((s) => !(s[0] && s[0].__def));
    let row = 0;
    for (const s of defs) compileDefine(s[0], true, 20, 20 + 320 * row++);
    for (const s of rest) {
      const hatNode = s[0];
      const x = 420, y = 20 + 320 * row++;
      const rootId = compileBlock(hatNode, null, true);
      blocks[rootId].x = x; blocks[rootId].y = y; blocks[rootId].parent = null;
      let prev = rootId;
      for (const node of s.slice(1)) {
        const id = compileBlock(node, prev, false);
        blocks[prev].next = id;
        prev = id;
      }
    }
    return blocks;
  }

  toJSON() {
    this._procs = {};
    // pre-register custom block signatures so bodies/calls can reference each other
    for (const t of [this.stage].concat(this.sprites)) {
      for (const s of t.scripts) if (s[0] && s[0].__def) {
        const d = s[0];
        const types = d.proccode.match(/%[sb]/g) || [];
        (this._procs[t.name] = this._procs[t.name] || {})[d.proccode] = { argIds: d.argNames.map(() => this.id('arg')), types, warp: d.warp, pre: true };
      }
    }
    const targets = [];
    const mk = (t, layer) => {
      const blocks = this._compileTarget(t);
      const variables = {}; for (const [n, v] of Object.entries(t.vars)) variables[this._lookupOwn(t, n, 'var')] = [n, v];
      const lists = {}; for (const [n, v] of Object.entries(t.lists)) lists[this._lookupOwn(t, n, 'list')] = [n, v];
      const isStage = t.isStage;
      const a = svgAsset(isStage ? 'backdrop' : 'sprite');
      const names = (t.opts && t.opts.costumes) || [isStage ? 'backdrop1' : 'costume1'];
      const costumes = names.map((name) => ({ name, bitmapResolution: 1, dataFormat: 'svg', assetId: a.md5, md5ext: a.md5ext, rotationCenterX: a.cx, rotationCenterY: a.cy }));
      const base = { isStage, name: t.name, variables, lists, broadcasts: {}, blocks, comments: {}, currentCostume: 0, costumes, sounds: [], volume: 100, layerOrder: layer };
      if (isStage) return Object.assign(base, { tempo: 60, videoTransparency: 50, videoState: 'on', textToSpeechLanguage: null });
      const o = t.opts || {};
      return Object.assign(base, { visible: o.visible !== false, x: o.x || 0, y: o.y || 0, size: o.size || 100, direction: o.direction === undefined ? 90 : o.direction, draggable: false, rotationStyle: 'all around' });
    };
    const spriteJson = this.sprites.map((s, i) => mk(s, i + 1));
    targets.push(mk(this.stage, 0));
    const bc = {}; for (const [n, id] of Object.entries(this.bcast)) bc[id] = n;
    targets[0].broadcasts = bc;
    const exts = new Set();
    const all = targets.concat(spriteJson);
    for (const t of all) for (const b of Object.values(t.blocks)) if (b.opcode.startsWith('pen_')) exts.add('pen');
    return { targets: all, monitors: [], extensions: [...exts], meta: { semver: '3.0.0', vm: '0.2.0', agent: 'sb3build' } };
  }
  _lookupOwn(t, name, kind) { return this._lookup(t, name, kind); }

  assets() {
    return [svgAsset('backdrop'), svgAsset('sprite')];
  }
  toBuffer(projectJson) {
    const json = Buffer.from(JSON.stringify(projectJson || this.toJSON()), 'utf8');
    const files = [{ name: 'project.json', data: json }];
    const seen = new Set();
    for (const a of this.assets()) if (!seen.has(a.md5ext)) { seen.add(a.md5ext); files.push({ name: a.md5ext, data: a.data }); }
    return zip(files);
  }
  save(path) { fs.writeFileSync(path, this.toBuffer()); return path; }
}

/* ---------- minimal zip writer (deflate via zlib) ---------- */
const CRC_TABLE = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(buf) { let c = 0xFFFFFFFF; for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function zip(files) {
  const parts = [], central = []; let offset = 0;
  for (const f of files) {
    const name = Buffer.from(f.name, 'utf8'), data = f.data, comp = zlib.deflateRawSync(data), crc = crc32(data);
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(0x0800, 6); lh.writeUInt16LE(8, 8);
    lh.writeUInt16LE(0, 10); lh.writeUInt16LE(0x21, 12); lh.writeUInt32LE(crc, 14); lh.writeUInt32LE(comp.length, 18);
    lh.writeUInt32LE(data.length, 22); lh.writeUInt16LE(name.length, 26); lh.writeUInt16LE(0, 28);
    parts.push(lh, name, comp);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(0x0800, 8); ch.writeUInt16LE(8, 10);
    ch.writeUInt16LE(0, 12); ch.writeUInt16LE(0x21, 14); ch.writeUInt32LE(crc, 16); ch.writeUInt32LE(comp.length, 20);
    ch.writeUInt32LE(data.length, 24); ch.writeUInt16LE(name.length, 28); ch.writeUInt32LE(offset, 42);
    central.push(ch, name);
    offset += 30 + name.length + comp.length;
  }
  const cd = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat(parts.concat([cd, end]));
}

S.project = (opts) => new Project(opts);
S.zip = zip;
S.SPEC = SPEC;
module.exports = S;

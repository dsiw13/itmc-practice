/**
 * ITMC.scratchJudge - evaluates a pupil's Scratch 3 project (.sb3) against contest-style test cases.
 *
 * Runs the project in a HEADLESS scratch-vm (no renderer/audio), driving the VM manually with a virtual
 * clock (independent of real timers), so `wait`/`say for secs` are instant, runs are deterministic and
 * infinite loops end at a virtual-time budget. Project content is only ever executed by the Scratch VM
 * (never eval'd); extensions other than "pen" are refused, so the VM cannot load code or touch the network.
 *
 * Browser:  <script src="vendor/scratch-vm.js"></script> <script src="js/scratch/judge.js"></script>
 * Node   :  const judge = require('./judge.js')   (needs `scratch-vm` resolvable, or judge.setVM(VM))
 *
 *   const r = await ITMC.scratchJudge.evaluate(arrayBuffer, question, { maxWallMs: 3000 });
 *   // r = { score, total, passed, cases:[{id,name,hidden,pass,points,maxPoints,got,expected,message,timedOut,observed}],
 *   //       static:[{name,pass,points,message}], stats, error }
 * See QUESTION_FORMAT.md for the question / test-case DSL.
 */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(root, true);
  } else {
    root.ITMC = root.ITMC || {};
    root.ITMC.scratchJudge = factory(root, false);
  }
})(typeof self !== 'undefined' ? self : (typeof globalThis !== 'undefined' ? globalThis : this), function (root, isNode) {
  'use strict';

  var MAX_FILE_BYTES = 5 * 1024 * 1024;
  var FRAME_MS = 1000 / 30;           // virtual ms per VM frame
  var PASSES_PER_FRAME = 250;         // sequencer passes per frame (stands in for the real 75% work-time rule)
  var DEFAULT_STEPS_MS = 10000;       // default virtual-time budget per case
  var DEFAULT_WALL_MS = 2500;         // hard real-time guard per case
  var DEFAULT_TOTAL_WALL_MS = 12000;  // hard real-time guard for the whole evaluation
  var MAX_STACK_DEPTH = 4000;         // runaway recursion guard (thread stack frames)
  var ALLOWED_EXTENSIONS = { pen: true };

  var CHECK_KINDS = ['say-last', 'say-any', 'say-all-in-order', 'say-count', 'var', 'list', 'sprite', 'backdrop', 'asked', 'broadcast', 'pen-segments'];
  var OPS = ['eq', 'num-eq', 'approx', 'contains', 'regex', 'lt', 'gt'];
  var STATIC_RULES = ['uses-opcode', 'min-opcode', 'max-opcode', 'no-opcode', 'defines-custom-block', 'min-scripts', 'max-scripts', 'max-blocks'];
  var SPRITE_PROPS = ['x', 'y', 'direction', 'size', 'visible', 'costume', 'costumeIndex', 'rotationStyle', 'clones'];

  var VM = null;
  function setVM(v) { VM = v; }
  function getVM() {
    if (VM) return VM;
    if (!isNode && root.VirtualMachine) return (VM = root.VirtualMachine);
    if (isNode) {
      var tries = ['scratch-vm'];
      if (process.env.SCRATCH_VM_DIR) tries.push(require('path').join(process.env.SCRATCH_VM_DIR, 'node_modules', 'scratch-vm'));
      for (var i = 0; i < tries.length; i++) {
        try { VM = require(tries[i]); return VM; } catch (e) { /* try next */ }
      }
    }
    throw new Error('scratch-vm is not loaded (include vendor/scratch-vm.js before judge.js)');
  }

  /* ------------------------------------------------------------------ question validation */
  function isObj(x) { return x && typeof x === 'object' && !Array.isArray(x); }
  function str(x) { return typeof x === 'string' && x.length > 0; }
  function num(x) { return typeof x === 'number' && isFinite(x); }

  function validateQuestion(q) {
    var errors = [], warnings = [];
    function err(m) { errors.push(m); }
    if (!isObj(q)) return { ok: false, errors: ['question must be an object'], warnings: warnings };
    ['id', 'title', 'statement'].forEach(function (k) { if (!str(q[k])) err('question.' + k + ' must be a non-empty string'); });
    if (q.vi !== undefined && typeof q.vi !== 'string') err('question.vi must be a string');
    if (q.samples !== undefined) {
      if (!Array.isArray(q.samples)) err('question.samples must be an array');
      else q.samples.forEach(function (s, i) {
        if (!isObj(s) || !Array.isArray(s.input) || typeof s.output !== 'string') err('samples[' + i + '] needs {input:[..], output:"..."}');
      });
    }
    if (!Array.isArray(q.tests) || q.tests.length === 0) err('question.tests must be a non-empty array');
    var ids = {}, total = 0;
    (q.tests || []).forEach(function (t, i) {
      var p = 'tests[' + i + ']';
      if (!isObj(t)) { err(p + ' must be an object'); return; }
      if (!str(t.id)) err(p + '.id must be a non-empty string'); else if (ids[t.id]) err(p + '.id "' + t.id + '" is duplicated'); else ids[t.id] = 1;
      if (!str(t.name)) err(p + '.name must be a non-empty string');
      if (t.hidden !== undefined && typeof t.hidden !== 'boolean') err(p + '.hidden must be boolean');
      if (!num(t.points) || t.points < 0) err(p + '.points must be a number >= 0'); else total += t.points;
      if (t.inputs !== undefined && (!Array.isArray(t.inputs) || t.inputs.some(function (x) { return typeof x !== 'string' && typeof x !== 'number'; }))) err(p + '.inputs must be an array of strings');
      if (t.steps !== undefined && (!num(t.steps) || t.steps <= 0 || t.steps > 120000)) err(p + '.steps must be a number in (0, 120000] (virtual ms)');
      if (t.allowTimeout !== undefined && typeof t.allowTimeout !== 'boolean') err(p + '.allowTimeout must be boolean');
      if (t.events !== undefined) {
        if (!Array.isArray(t.events)) err(p + '.events must be an array');
        else t.events.forEach(function (e, j) {
          var pe = p + '.events[' + j + ']';
          if (!isObj(e)) { err(pe + ' must be an object'); return; }
          if (!num(e.at) || e.at < 0) err(pe + '.at must be a number >= 0');
          if (['key', 'click', 'broadcast'].indexOf(e.type) < 0) err(pe + '.type must be key|click|broadcast');
          if (e.type === 'key' && !str(e.key)) err(pe + '.key is required for key events');
          if (e.type === 'broadcast' && !str(e.name)) err(pe + '.name is required for broadcast events');
        });
      }
      if (t.setup !== undefined && !isObj(t.setup)) err(p + '.setup must be an object');
      if (!Array.isArray(t.checks) || t.checks.length === 0) err(p + '.checks must be a non-empty array');
      (t.checks || []).forEach(function (c, j) { validateCheck(c, p + '.checks[' + j + ']', err); });
    });
    (q.static || []).forEach(function (s, i) {
      var p = 'static[' + i + ']';
      if (!isObj(s)) { err(p + ' must be an object'); return; }
      if (!str(s.name)) err(p + '.name must be a non-empty string');
      if (STATIC_RULES.indexOf(s.rule) < 0) err(p + '.rule must be one of ' + STATIC_RULES.join('|'));
      var needsOp = ['uses-opcode', 'min-opcode', 'max-opcode', 'no-opcode'].indexOf(s.rule) >= 0;
      if (needsOp && !(str(s.opcode) || (Array.isArray(s.opcode) && s.opcode.length && s.opcode.every(str)))) err(p + '.opcode is required (string or array of strings)');
      if (s.count !== undefined && (!num(s.count) || s.count < 0)) err(p + '.count must be a number >= 0');
      if (['min-scripts', 'max-scripts', 'max-blocks', 'max-opcode'].indexOf(s.rule) >= 0 && s.count === undefined) err(p + '.count is required for ' + s.rule);
      if (s.points !== undefined) { if (!num(s.points) || s.points < 0) err(p + '.points must be a number >= 0'); else total += s.points; }
      if (s.message !== undefined && typeof s.message !== 'string') err(p + '.message must be a string');
    });
    if (q.points !== undefined && num(q.points) && q.points !== total) warnings.push('question.points (' + q.points + ') differs from sum of test+static points (' + total + '); the sum is used');
    if (q.solutionSteps !== undefined && !(Array.isArray(q.solutionSteps) && q.solutionSteps.every(function (x) { return typeof x === 'string'; }))) err('question.solutionSteps must be an array of strings');
    return { ok: errors.length === 0, errors: errors, warnings: warnings, total: total };
  }

  function validateCheck(c, p, err) {
    if (!isObj(c)) { err(p + ' must be an object'); return; }
    if (CHECK_KINDS.indexOf(c.kind) < 0) { err(p + '.kind must be one of ' + CHECK_KINDS.join('|')); return; }
    if (c.op !== undefined && OPS.indexOf(c.op) < 0) err(p + '.op must be one of ' + OPS.join('|'));
    if (c.value === undefined) err(p + '.value is required');
    if (c.target !== undefined && typeof c.target !== 'string') err(p + '.target must be a string');
    if ((c.kind === 'var' || c.kind === 'list') && !str(c.name)) err(p + '.name (variable/list name) is required');
    if (c.kind === 'sprite' && SPRITE_PROPS.indexOf(c.name) < 0) err(p + '.name must be a sprite property: ' + SPRITE_PROPS.join('|'));
    if (c.kind === 'say-all-in-order' && !Array.isArray(c.value)) err(p + '.value must be an array of expected messages');
    if (c.kind === 'list' && c.prop !== 'length' && !Array.isArray(c.value) && ['eq', 'num-eq', 'approx', undefined].indexOf(c.op) >= 0 && c.op !== 'contains') err(p + '.value must be an array (or use prop:"length" / op:"contains")');
    if (c.op === 'regex') { try { new RegExp(String(c.value), c.flags || ''); } catch (e) { err(p + '.value is not a valid regular expression'); } }
    if (c.tolerance !== undefined && !num(c.tolerance)) err(p + '.tolerance must be a number');
  }

  function totalPoints(q) {
    var t = 0;
    (q.tests || []).forEach(function (x) { t += num(x.points) ? x.points : 0; });
    (q.static || []).forEach(function (x) { t += num(x.points) ? x.points : 0; });
    return t;
  }

  /* ------------------------------------------------------------------ comparison helpers */
  function fmt(v) {
    if (v === null || v === undefined) return 'nothing';
    if (Array.isArray(v)) return '[' + v.map(function (x) { return JSON.stringify(String(x)); }).join(', ') + ']';
    if (typeof v === 'boolean') return String(v);
    if (typeof v === 'number') return String(Math.round(v * 1e6) / 1e6);
    return '"' + String(v) + '"';
  }
  var OP_WORDS = { 'eq': 'be exactly', 'num-eq': 'equal (as a number)', 'approx': 'be approximately', 'contains': 'contain', 'regex': 'match the pattern', 'lt': 'be less than', 'gt': 'be greater than' };
  function toNum(x) {
    if (typeof x === 'boolean') return x ? 1 : 0;
    if (x === null || x === undefined) return NaN;
    var s = String(x).trim();
    if (s === '') return NaN;
    return Number(s);
  }
  function cmp(op, got, want, chk) {
    op = op || 'eq';
    if (got === null || got === undefined) return false;
    var ci = chk && chk.ignoreCase;
    switch (op) {
      case 'eq': {
        var a = String(got).trim(), b = String(want).trim();
        return ci ? a.toLowerCase() === b.toLowerCase() : a === b;
      }
      case 'num-eq': { var x = toNum(got), y = toNum(want); return !isNaN(x) && !isNaN(y) && Math.abs(x - y) <= (chk && chk.tolerance !== undefined ? chk.tolerance : 1e-6); }
      case 'approx': { var x2 = toNum(got), y2 = toNum(want); return !isNaN(x2) && !isNaN(y2) && Math.abs(x2 - y2) <= (chk && chk.tolerance !== undefined ? chk.tolerance : 0.01); }
      case 'contains': { var s1 = String(got), s2 = String(want); return ci ? s1.toLowerCase().indexOf(s2.toLowerCase()) >= 0 : s1.indexOf(s2) >= 0; }
      case 'regex': { try { return new RegExp(String(want), (chk && chk.flags) || '').test(String(got)); } catch (e) { return false; } }
      case 'lt': { var x3 = toNum(got), y3 = toNum(want); return !isNaN(x3) && !isNaN(y3) && x3 < y3; }
      case 'gt': { var x4 = toNum(got), y4 = toNum(want); return !isNaN(x4) && !isNaN(y4) && x4 > y4; }
    }
    return false;
  }
  function opText(chk) { return OP_WORDS[chk.op || 'eq'] + (chk.op === 'approx' ? ' (+/- ' + (chk.tolerance !== undefined ? chk.tolerance : 0.01) + ')' : ''); }
  function who(target) { return !target || target === 'any' ? 'any sprite' : (target === 'Stage' ? 'the Stage' : target); }

  /* ------------------------------------------------------------------ static analysis */
  var SHADOW_ONLY = { procedures_prototype: 1 };
  function analyze(json) {
    var stats = { total: { opcodes: {}, blocks: 0, scripts: 0 }, byTarget: {} };
    (json.targets || []).forEach(function (t) {
      var ts = { opcodes: {}, blocks: 0, scripts: 0 };
      var blocks = t.blocks || {};
      Object.keys(blocks).forEach(function (id) {
        var b = blocks[id];
        if (Array.isArray(b)) { // compact top-level variable/list reporter
          var op = b[0] === 12 ? 'data_variable' : (b[0] === 13 ? 'data_listcontents' : null);
          if (op) { ts.opcodes[op] = (ts.opcodes[op] || 0) + 1; }
          return;
        }
        if (!b || b.shadow || SHADOW_ONLY[b.opcode]) return;
        ts.opcodes[b.opcode] = (ts.opcodes[b.opcode] || 0) + 1;
        ts.blocks++;
        if (b.topLevel) ts.scripts++;
        Object.keys(b.inputs || {}).forEach(function (k) {
          var inp = b.inputs[k];
          [inp[1], inp[2]].forEach(function (p) {
            if (Array.isArray(p) && (p[0] === 12 || p[0] === 13)) {
              var o = p[0] === 12 ? 'data_variable' : 'data_listcontents';
              ts.opcodes[o] = (ts.opcodes[o] || 0) + 1;
            }
          });
        });
      });
      stats.byTarget[t.name] = ts;
      Object.keys(ts.opcodes).forEach(function (o) { stats.total.opcodes[o] = (stats.total.opcodes[o] || 0) + ts.opcodes[o]; });
      stats.total.blocks += ts.blocks; stats.total.scripts += ts.scripts;
    });
    return stats;
  }
  function countOpcode(stats, opcode, target) {
    var ops = Array.isArray(opcode) ? opcode : [opcode];
    var src = !target || target === 'any' ? [stats.total] : (stats.byTarget[target] ? [stats.byTarget[target]] : []);
    var n = 0;
    src.forEach(function (s) { ops.forEach(function (o) { n += s.opcodes[o] || 0; }); });
    return n;
  }
  function evalStatic(rule, stats) {
    var pts = num(rule.points) ? rule.points : 0;
    var res = { name: rule.name, rule: rule.rule, pass: false, points: 0, maxPoints: pts, message: '' };
    var opName = Array.isArray(rule.opcode) ? rule.opcode.join(' / ') : rule.opcode;
    var n, ok, def;
    switch (rule.rule) {
      case 'uses-opcode': case 'min-opcode':
        n = countOpcode(stats, rule.opcode, rule.target); ok = n >= (rule.count === undefined ? 1 : rule.count);
        def = 'Your project should use the block "' + opName + '"' + (rule.count > 1 ? ' at least ' + rule.count + ' times' : '') + ' (found ' + n + ').'; break;
      case 'max-opcode':
        n = countOpcode(stats, rule.opcode, rule.target); ok = n <= rule.count;
        def = 'Your project uses the block "' + opName + '" ' + n + ' time(s) but at most ' + rule.count + ' are allowed.'; break;
      case 'no-opcode':
        n = countOpcode(stats, rule.opcode, rule.target); ok = n === 0;
        def = 'Your project must not use the block "' + opName + '" (found ' + n + ').'; break;
      case 'defines-custom-block':
        n = countOpcode(stats, 'procedures_definition', rule.target); ok = n >= (rule.count === undefined ? 1 : rule.count);
        def = 'Your project should define a custom block ("My Blocks") (found ' + n + ').'; break;
      case 'min-scripts': n = stats.total.scripts; ok = n >= rule.count; def = 'Your project has ' + n + ' script(s) but needs at least ' + rule.count + '.'; break;
      case 'max-scripts': n = stats.total.scripts; ok = n <= rule.count; def = 'Your project has ' + n + ' script(s) but at most ' + rule.count + ' are allowed.'; break;
      case 'max-blocks': n = stats.total.blocks; ok = n <= rule.count; def = 'Your project uses ' + n + ' blocks but at most ' + rule.count + ' are allowed.'; break;
      default: ok = false; def = 'Unknown rule.';
    }
    res.pass = ok; res.points = ok ? pts : 0; res.found = n;
    res.message = ok ? 'OK' : (rule.message || def);
    return res;
  }

  /* ------------------------------------------------------------------ VM loading / running */
  function toBytes(buf) {
    if (buf instanceof ArrayBuffer) return new Uint8Array(buf);
    if (ArrayBuffer.isView(buf)) return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
    return null;
  }

  function silence() { // mute console chatter from scratch-vm (missing assets / translations / dispatch warnings)
    var keep = {}, names = ['log', 'warn', 'error', 'info', 'debug'];
    names.forEach(function (n) { keep[n] = console[n]; console[n] = function () {}; });
    return function restore() { names.forEach(function (n) { console[n] = keep[n]; }); };
  }
  function quiet(fn) {
    var restore = silence(), p;
    try { p = fn(); } catch (e) { restore(); throw e; }
    return Promise.resolve(p).then(function (v) { restore(); return v; }, function (e) { restore(); throw e; });
  }

  function newVM() {
    var Ctor = getVM();
    var restore = silence(), vm;
    try { vm = new Ctor(); } finally { restore(); }
    // Only the built-in "pen" extension may load; never any URL (no network, no workers, no foreign code).
    var em = vm.extensionManager;
    var origLoad = em.loadExtensionURL.bind(em);
    em.loadExtensionURL = function (idOrUrl) {
      if (ALLOWED_EXTENSIONS[idOrUrl] === true) return origLoad(idOrUrl);
      return Promise.reject(new Error('this project uses the extension "' + String(idOrUrl).slice(0, 60) + '", which is not supported by the checker'));
    };
    return vm;
  }

  function loadVM(bytes) {
    var vm = newVM();
    return quiet(function () { return vm.loadProject(bytes.slice()); }).then(function () { return vm; });
  }

  var realNow = (function () {
    if (typeof performance !== 'undefined' && performance.now) return function () { return performance.now(); };
    var d = Date.now.bind(Date); return d;
  })();

  function keyToEventKey(k) {
    var m = { 'space': ' ', 'up arrow': 'ArrowUp', 'down arrow': 'ArrowDown', 'left arrow': 'ArrowLeft', 'right arrow': 'ArrowRight', 'enter': 'Enter' };
    k = String(k);
    return m[k.toLowerCase()] || k;
  }

  function tick() { return Promise.resolve(); }

  function runCase(vm, test, opts) {
    var runtime = vm.runtime;
    var run = {
      said: [], asked: [], answers: [], broadcasts: [], penSegments: [], timedOut: false, exhausted: null,
      finished: false, vms: 0, error: null, vars: {}, lists: {}, sprites: {}, backdrop: null,
    };
    var inputs = (test.inputs || []).map(String);
    var inputIdx = 0, pending = 0, suppressSay = false, injecting = false;
    var events = (test.events || []).slice().sort(function (a, b) { return a.at - b.at; });
    var budget = test.steps || opts.maxVirtualMs || DEFAULT_STEPS_MS;
    var wallBudget = Math.max(50, Math.min(opts.maxWallMs || DEFAULT_WALL_MS, opts.__remainingWallMs || 1e9));

    // ---- deterministic stepping setup
    runtime.turboMode = true;
    runtime.currentStepTime = FRAME_MS;
    var passes = 0;
    runtime.sequencer.timer = { start: function () { passes = 0; }, timeElapsed: function () { return (passes++) * (0.75 * FRAME_MS / PASSES_PER_FRAME); }, time: function () { return 0; } };

    // ---- case set-up (variables / lists / sprite state)
    var setup = test.setup || {};
    Object.keys(setup.vars || {}).forEach(function (name) {
      runtime.targets.some(function (t) {
        var v = t.lookupVariableByNameAndType(name, '', true) || (t.isOriginal && t.variables && Object.keys(t.variables).map(function (k) { return t.variables[k]; }).filter(function (x) { return x.name === name && x.type === ''; })[0]);
        if (v) { v.value = setup.vars[name]; return true; }
        return false;
      });
    });
    Object.keys(setup.lists || {}).forEach(function (name) {
      runtime.targets.some(function (t) {
        var v = t.lookupVariableByNameAndType(name, 'list', true);
        if (v) { v.value = setup.lists[name].slice(); return true; }
        return false;
      });
    });
    Object.keys(setup.sprites || {}).forEach(function (name) {
      var t = runtime.targets.filter(function (x) { return x.isOriginal && x.getName() === name; })[0];
      if (!t) return;
      var s = setup.sprites[name];
      if (s.x !== undefined || s.y !== undefined) t.setXY(s.x !== undefined ? s.x : t.x, s.y !== undefined ? s.y : t.y, true);
      if (s.direction !== undefined) t.setDirection(s.direction);
      if (s.size !== undefined) t.setSize(s.size);
      if (s.visible !== undefined) t.setVisible(!!s.visible);
    });

    // ---- observers
    runtime.on('SAY', function (target, type, text) {
      if (suppressSay) return;
      var t = text === undefined || text === null ? '' : String(text);
      if (t === '') return;
      run.said.push({ target: target.isStage ? 'Stage' : target.getName(), kind: type === 'think' ? 'think' : 'say', text: t });
    });
    runtime.on('PROJECT_STOP_ALL', function () { pending = 0; });

    var origAsk = runtime._primitives.sensing_askandwait;
    runtime._primitives.sensing_askandwait = function (args, util) {
      run.asked.push({ target: util.target.isStage ? 'Stage' : util.target.getName(), text: String(args.QUESTION) });
      pending++;
      suppressSay = true;
      try { return origAsk.call(this, args, util); } finally { suppressSay = false; }
    };
    // say/think "for secs" use a real setTimeout in scratch-vm; re-implement them on the virtual stack timer
    ['say', 'think'].forEach(function (kind) {
      var forName = 'looks_' + kind + 'forsecs', plain = runtime._primitives['looks_' + kind];
      runtime._primitives[forName] = function (args, util) {
        if (util.stackTimerNeedsInit()) {
          plain.call(this, args, util);
          util.startStackTimer(1000 * (Number(args.SECS) || 0));
          util.yield();
        } else if (!util.stackTimerFinished()) {
          util.yield();
        } else {
          runtime.emit('SAY', util.target, kind, '');
        }
      };
    });
    var origStartHats = runtime.startHats;
    runtime.startHats = function (opcode, fields) {
      if (opcode === 'event_whenbroadcastreceived' && !injecting && fields && fields.BROADCAST_OPTION !== undefined) {
        var sender = runtime.sequencer && runtime.sequencer.activeThread && runtime.sequencer.activeThread.target;
        run.broadcasts.push({ name: String(fields.BROADCAST_OPTION), sender: sender ? (sender.isStage ? 'Stage' : sender.getName()) : null });
      }
      return origStartHats.apply(runtime, arguments);
    };
    // pen: count line segments drawn by sprites whose pen is down (no renderer needed)
    var penKey = 'Scratch.pen';
    function onMoved(target, ox, oy) {
      var st = target.getCustomState && target.getCustomState(penKey);
      if (st && st.penDown && (Math.abs(target.x - ox) > 1e-9 || Math.abs(target.y - oy) > 1e-9)) {
        var a = st.penAttributes || {};
        run.penSegments.push({ target: target.isStage ? 'Stage' : target.getName(), x1: ox, y1: oy, x2: target.x, y2: target.y, color: a.color4f ? a.color4f.slice(0, 3).map(function (c) { return Math.round(c * 255); }) : null, size: a.diameter });
      }
    }
    function hookTarget(t) {
      if (!t || !t.addListener || t.__judgeHook) return;
      t.__judgeHook = true;
      t.addListener('TARGET_MOVED', onMoved);
      // scratch-vm only stores sprite size when a renderer is attached; emulate it (clamped like Scratch, roughly 5%..540%)
      t.setSize = function (size) { if (this.isStage) return; this.size = Math.min(540, Math.max(5, Number(size) || 0)); this.runtime.requestTargetsUpdate(this); };
    }
    runtime.targets.forEach(hookTarget);
    runtime.on('targetWasCreated', hookTarget);

    // ---- virtual clock
    var realDateNow = Date.now;
    var vnow = 1700000000000, t0 = vnow, frameIdx = 0;
    function clockOn() { Date.now = function () { vnow += 0.05; return vnow; }; }
    function clockOff() { Date.now = realDateNow; }

    var wallStart = realNow();
    function elapsed() { return vnow - t0; }

    function fireDue() {
      while (events.length && events[0].at <= elapsed()) {
        var e = events.shift();
        injecting = true;
        try {
          if (e.type === 'key') {
            var k = keyToEventKey(e.key);
            vm.postIOData('keyboard', { key: k, isDown: true });
            var release = elapsed() + (e.duration || 100);
            events.push({ at: release, type: '_keyup', key: k }); events.sort(function (a, b) { return a.at - b.at; });
          } else if (e.type === '_keyup') {
            vm.postIOData('keyboard', { key: e.key, isDown: false });
          } else if (e.type === 'click') {
            var tgt = runtime.targets.filter(function (x) { return x.isOriginal && !x.isStage && (!e.target || x.getName() === e.target); })[0];
            if (e.target === 'Stage') tgt = runtime.getTargetForStage();
            if (tgt) origStartHats.call(runtime, 'event_whenthisspriteclicked', null, tgt);
          } else if (e.type === 'broadcast') {
            origStartHats.call(runtime, 'event_whenbroadcastreceived', { BROADCAST_OPTION: String(e.name) });
          }
        } finally { injecting = false; }
      }
    }

    function answerPending() {
      while (pending > 0 && inputIdx < inputs.length) {
        var a = inputs[inputIdx++];
        run.answers.push(a);
        pending--;
        suppressSay = true;
        try { runtime.emit('ANSWER', a); } finally { suppressSay = false; }
      }
    }

    function collect() {
      runtime.targets.forEach(function (t) {
        if (!t.isOriginal) return;
        var name = t.isStage ? 'Stage' : t.getName();
        var vs = {}, ls = {};
        Object.keys(t.variables).forEach(function (id) {
          var v = t.variables[id];
          if (v.type === 'list') ls[v.name] = (v.value || []).map(function (x) { return x; });
          else if (v.type === '' || v.type === undefined) vs[v.name] = v.value;
        });
        run.vars[name] = vs; run.lists[name] = ls;
        if (t.isStage) {
          var cs = t.getCostumes(); run.backdrop = cs[t.currentCostume] ? cs[t.currentCostume].name : null;
        } else {
          var cos = t.getCostumes();
          run.sprites[name] = { x: t.x, y: t.y, direction: t.direction, size: t.size, visible: t.visible,
            costume: cos[t.currentCostume] ? cos[t.currentCostume].name : null, costumeIndex: t.currentCostume + 1, rotationStyle: t.rotationStyle,
            clones: runtime.targets.filter(function (x) { return !x.isOriginal && x.sprite === t.sprite; }).length };
        }
      });
    }

    return new Promise(function (resolve) {
      var done = false;
      function finish() { if (done) return; done = true; clockOff(); try { collect(); } catch (e) { run.error = String(e && e.message || e); } resolve(run); }
      function frame() {
        // synchronous burst of frames; microtask boundaries between frames resolve ask/answer promises
        try {
          clockOn();
          vnow = Math.max(vnow, t0 + frameIdx * FRAME_MS);
          fireDue();
          runtime._step();
          clockOff();
        } catch (e) {
          clockOff(); run.error = 'The Scratch engine reported an error: ' + String(e && e.message || e).slice(0, 200); return finish();
        }
        frameIdx++;
        return tick().then(tick).then(tick).then(function () {
          answerPending();
          if (pending > 0 && inputIdx >= inputs.length) { run.exhausted = run.asked[run.asked.length - 1]; return finish(); }
          if (runtime.threads.length === 0 && pending === 0 && events.length === 0) { run.finished = true; return finish(); }
          if (runtime.threads.some(function (t) { return t.stack.length > MAX_STACK_DEPTH; })) {
            run.timedOut = true; run.timeoutKind = 'recursion'; return finish();
          }
          if (elapsed() >= budget || realNow() - wallStart > wallBudget) {
            run.timedOut = true; run.timeoutKind = elapsed() >= budget ? 'virtual' : 'wall'; return finish();
          }
          return frame();
        });
      }
      try {
        clockOn();
        vnow = t0;
        vm.greenFlag();
        clockOff();
      } catch (e) { clockOff(); run.error = 'The Scratch engine reported an error: ' + String(e && e.message || e).slice(0, 200); return finish(); }
      frame().then(null, function (e) { run.error = String(e && e.message || e); finish(); });
    }).then(function (r) {
      runtime.startHats = origStartHats;
      r.virtualMs = Math.round(elapsed());
      try { vm.quit && vm.quit(); } catch (e) { /* ignore */ }
      return r;
    });
  }

  /* ------------------------------------------------------------------ checks */
  function pickTargets(run, target, kind) {
    if (!target || target === 'any') return null;
    return target;
  }
  function saidBy(run, chk) {
    return run.said.filter(function (s) {
      return (!chk.target || chk.target === 'any' || s.target === chk.target) && (!chk.bubble || s.kind === chk.bubble);
    });
  }
  function findVar(table, chk) {
    var tn = chk.target;
    if (tn && tn !== 'any') {
      var t = table[tn];
      return t && Object.prototype.hasOwnProperty.call(t, chk.name) ? { found: true, value: t[chk.name] } : { found: false };
    }
    var order = ['Stage'].concat(Object.keys(table).filter(function (k) { return k !== 'Stage'; }));
    for (var i = 0; i < order.length; i++) {
      var tt = table[order[i]];
      if (tt && Object.prototype.hasOwnProperty.call(tt, chk.name)) return { found: true, value: tt[chk.name] };
    }
    return { found: false };
  }

  function evalCheck(chk, run) {
    var op = chk.op || 'eq';
    var r = { pass: false, got: null, expected: opText(chk) + ' ' + fmt(chk.value), message: '' };
    var list, gotVal;
    switch (chk.kind) {
      case 'say-last': {
        list = saidBy(run, chk);
        gotVal = list.length ? list[list.length - 1].text : null;
        r.got = fmt(gotVal);
        r.pass = cmp(op, gotVal, chk.value, chk);
        r.message = gotVal === null
          ? 'Expected the last message said by ' + who(chk.target) + ' to ' + opText(chk) + ' ' + fmt(chk.value) + ', but nothing was said.'
          : 'Expected the last message said by ' + who(chk.target) + ' to ' + opText(chk) + ' ' + fmt(chk.value) + ', but it was ' + fmt(gotVal) + '.';
        break;
      }
      case 'say-any': {
        list = saidBy(run, chk);
        r.pass = list.some(function (s) { return cmp(op, s.text, chk.value, chk); });
        r.got = list.length ? fmt(list.map(function (s) { return s.text; })) : 'nothing said';
        r.message = 'Expected ' + who(chk.target) + ' to say something that ' + (op === 'eq' ? 'is exactly' : opText(chk).replace(/^be /, 'is ')) + ' ' + fmt(chk.value) + ', but it said ' + r.got + '.';
        break;
      }
      case 'say-all-in-order': {
        list = saidBy(run, chk); var pos = 0, missing = null;
        for (var i = 0; i < chk.value.length; i++) {
          var found = false;
          while (pos < list.length) { if (cmp(op, list[pos++].text, chk.value[i], chk)) { found = true; break; } }
          if (!found) { missing = chk.value[i]; break; }
        }
        r.pass = missing === null;
        r.expected = 'said in this order: ' + fmt(chk.value);
        r.got = list.length ? fmt(list.map(function (s) { return s.text; })) : 'nothing said';
        r.message = 'Expected ' + who(chk.target) + ' to say, in order, ' + fmt(chk.value) + ', but it said ' + r.got + (missing !== null ? ' (could not find ' + fmt(missing) + ' in the right place)' : '') + '.';
        break;
      }
      case 'say-count': {
        gotVal = saidBy(run, chk).length;
        r.got = String(gotVal); r.pass = cmp(op === 'eq' ? 'num-eq' : op, gotVal, chk.value, chk);
        r.expected = 'number of messages ' + opText(chk) + ' ' + chk.value;
        r.message = 'Expected ' + who(chk.target) + ' to say ' + (op === 'lt' ? 'fewer than ' : op === 'gt' ? 'more than ' : '') + chk.value + ' message(s), but it said ' + gotVal + '.';
        break;
      }
      case 'var': {
        var fv = findVar(run.vars, chk);
        r.got = fv.found ? fmt(fv.value) : 'variable not found';
        r.pass = fv.found && cmp(op, fv.value, chk.value, chk);
        r.message = fv.found ? 'Expected variable "' + chk.name + '" to ' + opText(chk) + ' ' + fmt(chk.value) + ', but it was ' + fmt(fv.value) + '.'
          : 'The variable "' + chk.name + '" does not exist in your project (check the spelling).';
        break;
      }
      case 'list': {
        var fl = findVar(run.lists, chk);
        if (!fl.found) { r.got = 'list not found'; r.message = 'The list "' + chk.name + '" does not exist in your project (check the spelling).'; break; }
        var items = fl.value.map(String);
        if (chk.prop === 'length') {
          r.got = String(items.length); r.pass = cmp(op === 'eq' ? 'num-eq' : op, items.length, chk.value, chk);
          r.expected = 'length ' + opText(chk) + ' ' + chk.value;
          r.message = 'Expected list "' + chk.name + '" to have length ' + chk.value + ', but it has ' + items.length + ' item(s).';
        } else if (op === 'contains') {
          r.pass = items.some(function (x) { return cmp('eq', x, chk.value, chk); });
          r.got = fmt(items); r.expected = 'contains ' + fmt(chk.value);
          r.message = 'Expected list "' + chk.name + '" to contain ' + fmt(chk.value) + ', but it is ' + fmt(items) + '.';
        } else {
          var ok = items.length === chk.value.length;
          for (var j = 0; ok && j < items.length; j++) ok = cmp(op, items[j], chk.value[j], chk);
          r.pass = ok; r.got = fmt(items); r.expected = fmt(chk.value.map(String));
          r.message = 'Expected list "' + chk.name + '" to be ' + fmt(chk.value.map(String)) + ', but it is ' + fmt(items) + '.';
        }
        break;
      }
      case 'sprite': {
        var tn = chk.target && chk.target !== 'any' ? chk.target : Object.keys(run.sprites)[0];
        var sp = run.sprites[tn];
        if (!sp) { r.got = 'sprite not found'; r.message = 'Sprite "' + tn + '" was not found in your project.'; break; }
        gotVal = sp[chk.name];
        r.got = fmt(gotVal);
        var o2 = op === 'eq' && typeof gotVal === 'number' ? 'num-eq' : op;
        var want = chk.value;
        r.pass = typeof gotVal === 'boolean' ? String(gotVal) === String(want) : cmp(o2, gotVal, want, chk);
        r.message = 'Expected ' + tn + ' ' + (chk.name === 'costume' ? 'costume' : chk.name) + ' to ' + opText(chk) + ' ' + fmt(want) + ', but it was ' + fmt(gotVal) + '.';
        break;
      }
      case 'backdrop': {
        r.got = fmt(run.backdrop); r.pass = cmp(op, run.backdrop, chk.value, chk);
        r.message = 'Expected the backdrop to ' + opText(chk) + ' ' + fmt(chk.value) + ', but it was ' + fmt(run.backdrop) + '.';
        break;
      }
      case 'asked': {
        var texts = run.asked.map(function (a) { return a.text; });
        var picks = chk.index !== undefined ? (texts[chk.index] !== undefined ? [texts[chk.index]] : []) : texts;
        r.pass = picks.some(function (t) { return cmp(op, t, chk.value, chk); });
        r.got = texts.length ? fmt(texts) : 'no question asked';
        r.expected = 'asked a question that is ' + (op === 'eq' ? 'exactly ' : '') + fmt(chk.value);
        r.message = 'Expected the program to ask ' + fmt(chk.value) + (chk.index !== undefined ? ' (question #' + (chk.index + 1) + ')' : '') + ', but it asked ' + (texts.length ? fmt(texts) : 'nothing') + '.';
        break;
      }
      case 'broadcast': {
        var bs = run.broadcasts.filter(function (b) { return !chk.target || chk.target === 'any' || b.sender === chk.target; });
        var matches = bs.filter(function (b) { return cmp(op, b.name, chk.value, chk); });
        var need = chk.count === undefined ? 1 : chk.count;
        r.pass = chk.count === undefined ? matches.length >= 1 : matches.length === need;
        r.got = bs.length ? fmt(bs.map(function (b) { return b.name; })) : 'no broadcast sent';
        r.expected = 'broadcast ' + fmt(chk.value) + (chk.count !== undefined ? ' exactly ' + chk.count + ' time(s)' : '');
        r.message = 'Expected a broadcast of ' + fmt(chk.value) + (chk.count !== undefined ? ' exactly ' + chk.count + ' time(s)' : '') + ', but the broadcasts sent were: ' + r.got + '.';
        break;
      }
      case 'pen-segments': {
        var segs = run.penSegments.filter(function (s) { return !chk.target || chk.target === 'any' || s.target === chk.target; });
        gotVal = segs.length;
        r.got = String(gotVal); r.pass = cmp(op === 'eq' ? 'num-eq' : op, gotVal, chk.value, chk);
        r.expected = 'pen line segments ' + opText(chk) + ' ' + chk.value;
        r.message = 'Expected ' + chk.value + ' line segment(s) drawn with the pen, but ' + gotVal + ' were drawn.';
        break;
      }
    }
    return r;
  }

  function evalCase(test, run, hiddenIndex) {
    var res = {
      id: test.id, name: test.hidden ? 'Hidden test ' + hiddenIndex : test.name, hidden: !!test.hidden, pass: false, points: 0,
      maxPoints: test.points, got: null, expected: null, message: '', timedOut: !!run.timedOut,
    };
    var fails = [];
    if (run.error) fails.push(run.error);
    else if (run.exhausted) fails.push('The program asked more questions than expected. It asked ' + fmt(run.exhausted.text) + ' but there was no input left to answer it.');
    if (run.timedOut && !test.allowTimeout) {
      fails.push('The program did not finish in time (it ran for ' + (Math.round((test.steps || DEFAULT_STEPS_MS) / 100) / 10) + ' s of Scratch time' + (run.timeoutKind === 'wall' ? ', and it was too slow to check' : run.timeoutKind === 'recursion' ? ', and a custom block keeps calling itself without stopping' : '') + '). It may contain an endless loop, or it is waiting for something that never happens.');
    }
    var firstFail = null;
    if (!run.error) {
      test.checks.forEach(function (c) {
        var r = evalCheck(c, run);
        if (!r.pass) { fails.push(r.message); if (!firstFail) firstFail = r; }
      });
    }
    res.pass = fails.length === 0;
    res.points = res.pass ? test.points : 0;
    if (!test.hidden) {
      res.got = firstFail ? firstFail.got : null;
      res.expected = firstFail ? firstFail.expected : null;
      res.message = res.pass ? 'Passed.' : fails.join(' ');
      res.observed = { said: run.said.map(function (s) { return s.text; }), asked: run.asked.map(function (a) { return a.text; }), inputs: (test.inputs || []).map(String), virtualMs: run.virtualMs };
    } else {
      res.message = res.pass ? 'Hidden test passed.' : 'Hidden test not passed.';
    }
    return res;
  }

  /* ------------------------------------------------------------------ public evaluate */
  function evaluate(sb3, question, opts) {
    opts = opts || {};
    var out = { score: 0, total: 0, passed: false, cases: [], static: [], stats: null, error: null };
    var v = validateQuestion(question);
    if (!v.ok) { out.error = 'Invalid question definition: ' + v.errors.slice(0, 3).join('; '); return Promise.resolve(out); }
    out.total = totalPoints(question);
    var evalStart = realNow();
    var bytes = toBytes(sb3);
    if (!bytes || bytes.length === 0) { out.error = 'The file is empty or could not be read.'; return Promise.resolve(out); }
    if (bytes.length > MAX_FILE_BYTES) { out.error = 'The file is too big (' + (Math.round(bytes.length / 1024 / 102.4) / 10) + ' MB). The limit is 5 MB.'; return Promise.resolve(out); }
    if (bytes[0] !== 0x50 || bytes[1] !== 0x4B) { out.error = 'This does not look like a Scratch 3 project (.sb3). Save your project with File > Save to your computer.'; return Promise.resolve(out); }

    return loadVM(bytes).then(function (vm0) {
      var json;
      try { json = JSON.parse(vm0.toJSON()); } catch (e) { throw new Error('could not read the project data'); }
      try { vm0.quit && vm0.quit(); } catch (e) { /* ignore */ }
      out.stats = analyze(json);
      (question.static || []).forEach(function (rule) { out.static.push(evalStatic(rule, out.stats)); });

      var hiddenIdx = 0;
      var chain = Promise.resolve();
      question.tests.forEach(function (test) {
        chain = chain.then(function () {
          var hi = test.hidden ? ++hiddenIdx : 0;
          var remaining = (opts.maxTotalWallMs || DEFAULT_TOTAL_WALL_MS) - (realNow() - evalStart);
          if (remaining <= 0) {
            out.cases.push(evalCase(test, { error: 'The checker ran out of time on this project (it is too slow or too complicated to check).', said: [], asked: [], broadcasts: [], penSegments: [], vars: {}, lists: {}, sprites: {} }, hi));
            return;
          }
          var caseOpts = Object.assign({}, opts, { __remainingWallMs: remaining });
          return loadVM(bytes).then(function (vm) { return runCase(vm, test, caseOpts); }).then(function (run) {
            out.cases.push(evalCase(test, run, hi));
          }, function (e) {
            out.cases.push(evalCase(test, { error: 'Could not run the project: ' + String(e && e.message || e).slice(0, 160), said: [], asked: [], broadcasts: [], penSegments: [], vars: {}, lists: {}, sprites: {} }, hi));
          });
        });
      });
      return chain;
    }).then(function () {
      var s = 0;
      out.cases.forEach(function (c) { s += c.points; });
      out.static.forEach(function (c) { s += c.points; });
      out.score = s;
      out.passed = s === out.total && out.cases.every(function (c) { return c.pass; }) && out.static.every(function (c) { return c.pass; });
      return out;
    }, function (e) {
      out.error = 'Could not open the project: ' + String(e && e.message || e).slice(0, 200) + '. Make sure it is a valid .sb3 file saved from Scratch 3.';
      out.score = 0; out.passed = false;
      return out;
    });
  }

  return {
    evaluate: evaluate,
    validateQuestion: validateQuestion,
    analyze: analyze,
    setVM: setVM,
    CHECK_KINDS: CHECK_KINDS, OPS: OPS, STATIC_RULES: STATIC_RULES,
    MAX_FILE_BYTES: MAX_FILE_BYTES,
  };
});

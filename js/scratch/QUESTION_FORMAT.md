# Scratch question / test-case format

Used by `ITMC.scratchJudge.evaluate(sb3ArrayBuffer, question, opts)` and `ITMC.scratchJudge.validateQuestion(question)` (`js/scratch/judge.js`).
A question is plain JSON-able data (no functions). The judge runs the pupil's `.sb3` in a headless scratch-vm, once per test
(fresh project each time), clicks the green flag, answers every `ask and wait` from `inputs` (in order), runs on a **virtual clock**
(`wait 2` / `say for 2 secs` cost no real time; an endless loop stops at the budget) and then evaluates `checks`.

## Usage (browser)

```html
<script src="vendor/scratch-vm.js"></script>      <!-- global VirtualMachine -->
<script src="js/scratch/judge.js"></script>       <!-- ITMC.scratchJudge -->
<script>
  const file = input.files[0];                    // <input type="file" accept=".sb3">
  const result = await ITMC.scratchJudge.evaluate(await file.arrayBuffer(), question, {});
  // result = { score, total, passed, cases:[...], static:[...], stats, error }
</script>
```

`opts` (all optional): `maxVirtualMs` (default 10000, per-case Scratch-time budget), `maxWallMs` (default 2500, real-time guard per case),
`maxTotalWallMs` (default 12000, whole evaluation). Files over 5 MB, non-zip files, corrupt projects and projects using extensions other than
**pen** are rejected with a plain-English `result.error` (score 0, `cases` empty).

### Result shape

```js
{
  score: 80, total: 100, passed: false,          // passed = every case and every static rule passed
  cases: [{ id, name, hidden, pass, points /*earned*/, maxPoints, got, expected, message, timedOut,
            observed: { said:[..], asked:[..], inputs:[..], virtualMs } }],   // `observed` only for non-hidden cases
  static: [{ name, rule, pass, points, maxPoints, message, found }],
  stats:  { total:{opcodes:{..},blocks,scripts}, byTarget:{ Sprite1:{opcodes,blocks,scripts}, Stage:{..} } },
  error: null                                    // string when the file could not be checked
}
```
Hidden cases: `name` becomes "Hidden test 1", `got`/`expected` are `null`, `message` is "Hidden test passed." / "Hidden test not passed."
(pass/fail and points are still reported). A failed visible case has a plain-English `message`, e.g.
`Expected the last message said by Sprite1 to equal (as a number) 10, but it was "7".`

## Question

| field | type | notes |
|---|---|---|
| `id` | string | unique, required |
| `title` | string | required |
| `level`, `typeId` | any | free metadata for the site |
| `points` | number | informational; the real total is the sum of test + static points (a warning if different) |
| `statement` | string | English statement (required) |
| `vi` | string | Vietnamese statement |
| `samples` | `[{input:[..], output:'..'}]` | shown to the pupil |
| `tests` | array | see below (at least one) |
| `static` | array | project-structure rules, see below |
| `hint`, `solutionVi`, `solutionSteps` | string / string / string[] | display only. `solutionSteps` = the full answer as block lines |
| `referenceSb3` | string | e.g. `sb3/<id>.sb3`, display / download only |

## Test (`tests[]`)

| field | notes |
|---|---|
| `id`, `name` | required; ids unique |
| `hidden` | bool - detail of a failing hidden test is not revealed |
| `points` | number >= 0. A test is **all-or-nothing**: every check must pass to earn its points |
| `inputs` | answers given, in order, to `ask and wait` blocks (strings). If the program asks more questions than there are inputs, the case fails ("asked more questions than expected") |
| `steps` | Scratch-time budget in virtual ms (default 10000, max 120000) |
| `allowTimeout` | bool - for forever-loop / game projects: reaching the budget is **not** a failure by itself (checks still must pass). Default false: an unfinished program fails with "did not finish in time" |
| `events` | `[{at: ms, type:'key', key:'space'|'a'|'up arrow'.., duration?}, {at, type:'click', target?:'Sprite1'}, {at, type:'broadcast', name:'ping'}]` injected at virtual time `at` |
| `setup` | optional initial state: `{ vars:{n:5}, lists:{xs:['1','2']}, sprites:{Sprite1:{x,y,direction,size,visible}} }` applied before the green flag |
| `checks` | non-empty array of checks (below) |

## Checks (`checks[]`)

Common fields: `kind`, `target` (`'Sprite1'` | `'Stage'` | `'any'`, default any), `op`, `value`, `tolerance`, `ignoreCase`, `flags` (regex flags).

Operators `op` (default `eq`): `eq` (string equality after trimming) - `num-eq` (numbers equal, tolerance 1e-6) - `approx` (|a-b| <= `tolerance`, default 0.01) -
`contains` (substring) - `regex` (JavaScript RegExp source in `value`) - `lt` / `gt` (numeric).

| kind | meaning | extra fields |
|---|---|---|
| `say-last` | the **last** non-empty `say`/`think` bubble (by `target`) compares to `value` | `bubble:'say'|'think'` to restrict |
| `say-any` | any bubble compares to `value` | |
| `say-all-in-order` | `value` is an array; every item must match some bubble, in that order (other bubbles may be in between) | |
| `say-count` | number of non-empty bubbles; `value` is a number (`op` defaults to numeric equality) | |
| `var` | final value of variable `name` (Stage = global, Sprite = local; `any` looks at the Stage first) | `name` |
| `list` | final list `name`: `value` is an array compared item by item (`op` applies per item); `op:'contains'` + scalar `value`; or `prop:'length'` + number | `name`, `prop` |
| `sprite` | `name` is a property: `x y direction size visible costume costumeIndex rotationStyle clones` (`clones` = number of live clones) | `name` |
| `backdrop` | name of the current backdrop at the end | |
| `asked` | the prompt text(s) of `ask and wait`; passes if any (or the `index`-th, 0-based) prompt compares to `value` | `index` |
| `broadcast` | a broadcast message was sent (by any script, or only those of `target`); with `count` it must be sent exactly that many times | `count` |
| `pen-segments` | number of line segments drawn by pen-down sprites (movement while pen is down); `value` is a number | |

## Static rules (`static[]`)

`{ name, rule, opcode?, count?, target?, points?, message }` - evaluated on `project.json` (all sprites + Stage unless `target` is given).
`message` is the pupil-facing text shown when the rule fails. `points` (default 0) are added to the total only when the rule passes.

| rule | passes when |
|---|---|
| `uses-opcode` / `min-opcode` | opcode (string or array = any of) appears at least `count` (default 1) times |
| `max-opcode` | at most `count` times |
| `no-opcode` | never |
| `defines-custom-block` | at least `count` (default 1) `procedures_definition` |
| `min-scripts` / `max-scripts` / `max-blocks` | number of scripts (top-level stacks) / blocks vs `count` |

Common opcodes: `control_repeat`, `control_forever`, `control_if`, `control_if_else`, `control_repeat_until`, `control_wait`,
`data_setvariableto`, `data_changevariableby`, `data_variable` (a variable reporter), `data_addtolist`, `operator_add`...,
`sensing_askandwait`, `looks_say`, `motion_movesteps`, `motion_turnright`, `event_broadcast`, `procedures_call`, `control_create_clone_of`, `pen_penDown`.

## Scoring

`score` = points of passed tests + points of passed static rules; `total` = all points. A missing variable/list is reported as
"The variable "x" does not exist in your project (check the spelling)".

## Limitations of the headless judge

- No renderer: **no collision/edge detection** (`touching ...`, `if on edge, bounce` do nothing, sprites are not fenced to the stage), no colour sensing, no pen *colour/pixel* check (only segment counts), no sound/video/microphone, no mouse position.
- Sprite `size` is emulated (clamped 5%-540%). Pen segments are counted from movement while the pen is down (`pen-segments`).
- Extensions other than pen are refused. Cloud variables, monitors, `timer` are not meaningful (timer follows the virtual clock).
- Time is virtual: `wait`, `say for secs`, `glide` take no real time, but a project must finish inside the per-test budget.

## Building reference / test projects

`tools/sb3build.js` builds `.sb3` files from a compact block DSL (`S.whenFlag(), S.ask('?'), S.say(S.mul(S.answer(), 2))`), and
`tools/judge-test.js` is the test harness: `SCRATCH_VM_DIR=<dir with node_modules/scratch-vm> node tools/judge-test.js` (writes projects to `tools/out/`).

## Sample questions

These three are the questions used by `tools/judge-test.js` (also saved as `tools/out/questions.json`).

### scratch-double - Double the number

```json
{
  "id": "scratch-double",
  "title": "Double the number",
  "level": 1,
  "typeId": "scratch-io",
  "points": 100,
  "statement": "Ask the user \"Enter a number\". Then make the sprite say the number multiplied by 2.",
  "vi": "Hỏi người dùng \"Enter a number\". Sau đó cho nhân vật nói số đó nhân với 2.",
  "samples": [
    {
      "input": [
        "5"
      ],
      "output": "10"
    },
    {
      "input": [
        "-3"
      ],
      "output": "-6"
    }
  ],
  "tests": [
    {
      "id": "t1",
      "name": "Sample 1: 5",
      "hidden": false,
      "points": 20,
      "inputs": [
        "5"
      ],
      "checks": [
        {
          "kind": "asked",
          "index": 0,
          "op": "contains",
          "ignoreCase": true,
          "value": "enter a number"
        },
        {
          "kind": "say-last",
          "target": "Sprite1",
          "op": "num-eq",
          "value": 10
        }
      ]
    },
    {
      "id": "t2",
      "name": "Sample 2: -3",
      "hidden": false,
      "points": 20,
      "inputs": [
        "-3"
      ],
      "checks": [
        {
          "kind": "say-last",
          "target": "any",
          "op": "num-eq",
          "value": -6
        }
      ]
    },
    {
      "id": "t3",
      "name": "Zero",
      "hidden": false,
      "points": 20,
      "inputs": [
        "0"
      ],
      "checks": [
        {
          "kind": "say-last",
          "target": "any",
          "op": "eq",
          "value": "0"
        }
      ]
    },
    {
      "id": "t4",
      "name": "Decimal",
      "hidden": true,
      "points": 20,
      "inputs": [
        "12.5"
      ],
      "checks": [
        {
          "kind": "say-last",
          "target": "any",
          "op": "approx",
          "value": 25,
          "tolerance": 0.001
        }
      ]
    },
    {
      "id": "t5",
      "name": "Big",
      "hidden": true,
      "points": 20,
      "inputs": [
        "1000"
      ],
      "checks": [
        {
          "kind": "say-last",
          "target": "any",
          "op": "num-eq",
          "value": 2000
        }
      ]
    }
  ],
  "static": [],
  "hint": "Use \"ask and wait\", then \"say\" with the join/multiply operator and the \"answer\" block.",
  "solutionVi": "Dùng khối \"hỏi và đợi\", sau đó \"nói\" với kết quả (trả lời) × 2.",
  "solutionSteps": [
    "when green flag clicked",
    "ask [Enter a number] and wait",
    "say ((answer) * (2))"
  ],
  "referenceSb3": "sb3/scratch-double.sb3"
}
```

### scratch-sum-n - Sum from 1 to n

```json
{
  "id": "scratch-sum-n",
  "title": "Sum from 1 to n",
  "level": 2,
  "typeId": "scratch-io",
  "points": 100,
  "statement": "Ask \"n?\". Use a variable called total and a repeat loop to add 1+2+...+n. Make the sprite say total.",
  "vi": "Hỏi \"n?\". Dùng biến total và vòng lặp lặp lại để tính 1+2+...+n. Cho nhân vật nói total.",
  "samples": [
    {
      "input": [
        "5"
      ],
      "output": "15"
    }
  ],
  "tests": [
    {
      "id": "t1",
      "name": "n = 5",
      "hidden": false,
      "points": 20,
      "inputs": [
        "5"
      ],
      "checks": [
        {
          "kind": "say-last",
          "target": "any",
          "op": "num-eq",
          "value": 15
        },
        {
          "kind": "var",
          "target": "Stage",
          "name": "total",
          "op": "num-eq",
          "value": 15
        }
      ]
    },
    {
      "id": "t2",
      "name": "n = 1",
      "hidden": false,
      "points": 15,
      "inputs": [
        "1"
      ],
      "checks": [
        {
          "kind": "say-last",
          "target": "any",
          "op": "num-eq",
          "value": 1
        }
      ]
    },
    {
      "id": "t3",
      "name": "n = 10",
      "hidden": false,
      "points": 15,
      "inputs": [
        "10"
      ],
      "checks": [
        {
          "kind": "say-last",
          "target": "any",
          "op": "num-eq",
          "value": 55
        }
      ]
    },
    {
      "id": "t4",
      "name": "n = 100",
      "hidden": true,
      "points": 20,
      "inputs": [
        "100"
      ],
      "checks": [
        {
          "kind": "say-last",
          "target": "any",
          "op": "num-eq",
          "value": 5050
        }
      ]
    },
    {
      "id": "t5",
      "name": "n = 0",
      "hidden": true,
      "points": 10,
      "inputs": [
        "0"
      ],
      "checks": [
        {
          "kind": "say-last",
          "target": "any",
          "op": "num-eq",
          "value": 0
        }
      ]
    }
  ],
  "static": [
    {
      "name": "Uses a repeat loop",
      "rule": "uses-opcode",
      "opcode": "control_repeat",
      "points": 10,
      "message": "Use a \"repeat\" block to do the adding."
    },
    {
      "name": "Uses a variable",
      "rule": "uses-opcode",
      "opcode": "data_setvariableto",
      "points": 5,
      "message": "Use a variable (set total to 0 first)."
    },
    {
      "name": "No forever loop",
      "rule": "no-opcode",
      "opcode": "control_forever",
      "points": 5,
      "message": "Do not use \"forever\" - the program should finish."
    }
  ],
  "hint": "Make a variable i that goes up by 1 each time round the loop, and add i to total.",
  "solutionVi": "Đặt total = 0, i = 0. Lặp lại n lần: i tăng 1, total tăng i. Cuối cùng nói total.",
  "solutionSteps": [
    "when green flag clicked",
    "ask [n?] and wait",
    "set [total] to (0)",
    "set [i] to (0)",
    "repeat (answer)",
    "    change [i] by (1)",
    "    change [total] by (i)",
    "end",
    "say (total)"
  ],
  "referenceSb3": "sb3/scratch-sum-n.sb3"
}
```

### scratch-square - Draw a square

```json
{
  "id": "scratch-square",
  "title": "Draw a square",
  "level": 2,
  "typeId": "scratch-sprite",
  "points": 100,
  "statement": "Ask \"Side length?\". Put the sprite at (0,0) pointing right, put the pen down and draw a square of that side length using repeat 4, then stop back where it started.",
  "vi": "Hỏi \"Side length?\". Đặt nhân vật ở (0,0), hướng sang phải, hạ bút và vẽ hình vuông cạnh đó bằng lặp lại 4 lần, rồi trở về chỗ cũ.",
  "samples": [
    {
      "input": [
        "100"
      ],
      "output": "x=0, y=0, direction=90"
    }
  ],
  "tests": [
    {
      "id": "t1",
      "name": "Side 100",
      "hidden": false,
      "points": 30,
      "inputs": [
        "100"
      ],
      "checks": [
        {
          "kind": "sprite",
          "target": "Sprite1",
          "name": "x",
          "op": "num-eq",
          "value": 0
        },
        {
          "kind": "sprite",
          "target": "Sprite1",
          "name": "y",
          "op": "num-eq",
          "value": 0
        },
        {
          "kind": "sprite",
          "target": "Sprite1",
          "name": "direction",
          "op": "num-eq",
          "value": 90
        }
      ]
    },
    {
      "id": "t2",
      "name": "Pen draws 4 lines",
      "hidden": false,
      "points": 30,
      "inputs": [
        "60"
      ],
      "checks": [
        {
          "kind": "pen-segments",
          "target": "Sprite1",
          "op": "num-eq",
          "value": 4
        }
      ]
    },
    {
      "id": "t3",
      "name": "Side 50",
      "hidden": true,
      "points": 30,
      "inputs": [
        "50"
      ],
      "checks": [
        {
          "kind": "sprite",
          "target": "Sprite1",
          "name": "x",
          "op": "approx",
          "value": 0,
          "tolerance": 0.01
        },
        {
          "kind": "sprite",
          "target": "Sprite1",
          "name": "direction",
          "op": "num-eq",
          "value": 90
        },
        {
          "kind": "pen-segments",
          "target": "Sprite1",
          "op": "num-eq",
          "value": 4
        }
      ]
    }
  ],
  "static": [
    {
      "name": "Uses repeat",
      "rule": "uses-opcode",
      "opcode": "control_repeat",
      "points": 10,
      "message": "Use \"repeat 4\" instead of copying blocks."
    },
    {
      "name": "Turns the sprite",
      "rule": "uses-opcode",
      "opcode": [
        "motion_turnright",
        "motion_turnleft"
      ],
      "points": 0,
      "message": "Use a turn block."
    }
  ],
  "hint": "A square has 4 equal sides and 4 turns of 90 degrees.",
  "solutionVi": "Lặp lại 4 lần: di chuyển cạnh bước, quay phải 90 độ.",
  "solutionSteps": [
    "when green flag clicked",
    "ask [Side length?] and wait",
    "go to x: (0) y: (0)",
    "point in direction (90)",
    "pen down",
    "repeat (4)",
    "    move (answer) steps",
    "    turn right (90) degrees",
    "end",
    "pen up"
  ],
  "referenceSb3": "sb3/scratch-square.sb3"
}
```

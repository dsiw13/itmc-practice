/* Scratch contest simulator - question set A (Grade 4, easy to medium). Format: see js/scratch/QUESTION_FORMAT.md */
(function (g) {
  const ITMC = (g.ITMC = g.ITMC || {});
  ITMC.SCRATCH = ITMC.SCRATCH || {};

  /* ---- small helpers (the result is plain data) ---- */
  const X = (v) => ({ kind: 'sprite', target: 'Sprite1', name: 'x', op: 'approx', value: v, tolerance: 0.01 });
  const Y = (v) => ({ kind: 'sprite', target: 'Sprite1', name: 'y', op: 'approx', value: v, tolerance: 0.01 });
  const DIR = (v) => ({ kind: 'sprite', target: 'Sprite1', name: 'direction', op: 'approx', value: v, tolerance: 0.01 });
  const SIZE = (v) => ({ kind: 'sprite', target: 'Sprite1', name: 'size', op: 'approx', value: v, tolerance: 0.01 });
  const COSTUME = (v) => ({ kind: 'sprite', target: 'Sprite1', name: 'costume', op: 'eq', value: v });
  const BACKDROP = (v) => ({ kind: 'backdrop', op: 'eq', value: v });
  const LAST = (v, op) => ({ kind: 'say-last', target: 'Sprite1', op: op || 'eq', value: v });
  const ORDER = (arr) => ({ kind: 'say-all-in-order', target: 'Sprite1', op: 'eq', value: arr });
  const COUNT = (n) => ({ kind: 'say-count', target: 'Sprite1', op: 'num-eq', value: n });
  const VAR = (name, v) => ({ kind: 'var', target: 'any', name: name, op: 'num-eq', value: v });
  const ASKED = (v) => ({ kind: 'asked', index: 0, op: 'eq', value: v });
  const SEG = (n) => ({ kind: 'pen-segments', target: 'Sprite1', op: 'num-eq', value: n });
  const T = (id, name, points, checks, extra, hidden) => Object.assign({ id: id, name: name, hidden: !!hidden, points: points, checks: checks }, extra || {});
  const key = (k, at) => ({ at: at, type: 'key', key: k });
  const click = (at) => ({ at: at, type: 'click', target: 'Sprite1' });
  const seq = (k, n) => Array.from({ length: n }, (_, i) => key(k, 300 + 400 * i));
  const use = (name, opcode, points, message, count) => Object.assign({ name: name, rule: count > 1 ? 'min-opcode' : 'uses-opcode', opcode: opcode, points: points, message: message }, count > 1 ? { count: count } : {});

  ITMC.SCRATCH.QUESTIONS = (ITMC.SCRATCH.QUESTIONS || []).concat([
    /* ================================================================ a01 */
    {
      id: 'sc-a01', title: 'Climb the staircase', level: 'Easy', typeId: 'motion', points: 100,
      statement: 'When the green flag is clicked, make Sprite1 climb a staircase. First go to x: -60 y: -60. Then repeat 3 times: change x by 40, then change y by 40. At the end make Sprite1 say Top! (the stairs end at x: 60, y: 60).',
      vi: 'Khi bấm cờ xanh, cho Sprite1 leo cầu thang. Đầu tiên đi tới x: -60 y: -60. Sau đó lặp lại 3 lần: thay đổi x một lượng 40, rồi thay đổi y một lượng 40. Cuối cùng cho Sprite1 nói Top! (cầu thang kết thúc ở x: 60, y: 60).',
      samples: [{ input: [], output: 'x = 60, y = 60, Sprite1 says Top!' }],
      tests: [
        T('t1', 'Final x is 60', 20, [X(60)]),
        T('t2', 'Final y is 60', 20, [Y(60)]),
        T('t3', 'Says Top!', 15, [LAST('Top!')]),
        T('t4', 'Whole staircase', 25, [X(60), Y(60), DIR(90), LAST('Top!')], {}, true),
      ],
      static: [use('Uses repeat', 'control_repeat', 20, 'Use one "repeat 3" block instead of copying the blocks three times.')],
      hint: 'One step of the staircase is "change x by 40" followed by "change y by 40". Put these two blocks inside "repeat (3)".',
      solutionVi: 'Đặt vị trí đầu bằng "go to x: -60 y: -60". Một bậc thang gồm "change x by 40" và "change y by 40", lặp lại 3 lần nên x tăng 120 và y tăng 120: -60 + 120 = 60. Cuối cùng dùng "say Top!".',
      solutionSteps: ['when green flag clicked', 'go to x: (-60) y: (-60)', 'repeat (3)', '    change x by (40)', '    change y by (40)', 'end', 'say [Top!]'],
      referenceSb3: 'sb3/sc-a01.sb3',
    },
    /* ================================================================ a02 */
    {
      id: 'sc-a02', title: 'Four corners', level: 'Easy', typeId: 'coordinates-stage', points: 100,
      statement: 'When the green flag is clicked, Sprite1 visits the four corners of a rectangle, one after another. At each corner it says the corner number for 1 second. Corner 1: go to x: -120 y: 80 and say 1. Corner 2: go to x: 120 y: 80 and say 2. Corner 3: go to x: 120 y: -80 and say 3. Corner 4: go to x: -120 y: -80 and say 4. Use "say ... for 1 seconds".',
      vi: 'Khi bấm cờ xanh, Sprite1 đi lần lượt qua bốn góc của một hình chữ nhật. Ở mỗi góc, nhân vật nói số thứ tự của góc đó trong 1 giây. Góc 1: đi tới x: -120 y: 80 và nói 1. Góc 2: đi tới x: 120 y: 80 và nói 2. Góc 3: đi tới x: 120 y: -80 và nói 3. Góc 4: đi tới x: -120 y: -80 và nói 4. Dùng khối "say ... for 1 seconds".',
      samples: [{ input: [], output: 'Says 1, 2, 3, 4 in order; ends at x = -120, y = -80' }],
      tests: [
        T('t1', 'Says 1, 2, 3, 4 in order', 25, [ORDER(['1', '2', '3', '4'])]),
        T('t2', 'Ends at the last corner', 25, [X(-120), Y(-80)]),
        T('t3', 'Exactly four messages', 15, [COUNT(4)]),
        T('t4', 'Whole journey', 25, [ORDER(['1', '2', '3', '4']), X(-120), Y(-80), LAST('4')], {}, true),
      ],
      static: [use('Uses go to x y four times', 'motion_gotoxy', 10, 'Use the "go to x: y:" block once for every corner (4 times).', 4)],
      hint: 'Make four pairs of blocks: "go to x: ( ) y: ( )" then "say ( ) for (1) seconds". Check the signs of x and y for every corner.',
      solutionVi: 'Với mỗi góc, dùng một cặp khối: "go to x: y:" để đi tới góc, rồi "say số for 1 seconds" để nói số thứ tự. Làm lần lượt 4 góc theo đúng thứ tự. Nhân vật dừng ở góc cuối cùng x: -120, y: -80.',
      solutionSteps: ['when green flag clicked', 'go to x: (-120) y: (80)', 'say [1] for (1) seconds', 'go to x: (120) y: (80)', 'say [2] for (1) seconds', 'go to x: (120) y: (-80)', 'say [3] for (1) seconds', 'go to x: (-120) y: (-80)', 'say [4] for (1) seconds'],
      referenceSb3: 'sb3/sc-a02.sb3',
    },
    /* ================================================================ a03 */
    {
      id: 'sc-a03', title: 'Say and think', level: 'Easy', typeId: 'looks', points: 100,
      statement: 'When the green flag is clicked, Sprite1 does three things in order: (1) says Hello! for 2 seconds, (2) thinks Hmm... for 2 seconds, (3) says I am Sprite1 (a plain "say", it stays on the screen). Use "say ... for ... seconds", "think ... for ... seconds" and "say".',
      vi: 'Khi bấm cờ xanh, Sprite1 làm ba việc theo thứ tự: (1) nói Hello! trong 2 giây, (2) nghĩ Hmm... trong 2 giây, (3) nói I am Sprite1 (khối "say" thường, lời nói ở lại trên màn hình). Dùng các khối "say ... for ... seconds", "think ... for ... seconds" và "say".',
      samples: [{ input: [], output: 'Hello! -> Hmm... (thought) -> I am Sprite1' }],
      tests: [
        T('t1', 'Three messages in the right order', 25, [ORDER(['Hello!', 'Hmm...', 'I am Sprite1'])]),
        T('t2', 'Hmm... is a thought bubble', 20, [{ kind: 'say-any', target: 'Sprite1', bubble: 'think', op: 'eq', value: 'Hmm...' }]),
        T('t3', 'Final message', 20, [LAST('I am Sprite1')]),
        T('t4', 'Exactly three bubbles', 20, [COUNT(3), ORDER(['Hello!', 'Hmm...', 'I am Sprite1'])], {}, true),
      ],
      static: [
        use('Uses think for seconds', 'looks_thinkforsecs', 10, 'Use the "think ... for ... seconds" block for Hmm...'),
        use('Uses say for seconds', 'looks_sayforsecs', 5, 'Use the "say ... for ... seconds" block for Hello!'),
      ],
      hint: 'The Looks category has two kinds of bubbles: round "say" bubbles and cloud-shaped "think" bubbles. The first two messages have a time (for 2 seconds); the last one has not.',
      solutionVi: 'Dùng "say Hello! for 2 seconds", rồi "think Hmm... for 2 seconds" (bong bóng nghĩ), cuối cùng dùng "say I am Sprite1" không có thời gian để lời nói ở lại.',
      solutionSteps: ['when green flag clicked', 'say [Hello!] for (2) seconds', 'think [Hmm...] for (2) seconds', 'say [I am Sprite1]'],
      referenceSb3: 'sb3/sc-a03.sb3',
    },
    /* ================================================================ a04 */
    {
      id: 'sc-a04', title: 'Growing sprite', level: 'Medium', typeId: 'looks', points: 100,
      statement: 'When the green flag is clicked: set the size of Sprite1 to 50 %. Then ask "How many times?" and wait. Repeat (answer) times: change size by 20. At the end Sprite1 says Big! For example, the answer 3 gives the size 110 %.',
      vi: 'Khi bấm cờ xanh: đặt kích thước của Sprite1 là 50 %. Sau đó hỏi "How many times?" và đợi. Lặp lại (answer) lần: thay đổi kích thước một lượng 20. Cuối cùng Sprite1 nói Big! Ví dụ, trả lời 3 thì kích thước là 110 %.',
      samples: [{ input: ['3'], output: 'size = 110, says Big!' }, { input: ['0'], output: 'size = 50, says Big!' }],
      tests: [
        T('t1', 'Answer 3', 25, [ASKED('How many times?'), SIZE(110), LAST('Big!')], { inputs: ['3'] }),
        T('t2', 'Answer 1', 15, [SIZE(70)], { inputs: ['1'] }),
        T('t3', 'Answer 0', 15, [SIZE(50), LAST('Big!')], { inputs: ['0'] }),
        T('t4', 'Answer 5', 20, [SIZE(150)], { inputs: ['5'] }, true),
      ],
      static: [
        use('Uses repeat', 'control_repeat', 15, 'Use a "repeat" block so the sprite grows (answer) times.'),
        use('Uses change size by', 'looks_changesizeby', 10, 'Use the "change size by" block inside the loop.'),
      ],
      hint: 'First "set size to 50 %". The loop count is the "answer" block. Inside the loop, grow by 20 each time: 50 + 20 x answer.',
      solutionVi: 'Đặt kích thước ban đầu 50 %. Hỏi rồi lặp lại (answer) lần, mỗi lần "change size by 20". Kích thước cuối = 50 + 20 x answer. Ví dụ answer = 3 thì 50 + 60 = 110. Cuối cùng "say Big!".',
      solutionSteps: ['when green flag clicked', 'set size to (50) %', 'ask [How many times?] and wait', 'repeat (answer)', '    change size by (20)', 'end', 'say [Big!]'],
      referenceSb3: 'sb3/sc-a04.sb3',
    },
    /* ================================================================ a05 */
    {
      id: 'sc-a05', title: 'Day and night', level: 'Medium', typeId: 'sprites-costumes-backdrops', points: 100,
      statement: 'Sprite1 (the cat) has costume1 and costume2. Add a second backdrop to the Stage and name it night (the first backdrop is backdrop1). When the green flag is clicked: switch to costume1 and switch the backdrop to backdrop1. When the n key is pressed: switch to costume2, switch the backdrop to night and make Sprite1 say Good night! When the d key is pressed: switch to costume1, switch the backdrop to backdrop1 and make Sprite1 say Good morning!',
      vi: 'Sprite1 (chú mèo) có costume1 và costume2. Hãy thêm phông nền thứ hai cho Stage và đặt tên là night (phông nền đầu tiên là backdrop1). Khi bấm cờ xanh: đổi sang costume1 và đổi phông nền sang backdrop1. Khi nhấn phím n: đổi sang costume2, đổi phông nền sang night và cho Sprite1 nói Good night! Khi nhấn phím d: đổi sang costume1, đổi phông nền sang backdrop1 và cho Sprite1 nói Good morning!',
      samples: [{ input: [], output: 'Press n: backdrop night, costume2, says Good night!' }],
      tests: [
        T('t1', 'Start: day', 20, [BACKDROP('backdrop1'), COSTUME('costume1'), COUNT(0)]),
        T('t2', 'Press n', 20, [BACKDROP('night'), COSTUME('costume2'), LAST('Good night!')], { events: [key('n', 300)] }),
        T('t3', 'Press n, then d', 20, [BACKDROP('backdrop1'), COSTUME('costume1'), LAST('Good morning!')], { events: [key('n', 300), key('d', 800)] }),
        T('t4', 'Press n, d, n', 20, [BACKDROP('night'), COSTUME('costume2'), LAST('Good night!')], { events: [key('n', 300), key('d', 800), key('n', 1300)] }, true),
      ],
      static: [
        use('Two key scripts', 'event_whenkeypressed', 10, 'Use two "when key pressed" blocks: one for n and one for d.', 2),
        use('Switches the backdrop', 'looks_switchbackdropto', 10, 'Use "switch backdrop to" to change the Stage.'),
      ],
      hint: 'You need three scripts: green flag, key n and key d. Each key script has three blocks: switch costume, switch backdrop, say. Type the backdrop name night exactly.',
      solutionVi: 'Cần 3 chương trình: cờ xanh, phím n và phím d. Mỗi chương trình phím có 3 khối: "switch costume to", "switch backdrop to" và "say". Tên phông nền phải là night, viết đúng từng chữ.',
      solutionSteps: ['when green flag clicked', 'switch costume to [costume1]', 'switch backdrop to [backdrop1]', '', 'when [n] key pressed', 'switch costume to [costume2]', 'switch backdrop to [night]', 'say [Good night!]', '', 'when [d] key pressed', 'switch costume to [costume1]', 'switch backdrop to [backdrop1]', 'say [Good morning!]'],
      referenceSb3: 'sb3/sc-a05.sb3',
    },
    /* ================================================================ a06 */
    {
      id: 'sc-a06', title: 'Arrow keys', level: 'Easy', typeId: 'events', points: 100,
      statement: 'When the green flag is clicked, Sprite1 goes to x: 0 y: 0. Then the arrow keys move it by 10 steps on the stage: right arrow changes x by 10, left arrow changes x by -10, up arrow changes y by 10, down arrow changes y by -10. Use four "when key pressed" blocks (not "move steps").',
      vi: 'Khi bấm cờ xanh, Sprite1 đi tới x: 0 y: 0. Sau đó các phím mũi tên di chuyển nhân vật 10 đơn vị trên sân khấu: mũi tên phải đổi x một lượng 10, mũi tên trái đổi x một lượng -10, mũi tên lên đổi y một lượng 10, mũi tên xuống đổi y một lượng -10. Dùng bốn khối "when key pressed" (không dùng "move steps").',
      samples: [{ input: [], output: 'Press right arrow 3 times: x = 30, y = 0' }],
      tests: [
        T('t1', 'Right arrow 3 times', 20, [X(30), Y(0)], { events: seq('right arrow', 3) }),
        T('t2', 'Up arrow 2 times', 20, [X(0), Y(20)], { events: seq('up arrow', 2) }),
        T('t3', 'Left, left, down', 20, [X(-20), Y(-10)], { events: [key('left arrow', 300), key('left arrow', 700), key('down arrow', 1100)] }),
        T('t4', 'Mixed keys', 20, [X(10), Y(0)], { events: [key('right arrow', 300), key('up arrow', 700), key('right arrow', 1100), key('down arrow', 1500), key('left arrow', 1900)] }, true),
      ],
      static: [use('Four key scripts', 'event_whenkeypressed', 20, 'Use four "when key pressed" blocks, one for each arrow.', 4)],
      hint: 'Each arrow needs its own hat block. Left and down use a negative number: change x by (-10), change y by (-10).',
      solutionVi: 'Mỗi phím mũi tên cần một khối mũ "when key pressed" riêng. Phải và trái dùng "change x by" (10 và -10), lên và xuống dùng "change y by" (10 và -10). Số âm nghĩa là đi sang trái hoặc đi xuống.',
      solutionSteps: ['when green flag clicked', 'go to x: (0) y: (0)', '', 'when [right arrow] key pressed', 'change x by (10)', '', 'when [left arrow] key pressed', 'change x by (-10)', '', 'when [up arrow] key pressed', 'change y by (10)', '', 'when [down arrow] key pressed', 'change y by (-10)'],
      referenceSb3: 'sb3/sc-a06.sb3',
    },
    /* ================================================================ a07 */
    {
      id: 'sc-a07', title: 'Click counter', level: 'Easy', typeId: 'events', points: 100,
      statement: 'Make a variable called score (for all sprites). When the green flag is clicked: set score to 0 and make Sprite1 say Click me! When Sprite1 is clicked: change score by 1 and make Sprite1 say the value of score.',
      vi: 'Tạo biến tên là score (cho mọi nhân vật). Khi bấm cờ xanh: đặt score bằng 0 và cho Sprite1 nói Click me! Khi bấm vào Sprite1: tăng score thêm 1 và cho Sprite1 nói giá trị của score.',
      samples: [{ input: [], output: 'After 3 clicks: score = 3 and Sprite1 says 3' }],
      tests: [
        T('t1', 'No click yet', 15, [LAST('Click me!'), VAR('score', 0)]),
        T('t2', 'One click', 20, [VAR('score', 1), LAST('1')], { events: [click(300)] }),
        T('t3', 'Three clicks', 20, [VAR('score', 3), LAST('3')], { events: [click(300), click(600), click(900)] }),
        T('t4', 'Five clicks', 20, [VAR('score', 5), LAST('5')], { events: [click(300), click(600), click(900), click(1200), click(1500)] }, true),
        T('t5', 'Score restarts from 0', 15, [VAR('score', 2), LAST('2')], { setup: { vars: { score: 9 } }, events: [click(300), click(600)] }, true),
      ],
      static: [use('Uses "when this sprite clicked"', 'event_whenthisspriteclicked', 10, 'Use the "when this sprite clicked" hat block.')],
      hint: 'Two scripts: one starts with "when green flag clicked" (set score to 0, say Click me!), the other with "when this sprite clicked" (change score by 1, say score).',
      solutionVi: 'Hai chương trình riêng. Chương trình cờ xanh đặt score = 0 và nói Click me!. Chương trình "when this sprite clicked" tăng score thêm 1 rồi nói (score). Nhớ đặt lại score = 0 khi bắt đầu để lần chơi sau không cộng tiếp.',
      solutionSteps: ['when green flag clicked', 'set [score] to (0)', 'say [Click me!]', '', 'when this sprite clicked', 'change [score] by (1)', 'say (score)'],
      referenceSb3: 'sb3/sc-a07.sb3',
    },
    /* ================================================================ a08 */
    {
      id: 'sc-a08', title: 'Score by twos', level: 'Medium', typeId: 'loop', points: 100,
      statement: 'Make a variable called score. When the green flag is clicked: ask "How many times?" and wait, set score to 0, then repeat (answer) times: change score by 2. At the end Sprite1 says the value of score. For example, the answer 5 gives 10.',
      vi: 'Tạo biến tên là score. Khi bấm cờ xanh: hỏi "How many times?" và đợi, đặt score bằng 0, rồi lặp lại (answer) lần: tăng score thêm 2. Cuối cùng Sprite1 nói giá trị của score. Ví dụ, trả lời 5 thì được 10.',
      samples: [{ input: ['5'], output: '10' }, { input: ['3'], output: '6' }],
      tests: [
        T('t1', 'Answer 5', 20, [ASKED('How many times?'), VAR('score', 10), LAST('10', 'num-eq')], { inputs: ['5'] }),
        T('t2', 'Answer 3', 15, [VAR('score', 6), LAST('6', 'num-eq')], { inputs: ['3'] }),
        T('t3', 'Answer 1', 15, [VAR('score', 2), LAST('2', 'num-eq')], { inputs: ['1'] }),
        T('t4', 'Answer 0', 15, [VAR('score', 0), LAST('0', 'num-eq')], { inputs: ['0'] }, true),
        T('t5', 'Score starts from 0', 15, [VAR('score', 8), LAST('8', 'num-eq')], { inputs: ['4'], setup: { vars: { score: 50 } } }, true),
      ],
      static: [
        use('Uses repeat', 'control_repeat', 10, 'Use a "repeat" block, the number of repeats is the answer.'),
        use('Uses change by', 'data_changevariableby', 10, 'Use "change score by" inside the loop.'),
      ],
      hint: 'Put the "answer" block into the hole of "repeat". Use "set score to 0" before the loop so the old value does not stay.',
      solutionVi: 'Đặt score = 0 trước vòng lặp. Dùng "repeat (answer)" và bên trong "change score by 2". Sau vòng lặp, nói (score). Với answer = 5 vòng lặp chạy 5 lần: 5 x 2 = 10.',
      solutionSteps: ['when green flag clicked', 'ask [How many times?] and wait', 'set [score] to (0)', 'repeat (answer)', '    change [score] by (2)', 'end', 'say (score)'],
      referenceSb3: 'sb3/sc-a08.sb3',
    },
    /* ================================================================ a09 */
    {
      id: 'sc-a09', title: 'Rocket countdown', level: 'Medium', typeId: 'loop', points: 100,
      statement: 'Make a variable called count. When the green flag is clicked: ask "Start from?" and wait, set count to the answer. Then use "repeat until (count = 0)": say count for 1 seconds, then change count by -1. After the loop Sprite1 says Blast off! For the answer 3, Sprite1 says 3, 2, 1 and then Blast off!',
      vi: 'Tạo biến tên là count. Khi bấm cờ xanh: hỏi "Start from?" và đợi, đặt count bằng câu trả lời (answer). Sau đó dùng "repeat until (count = 0)": nói count trong 1 giây, rồi tăng count thêm -1. Sau vòng lặp, Sprite1 nói Blast off! Với câu trả lời 3, Sprite1 nói 3, 2, 1 rồi nói Blast off!',
      samples: [{ input: ['3'], output: '3, 2, 1, Blast off!' }, { input: ['1'], output: '1, Blast off!' }],
      tests: [
        T('t1', 'Start from 3', 20, [ASKED('Start from?'), ORDER(['3', '2', '1', 'Blast off!']), COUNT(4), VAR('count', 0)], { inputs: ['3'], steps: 20000 }),
        T('t2', 'Start from 5', 20, [ORDER(['5', '4', '3', '2', '1', 'Blast off!']), COUNT(6)], { inputs: ['5'], steps: 20000 }),
        T('t3', 'Start from 1', 15, [ORDER(['1', 'Blast off!']), COUNT(2)], { inputs: ['1'], steps: 20000 }),
        T('t4', 'Start from 0', 20, [COUNT(1), LAST('Blast off!')], { inputs: ['0'], steps: 20000 }, true),
      ],
      static: [
        use('Uses repeat until', 'control_repeat_until', 15, 'Use the "repeat until" block.'),
        use('Uses change by', 'data_changevariableby', 10, 'Use "change count by -1" inside the loop.'),
      ],
      hint: '"repeat until" stops when its condition becomes true, so use the condition (count = 0). Remember to count down inside the loop: change count by (-1).',
      solutionVi: 'Đặt count = answer. "repeat until (count = 0)" lặp cho đến khi count bằng 0. Trong vòng lặp: "say count for 1 seconds" rồi "change count by -1". Khi count = 0 vòng lặp dừng và nhân vật nói Blast off!',
      solutionSteps: ['when green flag clicked', 'ask [Start from?] and wait', 'set [count] to (answer)', 'repeat until <(count) = (0)>', '    say (count) for (1) seconds', '    change [count] by (-1)', 'end', 'say [Blast off!]'],
      referenceSb3: 'sb3/sc-a09.sb3',
    },
    /* ================================================================ a10 */
    {
      id: 'sc-a10', title: 'Robot walk', level: 'Easy', typeId: 'sequence', points: 100,
      statement: 'When the green flag is clicked, Sprite1 follows these steps in this exact order: go to x: 0 y: 0; point in direction 90; say Walk for 1 seconds; move 50 steps; say Turn for 1 seconds; turn right 90 degrees; move 50 steps; say Stop.',
      vi: 'Khi bấm cờ xanh, Sprite1 làm các bước sau theo đúng thứ tự: đi tới x: 0 y: 0; hướng 90; nói Walk trong 1 giây; di chuyển 50 bước; nói Turn trong 1 giây; quay phải 90 độ; di chuyển 50 bước; nói Stop.',
      samples: [{ input: [], output: 'Says Walk, Turn, Stop; ends at x = 50, y = -50, direction = 180' }],
      tests: [
        T('t1', 'Says Walk, Turn, Stop', 20, [ORDER(['Walk', 'Turn', 'Stop']), LAST('Stop')]),
        T('t2', 'Final position', 25, [X(50), Y(-50)]),
        T('t3', 'Final direction', 20, [DIR(180)]),
        T('t4', 'Whole walk', 25, [ORDER(['Walk', 'Turn', 'Stop']), X(50), Y(-50), DIR(180)], {}, true),
      ],
      static: [use('Uses turn right', 'motion_turnright', 10, 'Use the "turn right" block.')],
      hint: 'Follow the list from top to bottom. The sprite faces right (90). After "turn right 90" it faces down (180), so the second move goes down.',
      solutionVi: 'Làm đúng theo thứ tự từ trên xuống. Lúc đầu nhân vật hướng sang phải (90) và đi tới x: 50, y: 0. Sau "turn right 90 degrees" nhân vật hướng xuống (180), nên 50 bước tiếp theo đi xuống: x: 50, y: -50.',
      solutionSteps: ['when green flag clicked', 'go to x: (0) y: (0)', 'point in direction (90)', 'say [Walk] for (1) seconds', 'move (50) steps', 'say [Turn] for (1) seconds', 'turn right (90) degrees', 'move (50) steps', 'say [Stop]'],
      referenceSb3: 'sb3/sc-a10.sb3',
    },
    /* ================================================================ a11 */
    {
      id: 'sc-a11', title: 'Draw a triangle', level: 'Easy', typeId: 'pen', points: 100,
      statement: 'When the green flag is clicked, make Sprite1 draw an equilateral triangle with side 100. Go to x: -50 y: -30, point in direction 90, put the pen down, repeat 3 times: move 100 steps and turn right 120 degrees. Then put the pen up. Sprite1 ends where it started, facing right.',
      vi: 'Khi bấm cờ xanh, cho Sprite1 vẽ một tam giác đều có cạnh 100. Đi tới x: -50 y: -30, hướng 90, hạ bút xuống (pen down), lặp lại 3 lần: di chuyển 100 bước và quay phải 120 độ. Sau đó nhấc bút lên (pen up). Sprite1 dừng lại đúng chỗ xuất phát và hướng sang phải.',
      samples: [{ input: [], output: '3 pen lines; x = -50, y = -30, direction = 90' }],
      tests: [
        T('t1', 'Draws 3 lines', 25, [SEG(3)]),
        T('t2', 'Back at the start', 20, [X(-50), Y(-30)]),
        T('t3', 'Facing right again', 15, [DIR(90)]),
        T('t4', 'Whole triangle', 20, [SEG(3), X(-50), Y(-30), DIR(90)], {}, true),
      ],
      static: [
        use('Uses pen down', 'pen_penDown', 10, 'Use "pen down" (Pen extension) so the sprite draws.'),
        use('Uses repeat', 'control_repeat', 10, 'Use "repeat 3" instead of copying the blocks.'),
      ],
      hint: 'The 3 outside angles of a triangle add up to 360 degrees, so each turn is 360 / 3 = 120 degrees. Put the pen down AFTER going to the start point.',
      solutionVi: 'Tam giác đều có 3 cạnh bằng nhau, mỗi lần quay 360 : 3 = 120 độ. Đi tới điểm xuất phát rồi mới hạ bút, nếu hạ bút trước thì nhân vật vẽ thêm một nét thừa. Lặp lại 3 lần "move 100 steps" và "turn right 120 degrees".',
      solutionSteps: ['when green flag clicked', 'go to x: (-50) y: (-30)', 'point in direction (90)', 'pen down', 'repeat (3)', '    move (100) steps', '    turn right (120) degrees', 'end', 'pen up'],
      referenceSb3: 'sb3/sc-a11.sb3',
    },
    /* ================================================================ a12 */
    {
      id: 'sc-a12', title: 'Any polygon', level: 'Medium', typeId: 'pen', points: 100,
      statement: 'When the green flag is clicked: ask "How many sides?" and wait. Then make Sprite1 go to x: 0 y: 0, point in direction 90, put the pen down and draw a regular polygon with that many sides. Every side is 60 steps long. Use repeat (answer): move 60 steps, turn right (360 / answer) degrees. Then put the pen up. For example, the answer 6 draws a hexagon.',
      vi: 'Khi bấm cờ xanh: hỏi "How many sides?" và đợi. Sau đó cho Sprite1 đi tới x: 0 y: 0, hướng 90, hạ bút và vẽ một đa giác đều có số cạnh bằng câu trả lời. Mỗi cạnh dài 60 bước. Dùng repeat (answer): di chuyển 60 bước, quay phải (360 / answer) độ. Sau đó nhấc bút lên. Ví dụ, trả lời 6 thì vẽ hình lục giác.',
      samples: [{ input: ['6'], output: '6 pen lines; x = 0, y = 0, direction = 90' }, { input: ['4'], output: '4 pen lines; back at the start' }],
      tests: [
        T('t1', 'Triangle (3)', 20, [ASKED('How many sides?'), SEG(3), X(0), Y(0)], { inputs: ['3'] }),
        T('t2', 'Square (4)', 20, [SEG(4), X(0), Y(0)], { inputs: ['4'] }),
        T('t3', 'Hexagon (6)', 20, [SEG(6), X(0), Y(0), DIR(90)], { inputs: ['6'] }),
        T('t4', 'Pentagon (5)', 20, [SEG(5), X(0), Y(0), DIR(90)], { inputs: ['5'] }, true),
        T('t5', 'Nine sides', 10, [SEG(9), X(0), Y(0)], { inputs: ['9'] }, true),
      ],
      static: [
        use('Uses repeat', 'control_repeat', 5, 'Use a "repeat" block, the number of repeats is the answer.'),
        use('Divides 360 by the sides', 'operator_divide', 5, 'Use the "/" operator to work out the turning angle (360 / answer).'),
      ],
      hint: 'The turning angle of a regular polygon is 360 divided by the number of sides. Use the "/" block with 360 and the answer.',
      solutionVi: 'Đa giác đều n cạnh: lặp lại n lần, mỗi lần đi 60 bước rồi quay phải 360 : n độ. Dùng khối "/" với 360 và (answer). Sau n lần quay, tổng góc quay là 360 độ nên nhân vật về đúng chỗ xuất phát và hướng 90.',
      solutionSteps: ['when green flag clicked', 'ask [How many sides?] and wait', 'go to x: (0) y: (0)', 'point in direction (90)', 'pen down', 'repeat (answer)', '    move (60) steps', '    turn right ((360) / (answer)) degrees', 'end', 'pen up'],
      referenceSb3: 'sb3/sc-a12.sb3',
    },
  ]);
})(globalThis);

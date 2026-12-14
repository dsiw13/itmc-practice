/* Scratch contest questions - set B (Grade 4, Vietnam). Format: see js/scratch/QUESTION_FORMAT.md
   Reference projects: sb3/sc-b*.sb3 (built by tools/build-questions-b.js). */
(function (g) {
  const ITMC = (g.ITMC = g.ITMC || {});
  ITMC.SCRATCH = ITMC.SCRATCH || {};

  // ---- small helpers used only to keep the data short (the result is plain JSON-able data) ----
  const sayNum = (v) => ({ kind: 'say-last', target: 'Sprite1', op: 'num-eq', value: v });
  const sayTxt = (v) => ({ kind: 'say-last', target: 'Sprite1', op: 'eq', ignoreCase: true, value: v });
  const varNum = (n, v) => ({ kind: 'var', target: 'any', name: n, op: 'num-eq', value: v });
  const asked = (i, v) => ({ kind: 'asked', index: i, op: 'contains', ignoreCase: true, value: v });
  // T(id, name, points, inputs, checks, hidden)
  const T = (id, name, points, inputs, checks, hidden) => ({ id, name, hidden: !!hidden, points, inputs, checks });

  ITMC.SCRATCH.QUESTIONS = (ITMC.SCRATCH.QUESTIONS || []).concat([
    /* ------------------------------------------------------------------ 01 input + operators */
    {
      id: 'sc-b01', title: 'Area of a rectangle', level: 'Easy', typeId: 'input', points: 100,
      statement: 'Use Sprite1 (the cat). When the green flag is clicked, ask "Length?" and wait, then ask "Width?" and wait. Make Sprite1 say the area of the rectangle (length x width).',
      vi: 'Dùng nhân vật Sprite1 (chú mèo). Khi bấm cờ xanh, hỏi "Length?" rồi đợi, sau đó hỏi "Width?" rồi đợi. Cho Sprite1 nói diện tích hình chữ nhật (chiều dài x chiều rộng).',
      samples: [{ input: ['5', '3'], output: '15' }, { input: ['10', '10'], output: '100' }],
      tests: [
        T('t1', 'Sample: 5 and 3', 15, ['5', '3'], [asked(0, 'length'), asked(1, 'width'), sayNum(15)]),
        T('t2', 'Square: 10 and 10', 15, ['10', '10'], [sayNum(100)]),
        T('t3', 'Smallest: 1 and 1', 15, ['1', '1'], [sayNum(1)]),
        T('t4', 'Zero length', 10, ['0', '7'], [sayNum(0)]),
        T('t5', 'Decimal: 2.5 and 4', 10, ['2.5', '4'], [sayNum(10)]),
        T('t6', 'Bigger numbers', 15, ['12', '25'], [sayNum(300)], true),
        T('t7', 'Large square', 15, ['100', '100'], [sayNum(10000)], true),
      ],
      static: [{ name: 'Asks two questions', rule: 'min-opcode', opcode: 'sensing_askandwait', count: 2, points: 5, message: 'Use two "ask and wait" blocks: one for the length and one for the width.' }],
      hint: 'The answer block only remembers the LAST answer. Put the first answer into a variable before you ask the second question.',
      solutionVi: 'Hỏi chiều dài, lưu câu trả lời vào biến length. Hỏi chiều rộng, lưu vào biến width. Cho nhân vật nói length x width.',
      solutionSteps: ['when green flag clicked', 'ask [Length?] and wait', 'set [length] to (answer)', 'ask [Width?] and wait', 'set [width] to (answer)', 'say ((length) * (width))'],
      referenceSb3: 'sb3/sc-b01.sb3',
    },
    /* ------------------------------------------------------------------ 02 operators: mod */
    {
      id: 'sc-b02', title: 'The remainder', level: 'Easy', typeId: 'operators', points: 100,
      statement: 'Use Sprite1. When the green flag is clicked, ask "Number?" and wait, then ask "Divide by?" and wait. Make Sprite1 say the remainder when the first number is divided by the second number (use the "mod" block). Both numbers are whole numbers and the second one is never 0.',
      vi: 'Dùng Sprite1. Khi bấm cờ xanh, hỏi "Number?" rồi đợi, sau đó hỏi "Divide by?" rồi đợi. Cho Sprite1 nói số dư khi chia số thứ nhất cho số thứ hai (dùng khối "mod"). Cả hai số đều là số nguyên và số thứ hai không bao giờ bằng 0.',
      samples: [{ input: ['17', '5'], output: '2' }, { input: ['10', '2'], output: '0' }],
      tests: [
        T('t1', 'Sample: 17 and 5', 14, ['17', '5'], [asked(0, 'number'), asked(1, 'divide by'), sayNum(2)]),
        T('t2', 'Divides exactly: 10 and 2', 14, ['10', '2'], [sayNum(0)]),
        T('t3', 'Same numbers: 7 and 7', 14, ['7', '7'], [sayNum(0)]),
        T('t4', 'Smaller first: 3 and 10', 12, ['3', '10'], [sayNum(3)]),
        T('t5', 'Bigger: 100 and 7', 12, ['100', '7'], [sayNum(2)]),
        T('t6', 'Zero first', 12, ['0', '5'], [sayNum(0)], true),
        T('t7', '25 and 4', 12, ['25', '4'], [sayNum(1)], true),
      ],
      static: [{ name: 'Uses mod', rule: 'uses-opcode', opcode: 'operator_mod', points: 10, message: 'Use the "mod" block from Operators to get the remainder.' }],
      hint: 'a mod b gives the remainder of a divided by b. The ORDER matters: 17 mod 5 is 2 but 5 mod 17 is 5.',
      solutionVi: 'Lưu số thứ nhất vào biến n. Hỏi số thứ hai rồi cho nhân vật nói (n mod answer).',
      solutionSteps: ['when green flag clicked', 'ask [Number?] and wait', 'set [n] to (answer)', 'ask [Divide by?] and wait', 'say ((n) mod (answer))'],
      referenceSb3: 'sb3/sc-b02.sb3',
    },
    /* ------------------------------------------------------------------ 03 operators: length */
    {
      id: 'sc-b03', title: 'How long is the word?', level: 'Easy', typeId: 'operators', points: 100,
      statement: 'Use Sprite1. When the green flag is clicked, ask "Word?" and wait. Make Sprite1 say how many characters (letters, digits and spaces) the answer has.',
      vi: 'Dùng Sprite1. Khi bấm cờ xanh, hỏi "Word?" rồi đợi. Cho Sprite1 nói câu trả lời có bao nhiêu ký tự (chữ cái, chữ số và dấu cách).',
      samples: [{ input: ['cat'], output: '3' }, { input: ['ice cream'], output: '9' }],
      tests: [
        T('t1', 'Sample: cat', 14, ['cat'], [asked(0, 'word'), sayNum(3)]),
        T('t2', 'Long word: Scratch', 14, ['Scratch'], [sayNum(7)]),
        T('t3', 'One letter: a', 14, ['a'], [sayNum(1)]),
        T('t4', 'Space counts: ice cream', 12, ['ice cream'], [sayNum(9)]),
        T('t5', 'Digits: 123456', 12, ['123456'], [sayNum(6)]),
        T('t6', 'Very long word', 12, ['supercalifragilistic'], [sayNum(20)], true),
        T('t7', 'Three words', 12, ['hi there friend'], [sayNum(15)], true),
      ],
      static: [{ name: 'Uses length of', rule: 'uses-opcode', opcode: 'operator_length', points: 10, message: 'Use the "length of ( )" block from Operators.' }],
      hint: 'The block "length of (apple)" counts the characters. Put the answer block inside it.',
      solutionVi: 'Hỏi "Word?" rồi cho nhân vật nói (length of (answer)). Khối length of đếm cả dấu cách.',
      solutionSteps: ['when green flag clicked', 'ask [Word?] and wait', 'say (length of (answer))'],
      referenceSb3: 'sb3/sc-b03.sb3',
    },
    /* ------------------------------------------------------------------ 04 variables: score by loop */
    {
      id: 'sc-b04', title: 'Quiz score', level: 'Easy', typeId: 'variables', points: 100,
      statement: 'Use Sprite1 and a variable named score (for all sprites). When the green flag is clicked: ask "Correct answers?" and wait; set score to 0; then use a repeat loop so that score goes up by 10 for every correct answer; finally make Sprite1 say score.',
      vi: 'Dùng Sprite1 và biến tên score (cho tất cả nhân vật). Khi bấm cờ xanh: hỏi "Correct answers?" rồi đợi; đặt score bằng 0; dùng vòng lặp lặp lại để score tăng 10 cho mỗi câu đúng; cuối cùng cho Sprite1 nói score.',
      samples: [{ input: ['3'], output: '30' }, { input: ['0'], output: '0' }],
      tests: [
        T('t1', 'Sample: 3 correct', 14, ['3'], [asked(0, 'correct answers'), varNum('score', 30), sayNum(30)]),
        T('t2', 'No correct answers', 14, ['0'], [varNum('score', 0), sayNum(0)]),
        T('t3', 'One correct answer', 14, ['1'], [varNum('score', 10), sayNum(10)]),
        T('t4', 'Five correct answers', 12, ['5'], [varNum('score', 50), sayNum(50)]),
        T('t5', 'All ten correct', 12, ['10'], [varNum('score', 100), sayNum(100)]),
        T('t6', 'Seven correct', 12, ['7'], [varNum('score', 70), sayNum(70)], true),
        T('t7', 'Twenty correct', 12, ['20'], [varNum('score', 200), sayNum(200)], true),
      ],
      static: [{ name: 'Uses repeat', rule: 'uses-opcode', opcode: 'control_repeat', points: 10, message: 'Use a "repeat" block to add 10 each time.' }],
      hint: 'Start with "set score to 0" so an old score is never kept. Inside "repeat (answer)", use "change score by 10".',
      solutionVi: 'Đặt score = 0. Lặp lại (answer) lần: thay đổi score một lượng 10. Cuối cùng nói score.',
      solutionSteps: ['when green flag clicked', 'ask [Correct answers?] and wait', 'set [score] to (0)', 'repeat (answer)', '    change [score] by (10)', 'end', 'say (score)'],
      referenceSb3: 'sb3/sc-b04.sb3',
    },
    /* ------------------------------------------------------------------ 05 variables: swap */
    {
      id: 'sc-b05', title: 'Swap two variables', level: 'Medium', typeId: 'variables', points: 100,
      statement: 'Use Sprite1 and two variables named a and b (for all sprites). When the green flag is clicked: ask "First number?" and wait and store the answer in a; ask "Second number?" and wait and store the answer in b. Then swap the values: at the end a must hold the second number and b must hold the first number. (Use a third variable, for example temp.)',
      vi: 'Dùng Sprite1 và hai biến tên a và b (cho tất cả nhân vật). Khi bấm cờ xanh: hỏi "First number?" rồi đợi và lưu câu trả lời vào a; hỏi "Second number?" rồi đợi và lưu câu trả lời vào b. Sau đó hoán đổi giá trị: cuối cùng a phải chứa số thứ hai và b phải chứa số thứ nhất. (Dùng biến thứ ba, ví dụ temp.)',
      samples: [{ input: ['3', '8'], output: 'a = 8, b = 3' }],
      tests: [
        T('t1', 'Sample: 3 and 8', 14, ['3', '8'], [asked(0, 'first number'), asked(1, 'second number'), varNum('a', 8), varNum('b', 3)]),
        T('t2', 'Equal numbers: 5 and 5', 14, ['5', '5'], [varNum('a', 5), varNum('b', 5)]),
        T('t3', 'With zero: 0 and 9', 14, ['0', '9'], [varNum('a', 9), varNum('b', 0)]),
        T('t4', 'Negative: -2 and 6', 12, ['-2', '6'], [varNum('a', 6), varNum('b', -2)]),
        T('t5', 'Both signs: 10 and -10', 12, ['10', '-10'], [varNum('a', -10), varNum('b', 10)]),
        T('t6', 'Decimal: 1.5 and 2', 12, ['1.5', '2'], [varNum('a', 2), varNum('b', 1.5)], true),
        T('t7', 'Big: 100 and 7', 12, ['100', '7'], [varNum('a', 7), varNum('b', 100)], true),
      ],
      static: [{ name: 'Uses set blocks', rule: 'min-opcode', opcode: 'data_setvariableto', count: 4, points: 10, message: 'You need several "set ... to" blocks: store both numbers and use a third variable for the swap.' }],
      hint: 'If you set a to b first, the old value of a is lost. Save a in temp first: temp = a, then a = b, then b = temp.',
      solutionVi: 'Lưu a vào temp, gán a = b, rồi gán b = temp. Không dùng temp thì giá trị cũ của a bị mất.',
      solutionSteps: ['when green flag clicked', 'ask [First number?] and wait', 'set [a] to (answer)', 'ask [Second number?] and wait', 'set [b] to (answer)', 'set [temp] to (a)', 'set [a] to (b)', 'set [b] to (temp)'],
      referenceSb3: 'sb3/sc-b05.sb3',
    },
    /* ------------------------------------------------------------------ 06 condition: even / odd */
    {
      id: 'sc-b06', title: 'Even or odd', level: 'Easy', typeId: 'condition', points: 100,
      statement: 'Use Sprite1. When the green flag is clicked, ask "Number?" and wait. If the number is even make Sprite1 say even, otherwise make Sprite1 say odd (exactly these words, in small letters). Use an if-else block. Whole numbers only; 0 is even.',
      vi: 'Dùng Sprite1. Khi bấm cờ xanh, hỏi "Number?" rồi đợi. Nếu số đó là số chẵn thì cho Sprite1 nói even, nếu không thì cho Sprite1 nói odd (đúng các từ này, viết chữ thường). Dùng khối if-else. Chỉ có số nguyên; số 0 là số chẵn.',
      samples: [{ input: ['4'], output: 'even' }, { input: ['7'], output: 'odd' }],
      tests: [
        T('t1', 'Sample: 4', 14, ['4'], [asked(0, 'number'), sayTxt('even')]),
        T('t2', 'Sample: 7', 14, ['7'], [sayTxt('odd')]),
        T('t3', 'Zero', 14, ['0'], [sayTxt('even')]),
        T('t4', 'Negative odd: -3', 12, ['-3'], [sayTxt('odd')]),
        T('t5', 'Negative even: -8', 12, ['-8'], [sayTxt('even')]),
        T('t6', 'Big odd: 1001', 12, ['1001'], [sayTxt('odd')], true),
        T('t7', 'Big even: 1000', 12, ['1000'], [sayTxt('even')], true),
      ],
      static: [{ name: 'Uses if-else', rule: 'uses-opcode', opcode: 'control_if_else', points: 10, message: 'Use an "if ... then ... else" block.' }],
      hint: 'A number is even when (number mod 2) = 0.',
      solutionVi: 'Nếu (answer mod 2) = 0 thì nói even, ngược lại nói odd.',
      solutionSteps: ['when green flag clicked', 'ask [Number?] and wait', 'if <((answer) mod (2)) = (0)> then', '    say [even]', 'else', '    say [odd]', 'end'],
      referenceSb3: 'sb3/sc-b06.sb3',
    },
    /* ------------------------------------------------------------------ 07 condition: grade */
    {
      id: 'sc-b07', title: 'Report card', level: 'Medium', typeId: 'condition', points: 100,
      statement: 'Use Sprite1. When the green flag is clicked, ask "Score?" and wait (a whole number from 0 to 10). Make Sprite1 say one word or phrase: Excellent for 9 or 10; Good for 7 or 8; Pass for 5 or 6; Try again for 0 to 4. Use the exact spelling above.',
      vi: 'Dùng Sprite1. Khi bấm cờ xanh, hỏi "Score?" rồi đợi (số nguyên từ 0 đến 10). Cho Sprite1 nói: Excellent nếu 9 hoặc 10; Good nếu 7 hoặc 8; Pass nếu 5 hoặc 6; Try again nếu từ 0 đến 4. Viết đúng như trên.',
      samples: [{ input: ['10'], output: 'Excellent' }, { input: ['7'], output: 'Good' }, { input: ['3'], output: 'Try again' }],
      tests: [
        T('t1', 'Sample: 10', 12, ['10'], [asked(0, 'score'), sayTxt('Excellent')]),
        T('t2', 'Sample: 8', 12, ['8'], [sayTxt('Good')]),
        T('t3', 'Sample: 6', 12, ['6'], [sayTxt('Pass')]),
        T('t4', 'Sample: 2', 12, ['2'], [sayTxt('Try again')]),
        T('t5', 'Edge: 9', 11, ['9'], [sayTxt('Excellent')]),
        T('t6', 'Edge: 5', 11, ['5'], [sayTxt('Pass')]),
        T('t7', 'Edge: 7', 10, ['7'], [sayTxt('Good')], true),
        T('t8', 'Edge: 4', 10, ['4'], [sayTxt('Try again')], true),
      ],
      static: [{ name: 'Uses if / if-else', rule: 'uses-opcode', opcode: ['control_if', 'control_if_else'], points: 10, message: 'Use "if" or "if ... else" blocks to choose the word.' }],
      hint: 'Check the biggest group first. Use "else" so only ONE word is said. 9 is Excellent, so "score > 8" or "not (score < 9)".',
      solutionVi: 'Nếu score >= 9 nói Excellent; nếu không, nếu score >= 7 nói Good; nếu không, nếu score >= 5 nói Pass; còn lại nói Try again.',
      solutionSteps: ['when green flag clicked', 'ask [Score?] and wait', 'if <not <(answer) < (9)>> then', '    say [Excellent]', 'else', '    if <not <(answer) < (7)>> then', '        say [Good]', '    else', '        if <not <(answer) < (5)>> then', '            say [Pass]', '        else', '            say [Try again]', '        end', '    end', 'end'],
      referenceSb3: 'sb3/sc-b07.sb3',
    },
    /* ------------------------------------------------------------------ 08 lists (stretch) */
    {
      id: 'sc-b08', title: 'Fruit basket list', level: 'Challenge', typeId: 'lists', points: 100,
      statement: 'Stretch question. Use Sprite1 and a list named fruits (for all sprites). When the green flag is clicked: first delete all of the list fruits; then ask "Fruit?" and wait three times, and add each answer to the end of the list fruits; finally make Sprite1 say the length of the list fruits.',
      vi: 'Câu nâng cao. Dùng Sprite1 và danh sách tên fruits (cho tất cả nhân vật). Khi bấm cờ xanh: trước hết xoá tất cả trong danh sách fruits; sau đó hỏi "Fruit?" rồi đợi ba lần và thêm mỗi câu trả lời vào cuối danh sách fruits; cuối cùng cho Sprite1 nói độ dài của danh sách fruits.',
      samples: [{ input: ['apple', 'banana', 'cherry'], output: 'fruits = apple, banana, cherry; Sprite1 says 3' }],
      tests: [
        T('t1', 'Sample: apple banana cherry', 15, ['apple', 'banana', 'cherry'], [asked(0, 'fruit'), { kind: 'list', name: 'fruits', value: ['apple', 'banana', 'cherry'] }, sayNum(3)]),
        T('t2', 'Same word three times', 15, ['kiwi', 'kiwi', 'kiwi'], [{ kind: 'list', name: 'fruits', value: ['kiwi', 'kiwi', 'kiwi'] }, sayNum(3)]),
        T('t3', 'Numbers as items', 15, ['1', '22', '333'], [{ kind: 'list', name: 'fruits', value: ['1', '22', '333'] }, { kind: 'list', name: 'fruits', prop: 'length', op: 'num-eq', value: 3 }]),
        T('t4', 'Order is kept', 15, ['mango', 'apple', 'zebra fruit'], [{ kind: 'list', name: 'fruits', value: ['mango', 'apple', 'zebra fruit'] }, sayNum(3)]),
        T('t5', 'Old items are deleted first', 15, ['pear', 'plum', 'lime'], [{ kind: 'list', name: 'fruits', value: ['pear', 'plum', 'lime'] }, sayNum(3)], true),
        T('t6', 'Old items again (length only)', 15, ['fig', 'date', 'peach'], [{ kind: 'list', name: 'fruits', prop: 'length', op: 'num-eq', value: 3 }, sayNum(3)], true),
      ],
      static: [{ name: 'Adds to the list', rule: 'uses-opcode', opcode: 'data_addtolist', points: 10, message: 'Use the "add ( ) to [fruits]" block.' }],
      hint: 'Use "delete all of [fruits]" first. Put "ask" and "add (answer) to [fruits]" inside "repeat (3)". The "length of [fruits]" block gives the number of items.',
      solutionVi: 'Xoá tất cả fruits. Lặp lại 3 lần: hỏi "Fruit?", thêm (answer) vào fruits. Cuối cùng nói (length of fruits).',
      solutionSteps: ['when green flag clicked', 'delete all of [fruits]', 'repeat (3)', '    ask [Fruit?] and wait', '    add (answer) to [fruits]', 'end', 'say (length of [fruits])'],
      referenceSb3: 'sb3/sc-b08.sb3',
    },
    /* ------------------------------------------------------------------ 09 broadcast */
    {
      id: 'sc-b09', title: 'Broadcast the points', level: 'Medium', typeId: 'broadcast', points: 100,
      statement: 'Use Sprite1 and a variable named score (for all sprites). When the green flag is clicked: ask "Points?" and wait; set score to 0; say Start; then broadcast the message add and wait; after that make Sprite1 say score. In a second script, "when I receive add" must change score by the answer. So Start is said first and the final score is said last.',
      vi: 'Dùng Sprite1 và biến tên score (cho tất cả nhân vật). Khi bấm cờ xanh: hỏi "Points?" rồi đợi; đặt score bằng 0; nói Start; sau đó phát thông điệp add và đợi; xong thì cho Sprite1 nói score. Ở chương trình thứ hai, "when I receive add" phải thay đổi score một lượng bằng câu trả lời. Như vậy Start được nói đầu tiên và điểm cuối cùng được nói sau cùng.',
      samples: [{ input: ['7'], output: 'Start, then 7' }],
      tests: [
        T('t1', 'Sample: 7', 14, ['7'], [asked(0, 'points'), { kind: 'say-all-in-order', target: 'Sprite1', value: ['Start', '7'] }, varNum('score', 7)]),
        T('t2', 'Zero points', 14, ['0'], [{ kind: 'say-all-in-order', target: 'Sprite1', value: ['Start', '0'] }, varNum('score', 0)]),
        T('t3', 'Message sent once', 14, ['25'], [{ kind: 'broadcast', value: 'add', count: 1 }, sayNum(25), varNum('score', 25)]),
        T('t4', 'Negative points', 12, ['-4'], [sayNum(-4), varNum('score', -4)]),
        T('t5', 'One point', 12, ['1'], [sayNum(1), varNum('score', 1)]),
        T('t6', 'Big number', 12, ['100'], [{ kind: 'say-all-in-order', target: 'Sprite1', value: ['Start', '100'] }], true),
        T('t7', 'Decimal', 12, ['3.5'], [sayNum(3.5), varNum('score', 3.5)], true),
      ],
      static: [{ name: 'Uses when I receive', rule: 'uses-opcode', opcode: 'event_whenbroadcastreceived', points: 10, message: 'Use a "when I receive (add)" script to change the score.' }],
      hint: '"broadcast" does not wait for the other script. Use "broadcast (add) and wait" so the score is already changed when you say it.',
      solutionVi: 'Dùng "broadcast (add) and wait" để chờ chương trình nhận chạy xong rồi mới nói score. Chương trình nhận: change score by answer.',
      solutionSteps: ['when green flag clicked', 'ask [Points?] and wait', 'set [score] to (0)', 'say [Start]', 'broadcast [add] and wait', 'say (score)', '', 'when I receive [add]', 'change [score] by (answer)'],
      referenceSb3: 'sb3/sc-b09.sb3',
    },
    /* ------------------------------------------------------------------ 10 my blocks */
    {
      id: 'sc-b10', title: 'My block: square', level: 'Medium', typeId: 'my-blocks', points: 100,
      statement: 'Use Sprite1. Make a new block (My Blocks) named square with one number input named side. Its definition must say side x side for 1 second (say for 1 seconds). When the green flag is clicked: ask "First side?" and wait, then use your square block with the answer; ask "Second side?" and wait, then use your square block again with the answer. So Sprite1 says two areas, in order.',
      vi: 'Dùng Sprite1. Tạo một khối mới (My Blocks) tên square có một ô nhập số tên side. Phần định nghĩa của khối phải cho nhân vật nói side x side trong 1 giây (say for 1 seconds). Khi bấm cờ xanh: hỏi "First side?" rồi đợi, rồi dùng khối square với câu trả lời; hỏi "Second side?" rồi đợi, rồi dùng khối square lần nữa với câu trả lời. Như vậy Sprite1 nói hai diện tích theo thứ tự.',
      samples: [{ input: ['4', '6'], output: '16, then 36' }],
      tests: [
        T('t1', 'Sample: 4 and 6', 14, ['4', '6'], [asked(0, 'first side'), asked(1, 'second side'), { kind: 'say-all-in-order', target: 'Sprite1', value: ['16', '36'], op: 'num-eq' }]),
        T('t2', 'Both 1', 14, ['1', '1'], [{ kind: 'say-all-in-order', target: 'Sprite1', value: ['1', '1'], op: 'num-eq' }]),
        T('t3', 'Zero side', 13, ['0', '5'], [{ kind: 'say-all-in-order', target: 'Sprite1', value: ['0', '25'], op: 'num-eq' }]),
        T('t4', 'Decimal: 2.5 and 3', 13, ['2.5', '3'], [{ kind: 'say-all-in-order', target: 'Sprite1', value: ['6.25', '9'], op: 'num-eq' }]),
        T('t5', 'Bigger: 12 and 7', 13, ['12', '7'], [{ kind: 'say-all-in-order', target: 'Sprite1', value: ['144', '49'], op: 'num-eq' }], true),
        T('t6', 'Negative: -3 and 9', 13, ['-3', '9'], [{ kind: 'say-all-in-order', target: 'Sprite1', value: ['9', '81'], op: 'num-eq' }], true),
      ],
      static: [
        { name: 'Defines a custom block', rule: 'defines-custom-block', points: 10, message: 'Make your own block with "Make a Block" in My Blocks and name it square.' },
        { name: 'Uses the block twice', rule: 'min-opcode', opcode: 'procedures_call', count: 2, points: 10, message: 'Use your square block two times: once for each side.' },
      ],
      hint: 'In "Make a Block" add a number input called side. Inside the define block use the round "side" reporter twice in a multiply block.',
      solutionVi: 'Tạo khối square (side). Định nghĩa: say (side x side) for 1 seconds. Chương trình chính hỏi hai lần và gọi square với (answer) mỗi lần.',
      solutionSteps: ['define square (side)', '    say ((side) * (side)) for (1) seconds', '', 'when green flag clicked', 'ask [First side?] and wait', 'square (answer)', 'ask [Second side?] and wait', 'square (answer)'],
      referenceSb3: 'sb3/sc-b10.sb3',
    },
    /* ------------------------------------------------------------------ 11 algorithm: multiples of 3 */
    {
      id: 'sc-b11', title: 'Count the multiples of 3', level: 'Medium', typeId: 'algorithm-thinking', points: 100,
      statement: 'Use Sprite1 and two variables named count and i (for all sprites). When the green flag is clicked: ask "N?" and wait; set count to 0; then look at the numbers 1, 2, 3, ... up to N (use a repeat loop with i going up by 1). Every time i is a multiple of 3, add 1 to count. At the end make Sprite1 say count. N is a whole number, 0 or bigger.',
      vi: 'Dùng Sprite1 và hai biến tên count và i (cho tất cả nhân vật). Khi bấm cờ xanh: hỏi "N?" rồi đợi; đặt count bằng 0; sau đó xét các số 1, 2, 3, ... đến N (dùng vòng lặp lặp lại, i tăng 1 mỗi lần). Mỗi lần i là bội của 3 thì tăng count thêm 1. Cuối cùng cho Sprite1 nói count. N là số nguyên từ 0 trở lên.',
      samples: [{ input: ['10'], output: '3' }, { input: ['2'], output: '0' }],
      tests: [
        T('t1', 'Sample: N = 10 (3, 6, 9)', 14, ['10'], [asked(0, 'n?'), varNum('count', 3), sayNum(3)]),
        T('t2', 'N = 3', 14, ['3'], [sayNum(1)]),
        T('t3', 'N = 2 (none)', 14, ['2'], [sayNum(0)]),
        T('t4', 'N = 30', 12, ['30'], [sayNum(10)]),
        T('t5', 'N = 0', 12, ['0'], [sayNum(0), varNum('count', 0)]),
        T('t6', 'N = 100', 12, ['100'], [sayNum(33)], true),
        T('t7', 'N = 50', 12, ['50'], [sayNum(16)], true),
      ],
      static: [
        { name: 'Uses a loop', rule: 'uses-opcode', opcode: ['control_repeat', 'control_repeat_until'], points: 5, message: 'Use a "repeat" (or "repeat until") loop.' },
        { name: 'Uses if', rule: 'uses-opcode', opcode: ['control_if', 'control_if_else'], points: 5, message: 'Use an "if" block to test whether i is a multiple of 3.' },
      ],
      hint: 'i is a multiple of 3 when (i mod 3) = 0. Start i at 0 and add 1 at the START of each loop, so the first number tested is 1.',
      solutionVi: 'count = 0, i = 0. Lặp lại N lần: i tăng 1; nếu (i mod 3) = 0 thì count tăng 1. Cuối cùng nói count.',
      solutionSteps: ['when green flag clicked', 'ask [N?] and wait', 'set [count] to (0)', 'set [i] to (0)', 'repeat (answer)', '    change [i] by (1)', '    if <((i) mod (3)) = (0)> then', '        change [count] by (1)', '    end', 'end', 'say (count)'],
      referenceSb3: 'sb3/sc-b11.sb3',
    },
    /* ------------------------------------------------------------------ 12 algorithm: factorial */
    {
      id: 'sc-b12', title: 'Small factorial', level: 'Challenge', typeId: 'algorithm-thinking', points: 100,
      statement: 'Use Sprite1 and two variables named result and i (for all sprites). The factorial of n is 1 x 2 x 3 x ... x n, and the factorial of 0 is 1. When the green flag is clicked: ask "n?" and wait (a whole number from 0 to 7); use a repeat loop to build the factorial in result; at the end make Sprite1 say result.',
      vi: 'Dùng Sprite1 và hai biến tên result và i (cho tất cả nhân vật). Giai thừa của n là 1 x 2 x 3 x ... x n, và giai thừa của 0 là 1. Khi bấm cờ xanh: hỏi "n?" rồi đợi (số nguyên từ 0 đến 7); dùng vòng lặp lặp lại để tính giai thừa vào result; cuối cùng cho Sprite1 nói result.',
      samples: [{ input: ['5'], output: '120' }, { input: ['0'], output: '1' }],
      tests: [
        T('t1', 'Sample: 5! = 120', 14, ['5'], [asked(0, 'n?'), varNum('result', 120), sayNum(120)]),
        T('t2', '0! = 1', 14, ['0'], [sayNum(1)]),
        T('t3', '1! = 1', 14, ['1'], [sayNum(1)]),
        T('t4', '3! = 6', 12, ['3'], [sayNum(6)]),
        T('t5', '7! = 5040', 12, ['7'], [sayNum(5040)]),
        T('t6', '6! = 720', 12, ['6'], [sayNum(720)], true),
        T('t7', '4! = 24', 12, ['4'], [sayNum(24)], true),
      ],
      static: [{ name: 'Uses a loop', rule: 'uses-opcode', opcode: ['control_repeat', 'control_repeat_until'], points: 10, message: 'Use a "repeat" (or "repeat until") loop to multiply step by step.' }],
      hint: 'Start result at 1 (not 0!). Each time round the loop, i goes up by 1 and result becomes result x i.',
      solutionVi: 'result = 1, i = 0. Lặp lại n lần: i tăng 1, đặt result = result x i. Với n = 0 vòng lặp không chạy nên result vẫn là 1.',
      solutionSteps: ['when green flag clicked', 'ask [n?] and wait', 'set [result] to (1)', 'set [i] to (0)', 'repeat (answer)', '    change [i] by (1)', '    set [result] to ((result) * (i))', 'end', 'say (result)'],
      referenceSb3: 'sb3/sc-b12.sb3',
    },
  ]);
})(globalThis);

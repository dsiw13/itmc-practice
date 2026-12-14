/* ITMC Scratch space - dictionary of Scratch 3.0 blocks (opcodes verified against scratch-vm).
   Stage: 480 x 360 pixels, x from -240 to 240, y from -180 to 180, centre (0, 0).
   Direction: 90 = right, 0 = up (north), 180 = down, -90 (or 270) = left. */
(function (g) {
  const ITMC = (g.ITMC = g.ITMC || {});
  ITMC.SCRATCH = ITMC.SCRATCH || {};
  const S = ITMC.SCRATCH;

  S.CATEGORIES = [
    { id: 'motion', name: 'Motion', vi: 'Chuyển động', color: '#4C97FF' },
    { id: 'looks', name: 'Looks', vi: 'Hiển thị', color: '#9966FF' },
    { id: 'sound', name: 'Sound', vi: 'Âm thanh', color: '#CF63CF' },
    { id: 'events', name: 'Events', vi: 'Sự kiện', color: '#FFBF00' },
    { id: 'control', name: 'Control', vi: 'Điều khiển', color: '#FFAB19' },
    { id: 'sensing', name: 'Sensing', vi: 'Cảm biến', color: '#5CB1D6' },
    { id: 'operators', name: 'Operators', vi: 'Toán tử', color: '#59C059' },
    { id: 'variables', name: 'Variables', vi: 'Biến', color: '#FF8C1A' },
    { id: 'lists', name: 'Lists', vi: 'Danh sách', color: '#FF661A' },
    { id: 'myblocks', name: 'My Blocks', vi: 'Khối của tôi', color: '#FF6680' },
    { id: 'pen', name: 'Pen', vi: 'Bút vẽ', color: '#0FBD8C' },
    { id: 'extensions', name: 'Extensions (not used at Grade 4)', vi: 'Phần mở rộng (lớp 4 chưa dùng)', color: '#888888' }
  ];

  S.BLOCK_SHAPES = {
    stack: { name: 'Stack block', vi: 'Khối xếp chồng', how: 'Có khấc lõm ở trên và mấu lồi ở dưới. Xếp nối tiếp nhau từ trên xuống dưới như viên gạch; chạy từng khối một theo thứ tự.' },
    hat: { name: 'Hat block', vi: 'Khối mũ', how: 'Có đỉnh tròn như cái mũ, chỉ có mấu lồi ở dưới. Luôn nằm ĐẦU một chương trình và quyết định khi nào chương trình bắt đầu chạy; không khối nào gắn được lên trên nó.' },
    reporter: { name: 'Reporter block', vi: 'Khối báo cáo (bầu dục)', how: 'Hình bầu dục, trả về một số hoặc một chuỗi chữ. Kéo thả vào ô tròn ( ) hoặc ô chữ [ ] của khối khác; không tự gắn vào chồng khối được.' },
    boolean: { name: 'Boolean block', vi: 'Khối điều kiện (lục giác)', how: 'Hình lục giác nhọn hai đầu, trả về đúng (true) hoặc sai (false). Chỉ thả vừa vào ô lục giác < > như trong khối if, repeat until, and, or, not.' },
    c: { name: 'C block', vi: 'Khối hình chữ C', how: 'Có miệng hở ôm các khối khác ở bên trong. Các khối nằm trong miệng chữ C là phần được lặp lại hoặc chỉ chạy khi điều kiện đúng; các khối ở dưới chữ C chạy sau khi nó kết thúc.' },
    cap: { name: 'Cap block', vi: 'Khối kết thúc', how: 'Phía dưới phẳng, không có mấu lồi, nên không gắn được khối nào bên dưới. Dùng để kết thúc một chương trình (ví dụ forever, stop all, delete this clone).' }
  };

  S.TYPES = [
    { id: 'sequence', name: 'Sequence', vi: 'Tuần tự', freq: 5, grade4: true, desc: 'Read a stack of blocks from top to bottom and say what the sprite does or ends up with.', videsc: 'Đọc một chồng khối từ trên xuống dưới và cho biết nhân vật làm gì hoặc kết quả cuối cùng là gì.', skill: 'Scripts run in order, one block at a time; the order of blocks changes the result.' },
    { id: 'events', name: 'Events', vi: 'Sự kiện', freq: 5, grade4: true, desc: 'Which hat block starts a script and what triggers it (flag, key, click).', videsc: 'Khối mũ nào bắt đầu chương trình và điều gì làm nó chạy (cờ xanh, phím, nhấp chuột).', skill: 'Know every Events hat block and that several scripts can run at the same time.' },
    { id: 'motion', name: 'Motion', vi: 'Chuyển động', freq: 5, grade4: true, desc: 'Predict where a sprite ends up or which direction it faces after Motion blocks.', videsc: 'Dự đoán nhân vật đứng ở đâu hoặc quay hướng nào sau các khối chuyển động.', skill: 'move, turn, point in direction, glide, go to; direction 90 is right.' },
    { id: 'loop', name: 'Loops', vi: 'Vòng lặp', freq: 5, grade4: true, desc: 'Count repetitions, find the final value or rewrite repeated blocks using repeat, forever, repeat until.', videsc: 'Đếm số lần lặp, tìm kết quả cuối hoặc viết lại các khối lặp bằng repeat, forever, repeat until.', skill: 'Total effect = effect of one pass x number of passes; forever never ends by itself.' },
    { id: 'condition', name: 'Conditions', vi: 'Điều kiện', freq: 5, grade4: true, desc: 'Decide which branch of if / if else runs for given values.', videsc: 'Xác định nhánh nào của if / if else được chạy với các giá trị cho trước.', skill: 'Evaluate the Boolean condition first, then follow only the matching branch.' },
    { id: 'looks', name: 'Looks', vi: 'Hiển thị', freq: 5, grade4: true, desc: 'What the sprite says, shows, hides, its size, costume or effect.', videsc: 'Nhân vật nói gì, hiện hay ẩn, kích thước, trang phục hoặc hiệu ứng ra sao.', skill: 'say/think bubbles, show/hide, size in percent, costume switching.' },
    { id: 'operators', name: 'Operators', vi: 'Toán tử', freq: 4, grade4: true, desc: 'Evaluate arithmetic, comparison, logic and text operator blocks.', videsc: 'Tính giá trị của các khối phép tính, so sánh, logic và xử lý chữ.', skill: 'Work from the innermost block outwards; know and/or/not, mod, join, round.' },
    { id: 'variables', name: 'Variables', vi: 'Biến', freq: 4, grade4: true, desc: 'Track the value of a variable through set / change blocks (score, counter, sum).', videsc: 'Theo dõi giá trị của biến qua các khối set / change (điểm, bộ đếm, tổng).', skill: 'set replaces the value, change adds to it; keep a table of values step by step.' },
    { id: 'coordinates-stage', name: 'Coordinates and stage', vi: 'Toạ độ và sân khấu', freq: 4, grade4: true, desc: 'Use x, y coordinates, stage size, edges and directions.', videsc: 'Dùng toạ độ x, y, kích thước sân khấu, mép sân khấu và các hướng.', skill: 'Stage is 480 x 360, centre (0,0); x grows to the right, y grows upward.' },
    { id: 'debugging', name: 'Debugging', vi: 'Tìm và sửa lỗi', freq: 4, grade4: true, desc: 'Find the wrong or missing block so the script does what it should.', videsc: 'Tìm khối sai hoặc thiếu để chương trình chạy đúng yêu cầu.', skill: 'Trace the script, compare with the goal, fix the first place they differ.' },
    { id: 'sprites-costumes-backdrops', name: 'Sprites, costumes, backdrops', vi: 'Nhân vật, trang phục, phông nền', freq: 4, grade4: true, desc: 'Difference between sprite, costume and backdrop; switching them.', videsc: 'Phân biệt nhân vật, trang phục, phông nền và cách đổi chúng.', skill: 'A sprite has many costumes; the Stage has backdrops instead; costume order is numbered from 1.' },
    { id: 'input', name: 'Input and answers', vi: 'Nhập liệu và câu trả lời', freq: 3, grade4: true, desc: 'Use ask and wait, answer, key, mouse blocks to read what the user does.', videsc: 'Dùng ask and wait, answer, phím, chuột để đọc điều người dùng làm.', skill: 'answer holds the last typed text (as text, even for digits) until the next ask.' },
    { id: 'sound', name: 'Sound', vi: 'Âm thanh', freq: 3, grade4: true, desc: 'Play sounds, difference between start sound and play until done, volume.', videsc: 'Phát âm thanh, khác nhau giữa start sound và play until done, âm lượng.', skill: 'play until done waits; start sound continues immediately; volume 0-100.' },
    { id: 'sensing-collision', name: 'Sensing and touching', vi: 'Cảm biến và va chạm', freq: 3, grade4: true, desc: 'touching, colour touching, distance, timer and other Sensing blocks.', videsc: 'Khối chạm (touching), chạm màu, khoảng cách, đồng hồ và các khối cảm biến khác.', skill: 'Sensing Boolean blocks are used inside if / wait until / repeat until.' },
    { id: 'broadcast', name: 'Broadcast messages', vi: 'Thông điệp', freq: 3, grade4: true, desc: 'Which sprite reacts to a broadcast and in what order scripts run.', videsc: 'Nhân vật nào phản ứng với thông điệp và các chương trình chạy theo thứ tự nào.', skill: 'broadcast starts every matching "when I receive"; broadcast and wait pauses until they finish.' },
    { id: 'algorithm-thinking', name: 'Algorithm thinking', vi: 'Tư duy thuật toán', freq: 3, grade4: true, desc: 'Plan steps, break a task into parts, choose the right structure (sequence, loop, condition).', videsc: 'Lập các bước, chia nhỏ bài toán, chọn cấu trúc đúng (tuần tự, lặp, rẽ nhánh).', skill: 'Describe the task in small ordered steps, find repeated parts, then pick blocks.' },
    { id: 'pen', name: 'Pen drawing', vi: 'Vẽ bằng bút', freq: 3, grade4: true, desc: 'Draw shapes with pen down, move and turn; erase and stamp.', videsc: 'Vẽ hình bằng pen down, move và turn; xoá và đóng dấu.', skill: 'Regular polygon: repeat n times (move, turn 360 / n).' },
    { id: 'lists', name: 'Lists', vi: 'Danh sách', freq: 2, grade4: false, desc: 'Follow add, insert, delete, replace and item blocks on a list.', videsc: 'Theo dõi các khối add, insert, delete, replace và item trên danh sách.', skill: 'List items are numbered from 1; write the list after every block.' },
    { id: 'my-blocks', name: 'My Blocks', vi: 'Khối của tôi', freq: 2, grade4: false, desc: 'Define and call your own block; what the inputs do.', videsc: 'Tự tạo và gọi khối của riêng mình; các ô nhập dùng để làm gì.', skill: 'define holds the code; each call of the new block runs that code.' },
    { id: 'clones', name: 'Clones', vi: 'Bản sao', freq: 2, grade4: false, desc: 'How many sprites exist after create clone; what clones do.', videsc: 'Có bao nhiêu nhân vật sau khi tạo bản sao; bản sao làm gì.', skill: 'Clones run the "when I start as a clone" script; they disappear when the project stops.' }
  ];

  S.TYPE_TIPS = {
    sequence: ['Đọc từng khối từ trên xuống dưới, ghi lại vị trí hoặc giá trị sau mỗi khối.', 'Đổi thứ tự hai khối có thể cho kết quả khác hẳn.', 'Khối wait làm chương trình dừng lại đúng số giây rồi mới chạy tiếp.'],
    events: ['Khối mũ (hat) luôn nằm đầu chương trình; không có khối mũ thì chương trình không tự chạy.', 'Nhiều chương trình cùng khối mũ "when green flag clicked" sẽ chạy cùng một lúc.', 'Phân biệt "when this sprite clicked" (nhấp vào nhân vật) và "when stage clicked" (nhấp vào sân khấu).'],
    motion: ['Hướng 90 là sang phải, 0 là lên, 180 là xuống, -90 là sang trái.', 'move đi theo hướng đang quay, còn change x by chỉ đổi x bất kể hướng.', 'turn chỉ quay nhân vật tại chỗ, không làm nhân vật đổi vị trí.', 'Đi xuống: y giảm; đi sang trái: x giảm.'],
    loop: ['Tổng kết quả = kết quả của một lần lặp x số lần lặp.', 'forever không bao giờ tự dừng, các khối đặt dưới nó không bao giờ được chạy.', 'repeat until dừng khi điều kiện ĐÚNG; kiểm tra điều kiện trước mỗi lần lặp.', 'Đa giác đều n cạnh: lặp n lần, mỗi lần quay 360 : n độ.'],
    condition: ['Tính điều kiện đúng hay sai trước, rồi chỉ đi theo nhánh tương ứng.', 'if không có else: nếu điều kiện sai thì bỏ qua cả khối.', 'Đặt if bên trong forever để chương trình kiểm tra điều kiện liên tục.'],
    looks: ['say hiện bong bóng nói, think hiện bong bóng nghĩ; bản "for (2) seconds" tự biến mất sau thời gian đó.', 'hide chỉ ẩn nhân vật, nhân vật vẫn còn và vẫn chạy chương trình.', 'set size to (100) % là kích thước gốc; 200 % là gấp đôi.'],
    operators: ['Tính khối nằm trong cùng trước, rồi tính dần ra ngoài.', 'join chỉ nối chữ, không cộng số: join (1)(2) là 12, không phải 3.', 'a mod b là số dư của phép chia a cho b.', 'and cần cả hai vế đúng; or chỉ cần một vế đúng.'],
    variables: ['set to đặt giá trị mới (xoá giá trị cũ); change by cộng thêm (số âm thì trừ).', 'Kẻ bảng ghi giá trị của biến sau từng khối để khỏi nhầm.', 'Quên set biến về 0 lúc bắt đầu là lỗi hay gặp: lần chạy sau sẽ cộng tiếp từ giá trị cũ.'],
    'coordinates-stage': ['Sân khấu rộng 480, cao 360; x từ -240 đến 240, y từ -180 đến 180; tâm là (0, 0).', 'x tăng là sang phải, y tăng là đi lên.', 'if on edge, bounce chỉ đổi hướng khi nhân vật chạm mép sân khấu.'],
    debugging: ['Chạy thử từng khối bằng tay và so với kết quả đề bài yêu cầu.', 'Hay gặp: thiếu khối mũ, đặt khối sai thứ tự, quên vòng lặp, sai hướng hoặc sai dấu (+/-).', 'Sửa một lỗi rồi kiểm tra lại toàn bộ.'],
    'sprites-costumes-backdrops': ['Nhân vật (sprite) có nhiều trang phục (costume); sân khấu (Stage) có nhiều phông nền (backdrop).', 'Đổi trang phục liên tiếp tạo hiệu ứng hoạt hình; next costume sau trang phục cuối sẽ quay về trang phục số 1.', 'Sân khấu không có khối Motion.'],
    input: ['answer luôn là chữ, kể cả khi người dùng gõ số; Scratch vẫn tự tính được nếu là số.', 'answer chỉ giữ câu trả lời của lần ask and wait gần nhất.', 'Cần khối ask and wait chạy xong thì answer mới có giá trị mới.'],
    sound: ['start sound phát rồi chạy tiếp ngay; play sound until done chờ phát xong mới chạy tiếp.', 'Âm lượng từ 0 đến 100.', 'stop all sounds dừng mọi âm thanh đang phát.'],
    'sensing-collision': ['Khối touching ... ? là khối lục giác: dùng trong if, wait until hoặc repeat until.', 'Cần có if trong forever để kiểm tra chạm liên tục; chỉ kiểm tra một lần thì có thể bỏ lỡ.', 'timer đếm giây từ lúc bấm cờ xanh hoặc từ lúc reset timer.'],
    broadcast: ['Mọi nhân vật đang chờ đúng tên thông điệp đều chạy chương trình "when I receive" cùng lúc.', 'broadcast and wait chờ các chương trình nhận thông điệp chạy xong mới chạy tiếp.', 'Tên thông điệp phải trùng khớp chính xác.'],
    'algorithm-thinking': ['Viết ra các bước bằng lời trước khi chọn khối.', 'Thấy một nhóm bước lặp lại thì dùng repeat.', 'Cần chọn hành động khác nhau tuỳ tình huống thì dùng if / if else.'],
    pen: ['Phải có pen down thì nhân vật mới để lại nét vẽ khi di chuyển.', 'Hình vuông: lặp 4 lần (move, turn 90); tam giác đều: lặp 3 lần (move, turn 120).', 'erase all xoá mọi nét bút và dấu stamp trên sân khấu.'],
    lists: ['Số thứ tự trong danh sách bắt đầu từ 1.', 'insert đẩy các phần tử phía sau xuống một vị trí; replace giữ nguyên độ dài danh sách.', 'Viết lại danh sách sau mỗi khối để khỏi nhầm.'],
    'my-blocks': ['Khối define là nơi chứa mã; mỗi lần gọi khối mới thì mã đó chạy một lần.', 'Ô nhập (input) cho phép cùng một khối chạy với số khác nhau.', 'Dùng My Blocks để không phải viết lại đoạn mã giống nhau nhiều lần.'],
    clones: ['create clone of tạo thêm một nhân vật mới giống bản gốc.', 'Bản sao chạy chương trình bắt đầu bằng "when I start as a clone".', 'delete this clone xoá bản sao; bản gốc không bị xoá.']
  };

  // b(op, cat, shape, label, vi, how, example, types, grade4, tips, related)
  const B = [];
  function b(op, cat, shape, label, vi, how, example, types, grade4, tips, related) {
    const o = { id: op, op: op, cat: cat, shape: shape, label: label, vi: vi, how: how, example: example, types: types, grade4: !!grade4 };
    if (tips) o.tips = tips;
    if (related && related.length) o.related = related;
    B.push(o);
  }

  /* ---------------- MOTION ---------------- */
  b('motion_movesteps', 'motion', 'stack', 'move (10) steps', 'di chuyển (10) bước',
    'Nhân vật đi tới theo hướng đang quay. Hướng 90 thì x tăng, hướng -90 thì x giảm, hướng 0 thì y tăng, hướng 180 thì y giảm. Nếu số bước âm thì nhân vật đi lùi.',
    'direction 90, x = 0: move (10) steps → x = 10', ['sequence', 'motion', 'coordinates-stage', 'pen'], true,
    'move đi theo hướng đang quay chứ không phải luôn sang phải.', ['motion_turnright', 'motion_changexby']);
  b('motion_turnright', 'motion', 'stack', 'turn ↻ (15) degrees', 'quay phải ↻ (15) độ',
    'Quay nhân vật theo chiều kim đồng hồ đúng số độ đã cho; vị trí không đổi. Hướng mới bằng hướng cũ cộng số độ (ví dụ 90 + 15 = 105).',
    'direction 90: turn ↻ (90) degrees → direction 180 (facing down)', ['sequence', 'motion', 'pen', 'coordinates-stage'], true,
    'Quay 360 độ là về lại hướng cũ. Vẽ đa giác đều n cạnh thì mỗi lần quay 360 : n độ.', ['motion_turnleft', 'motion_pointindirection']);
  b('motion_turnleft', 'motion', 'stack', 'turn ↺ (15) degrees', 'quay trái ↺ (15) độ',
    'Quay nhân vật ngược chiều kim đồng hồ đúng số độ đã cho; vị trí không đổi. Hướng mới bằng hướng cũ trừ số độ.',
    'direction 90: turn ↺ (90) degrees → direction 0 (facing up)', ['sequence', 'motion', 'pen', 'coordinates-stage'], true,
    'Quay phải và quay trái khác nhau về chiều quay; nhìn kỹ mũi tên ↻ hay ↺.', ['motion_turnright']);
  b('motion_goto', 'motion', 'stack', 'go to [random position]', 'đi đến [vị trí ngẫu nhiên]',
    'Đưa nhân vật nhảy ngay đến vị trí chọn trong menu: vị trí ngẫu nhiên (random position), vị trí con trỏ chuột (mouse-pointer) hoặc một nhân vật khác. Nhân vật không đi từ từ mà xuất hiện ngay ở nơi mới.',
    'go to [mouse-pointer] → sprite jumps to the mouse position', ['motion', 'coordinates-stage', 'sequence'], true,
    'Khác glide: go to nhảy tức thì, glide trượt mượt trong một khoảng thời gian.', ['motion_gotoxy', 'motion_glideto']);
  b('motion_gotoxy', 'motion', 'stack', 'go to x: (0) y: (0)', 'đi đến x: (0) y: (0)',
    'Đưa nhân vật nhảy đến đúng toạ độ (x, y) trên sân khấu. Sân khấu có x từ -240 đến 240 và y từ -180 đến 180; tâm là (0, 0). Hướng quay của nhân vật không đổi.',
    'go to x: (100) y: (-50) → sprite at the right of centre and below it', ['motion', 'coordinates-stage', 'sequence'], true,
    'x là ngang (phải dương), y là dọc (lên dương). Hay nhầm thứ tự x và y.', ['motion_goto', 'motion_setx', 'motion_sety']);
  b('motion_glideto', 'motion', 'stack', 'glide (1) secs to [random position]', 'lướt trong (1) giây đến [vị trí ngẫu nhiên]',
    'Nhân vật trượt mượt đến vị trí chọn (ngẫu nhiên, con trỏ chuột hoặc nhân vật khác) và đến nơi đúng sau số giây đã cho. Các khối bên dưới chỉ chạy sau khi lướt xong.',
    'glide (2) secs to [mouse-pointer] → arrives after 2 seconds', ['motion', 'sequence', 'coordinates-stage'], false,
    null, ['motion_glidesecstoxy', 'motion_goto']);
  b('motion_glidesecstoxy', 'motion', 'stack', 'glide (1) secs to x: (0) y: (0)', 'lướt trong (1) giây đến x: (0) y: (0)',
    'Nhân vật trượt đều từ vị trí hiện tại đến toạ độ (x, y) và đến nơi đúng sau số giây đã cho. Khác go to ở chỗ có chuyển động và mất thời gian.',
    'glide (1) secs to x: (200) y: (0) → moves right to x = 200 in one second', ['motion', 'sequence', 'coordinates-stage'], true,
    'Số giây đứng trước, toạ độ đứng sau; đừng đảo lẫn.', ['motion_gotoxy', 'control_wait']);
  b('motion_pointindirection', 'motion', 'stack', 'point in direction (90)', 'hướng về (90) độ',
    'Đặt hẳn hướng quay của nhân vật: 90 là sang phải, -90 là sang trái, 0 là lên, 180 là xuống. Khác turn vì không cộng thêm vào hướng cũ mà đặt hướng mới luôn.',
    'point in direction (0) → sprite faces up', ['motion', 'coordinates-stage', 'sequence'], true,
    'Hướng chỉ nhận từ -179 đến 180; 270 sẽ thành -90.', ['motion_turnright', 'motion_direction']);
  b('motion_pointtowards', 'motion', 'stack', 'point towards [mouse-pointer]', 'hướng về phía [con trỏ chuột]',
    'Quay nhân vật sao cho nó hướng về con trỏ chuột hoặc về một nhân vật khác. Chỉ đổi hướng, nhân vật không di chuyển.',
    'forever: point towards [mouse-pointer]; move (3) steps → sprite chases the mouse', ['motion', 'sequence'], false,
    null, ['motion_pointindirection']);
  b('motion_changexby', 'motion', 'stack', 'change x by (10)', 'thay đổi x một lượng (10)',
    'Cộng thêm số đã cho vào toạ độ x: số dương đi sang phải, số âm đi sang trái. Không phụ thuộc hướng quay của nhân vật và y không đổi.',
    'x = 20: change x by (-5) → x = 15', ['motion', 'coordinates-stage', 'sequence', 'loop'], true,
    'Dùng khi muốn đi ngang chắc chắn, bất kể nhân vật đang quay hướng nào.', ['motion_setx', 'motion_changeyby']);
  b('motion_setx', 'motion', 'stack', 'set x to (0)', 'đặt x bằng (0)',
    'Đặt toạ độ x của nhân vật bằng đúng số đã cho; y không đổi. Nhân vật nhảy ngay đến vị trí ngang mới.',
    'set x to (-240) → sprite at the left edge, same height', ['motion', 'coordinates-stage'], true,
    'set đặt giá trị mới, change cộng thêm vào giá trị cũ.', ['motion_changexby', 'motion_gotoxy']);
  b('motion_changeyby', 'motion', 'stack', 'change y by (10)', 'thay đổi y một lượng (10)',
    'Cộng thêm số đã cho vào toạ độ y: số dương đi lên, số âm đi xuống. Không phụ thuộc hướng quay và x không đổi.',
    'y = 0: change y by (-10) → y = -10 (moves down)', ['motion', 'coordinates-stage', 'sequence', 'loop'], true,
    'Trong Scratch y tăng là đi LÊN (khác với vẽ trên màn hình máy tính).', ['motion_sety', 'motion_changexby']);
  b('motion_sety', 'motion', 'stack', 'set y to (0)', 'đặt y bằng (0)',
    'Đặt toạ độ y của nhân vật bằng đúng số đã cho; x không đổi. Nhân vật nhảy ngay đến độ cao mới.',
    'set y to (180) → sprite at the top edge, same x', ['motion', 'coordinates-stage'], true,
    null, ['motion_changeyby', 'motion_gotoxy']);
  b('motion_ifonedgebounce', 'motion', 'stack', 'if on edge, bounce', 'nếu chạm mép thì bật lại',
    'Nếu nhân vật đang chạm mép sân khấu thì quay ngược hướng lại (như quả bóng nảy). Nếu không chạm mép thì không làm gì. Thường đặt trong forever cùng với move.',
    'forever: move (10) steps; if on edge, bounce → sprite goes back and forth', ['motion', 'coordinates-stage', 'loop', 'debugging'], true,
    'Khối này chỉ kiểm tra đúng một lần, nên phải đặt trong vòng lặp.', ['motion_movesteps', 'motion_setrotationstyle']);
  b('motion_setrotationstyle', 'motion', 'stack', 'set rotation style [left-right]', 'đặt kiểu xoay [trái-phải]',
    'Chọn cách hình nhân vật xoay khi đổi hướng: all around (xoay tròn theo hướng), left-right (chỉ lật trái / phải) hoặc don\'t rotate (không xoay). Chỉ đổi hình hiển thị, hướng (direction) vẫn là số thật.',
    'set rotation style [left-right] → sprite facing left is flipped, never upside down', ['motion', 'looks'], false,
    'Dùng left-right để nhân vật không bị lộn ngược khi đi sang trái.', ['motion_ifonedgebounce']);
  b('motion_xposition', 'motion', 'reporter', 'x position', 'toạ độ x',
    'Cho biết giá trị toạ độ x hiện tại của nhân vật (số làm tròn khi hiển thị trong ô kiểm).',
    'after go to x: (50) y: (20), x position → 50', ['motion', 'coordinates-stage', 'condition'], true,
    null, ['motion_yposition']);
  b('motion_yposition', 'motion', 'reporter', 'y position', 'toạ độ y',
    'Cho biết giá trị toạ độ y hiện tại của nhân vật.',
    'after go to x: (50) y: (20), y position → 20', ['motion', 'coordinates-stage', 'condition'], true,
    null, ['motion_xposition']);
  b('motion_direction', 'motion', 'reporter', 'direction', 'hướng',
    'Cho biết hướng đang quay của nhân vật, từ -179 đến 180 độ (90 là phải, 0 là lên, 180 là xuống, -90 là trái).',
    'after turn ↻ (45) degrees from 90, direction → 135', ['motion', 'coordinates-stage'], false,
    null, ['motion_pointindirection']);

  /* ---------------- LOOKS ---------------- */
  b('looks_sayforsecs', 'looks', 'stack', 'say [Hello!] for (2) seconds', 'nói [Xin chào!] trong (2) giây',
    'Hiện bong bóng lời nói với nội dung đã cho trong số giây đã nêu rồi tự biến mất. Các khối phía dưới chỉ chạy sau khi hết thời gian đó.',
    'say [Hi] for (2) seconds → bubble for 2 s, then the next block runs', ['looks', 'sequence'], true,
    'Khác say không có thời gian: bong bóng đó ở lại cho đến khi có lệnh nói khác.', ['looks_say', 'looks_thinkforsecs']);
  b('looks_say', 'looks', 'stack', 'say [Hello!]', 'nói [Xin chào!]',
    'Hiện bong bóng lời nói và giữ mãi cho đến khi nhân vật nói câu khác. Chương trình chạy tiếp ngay mà không chờ. Để xoá bong bóng, dùng say với ô chữ trống.',
    'say [Hello!] then say [] → the bubble disappears', ['looks', 'sequence'], true,
    null, ['looks_sayforsecs', 'looks_think']);
  b('looks_thinkforsecs', 'looks', 'stack', 'think [Hmm...] for (2) seconds', 'nghĩ [Hmm...] trong (2) giây',
    'Hiện bong bóng suy nghĩ (hình đám mây) trong số giây đã cho rồi biến mất, sau đó chạy khối kế tiếp.',
    'think [Hmm...] for (2) seconds → cloud bubble for 2 s', ['looks', 'sequence'], false,
    null, ['looks_think', 'looks_sayforsecs']);
  b('looks_think', 'looks', 'stack', 'think [Hmm...]', 'nghĩ [Hmm...]',
    'Hiện bong bóng suy nghĩ và giữ mãi cho đến khi có lệnh say hoặc think khác. Chương trình chạy tiếp ngay.',
    'think [Hmm...] → cloud bubble stays', ['looks', 'sequence'], false,
    null, ['looks_thinkforsecs', 'looks_say']);
  b('looks_switchcostumeto', 'looks', 'stack', 'switch costume to [costume1]', 'đổi trang phục thành [costume1]',
    'Đổi nhân vật sang trang phục có tên hoặc số đã chọn. Đổi nhiều trang phục liên tiếp có thể tạo hiệu ứng nhân vật cử động.',
    'switch costume to [costume2] → sprite shows its second costume', ['looks', 'sprites-costumes-backdrops', 'sequence'], true,
    'Trang phục (costume) thuộc về nhân vật, còn phông nền (backdrop) thuộc về sân khấu.', ['looks_nextcostume', 'looks_costumenumbername']);
  b('looks_nextcostume', 'looks', 'stack', 'next costume', 'trang phục kế tiếp',
    'Chuyển sang trang phục tiếp theo trong danh sách trang phục của nhân vật. Nếu đang ở trang phục cuối thì quay về trang phục số 1.',
    'sprite with 3 costumes on costume 3: next costume → costume 1', ['looks', 'sprites-costumes-backdrops', 'loop'], true,
    'Đặt next costume trong forever kèm wait để nhân vật chạy bộ, vỗ cánh...', ['looks_switchcostumeto']);
  b('looks_switchbackdropto', 'looks', 'stack', 'switch backdrop to [backdrop1]', 'đổi phông nền thành [backdrop1]',
    'Đổi phông nền của sân khấu sang phông có tên đã chọn (hoặc next backdrop, previous backdrop, random backdrop). Phông nền đổi cho cả sân khấu, mọi nhân vật đều thấy.',
    'switch backdrop to [Night] → the whole stage background changes', ['looks', 'sprites-costumes-backdrops'], true,
    null, ['looks_nextbackdrop', 'looks_switchbackdroptoandwait']);
  b('looks_switchbackdroptoandwait', 'looks', 'stack', 'switch backdrop to [backdrop1] and wait', 'đổi phông nền thành [backdrop1] và chờ',
    'Đổi phông nền rồi chờ cho mọi chương trình "when backdrop switches to" của phông đó chạy xong mới chạy tiếp. Chỉ dùng ở sân khấu.',
    'switch backdrop to [Night] and wait → waits for the scripts that start on Night', ['looks', 'sprites-costumes-backdrops', 'events'], false,
    null, ['looks_switchbackdropto', 'event_whenbackdropswitchesto']);
  b('looks_nextbackdrop', 'looks', 'stack', 'next backdrop', 'phông nền kế tiếp',
    'Chuyển sang phông nền tiếp theo; nếu đang ở phông cuối thì quay về phông số 1.',
    '2 backdrops, on backdrop 2: next backdrop → backdrop 1', ['looks', 'sprites-costumes-backdrops'], false,
    null, ['looks_switchbackdropto']);
  b('looks_changesizeby', 'looks', 'stack', 'change size by (10)', 'thay đổi kích thước một lượng (10)',
    'Cộng thêm số đã cho vào kích thước (tính bằng phần trăm): số dương làm nhân vật to hơn, số âm làm nhỏ hơn. Kích thước có giới hạn nhỏ nhất và lớn nhất.',
    'size 100: change size by (10) → size 110', ['looks', 'sequence', 'loop'], true,
    'change cộng thêm vào kích thước hiện tại, set đặt kích thước mới.', ['looks_setsizeto', 'looks_size']);
  b('looks_setsizeto', 'looks', 'stack', 'set size to (100) %', 'đặt kích thước bằng (100) %',
    'Đặt kích thước nhân vật theo phần trăm so với kích thước gốc: 100 là gốc, 50 là một nửa, 200 là gấp đôi. Giá trị quá nhỏ hoặc quá lớn sẽ bị giới hạn.',
    'set size to (50) % → sprite is half its original size', ['looks', 'sequence'], true,
    null, ['looks_changesizeby']);
  b('looks_changeeffectby', 'looks', 'stack', 'change [color] effect by (25)', 'thay đổi hiệu ứng [màu] một lượng (25)',
    'Cộng thêm số đã cho vào hiệu ứng đã chọn (color, fisheye, whirl, pixelate, mosaic, brightness, ghost). Ví dụ hiệu ứng color đổi màu nhân vật, ghost làm nhân vật mờ dần.',
    'change [ghost] effect by (25) four times → sprite becomes invisible', ['looks', 'loop'], false,
    'Hiệu ứng ghost chạy từ 0 (rõ) đến 100 (vô hình).', ['looks_seteffectto', 'looks_cleargraphiceffects']);
  b('looks_seteffectto', 'looks', 'stack', 'set [color] effect to (0)', 'đặt hiệu ứng [màu] bằng (0)',
    'Đặt hiệu ứng đã chọn về đúng giá trị cho trước; 0 là không có hiệu ứng.',
    'set [ghost] effect to (50) → sprite half transparent', ['looks'], false,
    null, ['looks_changeeffectby', 'looks_cleargraphiceffects']);
  b('looks_cleargraphiceffects', 'looks', 'stack', 'clear graphic effects', 'xoá hiệu ứng hình ảnh',
    'Đưa mọi hiệu ứng hình ảnh (color, ghost, whirl...) của nhân vật về 0 như ban đầu.',
    'after change [color] effect by (50), clear graphic effects → normal colours', ['looks'], false,
    null, ['looks_seteffectto']);
  b('looks_show', 'looks', 'stack', 'show', 'hiện',
    'Làm nhân vật hiện ra trên sân khấu. Nhân vật có thể bị đè dưới nhân vật khác nếu lớp thấp hơn.',
    'hide then show → sprite disappears then appears again', ['looks', 'sprites-costumes-backdrops', 'sequence'], true,
    'Khi bắt đầu trò chơi thường dùng show; hide chỉ ẩn chứ không xoá nhân vật.', ['looks_hide']);
  b('looks_hide', 'looks', 'stack', 'hide', 'ẩn',
    'Làm nhân vật biến mất khỏi sân khấu. Nhân vật vẫn còn, vẫn chạy chương trình và vẫn có thể được show lại; khi ẩn thì không bị nhấp chuột và khối touching không phát hiện nó.',
    'hide → sprite invisible but still in the project', ['looks', 'sprites-costumes-backdrops', 'sequence'], true,
    null, ['looks_show']);
  b('looks_gotofrontback', 'looks', 'stack', 'go to [front] layer', 'chuyển lên lớp [trước]',
    'Đưa nhân vật lên lớp trên cùng (front) hoặc xuống lớp dưới cùng (back) của các nhân vật. Nhân vật ở lớp trên sẽ che nhân vật ở lớp dưới.',
    'go to [front] layer → sprite is drawn above the others', ['looks', 'sprites-costumes-backdrops'], false,
    null, ['looks_goforwardbackwardlayers']);
  b('looks_goforwardbackwardlayers', 'looks', 'stack', 'go [forward] (1) layers', 'chuyển [lên] (1) lớp',
    'Đưa nhân vật lên (forward) hoặc xuống (backward) đúng số lớp đã cho so với các nhân vật khác.',
    'go [backward] (1) layers → sprite moves behind the one just below it', ['looks'], false,
    null, ['looks_gotofrontback']);
  b('looks_costumenumbername', 'looks', 'reporter', 'costume [number]', 'trang phục [số]',
    'Cho biết số thứ tự (number) hoặc tên (name) của trang phục hiện tại. Số thứ tự đánh từ 1.',
    'sprite on its 2nd costume, costume [number] → 2', ['looks', 'sprites-costumes-backdrops'], false,
    null, ['looks_nextcostume']);
  b('looks_backdropnumbername', 'looks', 'reporter', 'backdrop [number]', 'phông nền [số]',
    'Cho biết số thứ tự (number) hoặc tên (name) của phông nền hiện tại.',
    'on the first backdrop, backdrop [number] → 1', ['looks', 'sprites-costumes-backdrops'], false,
    null, ['looks_nextbackdrop']);
  b('looks_size', 'looks', 'reporter', 'size', 'kích thước',
    'Cho biết kích thước hiện tại của nhân vật theo phần trăm (100 là kích thước gốc).',
    'after set size to (150) %, size → 150', ['looks', 'condition'], false,
    null, ['looks_setsizeto']);

  /* ---------------- SOUND ---------------- */
  b('sound_playuntildone', 'sound', 'stack', 'play sound [Meow] until done', 'phát âm thanh [Meow] đến khi xong',
    'Phát âm thanh đã chọn và chờ phát hết mới chạy khối tiếp theo. Dùng khi muốn các việc xảy ra lần lượt, sau khi âm thanh kết thúc.',
    'play sound [Meow] until done; say [Hi] → the sprite speaks after the sound ends', ['sound', 'sequence'], true,
    'Khác start sound: start sound không chờ.', ['sound_play']);
  b('sound_play', 'sound', 'stack', 'start sound [Meow]', 'bắt đầu phát âm thanh [Meow]',
    'Bắt đầu phát âm thanh rồi chạy ngay khối tiếp theo mà không chờ âm thanh phát xong. Nhờ vậy vừa phát nhạc vừa làm việc khác.',
    'start sound [Pop]; move (10) steps → sound and movement happen together', ['sound', 'sequence'], true,
    null, ['sound_playuntildone', 'sound_stopallsounds']);
  b('sound_stopallsounds', 'sound', 'stack', 'stop all sounds', 'dừng mọi âm thanh',
    'Dừng tất cả các âm thanh đang phát của mọi nhân vật.',
    'start sound [Drum Loop]; wait (3) seconds; stop all sounds → plays for 3 s', ['sound', 'sequence'], false,
    null, ['sound_play']);
  b('sound_changeeffectby', 'sound', 'stack', 'change [pitch] effect by (10)', 'thay đổi hiệu ứng [cao độ] một lượng (10)',
    'Cộng thêm số đã cho vào hiệu ứng âm thanh (pitch làm giọng cao hay thấp, pan left/right chuyển âm sang loa trái hoặc phải).',
    'change [pitch] effect by (10) → sound a little higher', ['sound'], false,
    null, ['sound_seteffectto', 'sound_cleareffects']);
  b('sound_seteffectto', 'sound', 'stack', 'set [pitch] effect to (100)', 'đặt hiệu ứng [cao độ] bằng (100)',
    'Đặt hiệu ứng âm thanh đã chọn (pitch hoặc pan left/right) về đúng giá trị đã cho.',
    'set [pan left/right] effect to (-100) → sound only from the left speaker', ['sound'], false,
    null, ['sound_changeeffectby', 'sound_cleareffects']);
  b('sound_cleareffects', 'sound', 'stack', 'clear sound effects', 'xoá hiệu ứng âm thanh',
    'Xoá mọi hiệu ứng âm thanh (pitch, pan) về như ban đầu.',
    'clear sound effects → normal sound again', ['sound'], false,
    null, ['sound_seteffectto']);
  b('sound_changevolumeby', 'sound', 'stack', 'change volume by (-10)', 'thay đổi âm lượng một lượng (-10)',
    'Cộng thêm số đã cho vào âm lượng: số dương to lên, số âm nhỏ đi. Âm lượng luôn nằm trong khoảng 0 đến 100.',
    'volume 50: change volume by (-10) → volume 40', ['sound', 'sequence'], false,
    null, ['sound_setvolumeto', 'sound_volume']);
  b('sound_setvolumeto', 'sound', 'stack', 'set volume to (100) %', 'đặt âm lượng bằng (100) %',
    'Đặt âm lượng bằng đúng giá trị đã cho (0 là tắt tiếng, 100 là to nhất).',
    'set volume to (0) % → silent', ['sound', 'sequence'], false,
    null, ['sound_changevolumeby']);
  b('sound_volume', 'sound', 'reporter', 'volume', 'âm lượng',
    'Cho biết âm lượng hiện tại từ 0 đến 100.',
    'after set volume to (30) %, volume → 30', ['sound', 'condition'], false,
    null, ['sound_setvolumeto']);

  /* ---------------- EVENTS ---------------- */
  b('event_whenflagclicked', 'events', 'hat', 'when green flag clicked', 'khi bấm cờ xanh',
    'Chương trình bên dưới bắt đầu chạy khi người dùng bấm vào lá cờ xanh phía trên sân khấu. Đây là khối mở đầu phổ biến nhất. Nhiều chương trình cùng có khối này sẽ chạy cùng lúc.',
    'when green flag clicked; move (10) steps → sprite moves after the flag is clicked', ['events', 'sequence', 'debugging'], true,
    'Chương trình không có khối mũ thì không tự chạy.', ['event_whenkeypressed']);
  b('event_whenkeypressed', 'events', 'hat', 'when [space] key pressed', 'khi bấm phím [space]',
    'Chương trình bên dưới chạy mỗi khi người dùng nhấn phím đã chọn (space, các phím mũi tên, chữ cái, số hoặc any). Nhấn một lần thì chạy một lần.',
    'when [right arrow] key pressed; change x by (10) → sprite moves right on each press', ['events', 'input', 'motion', 'sequence'], true,
    'Đổi phím trong menu thả xuống; để đi 4 hướng cần 4 chương trình với 4 phím khác nhau.', ['sensing_keypressed']);
  b('event_whenthisspriteclicked', 'events', 'hat', 'when this sprite clicked', 'khi nhấp vào nhân vật này',
    'Chương trình bên dưới chạy khi người dùng nhấp chuột vào chính nhân vật này (hoặc chạm vào nhân vật trên màn hình cảm ứng).',
    'when this sprite clicked; say [Ouch!] for (1) seconds', ['events', 'input', 'sequence'], true,
    'Nhân vật bị hide thì không nhấp được.', ['event_whenstageclicked']);
  b('event_whenstageclicked', 'events', 'hat', 'when stage clicked', 'khi nhấp vào sân khấu',
    'Chương trình bên dưới chạy khi người dùng nhấp vào sân khấu (nền). Khối này chỉ có trong phần Events của Stage.',
    'when stage clicked; switch backdrop to [backdrop2]', ['events', 'input', 'sprites-costumes-backdrops'], false,
    null, ['event_whenthisspriteclicked']);
  b('event_whenbackdropswitchesto', 'events', 'hat', 'when backdrop switches to [backdrop1]', 'khi phông nền đổi thành [backdrop1]',
    'Chương trình bên dưới chạy khi phông nền của sân khấu được đổi thành phông đã chọn.',
    'when backdrop switches to [Night]; show → the sprite appears at night', ['events', 'sprites-costumes-backdrops'], false,
    null, ['looks_switchbackdropto']);
  b('event_whengreaterthan', 'events', 'hat', 'when [loudness] > (10)', 'khi [độ ồn] > (10)',
    'Chương trình bên dưới chạy khi độ ồn (loudness) hoặc đồng hồ (timer) vượt quá giá trị đã cho. Chạy một lần mỗi lần giá trị vừa vượt qua ngưỡng.',
    'when [timer] > (10); say [Time is up!] → speaks after 10 seconds', ['events', 'sensing-collision'], false,
    null, ['sensing_timer', 'sensing_loudness']);
  b('event_whenbroadcastreceived', 'events', 'hat', 'when I receive [message1]', 'khi nhận được thông điệp [message1]',
    'Chương trình bên dưới chạy khi có bất kỳ nhân vật nào (hoặc sân khấu) phát đúng thông điệp này bằng khối broadcast. Dùng để các nhân vật phối hợp với nhau.',
    'Cat: broadcast [go]; Dog: when I receive [go] → Dog starts running', ['broadcast', 'events', 'sequence'], true,
    'Tên thông điệp ở khối broadcast và when I receive phải giống nhau.', ['event_broadcast']);
  b('event_broadcast', 'events', 'stack', 'broadcast [message1]', 'phát thông điệp [message1]',
    'Gửi thông điệp đến mọi nhân vật và sân khấu. Mọi khối "when I receive" cùng tên bắt đầu chạy ngay; chương trình phát thì chạy tiếp mà không chờ.',
    'broadcast [start] → every "when I receive [start]" script runs', ['broadcast', 'events', 'sequence'], true,
    'Nếu không có nhân vật nào nhận thì không có gì xảy ra.', ['event_whenbroadcastreceived', 'event_broadcastandwait']);
  b('event_broadcastandwait', 'events', 'stack', 'broadcast [message1] and wait', 'phát thông điệp [message1] và chờ',
    'Gửi thông điệp rồi chờ cho tất cả chương trình nhận thông điệp đó chạy xong thì mới chạy khối tiếp theo.',
    'broadcast [jump] and wait; say [Done] → says Done after the jump scripts finish', ['broadcast', 'events', 'sequence'], true,
    'Khác broadcast ở chỗ có chờ: dùng để đảm bảo thứ tự các việc.', ['event_broadcast']);

  /* ---------------- CONTROL ---------------- */
  b('control_wait', 'control', 'stack', 'wait (1) seconds', 'chờ (1) giây',
    'Dừng chương trình đúng số giây đã cho rồi mới chạy khối tiếp theo. Các chương trình khác vẫn chạy bình thường trong lúc chờ.',
    'say [A] ; wait (2) seconds; say [B] → B appears 2 s after A', ['sequence', 'loop', 'debugging'], true,
    null, ['control_wait_until']);
  b('control_repeat', 'control', 'c', 'repeat (10)', 'lặp lại (10) lần',
    'Chạy các khối nằm bên trong đúng số lần đã cho rồi mới chạy khối phía dưới. Kết quả cuối cùng bằng kết quả một lần lặp nhân với số lần lặp.',
    'repeat (4): move (10) steps; turn ↻ (90) degrees → draws a square if the pen is down', ['loop', 'sequence', 'pen', 'algorithm-thinking', 'debugging'], true,
    'Số lần lặp là số nguyên; số thập phân sẽ được làm tròn.', ['control_forever', 'control_repeat_until']);
  b('control_forever', 'control', 'cap', 'forever', 'lặp lại mãi mãi',
    'Chạy các khối bên trong lặp đi lặp lại mãi cho đến khi bấm nút dừng hoặc gặp khối stop. Khối này không gắn được khối nào bên dưới vì không bao giờ chạy tới.',
    'forever: move (10) steps; if on edge, bounce → moves back and forth endlessly', ['loop', 'sequence', 'debugging', 'algorithm-thinking'], true,
    'Các khối đặt sau forever sẽ không bao giờ được chạy.', ['control_repeat', 'control_stop']);
  b('control_if', 'control', 'c', 'if <> then', 'nếu <> thì',
    'Kiểm tra điều kiện: nếu ĐÚNG thì chạy các khối bên trong, nếu SAI thì bỏ qua và chạy tiếp khối phía dưới. Chỉ kiểm tra một lần.',
    'if <(score) > (5)> then say [Win!] → says Win! only when score is greater than 5', ['condition', 'sequence', 'sensing-collision', 'algorithm-thinking', 'debugging'], true,
    'Muốn kiểm tra liên tục thì đặt if trong forever.', ['control_if_else']);
  b('control_if_else', 'control', 'c', 'if <> then else', 'nếu <> thì ... nếu không thì',
    'Nếu điều kiện đúng thì chạy nhánh "then" ở trên, nếu sai thì chạy nhánh "else" ở dưới. Luôn chạy đúng một trong hai nhánh.',
    'if <(x position) < (0)> then say [left] else say [right]', ['condition', 'sequence', 'algorithm-thinking', 'debugging'], true,
    null, ['control_if']);
  b('control_wait_until', 'control', 'stack', 'wait until <>', 'chờ cho đến khi <>',
    'Dừng chương trình cho đến khi điều kiện trở thành đúng, sau đó chạy khối tiếp theo. Nếu điều kiện đã đúng sẵn thì chạy tiếp ngay.',
    'wait until <touching [Cat]?>; say [Caught!] → speaks when it touches Cat', ['condition', 'sensing-collision', 'sequence', 'events'], true,
    'Khác if: wait until chờ cho đến khi điều kiện đúng, còn if chỉ nhìn một lần.', ['control_if', 'control_repeat_until']);
  b('control_repeat_until', 'control', 'c', 'repeat until <>', 'lặp lại cho đến khi <>',
    'Lặp các khối bên trong cho đến khi điều kiện trở thành đúng thì dừng. Điều kiện được kiểm tra trước mỗi lần lặp; nếu đúng ngay từ đầu thì không chạy lần nào.',
    'repeat until <(x position) > (100)>: change x by (10) → stops when x is above 100', ['loop', 'condition', 'sensing-collision', 'algorithm-thinking', 'debugging'], true,
    'Lặp khi điều kiện còn SAI, dừng khi ĐÚNG.', ['control_repeat', 'control_wait_until']);
  b('control_stop', 'control', 'cap', 'stop [all]', 'dừng [tất cả]',
    'Dừng chương trình theo lựa chọn: all (mọi chương trình của mọi nhân vật), this script (chỉ chương trình này), other scripts in sprite (các chương trình khác của nhân vật này). Khối này kết thúc chồng khối nên không gắn khối nào bên dưới.',
    'if <touching [Wall]?> then stop [all] → game ends on touching the wall', ['sequence', 'condition', 'debugging'], true,
    null, ['control_forever']);
  b('control_start_as_clone', 'control', 'hat', 'when I start as a clone', 'khi tôi bắt đầu là một bản sao',
    'Chương trình bên dưới chạy riêng cho từng bản sao ngay khi bản sao được tạo ra.',
    'when I start as a clone; go to [random position] → each clone appears at a random place', ['clones', 'events'], false,
    null, ['control_create_clone_of']);
  b('control_create_clone_of', 'control', 'stack', 'create clone of [myself]', 'tạo bản sao của [chính tôi]',
    'Tạo thêm một bản sao của nhân vật được chọn (myself là chính nhân vật đang chạy chương trình). Bản sao giống bản gốc về vị trí, hướng, trang phục và chạy chương trình "when I start as a clone".',
    'repeat (3): create clone of [myself] → 3 clones plus the original = 4 sprites', ['clones', 'loop', 'sequence'], false,
    'Số nhân vật = bản gốc + số bản sao.', ['control_delete_this_clone', 'control_start_as_clone']);
  b('control_delete_this_clone', 'control', 'cap', 'delete this clone', 'xoá bản sao này',
    'Xoá bản sao đang chạy chương trình này. Khối chỉ có tác dụng với bản sao; bản gốc không bị xoá. Là khối kết thúc nên không gắn khối nào bên dưới.',
    'when I start as a clone; wait (2) seconds; delete this clone → each clone lives 2 s', ['clones', 'sequence'], false,
    null, ['control_create_clone_of']);

  /* ---------------- SENSING ---------------- */
  b('sensing_touchingobject', 'sensing', 'boolean', 'touching [mouse-pointer]?', 'đang chạm [con trỏ chuột]?',
    'Đúng nếu nhân vật đang chạm vào con trỏ chuột, mép sân khấu hoặc một nhân vật khác (tuỳ menu chọn); ngược lại là sai. Nhân vật bị ẩn thì không chạm được.',
    'forever: if <touching [Cat]?> then say [Caught!]', ['sensing-collision', 'condition', 'algorithm-thinking'], true,
    'Phải đặt trong if (thường nằm trong forever) để kiểm tra liên tục.', ['sensing_touchingcolor']);
  b('sensing_touchingcolor', 'sensing', 'boolean', 'touching color [ ]?', 'đang chạm màu [ ]?',
    'Đúng nếu nhân vật chạm vào đúng màu đã chọn (dùng ống hút để lấy màu từ sân khấu); ngược lại sai.',
    'if <touching color [red]?> then go to x: (0) y: (0) → back to start when it hits red', ['sensing-collision', 'condition'], false,
    'Màu phải khớp chính xác với màu trên sân khấu.', ['sensing_coloristouchingcolor']);
  b('sensing_coloristouchingcolor', 'sensing', 'boolean', 'color [ ] is touching [ ]?', 'màu [ ] đang chạm màu [ ]?',
    'Đúng nếu một màu cụ thể trên nhân vật (màu thứ nhất) đang chạm vào một màu khác trên sân khấu (màu thứ hai).',
    'color [green] is touching [black]? → true if the green part touches a black line', ['sensing-collision', 'condition'], false,
    null, ['sensing_touchingcolor']);
  b('sensing_distanceto', 'sensing', 'reporter', 'distance to [mouse-pointer]', 'khoảng cách tới [con trỏ chuột]',
    'Cho biết khoảng cách (tính bằng điểm ảnh) từ nhân vật đến con trỏ chuột hoặc một nhân vật khác.',
    'if <(distance to [Cat]) < (50)> then say [Close!]', ['sensing-collision', 'condition', 'operators'], false,
    null, ['sensing_touchingobject']);
  b('sensing_askandwait', 'sensing', 'stack', 'ask [What\'s your name?] and wait', 'hỏi [Bạn tên là gì?] và chờ',
    'Nhân vật hỏi câu đã cho và hiện ô nhập chữ ở dưới sân khấu. Chương trình dừng cho đến khi người dùng gõ xong và nhấn Enter; câu trả lời được lưu vào answer.',
    'ask [How old are you?] and wait; say (answer) → repeats the typed text', ['input', 'sequence', 'sensing-collision'], true,
    null, ['sensing_answer']);
  b('sensing_answer', 'sensing', 'reporter', 'answer', 'câu trả lời',
    'Cho biết câu trả lời người dùng vừa gõ ở lần ask and wait gần nhất. Giá trị là chữ, nhưng nếu là số thì dùng tính toán được. Ask lần sau sẽ thay giá trị cũ.',
    'ask [Your age?] and wait; say (join [You are ] (answer))', ['input', 'variables', 'operators'], true,
    'Muốn dùng lâu dài thì lưu answer vào một biến.', ['sensing_askandwait']);
  b('sensing_keypressed', 'sensing', 'boolean', 'key [space] pressed?', 'phím [space] đang được nhấn?',
    'Đúng khi phím đã chọn đang được giữ xuống ở lúc kiểm tra; sai nếu không. Dùng trong if bên trong forever để nhân vật di chuyển liên tục khi giữ phím.',
    'forever: if <key [right arrow] pressed?> then change x by (5)', ['input', 'condition', 'sensing-collision', 'motion'], true,
    'Khác "when key pressed": khối này là điều kiện, cần đặt trong if.', ['event_whenkeypressed']);
  b('sensing_mousedown', 'sensing', 'boolean', 'mouse down?', 'chuột đang được nhấn?',
    'Đúng khi nút chuột đang được nhấn giữ (ở bất kỳ đâu), sai nếu không nhấn.',
    'forever: if <mouse down?> then go to [mouse-pointer]', ['input', 'condition', 'sensing-collision'], false,
    null, ['sensing_mousex']);
  b('sensing_mousex', 'sensing', 'reporter', 'mouse x', 'toạ độ x của chuột',
    'Cho biết toạ độ x (từ -240 đến 240) của con trỏ chuột trên sân khấu.',
    'forever: set x to (mouse x) → sprite follows the mouse horizontally', ['input', 'coordinates-stage', 'sensing-collision'], false,
    null, ['sensing_mousey']);
  b('sensing_mousey', 'sensing', 'reporter', 'mouse y', 'toạ độ y của chuột',
    'Cho biết toạ độ y (từ -180 đến 180) của con trỏ chuột trên sân khấu.',
    'go to x: (mouse x) y: (mouse y) → sprite goes to the pointer', ['input', 'coordinates-stage', 'sensing-collision'], false,
    null, ['sensing_mousex']);
  b('sensing_setdragmode', 'sensing', 'stack', 'set drag mode [draggable]', 'đặt chế độ kéo [kéo được]',
    'Cho phép (draggable) hoặc không cho phép (not draggable) người chơi dùng chuột kéo nhân vật khi chạy chương trình trên sân khấu.',
    'set drag mode [draggable] → the player can drag the sprite', ['input', 'sensing-collision'], false,
    null, []);
  b('sensing_loudness', 'sensing', 'reporter', 'loudness', 'độ ồn',
    'Cho biết độ ồn từ micro, từ 0 đến 100. Cần cho phép dùng micro.',
    'if <(loudness) > (30)> then say [Too loud!]', ['sensing-collision', 'input'], false,
    null, ['event_whengreaterthan']);
  b('sensing_timer', 'sensing', 'reporter', 'timer', 'đồng hồ bấm giờ',
    'Cho biết số giây đã trôi qua kể từ lúc bấm cờ xanh (hoặc từ lúc reset timer). Số này có phần thập phân.',
    'reset timer; wait (3) seconds; say (timer) → about 3', ['sensing-collision', 'variables', 'condition'], true,
    'Dùng timer để đo thời gian chơi game.', ['sensing_resettimer']);
  b('sensing_resettimer', 'sensing', 'stack', 'reset timer', 'đặt lại đồng hồ',
    'Đưa timer về 0 để bắt đầu đo thời gian lại từ đầu.',
    'reset timer at the start of a game → timer measures game time', ['sensing-collision', 'sequence'], false,
    null, ['sensing_timer']);
  b('sensing_of', 'sensing', 'reporter', '[x position] of [Sprite1]', '[toạ độ x] của [Sprite1]',
    'Cho biết một thuộc tính (x position, y position, direction, costume #, costume name, size, volume hoặc một biến) của nhân vật hoặc sân khấu khác.',
    '[x position] of [Cat] → current x of the Cat sprite', ['sensing-collision', 'variables', 'coordinates-stage'], false,
    null, []);
  b('sensing_current', 'sensing', 'reporter', 'current [year]', 'hiện tại [năm]',
    'Cho biết thời gian hiện tại của máy tính: year (năm), month (tháng), date (ngày trong tháng), day of week (thứ, Chủ nhật = 1), hour (giờ), minute (phút) hoặc second (giây).',
    'current [hour] → 14 at two in the afternoon', ['sensing-collision', 'variables'], false,
    null, []);
  b('sensing_dayssince2000', 'sensing', 'reporter', 'days since 2000', 'số ngày kể từ năm 2000',
    'Cho biết số ngày (có phần thập phân) đã trôi qua từ ngày 1 tháng 1 năm 2000 đến hiện tại.',
    'days since 2000 → a number like 9000.5', ['sensing-collision', 'operators'], false,
    null, []);
  b('sensing_username', 'sensing', 'reporter', 'username', 'tên người dùng',
    'Cho biết tên tài khoản Scratch của người đang chạy dự án; nếu chưa đăng nhập thì trống.',
    'say (username) → shows the Scratch account name', ['input', 'sensing-collision'], false,
    null, []);

  /* ---------------- OPERATORS ---------------- */
  b('operator_add', 'operators', 'reporter', '( ) + ( )', '( ) + ( )',
    'Cộng hai số và trả về tổng.', '(3) + (4) → 7', ['operators', 'variables'], true,
    'Có thể thả khối khác vào các ô: ((2) + (3)) + (4).', ['operator_subtract', 'operator_join']);
  b('operator_subtract', 'operators', 'reporter', '( ) - ( )', '( ) - ( )',
    'Trừ số thứ hai khỏi số thứ nhất và trả về hiệu.', '(10) - (4) → 6', ['operators', 'variables'], true,
    null, ['operator_add']);
  b('operator_multiply', 'operators', 'reporter', '( ) * ( )', '( ) * ( )',
    'Nhân hai số và trả về tích.', '(6) * (7) → 42', ['operators', 'variables'], true,
    null, ['operator_divide']);
  b('operator_divide', 'operators', 'reporter', '( ) / ( )', '( ) / ( )',
    'Chia số thứ nhất cho số thứ hai và trả về thương, có thể là số thập phân. Chia cho 0 cho kết quả vô cực (Infinity), không phải lỗi.',
    '(7) / (2) → 3.5', ['operators', 'variables'], true,
    'Muốn lấy thương nguyên hãy kết hợp với round hoặc floor.', ['operator_mod', 'operator_round']);
  b('operator_random', 'operators', 'reporter', 'pick random (1) to (10)', 'chọn ngẫu nhiên từ (1) đến (10)',
    'Chọn ngẫu nhiên một số trong khoảng đã cho, bao gồm cả hai đầu. Nếu cả hai số đều là số nguyên thì kết quả cũng là số nguyên; nếu một số có phần thập phân thì kết quả có thể là số thập phân.',
    'pick random (1) to (6) → one of 1, 2, 3, 4, 5, 6 (like a dice)', ['operators', 'variables', 'algorithm-thinking'], true,
    'Mỗi lần chạy có thể cho kết quả khác nhau.', ['motion_goto']);
  b('operator_gt', 'operators', 'boolean', '( ) > ( )', '( ) > ( )',
    'Đúng nếu số thứ nhất LỚN HƠN số thứ hai, sai nếu không.', '(5) > (3) → true; (3) > (5) → false', ['operators', 'condition'], true,
    'Hai số bằng nhau thì > và < đều sai.', ['operator_lt', 'operator_equals']);
  b('operator_lt', 'operators', 'boolean', '( ) < ( )', '( ) < ( )',
    'Đúng nếu số thứ nhất NHỎ HƠN số thứ hai, sai nếu không.', '(3) < (5) → true', ['operators', 'condition'], true,
    null, ['operator_gt']);
  b('operator_equals', 'operators', 'boolean', '( ) = ( )', '( ) = ( )',
    'Đúng nếu hai giá trị bằng nhau, sai nếu khác. So sánh chữ không phân biệt hoa thường: "A" = "a" là đúng.',
    '(2 + 2) = (4) → true', ['operators', 'condition'], true,
    'Khối này dùng để so sánh, không phải để gán giá trị (muốn gán dùng set).', ['operator_gt', 'data_setvariableto']);
  b('operator_and', 'operators', 'boolean', '<> and <>', '<> và <>',
    'Đúng chỉ khi CẢ HAI điều kiện cùng đúng; nếu một trong hai sai thì sai.',
    '<(5) > (3)> and <(2) > (4)> → false', ['operators', 'condition'], true,
    null, ['operator_or', 'operator_not']);
  b('operator_or', 'operators', 'boolean', '<> or <>', '<> hoặc <>',
    'Đúng khi ÍT NHẤT MỘT điều kiện đúng; chỉ sai khi cả hai cùng sai.',
    '<(5) > (3)> or <(2) > (4)> → true', ['operators', 'condition'], true,
    null, ['operator_and']);
  b('operator_not', 'operators', 'boolean', 'not <>', 'không phải <>',
    'Đảo ngược: điều kiện đúng thì thành sai, điều kiện sai thì thành đúng.',
    'not <(3) > (5)> → true', ['operators', 'condition'], true,
    null, ['operator_and', 'operator_or']);
  b('operator_join', 'operators', 'reporter', 'join [apple ] [banana]', 'nối [apple ] [banana]',
    'Nối hai chuỗi chữ lại với nhau thành một chuỗi, không thêm dấu cách nào. Với số, kết quả là chuỗi chứ không phải phép cộng.',
    'join [Hello ] [Mai] → "Hello Mai"; join (1) (2) → 12', ['operators', 'variables', 'input'], true,
    'Muốn có dấu cách thì phải gõ dấu cách vào ô chữ.', ['operator_add', 'sensing_answer']);
  b('operator_letter_of', 'operators', 'reporter', 'letter (1) of [apple]', 'chữ cái thứ (1) của [apple]',
    'Lấy ký tự ở vị trí đã cho trong chuỗi; vị trí đếm từ 1. Nếu vị trí vượt quá độ dài thì kết quả là trống.',
    'letter (1) of [apple] → "a"; letter (3) of [apple] → "p"', ['operators', 'variables'], false,
    'Đếm từ 1, không phải từ 0.', ['operator_length']);
  b('operator_length', 'operators', 'reporter', 'length of [apple]', 'độ dài của [apple]',
    'Cho biết chuỗi có bao nhiêu ký tự (kể cả dấu cách và số).',
    'length of [apple] → 5; length of [hi there] → 8', ['operators', 'variables'], false,
    'Dấu cách cũng được tính là một ký tự.', ['operator_letter_of']);
  b('operator_contains', 'operators', 'boolean', '[apple] contains [a]?', '[apple] có chứa [a]?',
    'Đúng nếu chuỗi thứ nhất có chứa chuỗi thứ hai (không phân biệt hoa thường), sai nếu không.',
    '[apple] contains [pp]? → true; [apple] contains [z]? → false', ['operators', 'condition'], false,
    null, ['operator_length']);
  b('operator_mod', 'operators', 'reporter', '( ) mod ( )', '( ) chia lấy dư ( )',
    'Trả về số dư của phép chia số thứ nhất cho số thứ hai. Dùng để kiểm tra số chẵn lẻ: số chẵn khi chia 2 dư 0.',
    '(7) mod (2) → 1; (10) mod (5) → 0', ['operators', 'condition', 'algorithm-thinking'], true,
    'Một số là số chẵn nếu (số mod 2) = 0.', ['operator_divide']);
  b('operator_round', 'operators', 'reporter', 'round ( )', 'làm tròn ( )',
    'Làm tròn số thập phân đến số nguyên gần nhất; phần thập phân từ 0,5 trở lên thì làm tròn lên.',
    'round (3.6) → 4; round (3.4) → 3; round (2.5) → 3', ['operators'], false,
    null, ['operator_mathop', 'operator_divide']);
  b('operator_mathop', 'operators', 'reporter', '[abs] of ( )', '[trị tuyệt đối] của ( )',
    'Tính một hàm toán học của số: abs (bỏ dấu âm), floor (làm tròn xuống), ceiling (làm tròn lên), sqrt (căn bậc hai), sin, cos, tan, asin, acos, atan, ln, log, e ^, 10 ^.',
    '[sqrt] of (25) → 5; [abs] of (-7) → 7; [floor] of (3.9) → 3', ['operators'], false,
    'Chọn hàm ở menu thả xuống trong khối.', ['operator_round']);

  /* ---------------- VARIABLES ---------------- */
  b('data_variable', 'variables', 'reporter', '(my variable)', '(biến của tôi)',
    'Khối báo cáo giá trị hiện tại của biến (một số hoặc một chuỗi chữ). Tạo biến bằng nút Make a Variable, có thể chọn "for all sprites" (dùng chung) hoặc "for this sprite only" (riêng nhân vật).',
    'score is 5 → (score) reports 5', ['variables', 'operators', 'condition'], true,
    'Tên biến nên nói rõ ý nghĩa, ví dụ score, lives.', ['data_setvariableto', 'data_changevariableby']);
  b('data_setvariableto', 'variables', 'stack', 'set [my variable] to (0)', 'đặt [biến của tôi] bằng (0)',
    'Gán giá trị mới cho biến, xoá giá trị cũ. Thường dùng đầu chương trình để đặt biến về giá trị khởi đầu (ví dụ điểm = 0).',
    'set [score] to (0) → score = 0', ['variables', 'sequence', 'algorithm-thinking', 'debugging'], true,
    'Quên set về 0 lúc bắt đầu thì lần chơi sau điểm vẫn giữ giá trị cũ.', ['data_changevariableby']);
  b('data_changevariableby', 'variables', 'stack', 'change [my variable] by (1)', 'thay đổi [biến của tôi] một lượng (1)',
    'Cộng thêm số đã cho vào giá trị hiện tại của biến (số âm thì trừ đi). Dùng để đếm điểm, đếm lần lặp, tính tổng.',
    'score = 3: change [score] by (2) → score = 5', ['variables', 'loop', 'sequence'], true,
    'Giá trị mới = giá trị cũ + số đã cho.', ['data_setvariableto']);
  b('data_showvariable', 'variables', 'stack', 'show variable [my variable]', 'hiện biến [biến của tôi]',
    'Hiện ô theo dõi giá trị của biến lên sân khấu.', 'show variable [score] → a score box appears on the stage', ['variables'], false,
    null, ['data_hidevariable']);
  b('data_hidevariable', 'variables', 'stack', 'hide variable [my variable]', 'ẩn biến [biến của tôi]',
    'Ẩn ô theo dõi giá trị của biến khỏi sân khấu. Biến vẫn tồn tại và vẫn tính toán được.', 'hide variable [score] → the box disappears, value kept', ['variables'], false,
    null, ['data_showvariable']);

  /* ---------------- LISTS ---------------- */
  b('data_listcontents', 'lists', 'reporter', '(my list)', '(danh sách của tôi)',
    'Khối báo cáo toàn bộ nội dung của danh sách, các phần tử cách nhau bằng dấu cách. Tạo bằng nút Make a List.',
    'list = [a, b, c] → (my list) reports "a b c"', ['lists'], false,
    null, ['data_addtolist']);
  b('data_addtolist', 'lists', 'stack', 'add [thing] to [my list]', 'thêm [vật] vào [danh sách của tôi]',
    'Thêm một phần tử mới vào CUỐI danh sách. Độ dài danh sách tăng lên 1.',
    'list = [apple]: add [pear] to list → [apple, pear]', ['lists', 'sequence'], false,
    null, ['data_insertatlist']);
  b('data_deleteoflist', 'lists', 'stack', 'delete (1) of [my list]', 'xoá phần tử thứ (1) của [danh sách của tôi]',
    'Xoá phần tử ở vị trí đã cho; các phần tử sau dồn lên một vị trí. Có thể chọn all (xoá hết) hoặc last (phần tử cuối).',
    'list = [a, b, c]: delete (2) of list → [a, c]', ['lists', 'sequence'], false,
    'Vị trí đếm từ 1.', ['data_deletealloflist']);
  b('data_deletealloflist', 'lists', 'stack', 'delete all of [my list]', 'xoá tất cả của [danh sách của tôi]',
    'Xoá mọi phần tử, danh sách trở thành rỗng (độ dài 0).', 'delete all of list → []', ['lists'], false,
    null, ['data_deleteoflist']);
  b('data_insertatlist', 'lists', 'stack', 'insert [thing] at (1) of [my list]', 'chèn [vật] vào vị trí (1) của [danh sách của tôi]',
    'Chèn phần tử mới vào đúng vị trí đã cho; các phần tử từ vị trí đó trở đi bị đẩy xuống một vị trí. Độ dài tăng 1.',
    'list = [a, c]: insert [b] at (2) → [a, b, c]', ['lists', 'sequence'], false,
    null, ['data_addtolist', 'data_replaceitemoflist']);
  b('data_replaceitemoflist', 'lists', 'stack', 'replace item (1) of [my list] with [thing]', 'thay phần tử thứ (1) của [danh sách của tôi] bằng [vật]',
    'Thay phần tử ở vị trí đã cho bằng giá trị mới; độ dài danh sách giữ nguyên.',
    'list = [a, b, c]: replace item (2) with [x] → [a, x, c]', ['lists', 'sequence'], false,
    null, ['data_insertatlist']);
  b('data_itemoflist', 'lists', 'reporter', 'item (1) of [my list]', 'phần tử thứ (1) của [danh sách của tôi]',
    'Cho biết giá trị của phần tử ở vị trí đã cho; vị trí đếm từ 1. Nếu vị trí không có trong danh sách thì kết quả trống.',
    'list = [a, b, c]: item (3) → "c"; item (5) → "" (empty)', ['lists'], false,
    null, ['data_itemnumoflist']);
  b('data_itemnumoflist', 'lists', 'reporter', 'item # of [thing] in [my list]', 'vị trí của [vật] trong [danh sách của tôi]',
    'Cho biết vị trí đầu tiên của giá trị trong danh sách; nếu không có thì trả về 0.',
    'list = [a, b, a]: item # of [a] → 1; item # of [z] → 0', ['lists'], false,
    null, ['data_itemoflist']);
  b('data_lengthoflist', 'lists', 'reporter', 'length of [my list]', 'độ dài của [danh sách của tôi]',
    'Cho biết danh sách có bao nhiêu phần tử.', 'list = [a, b, c]: length → 3', ['lists'], false,
    null, ['data_addtolist']);
  b('data_listcontainsitem', 'lists', 'boolean', '[my list] contains [thing]?', '[danh sách của tôi] có chứa [vật]?',
    'Đúng nếu danh sách có chứa phần tử đó, sai nếu không.', 'list = [a, b]: contains [a]? → true', ['lists', 'condition'], false,
    null, ['data_itemnumoflist']);
  b('data_showlist', 'lists', 'stack', 'show list [my list]', 'hiện danh sách [danh sách của tôi]',
    'Hiện khung xem danh sách trên sân khấu.', 'show list [my list] → list box appears', ['lists'], false,
    null, ['data_hidelist']);
  b('data_hidelist', 'lists', 'stack', 'hide list [my list]', 'ẩn danh sách [danh sách của tôi]',
    'Ẩn khung xem danh sách khỏi sân khấu; dữ liệu vẫn còn.', 'hide list [my list] → box disappears, items kept', ['lists'], false,
    null, ['data_showlist']);

  /* ---------------- MY BLOCKS ---------------- */
  b('procedures_definition', 'myblocks', 'hat', 'define [block name]', 'định nghĩa [tên khối]',
    'Khối mũ chứa các khối tạo nên hành động của khối mới. Mỗi lần chương trình gọi khối mới, đoạn mã dưới "define" chạy một lần. Tạo bằng nút Make a Block.',
    'define [square]: repeat (4) (move (50) steps, turn ↻ (90) degrees)', ['my-blocks', 'events', 'algorithm-thinking'], false,
    null, ['procedures_call']);
  b('procedures_call', 'myblocks', 'stack', '[block name]', '[tên khối]',
    'Khối do bạn tạo ra. Khi chạy tới nó, Scratch chạy toàn bộ mã dưới khối define tương ứng rồi mới chạy khối kế tiếp. Có thể có ô nhập để truyền số hoặc chữ vào.',
    'square used 3 times → draws 3 squares without rewriting the code', ['my-blocks', 'sequence', 'algorithm-thinking'], false,
    'Dùng khối của tôi để khỏi viết lại đoạn mã giống nhau nhiều lần.', ['procedures_definition']);
  b('argument_reporter_string_number', 'myblocks', 'reporter', '(number or text)', '(số hoặc chữ)',
    'Ô nhập (input) kiểu số hoặc chữ của khối do bạn tạo. Chỉ dùng được bên dưới khối define; mang giá trị truyền vào khi khối được gọi.',
    'define [square (size)]: move (size) steps → size is set at each call', ['my-blocks', 'variables'], false,
    null, ['procedures_definition']);
  b('argument_reporter_boolean', 'myblocks', 'boolean', '<boolean>', '<đúng/sai>',
    'Ô nhập kiểu đúng/sai (boolean) của khối do bạn tạo. Chỉ dùng được bên dưới khối define, nhận giá trị đúng hoặc sai khi khối được gọi.',
    'define [check <ok>]: if <ok> then say [Yes]', ['my-blocks', 'condition'], false,
    null, ['procedures_definition']);

  /* ---------------- PEN (extension) ---------------- */
  b('pen_clear', 'pen', 'stack', 'erase all', 'xoá tất cả',
    'Xoá mọi nét vẽ của bút và mọi dấu stamp trên sân khấu. Nhân vật và phông nền vẫn giữ nguyên.',
    'erase all at the start → clean stage', ['pen', 'sequence'], true,
    null, ['pen_stamp', 'pen_penDown']);
  b('pen_stamp', 'pen', 'stack', 'stamp', 'đóng dấu',
    'In hình trang phục hiện tại của nhân vật lên sân khấu như con dấu; hình in lại ở nguyên chỗ khi nhân vật di chuyển đi.',
    'repeat (5): stamp; move (30) steps → 5 copies in a line', ['pen', 'loop'], false,
    null, ['pen_clear']);
  b('pen_penDown', 'pen', 'stack', 'pen down', 'hạ bút xuống',
    'Hạ bút: từ lúc này nhân vật di chuyển tới đâu sẽ vẽ nét tới đó cho đến khi gặp pen up.',
    'pen down; move (50) steps → a line of length 50', ['pen', 'sequence', 'motion'], true,
    'Thiếu pen down thì dù di chuyển cũng không có nét vẽ.', ['pen_penUp']);
  b('pen_penUp', 'pen', 'stack', 'pen up', 'nhấc bút lên',
    'Nhấc bút: nhân vật di chuyển nhưng không vẽ gì. Dùng để di chuyển sang chỗ khác mà không để lại nét.',
    'pen up; go to x: (100) y: (0) → no line drawn', ['pen', 'sequence'], true,
    null, ['pen_penDown']);
  b('pen_setPenColorToColor', 'pen', 'stack', 'set pen color to [color]', 'đặt màu bút thành [màu]',
    'Đổi màu của bút thành màu được chọn (bằng bảng màu hoặc ống hút). Các nét vẽ sau đó sẽ có màu này.',
    'set pen color to [red]; pen down; move (50) steps → a red line', ['pen', 'sequence'], true,
    null, ['pen_setPenColorParamTo']);
  b('pen_changePenColorParamBy', 'pen', 'stack', 'change pen [color] by (10)', 'thay đổi [màu] của bút một lượng (10)',
    'Cộng thêm số đã cho vào một thuộc tính của bút (color, saturation, brightness, transparency); mỗi thuộc tính chạy trong khoảng 0 đến 100.',
    'repeat (10): change pen [color] by (10) → colour changes on every step, rainbow', ['pen', 'loop'], false,
    null, ['pen_setPenColorParamTo']);
  b('pen_setPenColorParamTo', 'pen', 'stack', 'set pen [color] to (50)', 'đặt [màu] của bút bằng (50)',
    'Đặt thuộc tính của bút (color, saturation, brightness, transparency) bằng đúng số đã cho, khoảng 0 đến 100.',
    'set pen [brightness] to (100) → brightest pen', ['pen'], false,
    null, ['pen_changePenColorParamBy']);
  b('pen_changePenSizeBy', 'pen', 'stack', 'change pen size by (1)', 'thay đổi cỡ bút một lượng (1)',
    'Cộng thêm số đã cho vào độ dày của nét bút. Độ dày nhỏ nhất là 1.',
    'pen size 1: change pen size by (4) → size 5', ['pen', 'loop'], false,
    null, ['pen_setPenSizeTo']);
  b('pen_setPenSizeTo', 'pen', 'stack', 'set pen size to (1)', 'đặt cỡ bút bằng (1)',
    'Đặt độ dày của nét bút đúng bằng số đã cho (mặc định là 1).',
    'set pen size to (5); pen down; move (50) steps → a thick line', ['pen', 'sequence'], true,
    null, ['pen_changePenSizeBy']);

  /* ---------------- EXTENSIONS (mention only, not used at Grade 4) ---------------- */
  function ext(id, label, vi, how, types) {
    B.push({ id: id, op: null, extension: true, cat: 'extensions', shape: 'stack', label: label, vi: vi, how: how, example: 'Add it with the Add Extension button (bottom left).', types: types, grade4: false });
  }
  ext('ext_music', 'Music extension', 'Phần mở rộng Âm nhạc', 'Cung cấp các khối chơi trống, chơi nốt nhạc, đặt nhạc cụ và nhịp độ (tempo). Lớp 4 chưa dùng đến.', ['sound']);
  ext('ext_texttospeech', 'Text to Speech extension', 'Phần mở rộng Chuyển văn bản thành giọng nói', 'Cho nhân vật đọc to một câu chữ bằng giọng máy tính (cần Internet). Lớp 4 chưa dùng đến.', ['sound']);
  ext('ext_translate', 'Translate extension', 'Phần mở rộng Dịch', 'Dịch một đoạn chữ sang ngôn ngữ khác bằng dịch vụ trực tuyến. Lớp 4 chưa dùng đến.', ['operators']);
  ext('ext_videosensing', 'Video Sensing extension', 'Phần mở rộng Cảm biến video', 'Dùng camera để nhận biết chuyển động trước màn hình. Lớp 4 chưa dùng đến.', ['sensing-collision']);
  ext('ext_microbit', 'micro:bit extension', 'Phần mở rộng micro:bit', 'Kết nối Scratch với bo mạch micro:bit để nhận nút bấm, độ nghiêng và điều khiển đèn LED. Lớp 4 chưa dùng đến.', ['events']);
  ext('ext_makeymakey', 'Makey Makey extension', 'Phần mở rộng Makey Makey', 'Biến vật dụng dẫn điện (hoa quả, giấy bạc...) thành phím bàn phím để điều khiển Scratch. Lớp 4 chưa dùng đến.', ['events']);

  S.BLOCKS = B;
  S.BLOCK_BY_ID = {};
  B.forEach(function (x) { S.BLOCK_BY_ID[x.id] = x; });
  S.CATEGORY_BY_ID = {};
  S.CATEGORIES.forEach(function (c) { S.CATEGORY_BY_ID[c.id] = c; });
  S.TYPE_BY_ID = {};
  S.TYPES.forEach(function (t) { S.TYPE_BY_ID[t.id] = t; });
  S.blocksOfType = function (typeId) { return B.filter(function (x) { return x.types.indexOf(typeId) >= 0; }); };
  S.blocksOfCategory = function (catId) { return B.filter(function (x) { return x.cat === catId; }); };
})(globalThis);

(function (g) {
  const ITMC = (g.ITMC = g.ITMC || {});
  ITMC.SCRATCH = ITMC.SCRATCH || {};

  ITMC.SCRATCH.LESSONS = [
    { id: 'sequence', title: 'Sequence (tuần tự)', typeId: 'sequence',
      vi: 'Máy tính chạy các khối lệnh từ trên xuống dưới, từng khối một. Đổi thứ tự khối lệnh thì kết quả có thể khác.',
      points: ['Khối đứng trên chạy trước, khối đứng dưới chạy sau.', 'Mỗi khối "say ... for (2) seconds" phải chạy xong rồi mới đến khối kế tiếp.', 'Thời gian tổng là tổng thời gian các khối "wait" và "... for (n) seconds".', 'Hướng và vị trí của nhân vật thay đổi sau mỗi khối nên thứ tự rất quan trọng.'],
      example: 'when green flag clicked / go to x: (0) y: (0) / move (10) steps / turn right (90) degrees / move (10) steps',
      pitfalls: ['Đặt khối "turn" sai chỗ (trước hoặc sau khối "move") nên nhân vật đi sai hướng.', 'Quên cộng thời gian của khối "wait".'] },
    { id: 'events', title: 'Events (sự kiện)', typeId: 'events',
      vi: 'Khối sự kiện (màu vàng) có hình mũ, bắt đầu một chương trình khi có việc xảy ra như bấm cờ xanh, nhấn phím, bấm vào nhân vật.',
      points: ['when green flag clicked: chạy khi bấm cờ xanh.', 'when (space) key pressed: chạy mỗi lần nhấn phím đó.', 'when this sprite clicked: chạy khi bấm vào nhân vật.', 'when backdrop switches to (...): chạy khi phông nền đổi.', 'Một nhân vật có thể có nhiều chương trình chạy cùng lúc.'],
      example: 'when green flag clicked / set (score) to (0)  --  when (space) key pressed / change (score) by (1)',
      pitfalls: ['Quên khối mũ nên chương trình không bao giờ chạy.', 'Nghĩ rằng nhấn phím một lần sẽ chạy nhiều lần.'] },
    { id: 'motion', title: 'Motion (chuyển động)', typeId: 'motion',
      vi: 'Nhóm lệnh màu xanh dương làm nhân vật di chuyển và quay. Hướng 90 là sang phải, 0 là lên, 180 là xuống, -90 là sang trái.',
      points: ['move (10) steps: đi 10 bước theo hướng đang nhìn.', 'turn right (15) degrees: quay theo chiều kim đồng hồ; turn left: ngược chiều.', 'point in direction (90): đặt hướng nhìn.', 'glide (2) secs to x: (0) y: (0): trượt từ từ.', 'if on edge, bounce: dội lại khi chạm mép.'],
      example: 'when green flag clicked / repeat (4) { move (50) steps / turn right (90) degrees }',
      pitfalls: ['Nhầm turn right với turn left.', 'Nghĩ hướng 0 là sang phải (thật ra là lên trên).'] },
    { id: 'looks', title: 'Looks (hiển thị)', typeId: 'looks',
      vi: 'Nhóm lệnh màu tím đổi cách nhân vật xuất hiện: nói, nghĩ, đổi trang phục, đổi kích thước, ẩn và hiện.',
      points: ['say (Hello!) for (2) seconds: nói 2 giây rồi tự mất.', 'say (Hello!): nói mãi cho đến khi có lệnh say khác.', 'set size to (100) %, change size by (10): đổi kích thước.', 'show, hide: hiện, ẩn nhân vật.', 'next costume, switch costume to (...): đổi trang phục.'],
      example: 'when green flag clicked / hide / wait (1) seconds / show / say (I am back!) for (2) seconds',
      pitfalls: ['Nhầm "set size" (đặt hẳn) với "change size" (cộng thêm).', 'Quên rằng "say" không có số giây sẽ không tự mất.'] },
    { id: 'sound', title: 'Sound (âm thanh)', typeId: 'sound',
      vi: 'Nhóm lệnh màu hồng dùng để phát tiếng kêu, nhạc và chỉnh âm lượng.',
      points: ['play sound (Meow) until done: phát xong rồi mới chạy khối tiếp theo.', 'start sound (Meow): phát và chạy khối tiếp theo luôn.', 'set volume to (100) %, change volume by (-10): chỉnh âm lượng.', 'stop all sounds: tắt mọi âm thanh.'],
      example: 'when green flag clicked / play sound (Meow) until done / say (Done!) for (1) seconds',
      pitfalls: ['Nhầm "start sound" với "play sound until done".', 'Âm lượng chỉ từ 0 đến 100.'] },
    { id: 'loop', title: 'Loops (vòng lặp)', typeId: 'loop',
      vi: 'Vòng lặp giúp lặp lại nhóm khối lệnh mà không phải ghép nhiều lần. Có repeat (n), forever và repeat until <>.',
      points: ['repeat (10): lặp đúng 10 lần.', 'forever: lặp mãi mãi (đến khi bấm dừng).', 'repeat until <điều kiện>: lặp cho tới khi điều kiện đúng.', 'Vòng lặp lồng nhau: tổng số lần = số lần ngoài x số lần trong.'],
      example: 'when green flag clicked / set (total) to (0) / repeat (5) { change (total) by (2) }  -> total = 10',
      pitfalls: ['Đếm sai số lần lặp.', 'repeat until chạy mãi vì điều kiện không bao giờ đúng.'] },
    { id: 'condition', title: 'Conditions (điều kiện)', typeId: 'condition',
      vi: 'Khối if <> then chỉ chạy các lệnh bên trong khi điều kiện đúng. if <> then else chạy nhánh else khi điều kiện sai.',
      points: ['Điều kiện là khối hình lục giác, có giá trị đúng (true) hoặc sai (false).', 'if <> then: đúng thì chạy, sai thì bỏ qua.', 'if <> then ... else ...: luôn chạy đúng một trong hai nhánh.', 'Các khối if đặt nối tiếp nhau được kiểm tra lần lượt từ trên xuống.'],
      example: 'set (n) to (7) / if <(n) mod (2) = (0)> then say (even) else say (odd)  -> odd',
      pitfalls: ['Quên đặt if trong vòng lặp nên chỉ kiểm tra một lần.', 'Nhầm giá trị biến đã thay đổi ở if phía trên.'] },
    { id: 'operators', title: 'Operators (toán tử)', typeId: 'operators',
      vi: 'Nhóm lệnh màu xanh lá dùng để tính toán, so sánh, ghép chữ và lấy phần dư.',
      points: ['+, -, *, /: cộng, trừ, nhân, chia (10 / 4 = 2.5).', '(a) mod (b): phần dư khi chia a cho b (17 mod 5 = 2).', 'join (Hello) (World) = HelloWorld (không tự thêm dấu cách).', 'length of (Scratch) = 7; letter (2) of (cat) = a.', '< >, =, >: so sánh; and, or, not: kết hợp điều kiện.', 'round (7.6) = 8.'],
      example: 'say (join (Score: ) ((2) + (3)))  -> Score: 5',
      pitfalls: ['Quên dấu cách trong join.', 'Quên rằng phép tính trong ngoặc làm trước.', 'Nhầm mod với chia lấy phần nguyên.'] },
    { id: 'variables', title: 'Variables (biến)', typeId: 'variables',
      vi: 'Biến là chiếc hộp có tên để lưu một giá trị như điểm số, số mạng. Giá trị có thể thay đổi khi chương trình chạy.',
      points: ['set (score) to (0): đặt giá trị.', 'change (score) by (1): cộng thêm (số âm là trừ).', 'Luôn đặt giá trị đầu bằng set khi bắt đầu chương trình.', 'For all sprites: mọi nhân vật dùng chung; For this sprite only: chỉ riêng nhân vật đó.', 'Khi gán set (b) to (a) thì b chỉ sao chép giá trị hiện tại của a.'],
      example: 'set (a) to (5) / change (a) by (3) / set (b) to (a) / change (a) by (-2)  -> a = 6, b = 8',
      pitfalls: ['Quên đặt giá trị ban đầu nên điểm cũ còn lại.', 'Nghĩ b thay đổi theo a sau khi đã gán.'] },
    { id: 'input', title: 'Input (nhập dữ liệu)', typeId: 'input',
      vi: 'Khối ask (...) and wait hỏi người dùng. Câu trả lời được lưu vào khối (answer).',
      points: ['ask (What is your name?) and wait: hiện câu hỏi, chờ gõ.', '(answer) chứa văn bản vừa gõ.', 'Số nhập vào vẫn là chữ nhưng Scratch tính toán được như số.', 'Câu trả lời mới ghi đè câu trả lời cũ.'],
      example: 'ask (What is your name?) and wait / say (join (Hello ) (answer))',
      pitfalls: ['Quên rằng (answer) chỉ giữ câu trả lời gần nhất.', 'Gõ answer thành chữ thay vì dùng khối (answer).'] },
    { id: 'lists', title: 'Lists (danh sách)', typeId: 'lists',
      vi: 'Danh sách lưu nhiều giá trị theo thứ tự. Vị trí đầu tiên của danh sách là 1.',
      points: ['add (thing) to (list): thêm vào cuối.', 'item (2) of (list): lấy phần tử thứ 2.', 'delete (1) of (list): xóa phần tử thứ 1, các phần tử sau dồn lên.', 'insert (thing) at (2) of (list): chèn vào vị trí 2.', 'length of (list): số phần tử.'],
      example: 'fruits = [apple, banana, cherry] / add (grape) to (fruits) / delete (1) of (fruits)  -> [banana, cherry, grape]',
      pitfalls: ['Đếm vị trí từ 0.', 'Quên rằng khi xóa thì vị trí các phần tử còn lại thay đổi.'] },
    { id: 'broadcast', title: 'Broadcast (thông điệp)', typeId: 'broadcast',
      vi: 'broadcast (message) gửi thông điệp để các nhân vật khác chạy chương trình bắt đầu bằng when I receive (message).',
      points: ['Mọi script có when I receive (message) cùng tên đều chạy.', 'broadcast: gửi rồi chạy tiếp ngay.', 'broadcast (message) and wait: chờ các script nhận chạy xong rồi mới chạy tiếp.', 'Dùng thông điệp để phối hợp các nhân vật.'],
      example: 'Sprite A: when green flag clicked / say (Go!) for (1) seconds / broadcast (start)  --  Sprite B: when I receive (start) / move (50) steps',
      pitfalls: ['Gõ sai tên thông điệp nên không nhân vật nào nhận.', 'Nhầm broadcast với broadcast and wait.'] },
    { id: 'clones', title: 'Clones (nhân bản)', typeId: 'clones',
      vi: 'create clone of (myself) tạo thêm bản sao của nhân vật. Bản sao chạy chương trình bắt đầu bằng when I start as a clone.',
      points: ['Mỗi lần create clone of (myself) thêm một bản sao.', 'Số nhân vật = 1 bản gốc + số bản sao.', 'when I start as a clone: chạy ở mỗi bản sao mới.', 'delete this clone: xóa bản sao đó.'],
      example: 'when green flag clicked / repeat (5) { create clone of (myself) }  -> 6 sprites',
      pitfalls: ['Quên tính bản gốc.', 'Quên delete this clone nên có quá nhiều bản sao.'] },
    { id: 'pen', title: 'Pen (bút vẽ)', typeId: 'pen',
      vi: 'Khi pen down, nhân vật đi đến đâu vẽ đến đó. Muốn vẽ đa giác đều n cạnh thì lặp n lần: đi một cạnh, quay 360/n độ.',
      points: ['pen down / pen up: hạ, nhấc bút.', 'erase all: xóa mọi nét vẽ.', 'set pen color, set pen size: đổi màu, độ dày nét.', 'Hình vuông: repeat (4) { move, turn 90 }. Tam giác đều: turn 120. Ngũ giác: turn 72. Lục giác: turn 60.', 'Quay tổng cộng 360 độ thì nét vẽ khép kín.'],
      example: 'pen down / repeat (3) { move (60) steps / turn right (120) degrees }  -> tam giác đều',
      pitfalls: ['Dùng góc trong thay vì góc quay ngoài.', 'Quên pen down nên không thấy nét vẽ.'] },
    { id: 'my-blocks', title: 'My Blocks (khối của tôi)', typeId: 'my-blocks',
      vi: 'Khối tự tạo cho phép đặt tên cho một nhóm khối lệnh để dùng lại nhiều lần, có thể có ô nhập (tham số).',
      points: ['define (square) (size) chứa các lệnh bên trong.', 'Gọi khối square (30) thì các lệnh chạy với size = 30.', 'Giúp chương trình gọn và dễ sửa.'],
      example: 'define square (size): repeat (4) { move (size) steps / turn right (90) degrees }  --  khi gọi square (30): tổng 120 bước',
      pitfalls: ['Quên gọi khối sau khi đã định nghĩa.', 'Nhầm tham số với giá trị cố định.'] },
    { id: 'debugging', title: 'Debugging (tìm lỗi)', typeId: 'debugging',
      vi: 'Tìm lỗi (bug) là đọc chương trình, so sánh với kết quả mong muốn, tìm khối sai rồi sửa.',
      points: ['Xem có khối mũ (sự kiện) chưa.', 'Kiểm tra thứ tự khối lệnh.', 'Kiểm tra giá trị ban đầu của biến.', 'Kiểm tra điều kiện của vòng lặp có bao giờ đúng không.', 'Thử từng bước với số nhỏ.'],
      example: 'forever { move (10) steps } không chạy vì thiếu when green flag clicked',
      pitfalls: ['Sửa nhiều chỗ một lúc.', 'Không thử lại sau khi sửa.'] },
    { id: 'algorithm-thinking', title: 'Algorithm thinking (tư duy thuật toán)', typeId: 'algorithm-thinking',
      vi: 'Thuật toán là các bước rõ ràng để giải một bài toán. Chia nhỏ bài toán (decomposition), tìm quy luật lặp (pattern) rồi viết thành các bước.',
      points: ['Chia bài toán lớn thành các phần nhỏ.', 'Tìm phần lặp lại để dùng vòng lặp.', 'Chạy thử bằng tay từng bước (trace) để kiểm tra.', 'Ghi lại giá trị biến sau mỗi vòng lặp bằng một bảng nhỏ.'],
      example: 'Tìm số lớn nhất: set (max) to (item (1) of (list)); với mỗi phần tử, if <(item) > (max)> then set (max) to (item)',
      pitfalls: ['Quên chạy thử bằng tay.', 'Bỏ sót trường hợp đầu hoặc cuối.'] },
    { id: 'sprites-costumes-backdrops', title: 'Sprites, costumes, backdrops', typeId: 'sprites-costumes-backdrops',
      vi: 'Sprite là nhân vật. Costume là các hình dạng của nhân vật. Backdrop là phông nền của sân khấu (Stage).',
      points: ['Mỗi sprite có thể có nhiều costume.', 'Dùng next costume để tạo hoạt hình đi bộ.', 'switch backdrop to (...) đổi phông nền.', 'Stage cũng có script nhưng không có lệnh chuyển động.'],
      example: 'forever { next costume / move (5) steps / wait (0.1) seconds }',
      pitfalls: ['Nhầm switch costume với switch backdrop.', 'Tìm khối chuyển động trên Stage.'] },
    { id: 'coordinates-stage', title: 'Coordinates (tọa độ sân khấu)', typeId: 'coordinates-stage',
      vi: 'Sân khấu có x từ -240 đến 240 và y từ -180 đến 180. Tâm sân khấu là (0, 0). x tăng sang phải, y tăng lên trên.',
      points: ['go to x: (0) y: (0): về tâm sân khấu.', 'change x by (10): sang phải 10; change y by (-10): xuống dưới 10.', 'Góc trên bên phải là (240, 180), góc dưới bên trái là (-240, -180).', 'x âm nghĩa là nửa bên trái; y âm nghĩa là nửa phía dưới.'],
      example: 'go to x: (30) y: (40) / change x by (-50) / change y by (20)  -> (-20, 60)',
      pitfalls: ['Đảo thứ tự x và y.', 'Nghĩ y tăng đi xuống.'] },
    { id: 'sensing-collision', title: 'Sensing (cảm biến, chạm)', typeId: 'sensing-collision',
      vi: 'Nhóm lệnh màu xanh nhạt giúp nhân vật biết điều đang xảy ra: có chạm vật khác không, chuột ở đâu, phím nào đang nhấn.',
      points: ['<touching (Ball)?>: có chạm nhân vật khác không.', '<touching (edge)?>: có chạm mép sân khấu không.', '<key (space) pressed?>: phím có đang được nhấn.', '(mouse x), (mouse y), (timer), (distance to (Ball)).', 'Thường đặt trong forever hoặc repeat until cùng với if.'],
      example: 'forever { if <touching (edge)?> then turn right (180) degrees / move (5) steps }',
      pitfalls: ['Kiểm tra chạm chỉ một lần thay vì trong vòng lặp.', 'Chọn sai đối tượng trong khối touching.'] }
  ];

  ITMC.SCRATCH.WORKFLOW = [
    'Đọc kỹ đề bài hai lần và gạch chân các số liệu, từ khóa quan trọng.',
    'Xác định đầu vào (dữ liệu ban đầu) và đầu ra (điều cần tìm hoặc cần hiển thị).',
    'Với đề có kịch bản: ghi lại giá trị ban đầu của biến, vị trí và hướng của nhân vật.',
    'Chia bài toán thành các bước nhỏ và chọn nhóm khối lệnh phù hợp (sự kiện, chuyển động, vòng lặp, điều kiện, biến).',
    'Chạy thử bằng tay từng bước, ghi giá trị biến sau mỗi vòng lặp.',
    'Thử lại với ví dụ mẫu trong đề; kiểm tra các trường hợp đặc biệt (0, số nhỏ nhất).',
    'Nếu làm bài .sb3, nhớ có khối mũ, đặt tên đúng và chạy thử bằng cờ xanh trước khi nộp.',
    'Loại các đáp án chắc chắn sai rồi chọn đáp án cuối cùng; nếu còn thời gian, kiểm tra lại phép tính.'
  ];

  const P = (ITMC.SCRATCH.PRACTICE = []);
  let n = 0;
  const Q = (typeId, text, options, ans, explain) => { P.push({ id: 's' + ++n, typeId, type: 'mc', text, options, ans, explain }); };

  // loops / variables
  Q('loop', 'when green flag clicked -> set (score) to (0) -> repeat (5) { change (score) by (2) }\nWhat is score at the end?', ['5', '10', '7', '0'], '10', 'Mỗi vòng cộng 2, lặp 5 lần nên 5 x 2 = 10.');
  n++; // s2 dropped after verification (weak / duplicate / too advanced)
  Q('variables', 'set (a) to (5) -> change (a) by (3) -> set (b) to (a) -> change (a) by (-2)\nWhat is the value of b?', ['8', '6', '5', '3'], '8', 'a = 5, rồi 8. b lấy giá trị 8. Sau đó a giảm còn 6 nhưng b vẫn là 8.');
  Q('operators', 'What does ((17) mod (5)) report?', ['2', '3', '12', '85'], '2', '17 chia 5 được 3, dư 2. Mod là phần dư.');
  n++; // s5 dropped after verification (weak / duplicate / too advanced)
  Q('operators', 'What does join (Score: ) (( 2 ) + ( 3 )) report? (The first text is "Score: " with one space at the end.)', ['Score: 5', 'Score: 23', 'Score:5', '5'], 'Score: 5', 'Phép cộng 2 + 3 = 5, nối sau "Score: " được "Score: 5".');
  Q('operators', 'What does ((10) / (4)) report?', ['2', '2.5', '3', '6'], '2.5', 'Phép chia trong Scratch cho kết quả thập phân: 10 / 4 = 2.5.');
  Q('operators', 'What does round (7.6) report?', ['7', '8', '7.6', '6'], '8', 'Làm tròn 7.6 đến số nguyên gần nhất là 8.');
  Q('operators', 'What does length of (Scratch) report?', ['6', '7', '8', '5'], '7', 'Scratch có 7 chữ cái: S-c-r-a-t-c-h.');
  Q('operators', 'What does letter (2) of (cat) report?', ['c', 'a', 't', 'at'], 'a', 'Chữ thứ 2 của "cat" là "a".');
  n++; // s11 dropped after verification (weak / duplicate / too advanced)
  Q('operators', 'x = 7. Which condition is true?', ['<<(x) > (8)> or <(x) < (3)>>', '<<(x) = (7)> and <(x) > (7)>>', '<<(x) > (5)> and <(x) < (10)>>', '<not <(x) > (1)>>'], '<<(x) > (5)> and <(x) < (10)>>', '7 > 5 và 7 < 10 đều đúng nên and cho kết quả đúng. Các câu khác sai.');
  n++; // s13 dropped after verification (weak / duplicate / too advanced)
  // condition
  Q('condition', 'set (n) to (7) -> if <((n) mod (2)) = (0)> then say (even) else say (odd)\nWhat does the sprite say?', ['even', 'odd', '7', 'nothing'], 'odd', '7 mod 2 = 1, khác 0 nên điều kiện sai và chạy nhánh else.');
  Q('condition', 'set (score) to (10) -> if <(score) > (5)> then change (score) by (5) -> if <(score) > (12)> then change (score) by (1)\nWhat is score at the end?', ['15', '16', '10', '11'], '16', '10 > 5 nên score = 15. Sau đó 15 > 12 nên score = 16.');
  Q('condition', 'set (n) to (1) -> repeat until <(n) > (20)> { change (n) by (7) }\nWhat is n at the end?', ['21', '22', '15', '28'], '22', 'n = 1, 8, 15, 22. Chỉ khi 22 > 20 thì dừng nên n = 22.');
  // loop
  n++; // s17 dropped after verification (weak / duplicate / too advanced)
  Q('loop', 'set (total) to (0) -> set (i) to (1) -> repeat (4) { change (total) by (i) -> change (i) by (1) }\nWhat is total?', ['4', '10', '6', '24'], '10', 'total cộng i = 1, 2, 3, 4: 1 + 2 + 3 + 4 = 10.');
  Q('loop', 'set (count) to (0) -> repeat (3) { repeat (2) { change (count) by (1) } }\nWhat is count?', ['5', '6', '8', '9'], '6', 'Vòng trong chạy 2 lần mỗi vòng ngoài, 3 x 2 = 6.');
  // motion
  Q('motion', 'The sprite is at x: 0 y: 0 and points in direction 90. After repeat (5) { move (10) steps }, what is its x position?', ['10', '50', '5', '0'], '50', 'Hướng 90 là sang phải, đi 5 x 10 = 50 bước nên x = 50.');
  Q('motion', 'The sprite is at (0, 0) and points in direction 0. After move (30) steps, where is it?', ['x: 30 y: 0', 'x: 0 y: 30', 'x: 0 y: -30', 'x: -30 y: 0'], 'x: 0 y: 30', 'Hướng 0 là lên trên nên y tăng 30, x giữ nguyên.');
  Q('motion', 'The sprite points in direction 90. After turn left (90) degrees, which direction does it point in?', ['0', '180', '90', '-90'], '0', 'Quay trái 90 độ từ hướng 90 được hướng 0 (nhìn lên trên).');
  n++; // s23 dropped after verification (weak / duplicate / too advanced)
  // coordinates
  Q('coordinates-stage', 'Which position is the top-right corner of the Stage?', ['x: 240 y: 180', 'x: 180 y: 240', 'x: -240 y: 180', 'x: 240 y: -180'], 'x: 240 y: 180', 'x lớn nhất là 240 (bên phải), y lớn nhất là 180 (phía trên).');
  Q('coordinates-stage', 'go to x: (30) y: (40) -> change x by (-50) -> change y by (20)\nWhere is the sprite?', ['x: -20 y: 60', 'x: 20 y: 60', 'x: -20 y: 20', 'x: 80 y: 60'], 'x: -20 y: 60', 'x = 30 - 50 = -20 và y = 40 + 20 = 60.');
  n++; // s26 dropped after verification (weak / duplicate / too advanced)
  n++; // s27 dropped after verification (weak / duplicate / too advanced)
  // events
  Q('events', 'Which hat block starts a script when the user clicks the sprite itself?', ['when green flag clicked', 'when this sprite clicked', 'when (space) key pressed', 'when backdrop switches to (backdrop1)'], 'when this sprite clicked', 'when this sprite clicked chạy khi bấm vào chính nhân vật.');
  Q('events', 'Script 1: when green flag clicked -> set (score) to (0). Script 2: when (space) key pressed -> change (score) by (2). The user clicks the green flag once, then presses space 3 times. What is score?', ['2', '3', '6', '8'], '6', 'Cờ xanh đặt score = 0. Mỗi lần nhấn space cộng 2, 3 lần là 6.');
  n++; // s30 dropped after verification (weak / duplicate / too advanced)
  // sequence
  Q('sequence', 'when green flag clicked -> say (Hi!) for (2) seconds -> wait (1) seconds -> say (Bye!) for (2) seconds\nHow many seconds after the flag is clicked does the "Bye!" bubble disappear?', ['3', '4', '5', '6'], '5', '2 + 1 + 2 = 5 giây.');
  Q('sequence', 'The sprite is at (0, 0) and points in direction 90. move (10) steps -> turn right (90) degrees -> move (10) steps\nWhere is it at the end?', ['x: 10 y: -10', 'x: 10 y: 10', 'x: 20 y: 0', 'x: 0 y: 10'], 'x: 10 y: -10', 'Đi sang phải đến x = 10; quay phải thành hướng 180 (xuống); đi 10 bước nên y = -10.');
  n++; // s33 dropped after verification (weak / duplicate / too advanced)
  // looks
  Q('looks', 'Which block shows a speech bubble and lets the script continue immediately (the bubble stays until another say block runs)?', ['say (Hello!) for (2) seconds', 'say (Hello!)', 'think (Hello!) for (2) seconds', 'hide'], 'say (Hello!)', 'say không có số giây hiện mãi cho tới khi có lệnh say khác.');
  n++; // s35 dropped after verification (weak / duplicate / too advanced)
  Q('looks', 'A sprite has 2 costumes and is wearing costume1. After next costume runs 3 times, which costume is it wearing?', ['costume1', 'costume2', 'costume3', 'no costume'], 'costume2', 'Lần 1: costume2, lần 2: costume1, lần 3: costume2 (quay vòng).');
  Q('looks', 'when green flag clicked -> hide -> wait (2) seconds -> show\nIs the sprite visible 1 second after the flag is clicked?', ['Yes, it is visible', 'No, it is hidden', 'It is half visible', 'It moved to x: 0 y: 0'], 'No, it is hidden', 'Sau hide, phải đợi 2 giây mới show nên sau 1 giây nhân vật vẫn đang ẩn.');
  // sprites
  Q('sprites-costumes-backdrops', 'Which block changes the picture behind the sprites on the Stage?', ['switch costume to (costume2)', 'switch backdrop to (backdrop2)', 'go to x: (0) y: (0)', 'next costume'], 'switch backdrop to (backdrop2)', 'Backdrop là phông nền; costume là trang phục của nhân vật.');
  Q('sprites-costumes-backdrops', 'Which statement is true?', ['Only sprites can have scripts', 'The Stage can have scripts but has no motion blocks', 'The Stage can run go to x: (0) y: (0)', 'A sprite has backdrops'], 'The Stage can have scripts but has no motion blocks', 'Sân khấu (Stage) có script nhưng không di chuyển nên không có nhóm Motion; costume thuộc nhân vật, backdrop thuộc sân khấu.');
  Q('sprites-costumes-backdrops', 'Which loop is the best way to make a character look like it is walking across the Stage?', ['forever { next costume -> move (5) steps -> wait (0.1) seconds }', 'forever { hide -> show }', 'forever { switch backdrop to (backdrop1) }', 'forever { next costume }  (no wait, no move)'], 'forever { next costume -> move (5) steps -> wait (0.1) seconds }', 'Đổi trang phục để chân thay đổi, di chuyển một chút và chờ để mắt kịp nhìn.');
  // sound
  Q('sound', 'when green flag clicked -> play sound (Meow) until done -> say (Done!) for (1) seconds\nWhen does the sprite say "Done!"?', ['At the same time the sound starts', 'After the sound has finished', 'Before the sound starts', 'Never'], 'After the sound has finished', '"until done" chờ âm thanh kết thúc rồi mới chạy khối tiếp theo.');
  Q('sound', 'set volume to (100) % -> change volume by (-10)\nWhat is the volume?', ['90', '110', '10', '100'], '90', '100 - 10 = 90.');
  // input
  n++; // s43 dropped after verification (weak / duplicate / too advanced)
  Q('input', 'The user types Lan. say (join (Hello ) (answer))  (the text "Hello " has a space at the end). What is said?', ['Hello Lan', 'Hello answer', 'Lan', 'HelloLan'], 'Hello Lan', 'join nối "Hello " (có dấu cách) và "Lan".');
  Q('input', 'ask (How old are you?) and wait. The user types 9. say (join (answer) (1)) - what is said?', ['10', '91', '9', '1'], '91', 'join nối chữ, không cộng: "9" nối "1" được 91.');
  Q('input', 'ask (How old are you?) and wait. The user types 9. say ((answer) + (1)) - what is said?', ['10', '91', '9', '1'], '10', 'Khối + cộng hai số nên 9 + 1 = 10.');
  // variables
  Q('variables', 'Two sprites must share the same score. Which option do you choose when making the variable?', ['For all sprites', 'For this sprite only', 'Make a List', 'Make a Block'], 'For all sprites', 'For all sprites cho mọi nhân vật dùng chung một biến.');
  Q('variables', 'set (x) to (5) -> set (y) to (x) -> change (x) by (1) -> say (join (x) (y))\nWhat is said?', ['65', '56', '66', '55'], '65', 'x = 5, y = 5. Sau đó x = 6, y vẫn 5. join (x)(y) = 65.');
  n++; // s49 dropped after verification (weak / duplicate / too advanced)
  // lists
  Q('lists', 'fruits = [apple, banana, cherry]. What does item (2) of (fruits) report?', ['apple', 'banana', 'cherry', '2'], 'banana', 'Vị trí thứ 2 là banana (đếm từ 1).');
  Q('lists', 'fruits = [apple, banana, cherry] -> add (grape) to (fruits) -> delete (1) of (fruits)\nWhat does item (1) of (fruits) report?', ['apple', 'banana', 'cherry', 'grape'], 'banana', 'Sau khi xóa apple, danh sách là [banana, cherry, grape].');
  n++; // s52 dropped after verification (weak / duplicate / too advanced)
  Q('lists', 'fruits = [apple, banana, cherry] -> insert (kiwi) at (2) of (fruits)\nWhat does item (3) of (fruits) report?', ['kiwi', 'banana', 'cherry', 'apple'], 'banana', 'Sau khi chèn: [apple, kiwi, banana, cherry]; phần tử thứ 3 là banana.');
  // broadcast
  Q('broadcast', 'Sprite A: when green flag clicked -> say (Go!) for (1) seconds -> broadcast (start). Sprite B: when I receive (start) -> move (50) steps.\nWhen does Sprite B move?', ['As soon as the flag is clicked', 'After Sprite A has said "Go!" for 1 second', 'Never, because Sprite B has no green flag block', 'When the space key is pressed'], 'After Sprite A has said "Go!" for 1 second', 'Thông điệp start chỉ được gửi sau khối say 1 giây nên B chạy sau đó.');
  Q('broadcast', 'broadcast (hi) and wait -> say (Done!). When is "Done!" said?', ['At the same moment as the broadcast, without waiting', 'After all "when I receive (hi)" scripts have finished', 'Never', 'Before the broadcast'], 'After all "when I receive (hi)" scripts have finished', '"and wait" chờ các script nhận thông điệp chạy xong rồi mới chạy tiếp.');
  Q('broadcast', 'Sprite A runs broadcast (go). Sprites B and C each have a script "when I receive (go)". What happens?', ['Only B runs', 'Both B and C run', 'Nothing runs', 'Only the sprite touching A runs'], 'Both B and C run', 'Mọi script nhận thông điệp cùng tên đều chạy.');
  // clones
  Q('clones', 'when green flag clicked -> repeat (5) { create clone of (myself) }\nHow many copies of the sprite exist in total (original and clones)?', ['5', '6', '10', '1'], '6', 'Có 5 bản sao cộng với 1 bản gốc là 6.');
  Q('clones', 'Which hat block runs a script on each new clone?', ['when I start as a clone', 'when I receive (clone)', 'when green flag clicked', 'create clone of (myself)'], 'when I start as a clone', 'Khối when I start as a clone chạy ở mỗi bản sao mới.');
  Q('clones', 'Which block removes a clone that is no longer needed?', ['delete this clone', 'hide', 'stop (all)', 'erase all'], 'delete this clone', 'delete this clone xóa bản sao; hide chỉ ẩn đi nhưng vẫn còn.');
  // pen
  Q('pen', 'pen down -> repeat (4) { move (50) steps -> turn right (90) degrees }\nWhat shape is drawn?', ['triangle', 'square', 'pentagon', 'hexagon'], 'square', '4 cạnh bằng nhau, góc quay 90: hình vuông.');
  Q('pen', 'To draw an equilateral triangle with repeat (3) { move (60) steps -> turn right (?) degrees }, what number goes in the ?', ['60', '90', '120', '180'], '120', 'Góc quay = 360 / 3 = 120.');
  n++; // s62 dropped after verification (weak / duplicate / too advanced)
  n++; // s63 dropped after verification (weak / duplicate / too advanced)
  Q('pen', 'pen down -> repeat (36) { move (10) steps -> turn right (10) degrees }\nWhat does the drawing look like?', ['a straight line', 'a square', 'almost a circle', 'a triangle'], 'almost a circle', '36 x 10 = 360 độ, nhiều cạnh ngắn nên gần như hình tròn.');
  Q('pen', 'Which block lets the sprite move without drawing a line?', ['pen up', 'erase all', 'stamp', 'set pen size to (1)'], 'pen up', 'pen up nhấc bút lên nên di chuyển không để lại nét.');
  // my-blocks
  Q('my-blocks', 'define square (size): repeat (4) { move (size) steps -> turn right (90) degrees }\nThe script calls square (30). How many steps does the sprite move in total?', ['30', '90', '120', '360'], '120', 'Mỗi cạnh 30 bước, 4 cạnh: 4 x 30 = 120.');
  Q('my-blocks', 'Why do we make a My Block?', ['To give a group of blocks a name so it can be reused', 'To make the sprite move faster', 'To change the backdrop', 'To hear a sound'], 'To give a group of blocks a name so it can be reused', 'Khối tự tạo gom các lệnh lại để dùng lại và làm chương trình gọn.');
  // debugging
  Q('debugging', 'A script is just: forever { move (10) steps }. Nothing happens when the green flag is clicked. Why?', ['It is missing a hat block such as when green flag clicked', 'The steps are too small', 'It needs an if block', 'The sprite has the wrong costume'], 'It is missing a hat block such as when green flag clicked', 'Không có khối sự kiện thì chương trình không có gì bắt đầu chạy.');
  Q('debugging', 'The game starts with score 7 from the last game. Which fix is best?', ['Add set (score) to (0) under when green flag clicked', 'Add forever around change (score) by (1)', 'Add hide', 'Add next costume'], 'Add set (score) to (0) under when green flag clicked', 'Cần đặt lại giá trị ban đầu của biến khi bắt đầu trò chơi.');
  n++; // s70 dropped after verification (weak / duplicate / too advanced)
  Q('debugging', 'set (n) to (1) -> repeat until <(n) = (10)> { change (n) by (2) }\nWhat happens?', ['n becomes 10 and the loop stops', 'n skips 10, so the loop never stops', 'The loop runs 5 times', 'n ends at 9'], 'n skips 10, so the loop never stops', 'n là 1, 3, 5, 7, 9, 11... không bao giờ bằng 10 nên vòng lặp không dừng.');
  Q('debugging', 'score reaches exactly 10, but if <(score) > (10)> then say (You win!) never says anything. Which fix works?', ['Change the condition to <(score) = (10)>', 'Add wait (1) seconds', 'Change say to think', 'Change repeat to forever'], 'Change the condition to <(score) = (10)>', '10 > 10 là sai nên không nói; dùng = 10 thì đúng khi score bằng 10.');
  // sensing
  Q('sensing-collision', 'Which block tests whether the sprite is touching the mouse pointer?', ['<touching (mouse-pointer)?>', '(mouse x)', '<mouse down?>', '(distance to (mouse-pointer))'], '<touching (mouse-pointer)?>', 'Khối <touching ()?> trả về đúng hoặc sai; các khối còn lại báo vị trí, trạng thái chuột hoặc khoảng cách.');
  Q('sensing-collision', 'What does the (timer) block report?', ['Seconds since the timer was last reset', 'The number of clones', 'The x position of the mouse', 'The current costume number'], 'Seconds since the timer was last reset', 'timer đếm giây kể từ lần reset timer gần nhất.');
  // algorithm
  Q('algorithm-thinking', 'A list has 7, 3, 9, 5. set (max) to (item (1) of list); for each item, if <(item) > (max)> then set (max) to (item). What is max at the end?', ['7', '9', '24', '5'], '9', 'Duyệt lần lượt: max 7, 7, 9, 9. Kết quả 9.');
  Q('algorithm-thinking', 'Breaking a big problem into small, easier parts is called...', ['decomposition', 'compiling', 'copy and paste', 'rebooting'], 'decomposition', 'Phân rã bài toán (decomposition) là chia nhỏ để giải từng phần.');
  Q('algorithm-thinking', 'set (n) to (10) -> set (steps) to (0) -> repeat until <(n) < (1)> { change (n) by (-3) -> change (steps) by (1) }\nWhat is steps?', ['3', '4', '5', '10'], '4', 'n = 7, 4, 1, -2 sau mỗi vòng; chỉ khi n = -2 mới nhỏ hơn 1, tức sau 4 vòng.');
  n++; // s78 dropped after verification (weak / duplicate / too advanced)
})(globalThis);

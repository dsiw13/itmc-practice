/* Maths vocabulary for the ITMC paper (the exam is in English).
   Each entry: [term, Vietnamese explanation, example sentence in English as it may appear in the exam]. */
(function (g) {
  const ITMC = (g.ITMC = g.ITMC || {});
  ITMC.GLOSSARY = [
    // Operations & numbers
    ['sum', 'Kết quả của phép cộng các số (tổng).', 'Find the sum of 12 and 15.'],
    ['difference', 'Kết quả của phép trừ (hiệu); cũng là số này lớn hơn số kia bao nhiêu.', 'The difference between 20 and 8 is 12.'],
    ['product', 'Kết quả của phép nhân các số (tích).', 'The product of 6 and 7 is 42.'],
    ['quotient', 'Kết quả của phép chia một số cho số khác (thương; nếu có dư thì lấy phần nguyên).', 'The quotient of 47 ÷ 5 is 9, with remainder 2.'],
    ['dividend', 'Số bị chia, tức là số đem đi chia.', 'In 47 ÷ 5, the dividend is 47.'],
    ['divisor', 'Số chia. Cũng là số chia hết một số khác (ước).', 'In 47 ÷ 5, the divisor is 5. The divisors of 12 are 1, 2, 3, 4, 6, 12.'],
    ['remainder', 'Số dư: phần còn lại sau khi chia hết mức có thể. Số dư luôn nhỏ hơn số chia.', 'When 23 is divided by 5, the remainder is 3.'],
    ['factor', 'Ước: số nguyên chia hết một số nguyên khác.', '3 is a factor of 12.'],
    ['multiple', 'Bội: kết quả khi nhân một số với một số nguyên.', '15 is a multiple of 5.'],
    ['divisible by', 'Chia hết cho: chia mà không có số dư.', 'Is 144 divisible by 9?'],
    ['prime number', 'Số nguyên tố: số lớn hơn 1 chỉ có hai ước là 1 và chính nó.', '7 is a prime number; 9 is not.'],
    ['composite number', 'Hợp số: số nguyên lớn hơn 1 có nhiều hơn hai ước.', '12 is a composite number.'],
    ['even / odd', 'Số chẵn chia hết cho 2 (tận cùng 0, 2, 4, 6, 8); số lẻ thì không.', 'How many odd numbers are there between 1 and 20?'],
    ['whole number', 'Số nguyên không âm, không có phần phân số: 0, 1, 2, 3, …', 'Find the smallest whole number that …'],
    ['digit', 'Chữ số: một trong các ký hiệu 0–9 dùng để viết số.', 'The number 4072 has four digits.'],
    ['place value', 'Giá trị theo vị trí của chữ số (hàng đơn vị, chục, trăm…).', 'In 3482, the digit 4 has place value 400.'],
    ['consecutive', 'Liên tiếp: nối tiếp nhau, không bỏ sót.', 'The sum of three consecutive numbers is 48.'],
    ['square number', 'Số chính phương: kết quả của một số nguyên nhân với chính nó.', '25 is a square number because 5 × 5 = 25.'],
    ['LCM (lowest common multiple)', 'BCNN (bội chung nhỏ nhất): số nhỏ nhất là bội của hai hay nhiều số.', 'The LCM of 4 and 6 is 12.'],
    ['HCF (highest common factor)', 'ƯCLN (ước chung lớn nhất): số lớn nhất chia hết cho hai hay nhiều số.', 'The HCF of 12 and 18 is 6.'],
    ['fraction', 'Phân số: một phần của cái cả, viết dạng tử số trên mẫu số.', 'Which is larger, 3/4 or 2/3?'],
    ['numerator / denominator', 'Tử số / mẫu số. Tử số (số trên) là số phần lấy; mẫu số (số dưới) là số phần bằng nhau của cái cả.', 'In 5/8, the numerator is 5 and the denominator is 8.'],
    ['ratio', 'Tỉ số: so sánh hai đại lượng, viết a : b.', 'The ratio of boys to girls is 3 : 5.'],
    ['average (mean)', 'Trung bình cộng: tổng các giá trị chia cho số lượng giá trị.', 'The average of 4, 6 and 11 is 7.'],
    ['median', 'Trung vị: giá trị ở giữa khi sắp xếp các giá trị theo thứ tự.', 'The median of 2, 9, 4 is 4.'],
    ['mode', 'Mốt: giá trị xuất hiện nhiều nhất.', 'The mode of 3, 5, 5, 7 is 5.'],
    ['range', 'Khoảng (biên độ): giá trị lớn nhất trừ giá trị nhỏ nhất.', 'The range of 4, 9, 15 is 11.'],
    ['probability', 'Xác suất: khả năng xảy ra của một sự kiện = số trường hợp thuận lợi ÷ tổng số trường hợp.', 'What is the probability of picking a red ball?'],
    ['sequence', 'Dãy số: danh sách các số theo một quy luật.', 'Find the next number in the sequence 3, 7, 11, 15, …'],
    ['term', 'Số hạng: một số trong dãy số.', 'What is the 20th term?'],
    ['common difference', 'Công sai: số cố định được cộng thêm mỗi lần trong dãy cách đều.', 'In 5, 8, 11, … the common difference is 3.'],
    ['pattern', 'Quy luật / mẫu: điều lặp lại hoặc tuân theo một quy tắc.', 'The beads follow a repeating pattern.'],
    ['equal', 'Bằng nhau: cùng giá trị hoặc cùng kích thước.', 'The strip is cut into equal parts.'],
    ['estimate', 'Ước lượng: tìm đáp án gần đúng.', 'Estimate 398 × 5.'],
    // Words used in word problems
    ['both ends', 'Hai đầu: vị trí đầu tiên và cuối cùng của một đoạn hay con đường. Nếu trồng cây ở cả hai đầu thì số cây nhiều hơn số khoảng cách 1.', 'Trees are planted 5 m apart along a 100 m road, with a tree at both ends.'],
    ['apart', 'Cách nhau: cách nhau một khoảng nhất định.', 'The poles are 4 m apart.'],
    ['altogether', 'Tổng cộng: tất cả cộng lại.', 'How many stickers do they have altogether?'],
    ['inclusive', 'Tính cả: tính luôn cả giá trị đầu và cuối.', 'How many multiples of 3 are there from 10 to 50 inclusive?'],
    ['twice / three times as many', 'Gấp đôi / gấp ba lần.', 'Ben is twice as old as Ann.'],
    ['double / half', 'Double là nhân 2 (gấp đôi); half là chia 2 (một nửa).', 'Half of the sweets were eaten.'],
    ['at least / at most', 'At least 5 nghĩa là ít nhất 5 (5 hoặc nhiều hơn); at most 5 nghĩa là nhiều nhất 5 (5 hoặc ít hơn).', 'How many cards must you pick to be sure of at least 2 of the same colour?'],
    ['exactly', 'Chính xác: đúng bằng, không hơn không kém.', 'Exactly one of them is telling the truth.'],
    ['left over', 'Còn lại / thừa lại sau khi đã dùng hoặc lấy đi một phần.', 'How many sweets are left over?'],
    ['increase / decrease', 'Tăng lên / giảm đi.', 'The price increased by 15 dong.'],
    ['per', 'Mỗi, trên mỗi: dùng cho tốc độ hoặc đơn giá.', 'A car travels at 60 km per hour.'],
    ['how many ways', 'Có bao nhiêu cách: yêu cầu đếm các khả năng khác nhau.', 'In how many ways can 3 books be arranged on a shelf?'],
    ['arrange', 'Sắp xếp theo một thứ tự nhất định.', 'How many ways can the letters be arranged?'],
    ['different / distinct', 'Khác nhau, không giống nhau.', 'All the digits are different.'],
    ['smallest / largest possible', 'Nhỏ nhất / lớn nhất có thể: giá trị bé nhất / lớn nhất thỏa mọi điều kiện.', 'What is the largest possible perimeter?'],
    ['to be sure', 'Để chắc chắn, kể cả trong trường hợp xấu nhất.', 'How many balls must you take out to be sure of getting a red one?'],
    ['without looking', 'Không nhìn: lấy ngẫu nhiên nên không thể chọn màu.', 'A ball is taken from the bag without looking.'],
    ['finished before / after', 'Về đích trước / sau: dùng để xếp thứ tự các vận động viên hay sự kiện.', 'Ann finished before Ben.'],
    ['tells the truth / lies', 'Nói thật / nói dối: người nói thật chỉ nói điều đúng; người nói dối chỉ nói điều sai.', 'Exactly one of them lies.'],
    // Geometry
    ['perimeter', 'Chu vi: tổng độ dài đường bao quanh một hình.', 'A rectangle is 8 cm long and 5 cm wide. Its perimeter is 26 cm.'],
    ['area', 'Diện tích: phần mặt phẳng mà hình chiếm, đo bằng đơn vị vuông.', 'The area of the rectangle is 40 cm².'],
    ['rectangle', 'Hình chữ nhật: hình bốn cạnh có bốn góc vuông, các cạnh đối bằng nhau.', 'The length and the width of the rectangle are whole numbers.'],
    ['square', 'Hình vuông: hình chữ nhật có bốn cạnh bằng nhau.', 'A square has side 6 cm.'],
    ['rhombus', 'Hình thoi: hình bốn cạnh bằng nhau (như hình vuông bị nghiêng).', 'The diagonals of the rhombus are 8 cm and 6 cm.'],
    ['parallelogram', 'Hình bình hành: hình bốn cạnh có các cạnh đối song song và bằng nhau.', 'Area of a parallelogram = base × height.'],
    ['triangle', 'Hình tam giác: hình có ba cạnh và ba góc.', 'How many triangles are in the figure?'],
    ['diagonal', 'Đường chéo: đoạn nối hai đỉnh đối nhau của một hình.', 'The diagonals of a square are equal.'],
    ['vertex (vertices)', 'Đỉnh: điểm góc nơi các đường gặp nhau.', 'The lines meet at the top vertex.'],
    ['right angle', 'Góc vuông: góc 90°, như góc của hình vuông.', 'The triangle has one right angle.'],
    ['length / width / height', 'Chiều dài / chiều rộng / chiều cao.', 'The width of the rectangle is 4 cm.'],
    ['cube', 'Khối lập phương: khối có sáu mặt là các hình vuông bằng nhau.', 'A 3 × 3 × 3 cube is made of 27 small cubes.'],
    ['face / edge', 'Mặt / cạnh: mặt là bề mặt phẳng của khối; cạnh là nơi hai mặt gặp nhau.', 'A cube has 6 faces and 12 edges.'],
    ['shaded', 'Phần tô màu: phần được tô để đánh dấu trong hình.', 'What is the area of the shaded region?'],
    ['overlap', 'Chồng lên nhau: phủ lên cùng một phần diện tích.', 'The two squares overlap.'],
    ['grid', 'Lưới ô vuông: mẫu các ô vuông tạo bởi các đường ngang và dọc.', 'How many rectangles are in this 3 by 4 grid?'],
    // Time & measurement
    ['leap year', 'Năm nhuận: năm có 366 ngày (tháng 2 có 29 ngày).', '2028 is a leap year.'],
    ['a.m. / p.m.', 'a.m. là trước 12 giờ trưa (sáng); p.m. là sau 12 giờ trưa (chiều, tối).', 'The film starts at 7:30 p.m.'],
    ['24-hour clock', 'Giờ 24: cách viết giờ từ 0000 đến 2359, ví dụ 6:05 chiều viết là 1805.', 'Write your answer in the 24-hour clock.'],
    ['kilogram / gram', 'Ki-lô-gam / gam: 1 kilogram (kg) = 1000 gram (g).', 'A bag weighs 2 kg 300 g.'],
    ['metre / centimetre', 'Mét / xen-ti-mét: 1 metre (m) = 100 centimetre (cm).', 'The ribbon is 3 m 20 cm long.'],
    ['kilometre / hour', 'Ki-lô-mét / giờ: 1 km = 1000 m; 1 giờ = 60 phút.', 'The bus travels at 40 kilometres per hour.'],
    ['bar chart', 'Biểu đồ cột: biểu đồ dùng các cột cao thấp khác nhau để biểu diễn số lượng.', 'The bar chart shows the favourite fruit of a class.'],
  ];

  /* ---- find glossary terms inside a question so they can be tapped for an explanation ---- */
  const STOP = new Set(['after', 'hour', 'per', 'a.m.', 'p.m.']);
  const ALIAS = { 'telling the truth': 'tells the truth / lies', 'tell the truth': 'tells the truth / lies', lying: 'tells the truth / lies', lies: 'tells the truth / lies', divisible: 'divisible by', 'twice as': 'twice / three times as many', 'three times as': 'twice / three times as many', 'times as many': 'twice / three times as many', 'worst case': 'to be sure', 'divided by': 'divisor' };
  let index = null;
  function build() {
    const map = {}; // variant (lower case) -> glossary index
    ITMC.GLOSSARY.forEach(([term], i) => {
      term.split(' / ').forEach((part) => {
        const m = part.match(/^(.*?)\s*\((.*)\)\s*$/);
        (m ? [m[1], m[2]] : [part]).forEach((v) => {
          v = v.trim().toLowerCase();
          if (v.length >= 3 && !STOP.has(v) && !(v in map)) map[v] = i;
        });
      });
    });
    Object.entries(ALIAS).forEach(([v, t]) => { const i = ITMC.GLOSSARY.findIndex((x) => x[0] === t); if (i >= 0) map[v] = i; });
    const alts = Object.keys(map).sort((a, b) => b.length - a.length).map((v) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    index = { map, re: new RegExp('(^|[^A-Za-z])(' + alts.join('|') + ')(?:s|es)?(?![A-Za-z])', 'gi') };
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* returns HTML: plain text with the first occurrence of each glossary term wrapped in a focusable button */
  ITMC.highlight = function (text) {
    if (!index) build();
    const seen = new Set();
    let out = '', last = 0, m;
    index.re.lastIndex = 0;
    while ((m = index.re.exec(text))) {
      const start = m.index + m[1].length, word = text.slice(start, m.index + m[0].length);
      const gi = index.map[m[2].toLowerCase()];
      if (gi === undefined || seen.has(gi)) continue;
      seen.add(gi);
      out += esc(text.slice(last, start)) + `<button type="button" class="term" data-g="${gi}">${esc(word)}</button>`;
      last = start + word.length;
    }
    return out + esc(text.slice(last));
  };
})(globalThis);

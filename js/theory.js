/* Theory summaries per topic. `vocab` lists glossary terms shown on the topic page. */
(function (g) {
  const ITMC = (g.ITMC = g.ITMC || {});
  ITMC.THEORY = {
    1: {
      key: [
        'Group numbers into round ones: 25 × 4 = 100, 125 × 8 = 1000, 5 × 2 = 10.',
        'Multiplying by 99: a × 99 = a × 100 − a. Multiplying by 101: a × 101 = a × 100 + a.',
        'Common factor: a × b + a × c = a × (b + c). For example 357 × 48 + 357 × 52 = 357 × 100.',
        'The list 9, 99, 999, … : each number is 10, 100, 1000, … minus 1.',
        'Made-up operations (a ★ b = …): substitute in the right order and work inside brackets first.',
        'Division with remainder: dividend = quotient × divisor + remainder, and the remainder is always smaller than the divisor.',
      ],
      ex: [
        ['Calculate 25 × 17 × 4.', 'Group 25 × 4 = 100, then 100 × 17 = 1700.'],
        ['Calculate 9 + 99 + 999.', '(10 − 1) + (100 − 1) + (1000 − 1) = 1110 − 3 = 1107.'],
        ['If a ★ b = a × b + a, find 3 ★ 4.', '3 × 4 + 3 = 15.'],
      ],
      vocab: ['sum', 'difference', 'product', 'quotient', 'dividend', 'divisor', 'remainder', 'estimate'],
    },
    2: {
      key: [
        'A k-digit number cannot start with 0. The 3-digit numbers run from 100 to 999 (900 numbers).',
        'Multiplication rule: count the choices for each place and multiply. 2-digit numbers with different digits: 9 × 9 = 81.',
        'Numbering pages 1…N: pages 1–9 use 9 digits; pages 10–99 use 90 × 2 = 180; pages 100–999 use 900 × 3 = 2700.',
        'Counting a digit d from 1 to N: count the units, tens and hundreds places separately.',
        'Reversing digits: ba − ab = 9 × (b − a). For 3 digits: cba − abc = 99 × (c − a).',
        'Writing 0 between the digits a and b gives the number 100a + b.',
      ],
      ex: [
        ['How many digits are needed to number pages 1 to 120?', '9 + 180 + 21 × 3 = 252 digits.'],
        ['How many times is the digit 3 written from 1 to 50?', 'Units place: 3, 13, 23, 33, 43 = 5. Tens place: 30–39 = 10. Total 15.'],
        ['How many 2-digit numbers have different digits?', 'Tens digit: 9 choices (1–9); units digit: 9 choices (not the tens digit): 81.'],
      ],
      vocab: ['digit', 'place value', 'whole number', 'different / distinct', 'even / odd', 'at least / at most', 'consecutive', 'arrange'],
    },
    3: {
      key: [
        'Arithmetic sequence: nth term = first term + (n − 1) × common difference.',
        'Number of terms = (last − first) ÷ common difference + 1.',
        'Sum = (first + last) × number of terms ÷ 2.',
        'Repeating patterns: divide the position by the length of the cycle and look at the remainder (remainder 0 means the last item of a cycle).',
        'First common number of two lists: keep writing both lists until a number appears in both.',
        '1/2 + 1/4 + … + 1/2ⁿ = 1 − 1/2ⁿ (only the last piece is missing to make 1).',
      ],
      ex: [
        ['Find the 20th term of 5, 8, 11, …', '5 + 19 × 3 = 62.'],
        ['How many numbers are in 4, 8, 12, …, 100?', '(100 − 4) ÷ 4 + 1 = 25.'],
        ['Beads repeat red, red, blue. What colour is the 100th bead?', '100 ÷ 3 leaves remainder 1, so it is the 1st bead of the cycle: red.'],
      ],
      vocab: ['sequence', 'term', 'common difference', 'pattern', 'sum', 'increase / decrease', 'fraction', 'equal'],
    },
    4: {
      key: [
        'Divisible by 2: last digit is even. By 5: last digit is 0 or 5.',
        'Divisible by 3 (or 9): the digit sum is divisible by 3 (or 9). By 6: even and divisible by 3.',
        'Divisible by 4: the last two digits form a number divisible by 4.',
        'The remainder is always smaller than the divisor; the largest remainder when dividing by d is d − 1.',
        'Remainder a − 1 when divided by a and b − 1 when divided by b: the smallest number is LCM(a, b) − 1.',
        'List factors in pairs (1 × N, 2 × N/2, …) so none are missed.',
        'Use the LCM for "ring together again" problems (bells, lights, buses).',
      ],
      ex: [
        ['Find the digit □ so that 5□2 is divisible by 9.', '5 + □ + 2 must be a multiple of 9, so □ = 2 (522).'],
        ['Smallest number that leaves remainder 3 when divided by 4 and remainder 4 when divided by 5?', 'LCM(4, 5) − 1 = 20 − 1 = 19.'],
        ['How many multiples of 7 are there from 1 to 100?', 'The whole number part of 100 ÷ 7 is 14.'],
      ],
      vocab: ['divisible by', 'divisor', 'factor', 'multiple', 'remainder', 'prime number', 'LCM (lowest common multiple)', 'HCF (highest common factor)', 'smallest / largest possible'],
    },
    5: {
      key: [
        'Sum and difference: larger = (sum + difference) ÷ 2; smaller = (sum − difference) ÷ 2.',
        'Sum and ratio: draw a bar model; one unit = total ÷ number of units.',
        'Average = total ÷ number of values. When a value is added, compare the old total and the new total.',
        'Ages: the age difference never changes; both people get older by the same number of years.',
        'Trees along a road: with trees at both ends, trees = gaps + 1. Around a closed loop, trees = gaps.',
        'Two objects moving towards each other: time to meet = distance ÷ (speed 1 + speed 2).',
        'Working together: add the part of the job done per day (1/a + 1/b); days = 1 ÷ that total.',
        'Working backwards: undo each step with the opposite operation.',
      ],
      ex: [
        ['Two numbers have sum 50 and difference 10. Find them.', 'Larger = (50 + 10) ÷ 2 = 30, smaller = 20.'],
        ['Total 40 in the ratio 3 : 5. Find the two parts.', '8 units = 40, so 1 unit = 5. The parts are 15 and 25.'],
        ['Ann does a job in 6 days and Ben in 3 days. How long together?', '1/6 + 1/3 = 1/2 of the job per day → 2 days.'],
      ],
      vocab: ['altogether', 'ratio', 'average (mean)', 'twice / three times as many', 'apart', 'both ends', 'left over', 'per'],
    },
    6: {
      key: [
        'Rectangle: perimeter = (length + width) × 2; area = length × width. Square: perimeter = 4 × side; area = side × side.',
        'Rhombus: area = diagonal 1 × diagonal 2 ÷ 2. Parallelogram: area = base × height.',
        'Fixed area: the perimeter is smallest when the sides are closest to each other and largest when the sides are most different (1 and A).',
        'L-shape from a rectangle with a corner removed: its perimeter equals the perimeter of the big rectangle.',
        'Two overlapping shapes: area covered = sum of the two areas − overlap.',
        'An n × n × n cube painted outside: 3 faces: 8 cubes; 2 faces: 12 × (n − 2); 1 face: 6 × (n − 2)²; 0 faces: (n − 2)³.',
      ],
      ex: [
        ['A rectangle has perimeter 30 cm and length 9 cm. Find its area.', 'Width = 15 − 9 = 6. Area = 9 × 6 = 54 cm².'],
        ['A painted 4 × 4 × 4 cube is taken apart. How many small cubes have exactly 2 painted faces?', '12 × (4 − 2) = 24.'],
        ['A 10 × 6 rectangle has a 3 × 2 corner cut out. Perimeter of what is left?', 'The same as the big rectangle: 2 × (10 + 6) = 32.'],
      ],
      vocab: ['perimeter', 'area', 'rectangle', 'square', 'rhombus', 'parallelogram', 'diagonal', 'cube', 'face / edge', 'shaded', 'overlap', 'length / width / height'],
    },
    7: {
      key: [
        'Rectangles in an m × n grid: choose 2 of the (m + 1) horizontal lines and 2 of the (n + 1) vertical lines → C(m+1, 2) × C(n+1, 2).',
        'Squares in an n × n grid: 1² + 2² + … + n².',
        'Handshakes / round-robin matches / lines joining n points: n × (n − 1) ÷ 2.',
        'Triangles sharing a top vertex with the base split into n parts: n × (n + 1) ÷ 2.',
        'Multiplication rule: independent choices multiply.',
        'Paths on a grid (only right or up): add up the number of paths to each point, or use C(m + n, m).',
        'Sharing n identical sweets between two children, at least 1 each: n − 1 ways.',
      ],
      ex: [
        ['How many rectangles are in a 2 × 3 grid?', '3 × 6 = 18.'],
        ['How many squares are in a 3 × 3 grid?', '9 + 4 + 1 = 14.'],
        ['5 people shake hands once with each other. How many handshakes?', '5 × 4 ÷ 2 = 10.'],
      ],
      vocab: ['how many ways', 'different / distinct', 'arrange', 'at least / at most', 'grid', 'triangle', 'vertex (vertices)', 'exactly'],
    },
    8: {
      key: [
        'Truth-tellers and liars: assume each person is guilty in turn, count the true statements, keep the case that fits the condition.',
        'Worst case (pigeonhole): imagine the most unlucky draw, then add 1.',
        'Ordering: draw an arrow diagram of "A before B" and join the clues.',
        'Take-away games (take 1 to m): leave a multiple of (m + 1) after your move.',
        'Round-robin tournament: n teams play n(n − 1)/2 matches. A decided match gives 3 points, a draw gives 2.',
        'Largest or smallest number with different digits and a fixed digit sum: choose the leading digits first.',
      ],
      ex: [
        ['A bag has 5 red and 5 blue balls. How many must you take to be sure of 2 of the same colour?', 'Worst case: 1 red and 1 blue. The 3rd ball must match one of them → 3.'],
        ['Take 1, 2 or 3 sticks from 10. Whoever takes the last stick wins. How many should you take first?', 'Take 2 to leave 8 (a multiple of 4). Then answer x with 4 − x.'],
        ['Largest 4-digit number with different digits and digit sum 10?', 'Three different digits sum to at least 0 + 1 + 2 = 3. A thousands digit of 9 or 8 leaves too little. With 7, the rest sum to 3 = 2 + 1 + 0, so the number is 7210.'],
      ],
      vocab: ['tells the truth / lies', 'exactly', 'to be sure', 'without looking', 'finished before / after', 'smallest / largest possible', 'at least / at most', 'different / distinct'],
    },
    9: {
      key: [
        'A week has 7 days: to find the day after N days, divide N by 7 and use the remainder.',
        '1 hour = 60 minutes; 1 kg = 1000 g; 1 m = 100 cm; 1 km = 1000 m.',
        'Time answers are written as 4 digits in the 24-hour clock: 10:25 is 1025; 6:05 p.m. is 1805.',
        'Days in a month: April, June, September and November have 30; February has 28 (29 in a leap year); the rest have 31.',
        'Adding times: add the minutes first; if the total is 60 or more, carry 1 hour.',
        'Days from one date to another: days left in the first month + whole months between + days in the last month.',
      ],
      ex: [
        ['Today is Wednesday. What day is it in 30 days?', '30 ÷ 7 leaves remainder 2, so Wednesday + 2 = Friday.'],
        ['A train leaves at 9:45 and the journey takes 2 h 50 min. When does it arrive?', '9:45 + 2:50 = 12:35 → write 1235.'],
        ['How many days from 20 March to 10 April (not a leap year)?', '11 days left in March + 10 = 21 days.'],
      ],
      vocab: ['a.m. / p.m.', '24-hour clock', 'leap year', 'kilogram / gram', 'metre / centimetre', 'kilometre / hour', 'inclusive', 'left over'],
    },
    10: {
      key: [
        'Reading a bar chart: check the axis labels, the units and the scale before reading values.',
        'Mean = total ÷ number of values. Range = largest − smallest.',
        'Median: put the values in order and take the middle one. Mode: the value that appears most often.',
        'Probability = favourable outcomes ÷ all possible outcomes (write the fraction in simplest form).',
        'The colour with the most balls is the most likely to be picked.',
      ],
      ex: [
        ['A bag has 3 red, 2 blue and 5 yellow balls. What is the probability of red?', '3 ÷ (3 + 2 + 5) = 3/10.'],
        ['Find the median of 3, 7, 5, 9, 1.', 'In order: 1, 3, 5, 7, 9 → the median is 5.'],
        ['Scores are 6, 8, 10, 12, 14. What is the mean?', '(6 + 8 + 10 + 12 + 14) ÷ 5 = 10.'],
      ],
      vocab: ['bar chart', 'average (mean)', 'median', 'mode', 'range', 'probability', 'without looking', 'fraction'],
    },
    11: {
      key: [
        'Read every condition carefully, make a table and test cases; each clue removes some possibilities.',
        'Secret-code clues: "right digit, right place" is different from "right digit, wrong place". "No digit is correct" removes those digits at once.',
        'Alphabetical (increasing) order: each leading digit has (digits − 1)! numbers. Split into blocks, then search inside the block.',
        'Finding a lighter coin with a balance scale: split into 3 groups; k weighings can handle up to 3ᵏ coins.',
        'Folding a strip in half n times and cutting once (not at a fold) gives 2ⁿ + 1 pieces.',
        'Paying with two kinds of coins: try 0, 1, 2, … of the larger coin and check the rest.',
        'Bonus question: answer only when you have finished and checked it (a wrong answer costs 7 points).',
      ],
      ex: [
        ['Digits 1–5 are used once each. What is the 30th number in increasing order?', 'Each leading digit has 24 numbers, so numbers 25–48 start with 2. The 30th is the 6th of those: 2 followed by the 6th arrangement of 1, 3, 4, 5, which is 1543 → 21543.'],
        ['9 coins, one lighter. Fewest weighings that guarantee finding it?', '3² = 9, so 2 weighings.'],
        ['Fold a strip in half 3 times and cut once. How many pieces?', '2³ + 1 = 9 pieces.'],
      ],
      vocab: ['exactly', 'how many ways', 'arrange', 'to be sure', 'smallest / largest possible', 'different / distinct', 'sequence', 'at least / at most'],
    },
      12: {
      key: [
        'A fraction a/b means a of b equal parts. The denominator b is how many equal parts the whole is cut into; the numerator a is how many parts you take.',
        '"a/b of N": divide N by b first, then multiply by a. So 3/5 of 40 = 40 ÷ 5 × 3 = 24.',
        '"a/b of c/d" means multiply: a/b × c/d = (a × c)/(b × d). For example 2/3 of 3/4 = 6/12 = 1/2.',
        'Adding or subtracting: use a common denominator, then add the numerators only. 1/4 + 1/6 = 3/12 + 2/12 = 5/12. Never add the denominators.',
        'Same denominator: 1/n + 2/n + … + k/n = (1 + 2 + … + k)/n.',
        'Comparing: use a common denominator or decimals. With the same numerator, the smaller denominator is the bigger fraction (1/3 > 1/5).',
        '"Of the remainder": after taking a/b of the whole, only (b − a)/b is left, and the next fraction applies to that part. Draw a bar and work backwards from the known amount.',
        'Add the same number to numerator and denominator: the difference between them does not change. Use it as the fixed number of parts.',
        'Simplest form: divide numerator and denominator by their HCF.',
      ],
      ex: [
        ['Find 3/4 of 2/5 of 80.', '2/5 of 80 = 32, then 3/4 of 32 = 24.'],
        ['A tank is 1/3 full. After adding 20 litres it is 3/5 full. How many litres does it hold when full?', '3/5 − 1/3 = 9/15 − 5/15 = 4/15 of the tank is 20 litres, so 1/15 is 5 litres and the full tank is 75 litres.'],
        ['Sam spent 1/2 of his money, then 1/3 of what was left. He has 20 baht left. How much did he start with?', 'After the first spend 1/2 is left; after the second, 2/3 of that remains = 1/3 of the start. 1/3 of the start is 20 baht, so the start was 60 baht.'],
        ['A group has 16 boys and 14 girls, then 4 more girls join. What fraction are girls?', 'Girls: 18, everyone: 34. 18/34 = 9/17.'],
      ],
      vocab: ['fraction', 'numerator / denominator', 'simplest form', 'common denominator', 'of (multiply)', 'remaining / left'],
    },
    13: {
      key: [
        'Every weekday question is the same two steps: count the days between the two dates, then divide by 7 and keep only the remainder. Whole weeks change nothing.',
        'Forward in time: count the remainder ON from the known day. Backwards in time: count the remainder BACK. 100 days on from a Tuesday is 100 = 7 × 14 + 2 → Thursday; 100 days before a Tuesday → Sunday.',
        'A leap year is divisible by 4, except a century year, which must also be divisible by 400. So 2024 and 2000 are leap years; 1900 and 2100 are not.',
        'An ordinary year has 365 = 7 × 52 + 1 days, so the same date next year moves ON 1 weekday. A leap year has 366 days and moves it ON 2.',
        'Over several years, add 1 for each year and 1 more for every 29 February in between, then take the remainder on division by 7. From 2019 to 2021 is 2 years + 1 leap day (29 Feb 2020) = 3 days on.',
        'Because of that, a date falls on the same weekday again after 6, 11 or 5 years — whenever the years plus the leap days in between add to a multiple of 7.',
        'In an ordinary year 31 December is the same weekday as 1 January (364 days apart); in a leap year it is one day further on.',
        'Month lengths: 31 for January, March, May, July, August, October, December; 30 for April, June, September, November; February has 28, or 29 in a leap year. Days between two dates = days left in the first month + whole months in between + the day number in the last month.',
        'Day of the year: January + February + March = 90 days in an ordinary year, 91 in a leap year, so day 100 is 10 April or 9 April. The weekday of day N is (N − 1) remainder 7 days on from 1 January.',
        'How many Mondays are in a month: find the first Monday (a date from 1 to 7), then add 7 each time. A 31-day month has 5 of the first three weekdays it starts with, and 4 of the rest.',
      ],
      ex: [
        ['Today is Tuesday. What day will it be in 241 days?', '241 = 7 × 34 + 3, so count 3 days on from Tuesday → Friday.'],
        ['In a year, 5 August is a Sunday. What day is 5 July?', 'July has 31 days, so 5 July is 31 days earlier. 31 = 7 × 4 + 3, so go back 3 days from Sunday → Thursday.'],
        ['If 1 August 2019 is a Thursday, what day is 1 August 2020?', '29 February 2020 falls in between, so there are 366 days: 366 = 7 × 52 + 2, two days on → Saturday.'],
        ['If 21 November 2028 is a Tuesday, what day is 21 November 2030?', 'Two ordinary years, no 29 February in between: 730 days = 7 × 104 + 2, two days on → Thursday.'],
        ['7 November 2020 is a Saturday. When does 7 November next fall on a Saturday?', '6 years plus 1 leap day (29 Feb 2024) = 7 days, a whole week, so 2026.'],
        ['In a leap year, 1 January is a Monday. What day is day 302?', 'Day 302 is 301 days later; 301 = 7 × 43 exactly, so it is a Monday again (28 October).'],
      ],
      vocab: ['leap year', 'day of the week', 'counting both days', 'a.m. / p.m.', '24-hour clock', 'elapsed time'],
    },
};
})(globalThis);

/* Official ITMC 2019 Grade 4 paper. Questions 1-29 are identical to the 2018 Pre-NE paper in Past paper 1; only the bonus question differs. */
(function (g) {
  const ITMC = (g.ITMC = g.ITMC || {}); ITMC.PAPERS = ITMC.PAPERS || {};
  ITMC.PAPERS.official2019 = [
  {
    "no": 1,
    "part": 1,
    "type": "mc",
    "topic": 1,
    "text": "Let a be 2,561 more than 2,018 and b be 2,018 less than 2,561. Find the value of a + b.",
    "options": [
      "5,643",
      "5,122",
      "4,579",
      "2,561",
      "2,018"
    ],
    "ans": "5,122",
    "explain": "a = 2,018 + 2,561 = 4,579 and b = 2,561 - 2,018 = 543. So a + b = 4,579 + 543 = 5,122."
  },
  {
    "no": 2,
    "part": 1,
    "type": "mc",
    "topic": 1,
    "text": "Given that 1 + 22 + 333 + 4444 + 55555 = □ + 5. The value of □ ÷ 71 is:",
    "options": [
      "850",
      "875",
      "882",
      "895",
      "898"
    ],
    "ans": "850",
    "explain": "1 + 22 + 333 + 4444 + 55555 = 60,355, so □ = 60,355 - 5 = 60,350. Then 60,350 ÷ 71 = 850."
  },
  {
    "no": 3,
    "part": 1,
    "type": "mc",
    "topic": 1,
    "text": "Given that 1/17 + 3/17 + 5/17 + a/b = 1, where a and b are positive integers such that a/b is a simplest fraction. The value of a + b is equal to:",
    "options": [
      "17",
      "19",
      "21",
      "23",
      "25"
    ],
    "ans": "25",
    "explain": "1/17 + 3/17 + 5/17 = 9/17, so a/b = 1 - 9/17 = 8/17, which is already in simplest form. Hence a + b = 8 + 17 = 25."
  },
  {
    "no": 4,
    "part": 1,
    "type": "mc",
    "topic": 6,
    "text": "Let A and B be different points on a piece of paper. How many straight lines can be drawn to pass through these two points?",
    "options": [
      "1",
      "2",
      "3",
      "4",
      "infinite"
    ],
    "ans": "1",
    "explain": "Two different points determine exactly one straight line."
  },
  {
    "no": 5,
    "part": 1,
    "type": "mc",
    "topic": 6,
    "img": "img/papers/e1_q5_1545.png",
    "text": "How many shapes are there among the geometric shapes in the figure (triangle, square, rhombus, obtuse triangle, rectangle, circle, hexagon) in each of which has at least one interior acute angle?",
    "options": [
      "6",
      "4",
      "3",
      "2",
      "1"
    ],
    "ans": "4",
    "explain": "The equilateral triangle, the rhombus, the scalene triangle and the elongated hexagon each have an acute interior angle. The square and rectangle have only right angles and the circle has no angles, so the answer is 4."
  },
  {
    "no": 6,
    "part": 1,
    "type": "mc",
    "topic": 6,
    "img": "img/papers/e1_q6_1546.png",
    "text": "In the figure, the side of the square is 4 cm. Divide this square into smaller squares with side length 1 cm, then shade 4 small squares. What is the ratio of the shaded area to the whole area?",
    "options": [
      "1:2",
      "1:4",
      "1:5",
      "1:6",
      "1:3"
    ],
    "ans": "1:4",
    "explain": "The big square has 4 × 4 = 16 small squares. The ratio is 4 : 16 = 1 : 4."
  },
  {
    "no": 7,
    "part": 1,
    "type": "mc",
    "topic": 9,
    "text": "In a year, if the 5th August is Sunday, what day is the 5th July?",
    "options": [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday"
    ],
    "ans": "Thursday",
    "explain": "From 5th July to 5th August there are 31 days = 4 weeks + 3 days. Going back 3 days from Sunday gives Saturday, Friday, Thursday, so 5th July is a Thursday."
  },
  {
    "no": 8,
    "part": 1,
    "type": "mc",
    "topic": 9,
    "text": "A train departs a station at 11:40 and arrives at its destination 75 minutes later. At what time will the train arrive at the destination?",
    "options": [
      "12:15",
      "12:45",
      "12:55",
      "13:05",
      "13:15"
    ],
    "ans": "12:55",
    "explain": "75 minutes = 1 hour 15 minutes. 11:40 + 1:15 = 12:55."
  },
  {
    "no": 9,
    "part": 1,
    "type": "mc",
    "topic": 5,
    "text": "Tom has 670 dollars in his wallet. The money consists of bank notes of 500, 100, 50 and 20 dollars. Tom uses one bank note to buy 2 bottles of drinking water priced 7 dollars each. What is the possible maximum change that Tom should receive?",
    "options": [
      "656 dollars",
      "556 dollars",
      "486 dollars",
      "156 dollars",
      "86 dollars"
    ],
    "ans": "486 dollars",
    "explain": "The change is largest when the largest note (500 dollars) is used. The water costs 2 × 7 = 14 dollars, so the change is 500 - 14 = 486 dollars."
  },
  {
    "no": 10,
    "part": 1,
    "type": "mc",
    "topic": 10,
    "img": "img/papers/e1_q10_1555.png",
    "text": "The number of students in each grade of a primary school is shown in the table (Grade 1: 245, Grade 2: 253, Grade 3: 248, Grade 4: ?, Grade 5: 251, Grade 6: 249, Total: 1498). How many students are there in Grade 4?",
    "options": [
      "248",
      "249",
      "250",
      "251",
      "252"
    ],
    "ans": "252",
    "explain": "The other grades total 245 + 253 + 248 + 251 + 249 = 1,246. Grade 4 has 1,498 - 1,246 = 252 students."
  },
  {
    "no": 11,
    "part": 1,
    "type": "mc",
    "topic": 10,
    "text": "A bag contains 23 white, 19 green, 29 blue, 17 yellow, and 28 red buttons. A girl randomly picks up a button from the bag. Which color of button has the highest chance of being picked up?",
    "options": [
      "red",
      "white",
      "green",
      "blue",
      "yellow"
    ],
    "ans": "blue",
    "explain": "The color with the most buttons has the highest chance. Blue has the most buttons (29)."
  },
  {
    "no": 12,
    "part": 1,
    "type": "mc",
    "topic": 10,
    "img": "img/papers/e1_q12_1562.png",
    "text": "In a survey, 337 students choose their favorite sport from football, basketball, volleyball, swim, tennis, and table tennis. One student chooses one sport or no sport. The numbers of students choosing each sport are shown in the table (football 109, basketball 78, volleyball 51, swim 35, tennis 14, table tennis 39). How many students do not choose any sport?",
    "options": [
      "11 persons",
      "13 persons",
      "15 persons",
      "16 persons",
      "18 persons"
    ],
    "ans": "11 persons",
    "explain": "Students choosing a sport: 109 + 78 + 51 + 35 + 14 + 39 = 326. So 337 - 326 = 11 students choose no sport."
  },
  {
    "no": 13,
    "part": 2,
    "type": "mc",
    "topic": 1,
    "text": "Given that (1 + 1/3) × (1 + 1/4) × (1 + 1/5) × (1 + 1/6) = a/b, where a and b are positive integers such that a/b is in simplest form. The value of a + b is:",
    "options": [
      "361",
      "180",
      "90",
      "51",
      "10"
    ],
    "ans": "10",
    "explain": "The product is 4/3 × 5/4 × 6/5 × 7/6 = 7/3 (everything cancels except 7 and 3). So a + b = 7 + 3 = 10."
  },
  {
    "no": 14,
    "part": 2,
    "type": "mc",
    "topic": 2,
    "text": "How many digits are in the quotient of 111222333444555666777888999 divided by 111?",
    "options": [
      "27",
      "25",
      "24",
      "10",
      "9"
    ],
    "ans": "25",
    "explain": "Each block 111, 222, ..., 999 divided by 111 gives 1, 2, ..., 9, so the quotient is 1002003004005006007008009. It has 1 + 8 × 3 = 25 digits."
  },
  {
    "no": 15,
    "part": 2,
    "type": "mc",
    "topic": 2,
    "text": "Given that N = 9 + 99 + 999 + 9999 + 99999. What is the sum of all digits in N?",
    "options": [
      "9",
      "10",
      "15",
      "40",
      "45"
    ],
    "ans": "9",
    "explain": "N = (10 - 1) + (100 - 1) + (1000 - 1) + (10000 - 1) + (100000 - 1) = 111,110 - 5 = 111,105. The digit sum is 1 + 1 + 1 + 1 + 0 + 5 = 9."
  },
  {
    "no": 16,
    "part": 2,
    "type": "mc",
    "topic": 6,
    "img": "img/papers/e1_q16_1563.png",
    "text": "How many quadrilaterals are in the figure (a big square with a tilted square inside it whose upper part is divided into triangles by lines from the top vertex)?",
    "options": [
      "13",
      "12",
      "11",
      "10",
      "9"
    ],
    "ans": "11",
    "explain": "Number the small triangles. Quadrilaterals made of 2 triangles: 4; of 3 triangles: 3; of 4 triangles: 2; of 5 triangles: 1; of all 9 triangles: 1. Total 4 + 3 + 2 + 1 + 1 = 11."
  },
  {
    "no": 17,
    "part": 2,
    "type": "mc",
    "topic": 6,
    "img": "img/papers/e1_q17_1575.png",
    "text": "In the adjoining figure, a big square consists of sixteen small squares. If 4 small squares are removed from the big square in order to yield a polygon with the greatest number of sides, how many sides does the new polygon have?",
    "options": [
      "20",
      "18",
      "15",
      "12",
      "8"
    ],
    "ans": "20",
    "explain": "Removing a corner square adds only 2 sides, but removing a non-corner square adds 4 sides. Removing 4 non-corner squares (not touching each other) gives 4 + 4 × 4 = 20 sides."
  },
  {
    "no": 18,
    "part": 2,
    "type": "mc",
    "topic": 6,
    "text": "There are two square pieces of paper A and B. Square A has a side of 6 inches and square B has a side of 9 inches. Each square is divided into 9 small squares of the same size. Put 4 small squares from square B on a table (forming a 2 × 2 block). How many small squares from square A can we put exactly over the 4 small squares?",
    "options": [
      "10",
      "9",
      "8",
      "7",
      "6"
    ],
    "ans": "9",
    "explain": "A small square of B has side 3 inches, so the 2 × 2 block is 6 × 6 inches, the same size as square A. A small square of A has side 2 inches, so 9 of them (3 × 3) cover the block exactly."
  },
  {
    "no": 19,
    "part": 2,
    "type": "mc",
    "topic": 4,
    "text": "A waiter counts chopsticks in a restaurant. If he counts 3 pairs of chopsticks each time, there is 1 pair left. If he counts 4 pairs each time, there are 2 pairs left. If he counts 5 pairs each time, there are 4 pairs left. The restaurant has no more than 40 pairs of chopsticks. How many chopsticks does the restaurant have?",
    "options": [
      "34",
      "42",
      "56",
      "68",
      "72"
    ],
    "ans": "68",
    "explain": "Let N be the number of pairs. N + 2 is divisible by 3 and by 4, so by 12; with N ≤ 40, N + 2 = 12, 24 or 36, so N = 10, 22 or 34. Only 34 leaves remainder 4 when divided by 5. So 34 pairs = 68 chopsticks."
  },
  {
    "no": 20,
    "part": 2,
    "type": "mc",
    "topic": 3,
    "text": "A girl folds several pieces of paper into stars and puts them into bags as follows: 2 stars into bag 1, 4 stars into bag 2, 6 stars into bag 3, 8 stars into bag 4, and so on. If the girl folds 90 stars, at least how many bags does she have to prepare to put all the stars in?",
    "options": [
      "7",
      "8",
      "9",
      "10",
      "12"
    ],
    "ans": "9",
    "explain": "With N bags the stars total 2 + 4 + ... + 2N = N × (N + 1). We need N × (N + 1) = 90 = 9 × 10, so N = 9."
  },
  {
    "no": 21,
    "part": 2,
    "type": "mc",
    "topic": 3,
    "text": "A class of students is divided into two groups for counting numbers. In group 1, the first student counts 1, then each student counts the next number, which is 3 greater than the previous one. In group 2, the first student counts 50, then each student counts the next number, which is 4 less than the previous one. The first student of group 1 counts 1, then the first student of group 2 counts 50, and so on alternately. What is the first number counted by two students (the same number)?",
    "options": [
      "18",
      "20",
      "22",
      "24",
      "28"
    ],
    "ans": "22",
    "explain": "Group 1: 1, 4, 7, 10, 13, 16, 19, 22, ... Group 2: 50, 46, 42, 38, 34, 30, 26, 22, ... The first number that appears in both lists is 22."
  },
  {
    "no": 22,
    "part": 2,
    "type": "mc",
    "topic": 5,
    "text": "At the 2018 FIFA world cup, 32 teams were drawn into 8 groups A to H of 4 teams. In the first round any two teams in a group played each other once. The winner of a match got 3 points and the loser 0 points; if a match ended in a tie, each team got 1 point. After the first round the two teams with the highest points in each group entered the second round. In group G (England, Belgium, Tunisia, Panama) the results were: Belgium beat Panama 3-0; Tunisia lost to England 1-2; Belgium beat Tunisia 5-2; England beat Panama 6-1; England lost to Belgium 0-1; Panama lost to Tunisia 1-2. After the first round, what was the total number of points of group G?",
    "options": [
      "15",
      "16",
      "17",
      "18",
      "19"
    ],
    "ans": "18",
    "explain": "There are 6 matches and none ended in a tie, so each match gave 3 points in total. The total is 6 × 3 = 18 points."
  },
  {
    "no": 23,
    "part": 2,
    "type": "mc",
    "topic": 8,
    "text": "In group D of the 2018 FIFA world cup, in the match Switzerland vs Costa Rica, Switzerland led 1-0 at half time and in the second half both teams scored 3 goals in total. Which one of the following results was impossible when the match ended?",
    "options": [
      "The match ended in a tie.",
      "Costa Rica won by a difference of 2 goals.",
      "Switzerland won by a difference of 4 goals.",
      "Switzerland won by a difference of 2 goals.",
      "Switzerland won by a difference of 1 goal."
    ],
    "ans": "Switzerland won by a difference of 1 goal.",
    "explain": "The match has 1 + 3 = 4 goals in total, so the goal difference must be even. Possible: 2-2 (tie), 1-3 (Costa Rica by 2), 4-0 (Switzerland by 4), 3-1 (Switzerland by 2). A difference of 1 is impossible."
  },
  {
    "no": 24,
    "part": 2,
    "type": "mc",
    "topic": 5,
    "text": "After the first round of the 2018 FIFA world cup (8 groups of 4 teams, each pair in a group plays once; win = 3 points, tie = 1 point each, loss = 0), what was the possible maximum total number of points of the 32 teams?",
    "options": [
      "128",
      "132",
      "144",
      "150",
      "160"
    ],
    "ans": "144",
    "explain": "A match gives 3 points when decided and only 2 points when tied, so the total is greatest with no ties. Each group has 6 matches, so the total is 3 × 6 × 8 = 144."
  },
  {
    "no": 25,
    "part": 3,
    "type": "fill",
    "topic": 1,
    "text": "What is the value of 7 × 9 × 11 + 9 × 11 × 13?",
    "ans": "1980",
    "explain": "Factor out 9 × 11 = 99: 99 × (7 + 13) = 99 × 20 = 1980."
  },
  {
    "no": 26,
    "part": 3,
    "type": "fill",
    "topic": 6,
    "text": "Let ABCD be a rectangle. E and F are points on AB and CD respectively such that AEFD is a square. The perimeters of the square AEFD and the rectangle BCFE are 20 and 18 respectively. Find the perimeter of ABCD.",
    "ans": "28",
    "explain": "The square has side 20 ÷ 4 = 5, so BC = 5. For rectangle BCFE, BC + CF = 18 ÷ 2 = 9, so CF = 4. Then AB = 5 + 4 = 9 and the perimeter of ABCD is (9 + 5) × 2 = 28."
  },
  {
    "no": 27,
    "part": 3,
    "type": "fill",
    "topic": 4,
    "text": "Let d1, d2, d3, ..., d12 be the different positive divisors of 200 in increasing order. Find d9.",
    "ans": "40",
    "explain": "200 = 2 × 2 × 2 × 5 × 5 has 12 divisors: 1, 2, 4, 5, 8, 10, 20, 25, 40, 50, 100, 200. The 9th is 40."
  },
  {
    "no": 28,
    "part": 3,
    "type": "fill",
    "topic": 2,
    "text": "In the numbers from 1 to 20, the digit 1 appears 12 times in total (for example, it appears 2 times in \"11\"). How many times in total does the digit 3 appear in the sequence of numbers from 1 to 131?",
    "ans": "25",
    "explain": "From 1 to 99 the digit 3 appears 10 times as a units digit and 10 times as a tens digit (30-39), 20 in total. From 100 to 129 it appears in 103, 113, 123, which is 3 times. In 130 and 131 it appears 2 times. Total 20 + 3 + 2 = 25."
  },
  {
    "no": 29,
    "part": 3,
    "type": "fill",
    "topic": 8,
    "img": "img/papers/e1_q29_1586.png",
    "text": "Two players play a game of putting marbles into a row of small squares. (i) The players alternate turns. (ii) On their turn a player puts at least 1 but not more than 5 marbles into the squares, starting from the leftmost empty square continuously. The player who puts the last marble(s) is the loser. In the example with 10 squares (see figure): Turn 1 A puts 2, Turn 2 B puts 3, Turn 3 A puts 2, Turn 4 B puts 2, Turn 5 only one square is left and A must put a marble, so A loses. If there is a row of 40 squares, how many marbles should the player in Turn 1 put in order to guarantee a win?",
    "ans": "3",
    "explain": "The winner should take square 39 (leaving the opponent the last square) and then answer each opponent move of k marbles with 6 - k. So the winning positions are 39, 33, 27, ..., 3. Since 39 = 6 × 6 + 3, the first player puts 3 marbles."
  },
  {
    "no": 30,
    "part": 4,
    "type": "fill",
    "topic": 11,
    "text": "Tom and Jerry play a game \"guess a code\". A code consists of four different digits, each from 0 to 9. Tom sets a code and Jerry guesses it. Each time Jerry guesses, Tom tells the number of right digits and the number of right digits in the right position. For example, if the code is 2561 and Jerry guesses 2018, she has 2 right digits (2 and 1) and 1 digit in the right position (the 2). Jerry guesses 5 times: guess 1: 3456 gives (1 right digit, 1 in the right position); guess 2: 7890 gives (1, 1); guess 3: 1234 gives (3, 0); guess 4: 2148 gives (2, 1); guess 5: 3172 gives (3, 3). Determine the code set by Tom.",
    "ans": "3192",
    "explain": "Guess 5 (3172) has 3 right digits, all in the right position, so three of 3, 1, 7, 2 sit in their places. Testing the cases against all five clues leaves only 3192: it shares 3,1,2 with guess 5 in the same positions (3 _ _ 2 would not fit, so 3,1 and 2 are placed as 3-1-9-2), and a check of all 5 guesses confirms it (an exhaustive check of every 4-digit code with different digits finds no other)."
  }
];
})(globalThis);

/* Pinned mistake topics: a fixed set of results whose wrong and blank answers become a topic of
   its own, shown beside the revision topics. Only the results listed here are used — nothing else
   of the student's history is pulled in. Add another entry to make another such topic. */
(function (g) {
  const ITMC = (g.ITMC = g.ITMC || {});
  ITMC.MISTAKE_TOPICS = [
    {
      key: 'two',
      icon: '🧷',
      name: 'Mistakes: two papers',
      en: 'Wrong and blank answers from two chosen results only',
      note: 'Only these two results are used. Every other paper this student has sat is left out.',
      attempts: ['a1797675337412', 'a1797670205418'],
    },
  ];
  ITMC.mistakeTopic = (key) => (ITMC.MISTAKE_TOPICS || []).find((x) => x.key === key) || null;
})(globalThis);

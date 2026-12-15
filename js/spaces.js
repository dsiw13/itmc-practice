/* Registry of practice spaces. Add an entry here (plus its pages) for each new type of practice. */
(function (g) {
  const ITMC = (g.ITMC = g.ITMC || {});
  ITMC.SPACES = [
    { id: 'itmc', icon: '🎯', name: 'ITMC', title: 'ITMC Grade 4 – Crash Course', desc: 'Grade 4 National Round crash course: diagnostic test, topics, mock exams, history.' },
    { id: 'scratch', icon: '🐱', name: 'Scratch', tag: 'Programming', title: 'Scratch Programming – Grade 4', desc: 'Scratch 3 for Grade 4: lessons, block dictionary, practice questions and a contest simulator that grades your .sb3 file.',
      nav: [['', 'Overview'], ['learn', 'Learn'], ['blocks', 'Block dictionary'], ['practice', 'Practice'], ['contest', 'Contest simulator'], ['history', 'Submissions'], ['resources', 'Websites']],
      render: (ctx, page, arg) => ITMC.scratchSpace.render(ctx, page, arg) },
    { id: 'chess', icon: '♟️', name: 'Chess', tag: 'Lessons', title: 'Chess – lessons', desc: 'Chess lessons from the coach: video, pictures and files, with your own notes side by side.',
      nav: [['', 'Lessons']],
      render: (ctx, page, arg) => ITMC.chessSpace.render(ctx, page, arg) },
    { id: 'english', icon: '🔤', name: 'English', tag: 'Peter', title: 'English for Peter – from beginner to Flyers', desc: 'Daily 15-minute English for Peter: a step-by-step path from the first words to Cambridge Flyers, with listening, speaking, reading and writing.',
      nav: [['', 'Today'], ['path', 'Path'], ['words', 'Words'], ['progress', 'Progress']],
      render: (ctx, page, arg) => ITMC.englishSpace.render(ctx, page, arg) },
  ];
  ITMC.currentSpace = 'itmc';
})(globalThis);

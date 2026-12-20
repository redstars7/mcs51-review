// Global namespace for zero-build file:// & http:// compatibility
window.REVIEW_DATA = {
  chapters: [],
  instructions: [],
  sfrs: [],
  interruptVectors: [],
  p3AltFunctions: [],
  formulas: [],
  quizzes: [],
  flashcards: [],
  registerChapters(list) {
    for (const ch of list) {
      this.chapters.push(ch);
    }
  }
};

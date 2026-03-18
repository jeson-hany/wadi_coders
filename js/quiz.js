

(function () {
  'use strict';

  
  function showToast(msg) {
    const toast = document.getElementById('toast');
    if (toast) {
      toast.textContent = msg;
      toast.classList.add('show');
      setTimeout(function () { toast.classList.remove('show'); }, 2500);
    }
  }

  function initQuiz(container) {
    if (!container || container.dataset.quizInited) return;
    container.dataset.quizInited = '1';

    const courseId = container.dataset.course || '';
    const topicId = container.dataset.topic || '';
    const questions = container.querySelectorAll('.quiz-question');
    let totalCorrect = 0;
    let answered = 0;

    questions.forEach(function (q) {
      const options = q.querySelectorAll('.quiz-option');
      const correctIndex = parseInt(q.dataset.correct, 10) || 0;
      if (!options.length || correctIndex < 0 || correctIndex >= options.length) return;
    });

    questions.forEach(function (q) {
      const options = q.querySelectorAll('.quiz-option');
      const explanation = q.querySelector('.quiz-explanation');
      const correctIndex = parseInt(q.dataset.correct, 10) || 0;

      options.forEach(function (opt, idx) {
        opt.addEventListener('click', function () {
          if (opt.classList.contains('disabled')) return;
          answered++;
          options.forEach(function (o) { o.classList.add('disabled'); });
          const isCorrect = idx === correctIndex;
          if (isCorrect) {
            opt.classList.add('correct');
            totalCorrect++;
          } else {
            opt.classList.add('wrong');
            options[correctIndex].classList.add('correct');
          }
          if (explanation) explanation.classList.add('show');
          if (window.WadiProgress && courseId && topicId) {
            window.WadiProgress.saveQuizScore(courseId, topicId, totalCorrect, questions.length);
          }
          const scoreEl = container.querySelector('.quiz-score');
          if (scoreEl) scoreEl.textContent = 'Score: ' + totalCorrect + ' / ' + questions.length;
        });
      });
    });

    const scoreEl = container.querySelector('.quiz-score');
    if (scoreEl) scoreEl.textContent = 'Score: 0 / ' + questions.length;
  }

  var SHOW_QUIZ_LABEL = '\uD83C\uDFAF Show Quiz / \u0639\u0631\u0636 \u0627\u0644\u0627\u062e\u062a\u0628\u0627\u0631';
  var HIDE_QUIZ_LABEL = '\uD83C\uDFAF Hide Quiz / \u0625\u062e\u0641\u0627\u0621 \u0627\u0644\u0627\u062e\u062a\u0628\u0627\u0631';

  function initShowQuiz() {
    document.querySelectorAll('.quiz-container').forEach(function (container) {
      var reveal = container.closest('.quiz-reveal');
      if (!reveal) {
        initQuiz(container);
        return;
      }
      reveal.classList.remove('is-visible');
      var wrap = reveal.previousElementSibling;
      if (!wrap || !wrap.classList.contains('show-quiz-wrap')) return;
      var btn = wrap.querySelector('.btn-show-quiz');
      if (!btn) return;
      btn.textContent = SHOW_QUIZ_LABEL;
      btn.setAttribute('aria-expanded', 'false');
      btn.addEventListener('click', function () {
        var isVisible = reveal.classList.toggle('is-visible');
        btn.setAttribute('aria-expanded', isVisible ? 'true' : 'false');
        btn.textContent = isVisible ? HIDE_QUIZ_LABEL : SHOW_QUIZ_LABEL;
        if (isVisible && !container.dataset.quizInited) initQuiz(container);
      });
    });
  }

  function init() {
    initShowQuiz();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.WadiQuiz = { initQuiz: initQuiz, init: init };
})();

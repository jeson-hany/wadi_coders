

(function () {
  'use strict';

  function normalize(s, isCode) {
    if (typeof s !== 'string') return '';
    s = s.trim();
    if (isCode) {
      s = s.replace(/\s+/g, ' ').trim();
    }
    return s;
  }

  function parseAnswers(el) {
    var answer = el.dataset.answer;
    if (answer !== undefined) return [normalize(answer, el.dataset.type === 'code')];
    var answers = el.dataset.answers;
    if (answers) {
      try {
        var arr = JSON.parse(answers);
        return Array.isArray(arr) ? arr.map(function (a) { return normalize(String(a), el.dataset.type === 'code'); }) : [];
      } catch (e) {
        return [];
      }
    }
    return [];
  }

  function initChallenge(section) {
    if (!section || section.dataset.challengeInited) return;
    section.dataset.challengeInited = '1';

    var accepted = parseAnswers(section);
    var isCode = section.dataset.type === 'code';
    var resultEl = section.querySelector('.challenge-result');
    var correctEl = resultEl ? resultEl.querySelector('.correct-answer') : null;
    var correctAnswerText = section.dataset.correctText || (accepted[0] || '');

    var getInput = function () {
      var textarea = section.querySelector('.challenge-input-wrap textarea');
      var input = section.querySelector('.challenge-input-wrap input[type="text"]');
      var radios = section.querySelectorAll('.challenge-options input[type="radio"]:checked');
      if (textarea) return normalize(textarea.value, isCode);
      if (input) return normalize(input.value, isCode);
      if (radios.length) return normalize(radios[0].value, isCode);
      return '';
    };

    var msgEl = resultEl ? resultEl.querySelector('.challenge-result-msg') : null;
    if (resultEl && !msgEl) {
      msgEl = document.createElement('span');
      msgEl.className = 'challenge-result-msg';
      resultEl.insertBefore(msgEl, resultEl.firstChild);
    }
    var showResult = function (correct) {
      if (!resultEl) return;
      resultEl.classList.remove('is-correct', 'is-incorrect');
      resultEl.classList.add(correct ? 'is-correct' : 'is-incorrect');
      if (msgEl) msgEl.textContent = correct ? '✅ Correct' : '❌ Incorrect';
      if (correctAnswerText && !correct && correctEl) {
        correctEl.textContent = 'Correct answer: ' + correctAnswerText;
        correctEl.style.display = 'block';
      } else if (correctEl) {
        correctEl.style.display = 'none';
      }
    };

    var submitBtn = section.querySelector('.btn-challenge-submit');
    if (submitBtn) {
      submitBtn.addEventListener('click', function () {
        var user = getInput();
        var ok = accepted.some(function (a) {
          return a.toLowerCase() === user.toLowerCase();
        });
        showResult(ok);
      });
    }
  }

  function init() {
    document.querySelectorAll('.challenge-section').forEach(initChallenge);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.WadiChallenge = { initChallenge: initChallenge, init: init };
})();

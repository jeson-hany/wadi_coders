

(function () {
  'use strict';

  const STORAGE_KEY = 'wadi_coders_progress';
  const QUIZ_SCORES_KEY = 'wadi_coders_quiz_scores';

  function getStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function setStorage(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  function getQuizScores() {
    try {
      const raw = localStorage.getItem(QUIZ_SCORES_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function setQuizScores(data) {
    try {
      localStorage.setItem(QUIZ_SCORES_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  
  function markLessonComplete(courseId, topicId) {
    const data = getStorage();
    if (!data[courseId]) data[courseId] = { completed: [] };
    const completed = data[courseId].completed;
    if (completed.indexOf(topicId) === -1) {
      completed.push(topicId);
      setStorage(data);
    }
  }

  
  function getCompletedLessons(courseId) {
    const data = getStorage();
    return (data[courseId] && data[courseId].completed) ? data[courseId].completed : [];
  }

  
  function getCompletionPercent(courseId, totalTopics) {
    const completed = getCompletedLessons(courseId);
    if (totalTopics <= 0) return 0;
    return Math.round((completed.length / totalTopics) * 100);
  }


  function saveQuizScore(courseId, topicId, score, total) {
    const data = getQuizScores();
    const key = courseId + '_' + topicId;
    data[key] = { score: score, total: total, date: Date.now() };
    setQuizScores(data);
  }

  
  function getQuizScore(courseId, topicId) {
    const data = getQuizScores();
    return data[courseId + '_' + topicId] || null;
  }

  function renderProgressBar(el) {
    const courseId = el.dataset.course;
    const total = parseInt(el.dataset.total, 10) || 0;
    const percent = getCompletionPercent(courseId, total);
    const fill = el.querySelector('.fill, .course-progress-bar');
    if (fill) fill.style.width = percent + '%';
    const label = el.querySelector('.label, .progress-label');
    if (label) label.textContent = percent + '% complete';
  }


  function initProgressBars() {
    document.querySelectorAll('[data-course][data-total]').forEach(renderProgressBar);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initProgressBars);
  } else {
    initProgressBars();
  }

  window.WadiProgress = {
    markLessonComplete: markLessonComplete,
    getCompletedLessons: getCompletedLessons,
    getCompletionPercent: getCompletionPercent,
    saveQuizScore: saveQuizScore,
    getQuizScore: getQuizScore,
    renderProgressBar: renderProgressBar,
    initProgressBars: initProgressBars
  };
})();

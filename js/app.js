

(function () {
  'use strict';

  var installPrompt = null;
  var installBtn = document.getElementById('install-btn');
  var offlineReady = false;

  function showToast(message) {
    var toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () {
      toast.classList.remove('show');
    }, 2500);
  }

  function setInstallEnabled(enabled) {
    if (!installBtn) return;
    installBtn.disabled = !enabled;
    installBtn.style.opacity = enabled ? '' : '0.6';
    installBtn.style.pointerEvents = enabled ? '' : 'none';
    if (!enabled) installBtn.setAttribute('aria-disabled', 'true');
    else installBtn.removeAttribute('aria-disabled');
  }

  function maybeShowInstall() {
    if (!installBtn) return;
    if (installPrompt && offlineReady) {
      installBtn.style.display = 'inline-block';
      setInstallEnabled(true);
    }
  }

  function showOfflineBanner() {
    var banner = document.getElementById('offline-banner');
    if (banner) {
      banner.classList.add('is-offline');
      banner.setAttribute('aria-hidden', 'false');
    }
  }

  function hideOfflineBanner() {
    var banner = document.getElementById('offline-banner');
    if (banner) {
      banner.classList.remove('is-offline');
      banner.setAttribute('aria-hidden', 'true');
    }
  }

  function updateOnlineStatus() {
    if (navigator.onLine) hideOfflineBanner();
    else showOfflineBanner();
  }

  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);
  updateOnlineStatus();

  function loadCourses() {
    var grid = document.getElementById('courses-grid');
    if (!grid) return;

    fetch('data/courses.json')
      .then(function (res) {
        if (!res.ok) throw new Error('Failed to load courses');
        return res.json();
      })
      .catch(function () {
        return {
          python: { id: 'python', title: 'Python Programming', titleAr: 'برمجة بايثون', icon: '🐍', description: 'Learn Python from zero.', topics: [{ id: 'variables', title: 'Variables', file: 'variables.html' }, { id: 'conditions', title: 'Conditions', file: 'conditions.html' }, { id: 'loops', title: 'Loops', file: 'loops.html' }, { id: 'functions', title: 'Functions', file: 'functions.html' }, { id: 'lists', title: 'Lists', file: 'lists.html' }, { id: 'projects', title: 'Projects', file: 'projects.html' }] },
          cpp: { id: 'cpp', title: 'C++ Programming', titleAr: 'برمجة سي بلس بلس', icon: '💻', description: 'C++ fundamentals.', topics: [{ id: 'variables', title: 'Variables', file: 'variables.html' }, { id: 'input-output', title: 'Input/Output', file: 'input-output.html' }, { id: 'conditions', title: 'Conditions', file: 'conditions.html' }, { id: 'loops', title: 'Loops', file: 'loops.html' }, { id: 'functions', title: 'Functions', file: 'functions.html' }, { id: 'arrays', title: 'Arrays', file: 'arrays.html' }] },
          
        };
      })
      .then(function (data) {
        var courses = [data.python, data.cpp].filter(Boolean);
        grid.innerHTML = courses.map(function (course) {
          var totalTopics = (course.topics || []).length;
          var percent = window.WadiProgress ? window.WadiProgress.getCompletionPercent(course.id, totalTopics) : 0;
          // هنستخدم ملف ال index.html مباشرة علشان الكاش الاوفلاين يشتغل صح عند التنقل بين الصفحات 
          var href = 'courses/' + course.id + '/index.html';
          return (
            '<article class="course-card">' +
              '<span class="course-card-icon" aria-hidden="true">' + (course.icon || '📚') + '</span>' +
              '<h3>' + escapeHtml(course.title) + '</h3>' +
              '<p>' + escapeHtml(course.description || '') + '</p>' +
              '<a href="' + href + '" class="btn btn-primary">Start</a>' +
              '<div class="course-progress" data-course="' + course.id + '" data-total="' + totalTopics + '">' +
                '<div class="course-progress-bar fill" style="width:' + percent + '%"></div>' +
              '</div>' +
            '</article>'
          );
        }).join('');
      });
  }

  function escapeHtml(s) {
    var div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  if (installBtn) {
    installBtn.style.display = 'none';
    setInstallEnabled(false);
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      installPrompt = e;
      // Don't show Install until offline content is ready.
      maybeShowInstall();
    });
    installBtn.addEventListener('click', function () {
      if (!installPrompt) return;
      if (!offlineReady) {
        showToast('Preparing offline content…');
        return;
      }
      installPrompt.prompt();
      installPrompt.userChoice.then(function (choice) {
        if (choice.outcome === 'accepted') installBtn.style.display = 'none';
        installPrompt = null;
      });
    });
  }

  var navToggle = document.getElementById('nav-toggle');
  if (navToggle) {
    navToggle.addEventListener('click', function () {
      var nav = document.querySelector('.nav-main');
      if (nav) nav.classList.toggle('is-open');
    });
  }

  if ('serviceWorker' in navigator) {
    // Register SW in a way that works on root hosting and subfolder hosting (e.g. GitHub Pages).
    (function registerSW() {
      var candidates = ['/sw.js', 'sw.js', '../sw.js', '../../sw.js'];
      var i = 0;

      function tryNext() {
        var url = candidates[i++];
        if (!url) return;
        navigator.serviceWorker.register(url).then(function (reg) {
          try { reg.update(); } catch (e) {}

          // Ask the SW to warm up all offline content, then enable install.
          navigator.serviceWorker.addEventListener('message', function (ev) {
            if (ev && ev.data && ev.data.type === 'OFFLINE_READY') {
              offlineReady = true;
              maybeShowInstall();
            }
          });

          navigator.serviceWorker.ready.then(function (readyReg) {
            try {
              var sw = readyReg.active || readyReg.waiting || readyReg.installing;
              if (sw) sw.postMessage({ type: 'WARMUP_OFFLINE' });
            } catch (e) {}
          });

          // Fallback: don't block install forever if message is missed.
          setTimeout(function () {
            if (!offlineReady) {
              offlineReady = true;
              maybeShowInstall();
            }
          }, 4000);
        }).catch(tryNext);
      }

      tryNext();
    })();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadCourses);
  } else {
    loadCourses();
  }
})();

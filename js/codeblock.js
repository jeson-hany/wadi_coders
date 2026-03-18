

(function () {
  'use strict';

  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(function () {
      toast.classList.remove('show');
    }, 2500);
  }

  var COPY_LABEL = 'Copy / \u0646\u0633\u062e';
  var COPIED_LABEL = 'Copied / \u062a\u0645 \u0627\u0644\u0646\u0633\u062e';

  function copyToClipboard(text, copyBtn) {
    function setCopied() {
      if (copyBtn) {
        copyBtn.textContent = COPIED_LABEL;
        copyBtn.disabled = true;
        setTimeout(function () {
          copyBtn.textContent = COPY_LABEL;
          copyBtn.disabled = false;
        }, 2000);
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        setCopied();
      }).catch(function () {
        fallbackCopy(text, copyBtn);
      });
    } else {
      fallbackCopy(text, copyBtn);
    }
  }

  function fallbackCopy(text, copyBtn) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      if (copyBtn) {
        copyBtn.textContent = COPIED_LABEL;
        copyBtn.disabled = true;
        setTimeout(function () {
          copyBtn.textContent = COPY_LABEL;
          copyBtn.disabled = false;
        }, 2000);
      }
    } catch (e) {
      if (copyBtn) copyBtn.textContent = COPY_LABEL;
    }
    document.body.removeChild(ta);
  }

  function wrapCodeBlocks() {
    document.querySelectorAll('.code-block-wrap').forEach(function (wrap) {
      const pre = wrap.querySelector('pre');
      const code = wrap.querySelector('code');
      if (!code || wrap.dataset.codeblockInited) return;

      const fullText = (code.textContent || '').trim();
      const actionsHtml = '<div class="code-block-actions">' +
        '<button type="button" class="code-copy-btn" aria-label="Copy code">' + COPY_LABEL + '</button>' +
        '</div>';
      pre.insertAdjacentHTML('beforebegin', actionsHtml);

      const copyBtn = wrap.querySelector('.code-copy-btn');
      if (copyBtn) {
        copyBtn.addEventListener('click', function () {
          copyToClipboard(fullText, copyBtn);
        });
      }

      wrap.dataset.codeblockInited = '1';
    });
  }

  function init() {
    wrapCodeBlocks();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.WadiCodeblock = {
    showToast: showToast,
    copyToClipboard: copyToClipboard,
    reinit: wrapCodeBlocks
  };
})();

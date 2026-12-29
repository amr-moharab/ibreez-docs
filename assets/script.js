(function () {
  'use strict';

  function fallbackCopy(text) {
    var input = document.createElement('textarea');
    input.value = text;
    input.setAttribute('readonly', '');
    input.style.position = 'fixed';
    input.style.insetInlineStart = '-9999px';
    document.body.appendChild(input);
    input.select();
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(input);
    return ok;
  }

  var copyButtons = Array.prototype.slice.call(document.querySelectorAll('[data-copy]'));
  copyButtons.forEach(function (button) {
    var timer = null;
    button.addEventListener('click', function () {
      var value = button.getAttribute('data-copy');
      var copiedLabel = button.getAttribute('data-copied-label') || 'Copied';
      var feedbackId = button.getAttribute('data-feedback-target');
      var feedback = feedbackId ? document.getElementById(feedbackId) : null;

      function announce() {
        if (feedback) {
          feedback.textContent = copiedLabel;
        }
        window.clearTimeout(timer);
        timer = window.setTimeout(function () {
          if (feedback) {
            feedback.textContent = '';
          }
        }, 2500);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(announce, function () {
          if (fallbackCopy(value)) {
            announce();
          }
        });
      } else if (fallbackCopy(value)) {
        announce();
      }
    });
  });

  var mobileToc = document.querySelector('.toc-mobile');
  if (mobileToc) {
    mobileToc.addEventListener('click', function (event) {
      if (event.target && event.target.closest('a')) {
        mobileToc.open = false;
      }
    });
  }

  var rail = document.querySelector('.toc-rail');
  if (!rail || !('IntersectionObserver' in window)) {
    return;
  }

  var links = Array.prototype.slice.call(rail.querySelectorAll('a[href^="#"]'));
  if (!links.length) {
    return;
  }

  var linkById = new Map();
  var targets = [];

  links.forEach(function (link) {
    var id = link.getAttribute('href').slice(1);
    var target = document.getElementById(id);
    if (target) {
      linkById.set(id, link);
      targets.push(target);
    }
  });

  if (!targets.length) {
    return;
  }

  var currentActive = null;

  function setActive(id) {
    var next = linkById.get(id);
    if (!next || next === currentActive) {
      return;
    }
    if (currentActive) {
      currentActive.classList.remove('is-active');
      currentActive.removeAttribute('aria-current');
    }
    next.classList.add('is-active');
    next.setAttribute('aria-current', 'location');
    currentActive = next;
  }

  var visibleIds = new Set();

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          visibleIds.add(entry.target.id);
        } else {
          visibleIds.delete(entry.target.id);
        }
      });

      for (var i = 0; i < targets.length; i++) {
        if (visibleIds.has(targets[i].id)) {
          setActive(targets[i].id);
          return;
        }
      }
    },
    {
      rootMargin: '-12% 0px -70% 0px',
      threshold: 0
    }
  );

  targets.forEach(function (target) {
    observer.observe(target);
  });

  if (window.location.hash) {
    setActive(window.location.hash.slice(1));
  } else {
    setActive(targets[0].id);
  }
})();

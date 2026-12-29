(function () {
  'use strict';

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

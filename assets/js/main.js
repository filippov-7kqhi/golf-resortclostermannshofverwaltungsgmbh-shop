/* Golf-Resort Clostermanns Hof Verwaltungs GmbH
   Mobile menu, smooth scrolling, Impressum and Datenschutz dialogs.
   No cookies, no storage, no external requests. */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Mobile menu ---------- */
  var toggle = doc.querySelector('[data-menu-toggle]');
  var menu = doc.getElementById('mobile-nav');

  function isMenuOpen() {
    return !!toggle && toggle.getAttribute('aria-expanded') === 'true';
  }

  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    menu.hidden = !open;
  }

  if (toggle && menu) {
    setMenu(false);

    toggle.addEventListener('click', function () {
      setMenu(!isMenuOpen());
    });

    menu.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });

    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && isMenuOpen() && !doc.querySelector('dialog[open]')) {
        setMenu(false);
        toggle.focus();
      }
    });

    var desktop = window.matchMedia('(min-width: 60em)');
    var onViewportChange = function () {
      if (desktop.matches) setMenu(false);
    };
    if (typeof desktop.addEventListener === 'function') {
      desktop.addEventListener('change', onViewportChange);
    } else if (typeof desktop.addListener === 'function') {
      desktop.addListener(onViewportChange);
    }
  }

  /* ---------- Smooth scrolling for in-page links ---------- */
  doc.addEventListener('click', function (event) {
    var link = event.target.closest('a[href^="#"]');
    if (!link || link.hasAttribute('data-dialog-open')) return;

    var id = decodeURIComponent(link.getAttribute('href').slice(1));
    if (!id) return;

    var target = doc.getElementById(id);
    if (!target || target.tagName === 'DIALOG') return;

    event.preventDefault();
    target.scrollIntoView({
      behavior: reducedMotion.matches ? 'auto' : 'smooth',
      block: 'start'
    });

    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });

    if (window.history && typeof window.history.pushState === 'function') {
      window.history.pushState(null, '', '#' + id);
    }
  });

  /* ---------- Dialogs (Impressum, Datenschutz) ---------- */
  var lastTrigger = null;

  function openDialog(id, trigger) {
    var dialog = doc.getElementById(id);
    if (!dialog || dialog.tagName !== 'DIALOG' || typeof dialog.showModal !== 'function') {
      return false;
    }
    if (!dialog.open) {
      lastTrigger = trigger || null;
      setMenu(false);
      dialog.showModal();
      doc.body.classList.add('modal-open');
      var body = dialog.querySelector('.modal-body');
      if (body) body.scrollTop = 0;
    }
    return true;
  }

  Array.prototype.forEach.call(doc.querySelectorAll('[data-dialog-open]'), function (trigger) {
    trigger.addEventListener('click', function (event) {
      if (openDialog(trigger.getAttribute('data-dialog-open'), trigger)) {
        event.preventDefault();
      }
    });
  });

  Array.prototype.forEach.call(doc.querySelectorAll('dialog.modal'), function (dialog) {
    Array.prototype.forEach.call(dialog.querySelectorAll('[data-dialog-close]'), function (button) {
      button.addEventListener('click', function () {
        dialog.close();
      });
    });

    // Close when the backdrop (outside the dialog box) is clicked.
    dialog.addEventListener('click', function (event) {
      if (event.target !== dialog) return;
      var rect = dialog.getBoundingClientRect();
      var inside = event.clientX >= rect.left && event.clientX <= rect.right &&
        event.clientY >= rect.top && event.clientY <= rect.bottom;
      if (!inside) dialog.close();
    });

    dialog.addEventListener('close', function () {
      doc.body.classList.remove('modal-open');
      if (window.location.hash === '#' + dialog.id && window.history &&
          typeof window.history.replaceState === 'function') {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
      lastTrigger = null;
    });
  });

  // Allow direct links such as /#impressum or /#datenschutz.
  function openFromHash() {
    var id = window.location.hash.slice(1);
    if (id === 'impressum' || id === 'datenschutz') openDialog(id, null);
  }
  openFromHash();
  window.addEventListener('hashchange', openFromHash);

  /* ---------- Current year ---------- */
  var year = String(new Date().getFullYear());
  Array.prototype.forEach.call(doc.querySelectorAll('[data-year]'), function (el) {
    el.textContent = year;
  });
})();

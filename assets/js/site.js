/* الأنطوني جوتن — interactions (no dependencies) */
(function () {
  'use strict';

  /* ---------- sticky header shadow ---------- */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-stuck', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- mobile drawer ---------- */
  var drawer = document.getElementById('drawer');
  var menuBtn = document.getElementById('menuBtn');
  if (drawer && menuBtn) {
    var open = function () {
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      menuBtn.setAttribute('aria-expanded', 'true');
      document.documentElement.style.overflow = 'hidden';
    };
    var close = function () {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      menuBtn.setAttribute('aria-expanded', 'false');
      document.documentElement.style.overflow = '';
    };
    menuBtn.addEventListener('click', open);
    drawer.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) close();
    });
    drawer.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', close);
    });
  }

  /* ---------- scroll reveal ---------- */
  var items = document.querySelectorAll('.reveal');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });

    // safety net: anything already on screen (or within a viewport) is shown even if
    // the observer never fires for it (older engines, print, restored scroll position)
    var sweep = function () {
      var vh = window.innerHeight || 800;
      items.forEach(function (el) {
        if (el.classList.contains('in')) return;
        var r = el.getBoundingClientRect();
        if (r.top < vh * 1.2 && r.bottom > -vh * 0.2) el.classList.add('in');
      });
    };
    window.addEventListener('load', sweep);
    window.addEventListener('scroll', sweep, { passive: true });
    setTimeout(sweep, 1500);
  }

  /* ---------- colour swatches ---------- */
  var stage = document.getElementById('colourStage');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  if (stage && chips.length) {
    var codeEl = document.getElementById('colourCode');
    var nameEl = document.getElementById('colourName');
    var descEl = document.getElementById('colourDesc');

    var inkFor = function (hex) {
      var r = parseInt(hex.substr(1, 2), 16);
      var g = parseInt(hex.substr(3, 2), 16);
      var b = parseInt(hex.substr(5, 2), 16);
      var lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      return lum > 0.62 ? '#1B1D21' : '#FFF1DB';
    };

    var select = function (chip) {
      var hex = chip.getAttribute('data-hex');
      stage.style.backgroundColor = hex;
      stage.style.color = inkFor(hex);
      codeEl.textContent = 'JOTUN ' + chip.getAttribute('data-code');
      nameEl.textContent = chip.getAttribute('data-name');
      descEl.textContent = chip.getAttribute('data-desc');
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
    };

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () { select(chip); });
    });
    select(chips[0]);
  }

  /* ---------- inline video players ---------- */
  document.querySelectorAll('.vcard').forEach(function (card) {
    var video = card.querySelector('video');
    var btn = card.querySelector('.vcard__play');
    if (!video || !btn) return;

    var start = function () {
      video.setAttribute('controls', '');
      video.controls = true;
      card.classList.add('is-playing');
      var p = video.play();
      if (p && p.catch) p.catch(function () { /* autoplay blocked: controls stay visible */ });
    };

    btn.addEventListener('click', start);
    video.addEventListener('play', function () { card.classList.add('is-playing'); });
    video.addEventListener('pause', function () {
      if (!video.ended) return;
      card.classList.remove('is-playing');
    });
    video.addEventListener('ended', function () {
      card.classList.remove('is-playing');
      video.removeAttribute('controls');
    });
  });

  /* ---------- year ---------- */
  var y = document.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());
})();

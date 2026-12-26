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
  var blockScroll = function (e) {
    if (drawer && drawer.querySelector('.drawer__panel').contains(e.target)) return;
    e.preventDefault();
  };
  if (drawer && menuBtn) {
    var open = function () {
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      menuBtn.setAttribute('aria-expanded', 'true');
      document.documentElement.classList.add('is-menu-open');
      document.documentElement.style.overflow = 'hidden';
      document.addEventListener('touchmove', blockScroll, { passive: false });
    };
    var close = function () {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      menuBtn.setAttribute('aria-expanded', 'false');
      document.documentElement.classList.remove('is-menu-open');
      document.documentElement.style.overflow = '';
      document.removeEventListener('touchmove', blockScroll, { passive: false });
    };
    menuBtn.addEventListener('click', function () {
      if (drawer.classList.contains('is-open')) close(); else open();
    });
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

  /* ---------- colours on the wall ---------- */
  var wall = document.getElementById('colourStage');
  var patches = Array.prototype.slice.call(document.querySelectorAll('.patch'));
  if (wall && patches.length) {
    var codeEl = document.getElementById('colourCode');
    var nameEl = document.getElementById('colourName');
    var descEl = document.getElementById('colourDesc');
    var shadeWrap = document.getElementById('colourShades');

    var toHsl = function (hex) {
      var r = parseInt(hex.substr(1, 2), 16) / 255,
          g = parseInt(hex.substr(3, 2), 16) / 255,
          b = parseInt(hex.substr(5, 2), 16) / 255;
      var max = Math.max(r, g, b), min = Math.min(r, g, b);
      var h = 0, s = 0, l = (max + min) / 2, d = max - min;
      if (d) {
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        else if (max === g) h = ((b - r) / d + 2) / 6;
        else h = ((r - g) / d + 4) / 6;
      }
      return [h * 360, s * 100, l * 100];
    };

    var fromHsl = function (h, s, l) {
      h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
      var c = (1 - Math.abs(2 * l - 1)) * s;
      var x = c * (1 - Math.abs((h / 60) % 2 - 1));
      var m = l - c / 2, r = 0, g = 0, b = 0;
      if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; }
      else if (h < 180) { g = c; b = x; } else if (h < 240) { g = x; b = c; }
      else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
      var hex = function (v) { var t = Math.round((v + m) * 255).toString(16); return t.length === 1 ? '0' + t : t; };
      return '#' + hex(r) + hex(g) + hex(b);
    };

    var shadesOf = function (hex) {
      var hsl = toHsl(hex), out = [], steps = [16, 8, 0, -8, -16];
      for (var i = 0; i < steps.length; i++) {
        var l = Math.min(96, Math.max(7, hsl[2] + steps[i]));
        out.push(fromHsl(hsl[0], hsl[1], l));
      }
      return out;
    };

    var paint = function (hex) { wall.style.setProperty('--paint', hex); };

    var renderShades = function (hex) {
      if (!shadeWrap) return;
      shadeWrap.innerHTML = '';
      shadesOf(hex).forEach(function (h, i) {
        var b = document.createElement('button');
        b.className = 'shade';
        b.type = 'button';
        b.style.setProperty('--c', h);
        b.setAttribute('data-hex', h);
        b.setAttribute('aria-pressed', i === 2 ? 'true' : 'false');
        b.setAttribute('aria-label', 'درجة ' + (i + 1));
        b.addEventListener('click', function () {
          paint(h);
          Array.prototype.forEach.call(shadeWrap.children, function (c) {
            c.setAttribute('aria-pressed', String(c === b));
          });
        });
        shadeWrap.appendChild(b);
      });
    };

    var select = function (patch) {
      var hex = patch.getAttribute('data-hex');
      paint(hex);
      if (codeEl) codeEl.textContent = patch.getAttribute('data-code') ? 'JOTUN ' + patch.getAttribute('data-code') : '';
      if (nameEl) nameEl.textContent = patch.getAttribute('data-name');
      if (descEl) descEl.textContent = patch.getAttribute('data-desc');
      patches.forEach(function (p) { p.setAttribute('aria-pressed', String(p === patch)); });
      renderShades(hex);
    };

    patches.forEach(function (p) {
      p.addEventListener('click', function () { select(p); });
    });
    select(patches[0]);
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

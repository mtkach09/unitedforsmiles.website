/* United for Smiles — site interactions (no libraries needed) */
(function () {
  'use strict';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Footer year */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* Header shadow on scroll */
  var header = document.querySelector('.site-header');
  function onScroll() { if (header) header.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Mobile menu */
  var toggle = document.querySelector('.menu-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.querySelectorAll('.nav-links a').forEach(function (a) {
      a.addEventListener('click', function () { document.body.classList.remove('menu-open'); toggle.setAttribute('aria-expanded', 'false'); });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { document.body.classList.remove('menu-open'); toggle.setAttribute('aria-expanded', 'false'); } });
  }

  /* Reveal on scroll */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else { reveals.forEach(function (el) { el.classList.add('in'); }); }

  /* Count-up numbers: <strong data-count="1500" data-suffix="+"> */
  var counters = document.querySelectorAll('[data-count]');
  function runCount(el) {
    var end = parseFloat(el.getAttribute('data-count'));
    var prefix = el.getAttribute('data-prefix') || '';
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduceMotion) { el.textContent = prefix + end.toLocaleString() + suffix; return; }
    var start = null, dur = 1400;
    function tick(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + Math.round(end * eased).toLocaleString() + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { runCount(en.target); co.unobserve(en.target); } });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { co.observe(el); });
  } else { counters.forEach(runCount); }

  /* Background videos: respect reduced motion, offer pause button */
  document.querySelectorAll('video[data-autoplay]').forEach(function (v) {
    if (reduceMotion) { v.removeAttribute('autoplay'); v.pause(); return; }
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  });
  var vt = document.querySelector('.video-toggle');
  if (vt) {
    var hv = document.querySelector('.hero video');
    function setIcon() {
      var paused = !hv || hv.paused;
      vt.setAttribute('aria-label', paused ? 'Play background video' : 'Pause background video');
      vt.innerHTML = paused
        ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
    }
    vt.addEventListener('click', function () { if (!hv) return; if (hv.paused) hv.play(); else hv.pause(); setIcon(); });
    if (hv) { hv.addEventListener('play', setIcon); hv.addEventListener('pause', setIcon); }
    setIcon();
  }

  /* Partner marquee: duplicate items so the loop is seamless */
  document.querySelectorAll('.marquee').forEach(function (m) {
    m.innerHTML += m.innerHTML;
    m.querySelectorAll('img').forEach(function (img, i) { if (i >= m.children.length / 2) img.setAttribute('aria-hidden', 'true'), img.alt = ''; });
  });

  /* Donation impact picker */
  var picker = document.querySelector('[data-impact]');
  if (picker) {
    var readout = document.querySelector('.impact-readout');
    var kitCost = parseFloat(picker.getAttribute('data-kit-cost')) || 10;
    picker.querySelectorAll('.amount').forEach(function (b) {
      b.addEventListener('click', function () {
        picker.querySelectorAll('.amount').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        var amt = parseFloat(b.getAttribute('data-amount'));
        var kits = Math.floor(amt / kitCost);
        if (readout) readout.innerHTML = '<b>$' + amt + '</b> puts a toothbrush, toothpaste, and floss in the hands of <b>' + kits + (kits === 1 ? ' child' : ' children') + '</b>. ' + (b.getAttribute('data-note') || '');
      });
    });
    var first = picker.querySelector('.amount[aria-pressed="true"]'); if (first) first.click();
  }

  /* Lightbox for galleries */
  var gal = document.querySelectorAll('.gallery button');
  if (gal.length) {
    var lb = document.createElement('div');
    lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Photo viewer');
    lb.innerHTML = '<button class="lb-close" aria-label="Close">✕</button><button class="lb-prev" aria-label="Previous photo">‹</button><img alt=""><button class="lb-next" aria-label="Next photo">›</button><p></p>';
    document.body.appendChild(lb);
    var img = lb.querySelector('img'), cap = lb.querySelector('p'), idx = 0, last = null;
    function show(i) {
      idx = (i + gal.length) % gal.length;
      var g = gal[idx].querySelector('img');
      img.src = g.getAttribute('data-full') || g.src; img.alt = g.alt;
      cap.textContent = (gal[idx].querySelector('figcaption') || {}).textContent || g.alt;
    }
    function open(i) { last = document.activeElement; show(i); lb.classList.add('open'); document.body.style.overflow = 'hidden'; lb.querySelector('.lb-close').focus(); }
    function close() { lb.classList.remove('open'); document.body.style.overflow = ''; if (last) last.focus(); }
    gal.forEach(function (b, i) { b.addEventListener('click', function () { open(i); }); });
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
  }

  /* Programs sub-navigation: highlight the section in view */
  var subLinks = document.querySelectorAll('.subnav a');
  if (subLinks.length && 'IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          subLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id); });
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    document.querySelectorAll('.program-block').forEach(function (s) { so.observe(s); });
  }

  /* Contact form: pre-select topic from ?topic=… and open the visitor's email app */
  var form = document.querySelector('[data-contact-form]');
  if (form) {
    var params = new URLSearchParams(location.search);
    var topic = params.get('topic');
    var sel = form.querySelector('select[name="topic"]');
    if (topic && sel) { for (var i = 0; i < sel.options.length; i++) { if (sel.options[i].value === topic) sel.selectedIndex = i; } }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = new FormData(form);
      var subject = (f.get('topic') ? '[' + sel.options[sel.selectedIndex].text + '] ' : '') + (f.get('subject') || 'Message from unitedforsmiles.com');
      var body = (f.get('message') || '') + '\n\n— ' + (f.get('name') || '') + ' (' + (f.get('email') || '') + ')' + (f.get('org') ? '\n' + f.get('org') : '');
      location.href = 'mailto:info@unitedforsmiles.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      var ok = form.querySelector('.form-ok'); if (ok) ok.hidden = false;
    });
  }
})();

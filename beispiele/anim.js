/* Animationen für die Beispiel-Websites von IZY Media */
(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var d = document.documentElement;
  d.classList.add('js');
  if (reduce) { d.classList.add('rm'); }

  /* Einblenden beim Scrollen: [data-r] bekommt .in, Kinder von [data-stagger] nacheinander */
  document.querySelectorAll('[data-stagger]').forEach(function(p){
    var step = parseFloat(p.getAttribute('data-stagger')) || 80;
    [].forEach.call(p.children, function(c, i){
      c.setAttribute('data-r', c.getAttribute('data-r') || '');
      c.style.transitionDelay = (i * step) + 'ms';
    });
  });
  var els = document.querySelectorAll('[data-r]');
  if (reduce || !('IntersectionObserver' in window)) {
    els.forEach(function(e){ e.classList.add('in'); });
  } else {
    /* Elemente mit clip-path über ihr Elternelement beobachten (sonst sind sie unsichtbar für den Observer) */
    var map = new Map();
    var io = new IntersectionObserver(function(es){
      es.forEach(function(en){ if (en.isIntersecting) { (map.get(en.target) || []).forEach(function(t){ t.classList.add('in'); }); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    els.forEach(function(e){ var w = e.getAttribute('data-r') === 'clip' ? e.parentElement : e; if (!map.has(w)) map.set(w, []); map.get(w).push(e); io.observe(w); });
  }

  /* Hochzählen: [data-count="1200"] */
  function fmt(n){ return n.toLocaleString('de-DE'); }
  var cs = document.querySelectorAll('[data-count]');
  if (cs.length) {
    var co = new IntersectionObserver(function(es){
      es.forEach(function(en){
        if (!en.isIntersecting) return; co.unobserve(en.target);
        var el = en.target, to = parseFloat(el.getAttribute('data-count')), t0 = null, dur = 1600;
        if (reduce) { el.textContent = fmt(to); return; }
        (function f(t){ if (!t0) t0 = t; var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
          el.textContent = fmt(Math.round(to * e)); if (p < 1) requestAnimationFrame(f); })(performance.now());
      });
    }, { threshold: 0.4 });
    cs.forEach(function(c){ c.textContent = '0'; co.observe(c); });
  }

  /* Parallax: [data-px="0.12"] verschiebt sich beim Scrollen */
  var px = [].slice.call(document.querySelectorAll('[data-px]'));
  if (px.length && !reduce) {
    var ticking = false;
    function upd(){
      var vh = innerHeight;
      px.forEach(function(el){
        var r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        var c = (r.top + r.height / 2 - vh / 2) / vh;
        el.style.transform = 'translate3d(0,' + (c * -100 * parseFloat(el.getAttribute('data-px'))).toFixed(1) + 'px,0) scale(1.12)';
      });
      ticking = false;
    }
    addEventListener('scroll', function(){ if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener('resize', upd);
    upd();
  }

  /* Kopfzeile: beim Scrollen fester Hintergrund */
  var h = document.querySelector('[data-sticky]');
  if (h) {
    var on = function(){ h.classList.toggle('stuck', scrollY > 40); };
    addEventListener('scroll', on, { passive: true }); on();
  }

  /* Seite geladen: Einstiegs-Animation starten */
  requestAnimationFrame(function(){ requestAnimationFrame(function(){ d.classList.add('loaded'); }); });
})();

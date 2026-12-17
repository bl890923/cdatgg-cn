/* v17 · 舜王广告·双桥 | 全站公用 */
(function () {
  'use strict';

  /* 1. 根域名自动跳 www */
  (function () {
    var host = location.hostname;
    if (!host) return;
    if (/^www\./i.test(host)) return;
    if (/^(localhost|127\.|0\.0\.0\.0|\[)/i.test(host)) return;
    if (/^(?:\d{1,3}\.){3}\d{1,3}$/.test(host)) return;
    if (host.indexOf('.') < 0) return;
    if (/\.(local|test|dev|lan)$/i.test(host)) return;
    location.replace(location.protocol + '//www.' + host + location.pathname + location.search + location.hash);
  })();

  document.addEventListener('DOMContentLoaded', function () {

    /* 2. 英雄区：整图轮播 + 每屏文案不同 */
    document.querySelectorAll('.hero').forEach(function (hv) {
      var slides = hv.querySelectorAll('.hero__sl');
      if (slides.length < 2) return;
      var dots = hv.querySelector('.hero__dots');
      var kickEl = hv.querySelector('.hero__kick');
      var h1El = hv.querySelector('h1');
      var ledeEl = hv.querySelector('.hero__lede');
      var i = 0, timer = null, DUR = 6000, tt = null;

      function applyText(sl) {
        if (!sl) return;
        hv.classList.add('sw');
        if (tt) clearTimeout(tt);
        tt = setTimeout(function () {
          if (kickEl && sl.getAttribute('data-kick')) kickEl.textContent = sl.getAttribute('data-kick');
          if (h1El && sl.getAttribute('data-h1')) h1El.innerHTML = sl.getAttribute('data-h1');
          if (ledeEl) ledeEl.textContent = sl.getAttribute('data-lede') || '';
          hv.classList.remove('sw');
        }, 180);
      }
      function show(n) {
        slides[i].classList.remove('is-on');
        i = (n + slides.length) % slides.length;
        slides[i].classList.add('is-on');
        applyText(slides[i]);
        if (dots) [].forEach.call(dots.children, function (b, k) { b.classList.toggle('on', k === i); });
      }
      function play() { stop(); timer = setInterval(function () { show(i + 1); }, DUR); }
      function stop() { if (timer) { clearInterval(timer); timer = null; } }

      if (dots) {
        [].forEach.call(dots.children, function (b, k) {
          b.addEventListener('click', function () { show(k); play(); });
        });
      }
      hv.addEventListener('mouseenter', stop);
      hv.addEventListener('mouseleave', play);
      var sx = 0;
      hv.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; stop(); }, { passive: true });
      hv.addEventListener('touchend', function (e) {
        var dx = e.changedTouches[0].clientX - sx;
        if (Math.abs(dx) > 40) show(dx < 0 ? i + 1 : i - 1);
        play();
      });
      play();
    });

    /* 2b. 英雄区：滚动视差（背景下移，文字层不动） */
    var sts = [].slice.call(document.querySelectorAll('.hero__st'));
    if (sts.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var ticking = false;
      var par = function () {
        ticking = false;
        for (var k = 0; k < sts.length; k++) {
          var st = sts[k], hv = st.parentNode, r = hv.getBoundingClientRect();
          if (r.bottom < 0 || r.top > window.innerHeight) continue;
          var off = Math.min(Math.max(-r.top, 0), r.height);
          st.style.transform = 'translate3d(0,' + (off * 0.18).toFixed(2) + 'px,0)';
        }
      };
      window.addEventListener('scroll', function () {
        if (!ticking) { ticking = true; requestAnimationFrame(par); }
      }, { passive: true });
      par();
    }

    /* 3. 看图遮罩 */
    var box = document.createElement('div');
    box.className = 'lb';
    box.innerHTML = '<span class="lb__x">×</span><div><img alt=""><div class="lb__cap"></div></div>';
    document.body.appendChild(box);
    var bimg = box.querySelector('img'), bcap = box.querySelector('.lb__cap');
    document.addEventListener('click', function (e) {
      var f = e.target.closest && e.target.closest('.shot');
      if (!f) return;
      var img = f.querySelector('img');
      if (!img) return;
      bimg.src = img.getAttribute('data-full') || img.src;
      var cap = f.querySelector('figcaption');
      bcap.textContent = (cap && cap.textContent.trim()) || img.alt || '';
      box.classList.add('on');
    });
    box.addEventListener('click', function () { box.classList.remove('on'); });
    document.addEventListener('keyup', function (e) { if (e.key === 'Escape') box.classList.remove('on'); });

    /* 4. 进场 */
    var els = document.querySelectorAll('.rv');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
      [].forEach.call(els, function (el) { io.observe(el); });
    } else {
      [].forEach.call(els, function (el) { el.classList.add('in'); });
    }

    /* 5. 窄屏：栏目菜单点外关闭 */
    document.querySelectorAll('.mnu').forEach(function (d) {
      document.addEventListener('click', function (e) {
        if (!d.contains(e.target)) d.removeAttribute('open');
      });
    });
  });
})();

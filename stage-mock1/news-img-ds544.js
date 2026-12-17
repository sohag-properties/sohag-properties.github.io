/* 544: صور الخبر — بتترسم في الكارت لو الخبر فيه images[] (من غير ما تكسر الأخبار القديمة) */
(function () {
  'use strict';
  function run() {
    try {
      var grid = document.getElementById('newsGrid');
      if (!grid) return;
      var items = (typeof newsItems !== 'undefined' && Array.isArray(newsItems)) ? newsItems : (window.newsItems || []);
      if (!items.length) return;
      var cards = grid.children;
      for (var i = 0; i < cards.length && i < items.length; i++) {
        var it = items[i], card = cards[i];
        var imgs = it && it.images;
        if (!imgs || !imgs.length) continue;
        if (card.querySelector('.ds-news-img')) continue;
        var src = typeof imgs[0] === 'string' ? imgs[0] : (imgs[0] && imgs[0].url);
        if (!src) continue;
        var im = document.createElement('img');
        im.className = 'ds-news-img';
        im.src = src;
        im.alt = (it.title || '').slice(0, 60);
        im.style.cssText = 'width:100%;height:170px;object-fit:cover;border-radius:14px;display:block';
        var host = card.querySelector('div');
        if (host) host.insertBefore(im, host.firstChild);
      }
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  [800, 2000, 4000].forEach(function (t) { setTimeout(run, t); });
})();

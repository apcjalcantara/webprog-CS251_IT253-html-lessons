(function () {
  var ids = ['cover', 'profile', 'evidence'],
      sheets = [].slice.call(document.querySelectorAll('.sheet')),
      pages = document.getElementById('pages'),
      p1 = document.getElementById('pg1'),
      p2 = document.getElementById('pg2');

  // If a photo file is missing, show the grey silhouette instead of a broken icon.
  [].forEach.call(document.querySelectorAll('img'), function (i) {
    i.addEventListener('error', function () {
      i.onerror = null;
      i.src = 'resources/placeholder.svg';
    });
    if (i.complete && i.naturalWidth === 0 && i.getAttribute('src')) i.src = 'resources/placeholder.svg';
  });

  // Tabs (the URL hash keeps the open tab: #cover, #profile, #evidence)
  function show(id) {
    if (ids.indexOf(id) < 0) id = 'cover';
    sheets.forEach(function (s) {
      var on = s.getAttribute('data-id') === id, t = s.querySelector('.tab');
      s.classList.toggle('on', on);
      s.querySelector('.content').inert = !on;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
    });
    strings();
  }
  document.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]');
    if (g) location.hash = g.getAttribute('data-go');
    var f = e.target.closest('[data-flip]');
    if (f) flip(f.getAttribute('data-flip') === 'next');
  });
  document.querySelector('.stack').addEventListener('keydown', function (e) {
    if ((e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') || !e.target.classList.contains('tab')) return;
    var cur = sheets.findIndex(function (s) { return s.classList.contains('on'); }),
        n = (cur + (e.key === 'ArrowRight' ? 1 : 2)) % 3;
    location.hash = ids[n];
    sheets[n].querySelector('.tab').focus();
  });
  window.addEventListener('hashchange', function () { show(location.hash.slice(1)); });

  // Page turn (folded corner)
  function flip(next) {
    p1.classList.toggle('flipped', next);
    pages.classList.toggle('flipped', next);
    p1.inert = next;
    p2.inert = !next;
    (next ? p2 : p1).querySelector('.turn').focus({ preventScroll: true });
  }
  p2.inert = true;

  // Red string between the pins on the evidence page
  function strings() {
    var b = document.getElementById('board'), svg = b.querySelector('.strings'), r = b.getBoundingClientRect();
    if (!r.width) return;
    svg.setAttribute('viewBox', '0 0 ' + r.width + ' ' + r.height);
    var pts = [].map.call(b.querySelectorAll('.spot'), function (s) {
      var q = s.getBoundingClientRect();
      return [q.left - r.left, q.top - r.top];
    });
    var links = [[0, 1], [1, 2], [2, 5], [5, 4], [4, 3], [4, 6], [6, 7]], h = '';
    links.forEach(function (l) {
      var a = pts[l[0]], c = pts[l[1]];
      h += '<path d="M' + a[0] + ' ' + a[1] + ' Q' + (a[0] + c[0]) / 2 + ' ' + ((a[1] + c[1]) / 2 + 24) + ' ' + c[0] + ' ' + c[1] +
           '" fill="none" stroke="#c1272d" stroke-width="2.2" stroke-linecap="round" style="filter:drop-shadow(1px 3px 2px rgba(0,0,0,.35))"/>';
    });
    pts.forEach(function (p) {
      h += '<circle cx="' + p[0] + '" cy="' + (p[1] + 1) + '" r="7" fill="#b3261e" style="filter:drop-shadow(1px 3px 2px rgba(0,0,0,.45))"/>' +
           '<circle cx="' + (p[0] - 2) + '" cy="' + (p[1] - 1) + '" r="2.2" fill="#ffd2cc"/>';
    });
    svg.innerHTML = h;
  }
  window.addEventListener('resize', strings);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(strings);
  show(location.hash.slice(1));
})();

(function () {
  // admin shortcut: only when opened through the local server («ΑΝΟΙΓΜΑ SITE.bat»)
  if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
    var base = (document.currentScript.getAttribute('src') || '').replace('assets/site.js', '');
    var fab = document.createElement('a');
    fab.className = 'admin-fab';
    fab.href = base + 'admin.html#' + encodeURIComponent(document.body.getAttribute('data-edit') || '');
    fab.textContent = '⚙ Διαχείριση';
    document.body.appendChild(fab);
  }

  // mobile menu
  var btn = document.querySelector('.menu-btn');
  if (btn) btn.addEventListener('click', function () {
    var open = document.body.classList.toggle('menu-open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  // videos: if a YouTube id is set in data-yt, play it in place
  document.querySelectorAll('.video').forEach(function (fig) {
    var id = fig.getAttribute('data-yt');
    if (!id) return;
    fig.addEventListener('click', function () {
      if (location.protocol === 'file:') {
        // YouTube refuses embedded playback in pages opened straight from disk (error 153).
        var n = fig.querySelector('.local-note');
        if (!n) {
          n = document.createElement('p'); n.className = 'local-note';
          n.innerHTML = 'Για να παίζει το βίντεο μέσα στη σελίδα, άνοιξε το site με το αρχείο <b>«ΑΝΟΙΓΜΑ SITE.bat»</b> (online παίζει κανονικά). ' +
            '<a href="https://www.youtube.com/watch?v=' + encodeURIComponent(id) + '" target="_blank" rel="noopener">Δες το στο YouTube</a>';
          fig.appendChild(n);
        }
        return;
      }
      var img = fig.querySelector('img');
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.title = img ? img.alt : 'Video';
      if (img) img.replaceWith(f);
      var p = fig.querySelector('.play'); if (p) p.remove();
    });
  });

  // theme filter on section pages (remembers the choice in the address: #t=theme)
  var chips = document.querySelectorAll('.chip');
  if (chips.length) {
    var setT = function (t, push) {
      chips.forEach(function (c) { c.classList.toggle('on', c.getAttribute('data-t') === t); });
      document.querySelectorAll('.grid .card').forEach(function (c) {
        var ts = (c.getAttribute('data-themes') || '').split(' ');
        c.classList.toggle('off', !!t && ts.indexOf(t) < 0);
      });
      if (push) history.replaceState(null, '', t ? '#t=' + t : location.pathname);
    };
    chips.forEach(function (c) { c.addEventListener('click', function () { setT(c.getAttribute('data-t'), true); }); });
    var m = location.hash.match(/^#t=([\w-]+)/); if (m) setT(m[1], false);
  }

  // lightbox
  var lb = document.querySelector('.lightbox');
  var links = Array.prototype.slice.call(document.querySelectorAll('a.zoom'));
  if (!lb || !links.length) return;
  var img = lb.querySelector('img'), cap = lb.querySelector('figcaption'), cur = 0, last = null;
  function show(i) {
    cur = (i + links.length) % links.length;
    var a = links[cur];
    img.src = a.getAttribute('href');
    img.alt = (a.querySelector('img') || {}).alt || '';
    cap.textContent = a.getAttribute('data-caption') || '';
  }
  function open(i) {
    last = document.activeElement;
    show(i);
    lb.hidden = false;
    lb.classList.toggle('lb-single', links.length < 2);
    document.body.style.overflow = 'hidden';
    lb.querySelector('.lb-close').focus();
  }
  function close() {
    lb.hidden = true; img.src = '';
    document.body.style.overflow = '';
    if (last) last.focus();
  }
  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) { e.preventDefault(); open(i); });
  });
  lb.querySelector('.lb-close').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', function () { show(cur - 1); });
  lb.querySelector('.lb-next').addEventListener('click', function () { show(cur + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(cur - 1);
    else if (e.key === 'ArrowRight') show(cur + 1);
  });
})();

/* What we automate (/what-we-automate/): the trade filter (W2). Job: cause and effect. A picked trade hides the other trades'
   lines and the stages left empty, never reorders, updates the stage index and the count line (read out politely; it sits above
   the chips, so the words a tap changes are in view), and goes into the address as ?trade= (?trade=all once All is picked here),
   so a trade page can link straight to its own list and an owner can text the link. The pick is also handed to Lumora.setTrade,
   so Home and the trade pages open on it, and a pick made there opens this page on it. While a trade is picked: its 5 read-first
   rows show as jump links above the list (items.json "top"), the papers picture turns into that trade's own when there is one
   (AC: Kestrel Air), and on a phone one line under the header says which trade is showing once the filter has scrolled away.
   Since the everything run (2026-11-25) a stage's place on a phone ("5 of 10") counts the stages showing, a block whose stages are all
   empty hides with them, and a picture of the one job shows only beside rows at least as tall as it and its stage's name; where it
   doesn't fit on the pine block, the name goes over the rows. Two movements, each once: every line of the bill hands its row to the Excel sheet, and each picture of the one job plays its beat.
   Filtering has no animation. Without JS the filter, the links and the line are hidden and every line shows with its trade names (list.css).
   The Spanish page (what-we-automate.es.html, agency pass 2026-10-18) runs the same file; only the three lines it writes change words. */
(function () {
  var box = document.querySelector('.wa-filter'); if (!box) return;
  var root = document.documentElement, hdr = document.querySelector('.hdr'), list = document.getElementById('automate');
  var items = [].slice.call(document.querySelectorAll('.wa-items > li'));
  var stages = [].slice.call(document.querySelectorAll('.wa-stage'));
  var blocks = [].slice.call(document.querySelectorAll('.wa-blk')).filter(function (b) { return b.querySelector('.wa-stage'); });
  var pics = [].slice.call(document.querySelectorAll('[data-pic-for]'));
  var count = document.getElementById('wa-count'), top = document.getElementById('wa-top'), now = document.getElementById('wa-now');
  var phone = window.matchMedia('(max-width:899px) and (min-height:501px)'), cur = 'all', es = root.lang === 'es';
  var hdrBottom = function () { return hdr ? hdr.getBoundingClientRect().bottom : 0; };
  var barTop = function () { var b = document.querySelector('.callbar'); return b && b.getClientRects().length ? b.getBoundingClientRect().top : innerHeight; };

  function readFirst(key, who) {
    var picks = key === 'all' ? [] : items.filter(function (li) { return (li.getAttribute('data-top') || '').split(' ').indexOf(key) >= 0; });
    var ol = top.querySelector('ol'); ol.textContent = '';
    picks.forEach(function (li) {   // the row's bold lead as the link, its stage beside it; built from the page, so it cannot drift
      var t = li.querySelector('b').textContent, a = document.createElement('a'), s = document.createElement('span'), x = document.createElement('li');
      a.href = '#' + li.id; a.textContent = t.charAt(0).toUpperCase() + t.slice(1) + ' ';
      s.textContent = li.closest('.wa-stage').querySelector('.wa-nm').textContent;
      a.appendChild(s); x.appendChild(a); ol.appendChild(x);
    });
    top.querySelector('.wa-top-k').textContent = es ? 'Para ' + who + ', lea primero estos:' : 'For ' + who + ', read these first:';
    top.hidden = !picks.length;
  }

  // the filter rule (DESIGN 6.4): a picture shows only where its stage's rows are at least as tall as the picture and the name over it
  function fit() {
    stages.forEach(function (s) {
      var p = s.querySelector('.wj'); if (!p) return;
      p.hidden = false; s.classList.remove('wa-bare');
      if (s.hidden) return;
      var rows = s.querySelector('.wa-items').offsetHeight, name = s.querySelector('.wa-sh'), gap = parseFloat(getComputedStyle(p).marginTop) || 0;
      var out = !p.offsetHeight || rows < name.offsetHeight + gap + p.offsetHeight;
      p.hidden = out; s.classList.toggle('wa-bare', out);
    });
  }

  // the phone line: shown once the first stage has gone under the header, while the list is still in view
  function stick() {
    var on = false;
    if (cur !== 'all' && phone.matches) {
      var hb = hdrBottom(), first = stages.filter(function (s) { return !s.hidden; })[0];
      on = !!first && first.getBoundingClientRect().top < hb && list.getBoundingClientRect().bottom > hb + 120;
    }
    if (now.hidden === on) now.hidden = !on;
  }

  function show(key, picked) {
    var all = key === 'all', n = 0, radio = box.querySelector('input[value="' + key + '"]');
    if (!radio) return;
    cur = key;
    items.forEach(function (li) { var on = all || li.getAttribute('data-t').split(' ').indexOf(key) >= 0; li.hidden = !on; if (on) n++; });
    stages.forEach(function (s) {
      var c = s.querySelectorAll('.wa-items > li:not([hidden])').length, a = document.querySelector('.wa-index a[href="#' + s.id + '"]');
      s.hidden = !c;
      if (a) { a.parentNode.hidden = !c; a.querySelector('.wa-ni').textContent = c; }
    });
    blocks.forEach(function (b) { b.hidden = !b.querySelector('.wa-stage:not([hidden])'); });
    var up = stages.filter(function (s) { return !s.hidden; });
    up.forEach(function (s, i) { s.querySelector('.wa-of').textContent = (i + 1) + (es ? '\u00a0de\u00a0' : '\u00a0of\u00a0') + up.length; });
    root.classList.toggle('wa-one', !all);
    fit();
    var who = radio.getAttribute('data-who');
    count.textContent = es ? (all ? 'Los ' + items.length + ' de la lista, en ' + stages.length + ' etapas del trabajo.' : n + ' de los ' + items.length + ' son para ' + who + '.')
      : all ? 'All ' + items.length + ' on the list, in ' + stages.length + ' stages of the job.' : n + ' of the ' + items.length + ' are for ' + who + '.';
    document.getElementById('wa-now-t').textContent = all ? '' : radio.nextElementSibling.textContent + ', ' + n + (es ? ' de ' : ' of ') + items.length + '.';
    readFirst(key, who);
    var own = pics.some(function (p) { return p.getAttribute('data-pic-for') === key; });
    pics.forEach(function (p) { p.hidden = p.getAttribute('data-pic-for') !== (own ? key : 'default'); });
    stick();
    if (picked) {
      try { history.replaceState(null, '', '?trade=' + key + location.hash); } catch (e) {}
      if (!all && window.Lumora && Lumora.setTrade) Lumora.setTrade(key);
      var r = count.getBoundingClientRect();   // in view above the chip just tapped; brought in if a scroll left it under a bar
      if (r.top < hdrBottom() || r.bottom > barTop()) count.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  }

  box.addEventListener('change', function (e) { if (e.target.name === 'wa-trade') show(e.target.value, true); });
  now.querySelector('a').addEventListener('click', function (e) {   // "Change": back to the chips, the picked one focused
    e.preventDefault();
    var r = box.querySelector('input:checked'); if (r) r.focus({ preventScroll: true });
    box.scrollIntoView({ block: 'start', behavior: 'instant' });
  });
  var ticking = false;
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; stick(); }); } }, { passive: true });
  addEventListener('resize', function () { fit(); stick(); });
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  // focus never lands under the phone line (system.js keeps it out from under the header and the call bar)
  document.addEventListener('focusin', function (e) {
    if (now.hidden || now.contains(e.target) || !e.target.getBoundingClientRect) return;
    var r = e.target.getBoundingClientRect();
    if (r.top < now.getBoundingClientRect().bottom && r.bottom > 0) e.target.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  });

  // where to start: the address (?trade=); else the trade the visitor picked on Home or a trade page (Lumora.picked: never Home's
  // plumbing default); else whatever the browser restored on Back
  var q = new URLSearchParams(location.search).get('trade'), start = q && box.querySelector('input[value="' + q + '"]');
  if (!q && window.Lumora && Lumora.picked && Lumora.trade) start = box.querySelector('input[value="' + Lumora.trade + '"]');
  if (start) start.checked = true;
  var c = box.querySelector('input:checked');
  if (c && c.value !== 'all') show(c.value, false);

  // The page's one-time pictures. Each plays once, when the reader has stopped on it: the page still for 350 ms (so nothing lands on a
  // page that is still moving) and the picture whole between the header and the call bar. One picture moves at a time; a second one
  // whole on the same tall screen waits for the first. Reduced motion, ?still, print and no JS never arm any of it: the page's own CSS
  // is the finished frame
  var doc = document.getElementById('papers'), calm = !(window.Lumora && Lumora.still) && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  var box2 = function (e) { return e.getBoundingClientRect(); }, moving = null, lookBill = function () {}, lookJob = lookBill;

  // job: show our work. Each line of the bill hands its row over, once: the yellow is laid on the line's PO number and its row lands in
  // the Excel sheet just behind it, line after line, then the row nobody billed takes its amber (list.css keeps the clock: .hl-go,
  // .wa-land). This only says when: the bill's lines and the sheet's rows are both whole between the header and the call bar. On a
  // phone the sheet sits under the bill and the picture is taller than the screen: a reader who stops on the bill gets its four
  // strokes there (.wa-ink) and the rows when the sheet is in view (.wa-rows); one already past the bill's lines gets the rows alone,
  // their lines marked first. A sheet already on screen or passed at load shows it landed; so does a visitor who scrolls the sheet out
  // of view while it plays, scrolls by without stopping, or uses a tab
  if (doc && calm) {
    var pic = function () { return pics.filter(function (p) { return !p.hidden; })[0]; };
    var panel = function () { return pic().querySelector('[role=tabpanel]:not([hidden])'); };
    var seen = function (e) { var b = box2(e); return b.top >= hdrBottom() && b.bottom <= barTop(); };
    var cl = doc.classList, timer = 0, was;
    var done = function () {
      var on = cl.contains('wa-land');
      clearTimeout(timer); removeEventListener('scroll', move); cl.remove('wa-wait', 'hl-wait', 'hl-go', 'wa-ink', 'wa-land', 'wa-rows');
      if (on) setTimeout(function () { lookJob(); }, 400);   // a picture of the one job that waited for the bill
    };
    var look = lookBill = function () {
      if (moving || !cl.contains('wa-wait') || cl.contains('wa-land')) return;
      var p = pic(), top = hdrBottom(), bill = p.querySelector('.wa-page table'), sheet = p.querySelector('.xl table'), inked = cl.contains('wa-ink');
      if (box2(p).bottom < top) return done();
      if (!inked && seen(bill) && seen(sheet)) cl.add('hl-go', 'wa-land');
      else if (seen(sheet) && (inked || box2(bill).top < top)) { cl.remove('hl-wait', 'hl-go', 'wa-ink'); cl.add('wa-land', 'wa-rows'); }
      else if (!inked && seen(bill) && box2(sheet).top > box2(bill).bottom) cl.add('hl-go', 'wa-ink');
    };
    var move = function () {
      clearTimeout(timer);
      if (!cl.contains('wa-land')) timer = setTimeout(look, 350);
      else if (!seen(pic().querySelector('.xl table'))) done();
    };
    if (pic() && box2(pic()).top > innerHeight) { cl.add('wa-wait', 'hl-wait'); addEventListener('scroll', move, { passive: true }); }
    doc.addEventListener('animationend', function (e) {   // the amber is the last thing in
      if (e.animationName !== 'waTint' || !e.pseudoElement) return;
      var p = e.target.closest('.wa-tl'); if (p) p.classList.remove('wa-tl'); else done();
    });
    // a tab ends it at once. The extra version (data-tab-land on the picture or on anything round it; off by default): the picked
    // tool's panel is there at once and its lines land as one group, the flagged one taking its amber after them (list.css .wa-tl)
    ['click', 'keydown'].forEach(function (k) {
      doc.addEventListener(k, function (e) { if (e.target.closest('[role=tab]')) was = panel(); }, true);
      doc.addEventListener(k, function (e) {
        if (!e.target.closest('[role=tab]')) return;
        done();
        var p = panel(); if (p === was || !p.closest('[data-tab-land]')) return;
        [].forEach.call(doc.querySelectorAll('.wa-tl'), function (x) { x.classList.remove('wa-tl'); });
        p.classList.add('wa-tl');
      });
    });
  }

  // job: one order, followed through the job. Ana Ruiz's order MC-4471 is in five pictures down the list, and in each the yellow is
  // laid on its number with the same stroke (.hl) and that tool does its one thing: the reply is drafted, the estimate filled, the
  // job booked, the deposit matched, the owner told. The wrong-detail picture plays the same way: one check passes, one is caught.
  // list.css keeps each clock (.wj-wait is the first frame, .wj-go the beat); this only says when, and ends a beat on its last
  // animation, so nothing here counts time. A picture on screen or passed at load is simply finished; so is one the reader scrolls
  // past, or stops on with more than half of it under the header. A picture cut by the header by less than that still plays: what
  // finishes its story is at its foot
  var todo = calm && document.body.getAnimations ? [].filter.call(document.querySelectorAll('.wj, .wa-cost-pic'), function (f) { return !f.getClientRects().length || box2(f).top > innerHeight; }) : [];
  if (todo.length) {
    var idle = false, wait = 0;
    var end = function (f) {
      f.classList.remove('wj-wait', 'wj-go', 'hl-wait', 'hl-go');
      [].forEach.call(f.querySelectorAll('.wj-cov'), function (c) { c.remove(); });
      if (moving === f) { moving = null; setTimeout(function () { lookJob(); if (idle) lookBill(); }, 400); }
    };
    // the reply writes itself: a white cover over each line of it gives way to the right one letter at a time, so every frame shows
    // whole letters and none fades. The letters differ in width and the line may wrap, so their places are measured (transform only)
    var write = function (p) {
      var t = p.firstChild, n = t.length, rg = document.createRange(), o = box2(p), rows = [], i, q, k;
      for (i = 1; i <= n; i++) { rg.setStart(t, 0); rg.setEnd(t, i); q = rg.getClientRects(); k = q.length - 1; (rows[k] = rows[k] || { r: q[k], at: [] }).at[i] = q[k].right; }
      rows.forEach(function (w) {
        var c = document.createElement('i'), x0 = w.r.left, W = w.at[w.at.length - 1] - x0, x = 0, kf = [];
        for (i = 0; i <= n; i++) { if (w.at[i]) x = w.at[i] - x0; kf.push({ transform: 'scaleX(' + (1 - x / W) + ')', easing: 'steps(1)' }); }
        c.className = 'wj-cov'; c.style.cssText = 'left:' + (x0 - o.left) + 'px;top:' + (w.r.top - o.top) + 'px;width:' + W + 'px;height:' + w.r.height + 'px';
        p.appendChild(c); c.animate(kf, { duration: 700, delay: 450, fill: 'both' });
      });
    };
    lookJob = function () {
      var top = hdrBottom(), bot = barTop();
      todo = todo.filter(function (f) {
        var r = box2(f), cut = r.top < top - r.height / 2;
        if (!r.height) return true;                                    // not shown (a phone, a stage the filter emptied): it waits
        if (r.bottom < top || idle && cut && r.bottom <= bot) { end(f); return false; }
        if (!idle || moving || cl && cl.contains('wa-land') || cut || r.bottom > bot) return true;
        var re = f.querySelector('.wj-re p'), pc = f.querySelector('.pc'), fin = function () { end(f); };
        moving = f;
        if (pc && pc._penD) f.style.setProperty('--pen-d', pc._penD + 'ms');   // the ring's time goes with its words (system.js penTime)
        f.classList.add('wj-go', 'hl-go');
        if (re) write(re);
        Promise.all(f.getAnimations({ subtree: true }).map(function (a) { return a.finished; })).then(fin, fin);
        return false;
      });
    };
    var stir = function () {
      idle = false; clearTimeout(wait);
      if (moving) { var r = box2(moving); if (r.bottom < hdrBottom() || r.top > barTop()) end(moving); }
      lookJob();
      wait = setTimeout(function () { idle = true; lookJob(); }, 350);
    };
    todo.forEach(function (f) { f.classList.add('wj-wait', 'hl-wait'); });
    addEventListener('scroll', stir, { passive: true }); addEventListener('resize', stir); box.addEventListener('change', stir);
  }
})();

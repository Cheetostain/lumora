/* Lumora design system: behaviour. Plain JS, no library. Load after trades.js, with defer.
   Every motion names its job in a comment (feedback, state change, cause and effect, show our work, one-time focus).
   The page is complete without this file: chips are links, sheets are prerendered, ghost-to-real figures show the fixed
   state, the night band shows its finished frame, the tally shows the full sheet.
   Public API on window.Lumora: trade, trades, money(n), setTrade(key), on(fn), draw(el), ring(svg), pencil(scope), lint(). */
(function () {
  'use strict';
  var D = window.LUMORA_TRADES || {}, ORDER = window.LUMORA_ORDER || Object.keys(D);
  var root = document.documentElement; root.classList.add('js');
  // batch 9 (ui-page-fade, Dec 4): html.shown turns on smooth scrolling (system.css, base) two frames after load, so a page opened
  // at an anchor is already there when the fade shows it. Switch fade-150 (off by default): ?fade-150 sets the shorter page fade
  // for the rest of the visit (sessionStorage; a private window without it just keeps the default)
  try { if (/[?&]fade-150\b/.test(location.search)) sessionStorage.setItem('lumora.fade150', '1'); if (sessionStorage.getItem('lumora.fade150')) root.classList.add('fade-150'); } catch (e) {}
  (function () { function shown() { requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('shown'); }); }); }
    if (document.readyState === 'complete') shown(); else addEventListener('load', shown); })();
  // review, Dec 5 (ui-states): the focus ring drawn on a text link's own ::after (system.css, a.u.u-one) holds only while the link
  // sits on one line, so a focused link is marked when it does; one that wraps keeps the plain ring round each of its lines
  (function () { function one(a) { if (a && a.matches && a.matches('a.u')) a.classList.toggle('u-one', a.getClientRects().length === 1); }
    document.addEventListener('focusin', function (e) { one(e.target); });
    addEventListener('resize', function () { one(document.activeElement); }); })();
  // Spanish pages (<html lang="es">; the Spanish Home first, 2026-10-10): each trade's es block in trades.js (sheets.json and
  // trades-src-es.json) replaces its words, while times, dates, figures and structure stay the English data's. tr() gives the
  // page's own words for what this file writes itself. EN keeps the English data for lint()'s Spanish checks.
  var ES = /^es\b/i.test(root.getAttribute('lang') || ''), EN = {}, ESMISS = [];
  var tr = function (en, es) { return ES ? es : en; };
  // every trade in the data, not only LUMORA_ORDER's eight: Home's offices and clinics sample is homeOnly (2026-10-17 polish)
  if (ES) Object.keys(D).forEach(function (k) { EN[k] = D[k]; D[k] = localize(k, D[k]); });
  function localize(k, t) {            // anything missing stays English and is listed for lint()
    var e = t.es, o = {}, q, n = t.night4; if (!e) { ESMISS.push(k + ': no Spanish block'); return t; }
    for (q in t) if (q !== 'es') o[q] = t[q];
    ['name', 'line', 'href', 'sub', 'short', 'time'].forEach(function (f) { if (e[f] != null) o[f] = e[f]; else if (t[f] != null) ESMISS.push(k + ': ' + f); });
    if (e.shop) o.shop = e.shop;   // Nov 27 (N2): a sample with no made-up name says what it is in each language ("Una agencia de seguros")
    if (e.eg) o.eg = e.eg; else if (t.eg) ESMISS.push(k + ': eg');   // Nov 27 (P1): the walk heading's trade phrase
    o.rows = t.rows.map(function (r) {
      var y = (e.rows || {})[r.id] || {}, x = {};
      for (q in r) x[q] = r[q]; for (q in y) x[q] = y[q];
      (r.pair ? ['b', 'fs', 'note', 'pair'] : ['b', 'fs', 'note', 'place', 'after']).forEach(function (f) { if (!y[f]) ESMISS.push(k + ' ' + r.id + ': ' + f); });
      return x;
    });
    if (n) {
      var s = e.night4 || {}; o.night4 = {}; for (q in n) o.night4[q] = n[q];
      o.night4.paper = s.paper || n.paper;
      o.night4.rows = n.rows.map(function (r, i) { return [r[0], (s.rows || [])[i] || r[1], r[2]]; });
      o.night4.nts = n.nts.map(function (x, i) { var y = (s.nts || [])[i] || {}, z = {}; for (q in x) z[q] = x[q]; ['t', 'p', 'fx'].forEach(function (f) { if (y[f]) z[f] = y[f]; }); return z; });
      if (!s.paper || (s.rows || []).length !== n.rows.length || (s.nts || []).length !== n.nts.length) ESMISS.push(k + ': night4');
    }
    o.morning = e.src ? { src: e.src } : null;   // the night log's foot names each trade's own records
    if (t.morning && t.morning.src && !e.src) ESMISS.push(k + ': src');
    return o;
  }
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'],
    MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  // a clock time as the page writes it: "6:30 AM", or on a Spanish page "6:30 a. m." with no-break spaces, so it never splits
  // over two lines (ES-VOICE); data-t keeps the English form
  var hora = function (s) { return ES ? String(s).replace(/\b(\d{1,2}:\d\d) ?([AP])M\b/g, function (m, h, a) { return h + ' ' + a.toLowerCase() + '. m.'; }) : s; };
  var qs = new URLSearchParams(location.search);
  var still = qs.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  // alive build 2026-10-24 (Franco's pick how-spine): ?still reaches the CSS once, on <html>, for motion that only CSS runs (Home's
  // spine down How it works). Until then it reached CSS per element only (.sheet.still). Reduced motion is the media query's own
  if (qs.has('still')) root.classList.add('still');
  var fine = matchMedia('(hover: hover) and (pointer: fine)');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  // Nov 28 motion run, batch 4: the pen marks' switch. data-pen on <html> lists what keeps the drawing and the clock it had before
  // the run: "was" (every pen mark), or any of "was-ring", "was-under", "was-arrow", "was-loop" and "was-sheet" (the hero sheet's
  // write-in, which is CSS keyed on <html>). For the marks drawn here any ancestor carrying it will do
  var penWas = function (el, k) { return !!el.closest('[data-pen~="was"],[data-pen~="was-' + k + '"]'); };
  // Nov 28 motion run, batch 5 (fitted Dec 4): ?still can't reach inside an <img>, so Cardino's perch file is asked for its own
  // still frame (#still). Reduced motion is the file's own media query; a src that already names a switch (#v1) is left alone
  if (qs.has('still')) $$('img.cardino').forEach(function (i) { var s = i.getAttribute('src') || ''; if (s.indexOf('#') < 0) i.setAttribute('src', s + '#still'); });
  // 2026-10-17 round 3 (judges): a line never starts with "·" and an address never ends a line on its bare house number (Water damage
  // ES at 375 opened a line with "· se revisan cada mañana"; "123 / Oak St." split in Plumbing's thread). Every word the system writes
  // passes through esc(), so the fix lives here once: the middle dot binds to the word before it with a no-break space, and a house
  // number, its street and the suffix ("129 Oak St") stay one unit. The pages' own copy says it the same way by hand (&nbsp;).
  // check.py WHOLE_JS fails either, in Chromium from 320 to 430 and in WebKit at 320, 375 and 393
  // Round 4 (2026-10-18, Franco's iPhone: "10 / cases", "20 / days.", "El día 30 / es", "de 2 / galones"): a bare count keeps the word
  // after it, and a formula's operator keeps its number ("× 24%"); the last factors join the one before them ("Tuesday × 52 weeks ÷ 12",
  // "book × $151"), so no line starts with "÷ 12" alone (Restaurants' app errors row at 1280 to 1440). keepCounts() is the same rule
  // the pages' own copy follows by hand (&nbsp;). check.py WHOLE_JS fails a count split from its word and a line of an operator and one token
  var keepCounts = function (s) { return s.replace(/(^|[\s(])(\d{1,4}) (?=[A-Za-z\u00c0-\u00ff])/g, '$1$2\u00a0').replace(/([\u00d7\u00f7]) /g, '$1\u00a0')
    .replace(/ ([\u00d7\u00f7]\u00a0(?:[^\s]|\u00a0)+)$/, '\u00a0$1').replace(/ ([\u00d7\u00f7]\u00a0(?:[^\s]|\u00a0)+)$/, '\u00a0$1'); };
  var keep = function (s) { return keepCounts(s.replace(/ \u00b7 /g, '\u00a0\u00b7 ').replace(/\b(\d{1,5}) ([A-Z][a-z]+(?: [A-Z][a-z]+)?) (St|Ave|Rd|Blvd|Dr|Ln|Way|Ct|Pl|Hwy|Pkwy|Ter|Cir)\b/g, function (m, n, st, sx) { return n + '\u00a0' + st.replace(/ /g, '\u00a0') + '\u00a0' + sx; }).replace(/(\d) (?=[AP]M\b|[ap]\.[ \u00a0]?m\.)/g, '$1\u00a0').replace(/(\d\u00a0[ap]\.) (m\.)/g, '$1\u00a0$2')); };   // keepCounts last, so the address and clock rules see plain spaces; and a clock time ("4:12 PM" split in a badge at 320), as whole() does
  var esc = function (s) { return keep(String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')); };
  // design round picks, 2026-10-19 (item 6): on a Spanish page a heading the system writes (a walk stop's place) never ends a
  // line on a short word (a, de, su, y...): it is bound to the next word with a no-break space, as the page's own headings are
  // written in its source (check.py picks_problems). Split on plain spaces, so no lookbehind (older iPhone Safari lacks it).
  // Every Spanish page since the picks follow-up (same day): Home's picker rewrites its stops too, and its headings joined the rule
  var SHORT_ES = /^(?:a|al|de|del|el|la|las|los|lo|le|se|su|sus|y|e|o|u|en|con|por|que|un|una|no|mi)$/i;
  var headEs = function (s) { if (!ES) return s; var w = String(s).split(' ');
    return w.map(function (x, i) { return x + (i < w.length - 1 ? (SHORT_ES.test(x.split('\u00a0').pop()) ? '\u00a0' : ' ') : ''); }).join(''); };
  // a phone number and a clock time stay on one line where the system writes them into words (round 2 of Franco's iPhone review,
  // 2026-10-17: WebKit broke "(352) 555- / 0148" in Home's night log and "Thu 9:00 / AM" in the plumbing quotes window). It takes
  // escaped text: a number goes in a span.nw (system.css; a no-break space alone still lets it break after the hyphen) and a time
  // gets no-break spaces ("6:39 AM", "12:30 p.m.", "6:39 a. m."). Used on the night log, a window's status line and a phone thread
  var whole = function (s) { return s.replace(/\(\d{3}\) \d{3}-\d{4}/g, '<span class="nw">$&</span>').replace(/(\d) (?=[AP]M\b|[ap]\.[ \u00a0]?m\.)/g, '$1\u00a0').replace(/(\d\u00a0[ap]\.) (m\.)/g, '$1\u00a0$2'); };
  var money = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
  var total = function (t) { return t.rows.reduce(function (a, r) { return a + r.usd; }, 0); };
  var perWord = function (t) { return t.per === 'yr' ? tr('a year', 'al año') : tr('a month', 'al mes'); };
  var perShort = function (t) { return ' ' + perWord(t); };   // one way to say it on every v4 page ("/ mo" retired, review 2026-10-10)
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked: the page still works */ } }
  };
  var listeners = [];
  var L = window.Lumora = { still: still, trades: D, money: money, trade: null,
    on: function (fn) { listeners.push(fn); } };

  /* ================================================================ the red pen */
  // The ring is redrawn in real pixels so the stroke never stretches. 2026-10-16 (Franco's GO on the new Home, his note 3: a pen
  // ring is level): the hand-drawn point list, which leaned, became p1-final's level ellipse, built the way build.py ring()
  // builds it: the long axis level, a 2.2% pressure wobble, 1.08 turns so the end passes just inside the start, a 4.5% drift
  // in as the pen closes. In the .sh-usd box (system.css section 11) it keeps about 3.7px off the figure (pencil_air.py).
  // Nov 6 (Franco: the ring round the first "Lost a month" figure was too tall, nearly on the rule above on a computer and on the
  // sheet's edge on a phone): the same level ellipse, lower. Its box (.sh-usd .pen-ring, system.css section 11) is less tall and a
  // little wider, so the oval stays the live one, only flatter. A superellipse (exponent 2.8) was tried the same day and dropped:
  // its flat top and straight sides read as a pill, close to the Sample stamp's outline (reviewers, Nov 6). check.py PEN_EDGE
  // holds the edge; pencil_air.py the air. Nov 7 (reviewers): flatter means wider, so on a phone the ringed sheet's right margin is
  // 20px (system.css, under .sh-usd .pen-ring) and the ring clears the sheet's edge by 10.9px or more, where live's was 6.9 to 7.9.
  function ring(svg) {
    if (!svg) return;
    var w = svg.clientWidth || svg.getBoundingClientRect().width, h = svg.clientHeight || svg.getBoundingClientRect().height;
    if (!w || !h) return;
    w = Math.round(w); h = Math.round(h);
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h); svg.removeAttribute('preserveAspectRatio');
    var P = [], f = function (n) { return n.toFixed(1); }, cx = w * .5, cy = h * 26 / 52, rx = w * .46, ry = h * 22.5 / 52;
    for (var j = 0; j <= 48; j++) {
      var q = j / 48, a = 200 * Math.PI / 180 + q * 1.08 * 2 * Math.PI, k = 1 + .022 * Math.sin(2 * a + .7) - .045 * q;
      P.push([cx + rx * k * Math.cos(a), cy + ry * k * Math.sin(a)]);
    }
    // Nov 28 motion run, batch 4: the same point list, drawn with PEN STROKE's pressure (PEN_RING: the landing thin at the upper
    // left, the lift thin from before the end passes inside the start, so the overlap no longer reads as a doubled line). The first
    // layer is the whole path, which is what check.py PEN_EDGE measures. data-pen "was-ring": the one even stroke, as before
    if (!penWas(svg, 'ring')) { penStroke(svg, P, parseFloat(getComputedStyle(svg).strokeWidth) || 2.4, null, PEN_RING); return; }
    while (svg.children.length > 1) svg.removeChild(svg.lastChild);
    var d = 'M' + f(P[0][0]) + ' ' + f(P[0][1]);
    for (var i = 0; i < P.length - 1; i++) {
      var a = P[i - 1] || P[i], b = P[i], c = P[i + 1], e = P[i + 2] || c;
      d += 'C' + f(b[0] + (c[0] - a[0]) / 6) + ' ' + f(b[1] + (c[1] - a[1]) / 6) + ' ' + f(c[0] - (e[0] - b[0]) / 6) + ' ' + f(c[1] - (e[1] - b[1]) / 6) + ' ' + f(c[0]) + ' ' + f(c[1]);
    }
    var p = svg.querySelector('path') || svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path'));
    p.setAttribute('pathLength', '1'); p.setAttribute('d', d);
    ['class', 'style', 'stroke-width', 'data-pen-l'].forEach(function (k) { p.removeAttribute(k); });   // a page built with the layers in it
  }
  var RING_SVG = '<svg class="pen-ring" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M14 22C30 4 70 2 90 25S98 80 70 90 10 92 5 60 20 10 34 5"/></svg>';
  var UNDER_SVG = '<svg class="pen-under" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true" data-draw><path pathLength="1" d="M2 6C28 2 60 9 98 4"/></svg>';
  // Nov 28 motion run, batch 4 (pen-underline): the line in real pixels. It was the one S above stretched to every width, so two
  // underlines on a page matched exactly and the stroke stretched with them. Three hands by the figure's width, each inside the
  // same 10px box and never higher in it than the old line's top (y 4), so it stays as far under the figure, its comma and its
  // descenders as before: under 130px one shallow bow that rises 1.5px to the right; 130 to 200px the old S flattened a third;
  // over 200px nearly level, a 1px dip a third of the way along, then the last tenth lifts 1.5px up and right as the pen leaves.
  // A little of each shape goes with the line's place on the page and its width (where the bow sags, how far the S swings: a and b,
  // spread by the golden ratio so neighbours differ most), so two figures of one width, or a few px apart, are not one stamp.
  // The markup stays UNDER_SVG (the picture with JS off); data-pen "was-under" keeps it as the picture
  function under(svg) {
    if (!svg || penWas(svg, 'under')) return;
    var w = svg.clientWidth || svg.getBoundingClientRect().width; if (!w) return;
    w = Math.round(w * 2) / 2; if (svg._uw === w && svg.querySelector('.pen-go')) return;
    svg._uw = w;
    var fw = w - 6, sp = w - 5, n = Math.max(12, Math.round(sp / 6)), P = [], i, t, u, x, y, k,
      at = $$('.pen-under').indexOf(svg), r = function (v) { return v - Math.floor(v); }, a = r(at * .618 + fw * .0137), b = r(at * .382 + fw * .0211 + .3);
    for (i = 0; i <= n; i++) {
      t = i / n; u = 1 - t; x = t;
      if (fw < 130) y = 6.3 - (1.5 + .5 * (a - .5)) * t + (.5 + .3 * b) * Math.pow(Math.sin(Math.PI * Math.pow(t, Math.log(.5) / Math.log(.28 + .24 * b))), 1.4);
      else if (fw <= 200) { k = .78 + .34 * a; x = 3 * u * u * t * (.22 + .1 * b) + 3 * u * t * t * (.54 + .12 * a) + t * t * t;
        y = u * u * u * 6 + 3 * u * u * t * (5.44 - 2.29 * k) + 3 * u * t * t * (4.8 + 2.8 * k) + t * t * t * 4; }
      else y = 5.7 - .2 * t + (.8 + .4 * a) * Math.exp(-Math.pow((t - .26 - .14 * b) / .15, 2)) - (t > .86 ? 1.5 * Math.pow((t - .86) / .14, 2.4) : 0);
      P.push([2.5 + sp * x, y]);
    }
    svg.setAttribute('viewBox', '0 0 ' + w + ' 10'); svg.removeAttribute('preserveAspectRatio');
    penStroke(svg, P, parseFloat(getComputedStyle(svg).strokeWidth) || 2.6, null);
  }
  // Batch 4 (close-arrow): the pages carry the new arrow (one arc and two barbs, each a path.pen-go). data-pen "was-arrow" puts
  // back the hook and its one-stroke head, which the old rules draw as before
  var ARROW_WAS = '<path pathLength="1" d="M98 17C100 42 80 55 16 55"/><path pathLength="1" d="M28 46L15 55 28 64"/>';
  function arrow(svg) { if (svg.querySelector('.pen-go') && penWas(svg, 'arrow')) svg.innerHTML = ARROW_WAS; }
  // Batch 4, the builder for strokes drawn elsewhere: pen(scope). Any single-width stroke marked pen-go (a path with
  // pathLength="1", in a page's own markup or another script's) takes PEN STROKE's pressure. The path is replaced by a g.pen-s
  // that carries its classes (but pen-go), its style, its transform and its data- attributes, with the layers inside, each
  // still a .pen-go, so whatever rule timed the stroke goes on timing every layer; a rule that picked the path by its place
  // (nth-child) now picks the g, and a custom property set there reaches the layers. Class pen-barb on the path: a flick
  // (PEN_FLICK). A stroke inside a .pen-under or a .pen-ring is left alone: under() and ring() redraw those marks whole
  function pen(scope) {
    $$('path.pen-go:not([data-pen-l])', scope).forEach(function (p) {
      if (p.closest('.pen-under, .pen-ring, .pc-loop') || !p.getTotalLength) return;
      var T = p.getTotalLength(), n = Math.max(6, Math.round(T / 3)), P = [], i, q, g;
      if (!T) return;
      for (i = 0; i <= n; i++) { q = p.getPointAtLength(T * i / n); P.push([q.x, q.y]); }
      g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      // fill, line cap and line join too, where the path set them as attributes: an article's stroke has no stylesheet rule behind it
      [].slice.call(p.attributes).forEach(function (a) { if (a.name === 'style' || a.name === 'transform' || a.name.indexOf('data-') === 0 || /^(fill|stroke-linecap|stroke-linejoin)$/.test(a.name)) g.setAttribute(a.name, a.value); });
      g.setAttribute('class', ((p.getAttribute('class') || '').replace(/\bpen-go\b/, '') + ' pen-s').replace(/\s+/g, ' ').trim());
      penStroke(g, P, parseFloat(getComputedStyle(p).strokeWidth) || 2, p.getAttribute('stroke'), p.classList.contains('pen-barb') ? PEN_FLICK : PEN);
      p.parentNode.replaceChild(g, p);
    });
  }
  // an underline that is hidden when the page is fitted (a stop's other state, a tab) is fitted when it comes into view
  var underIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) under(x.target); }); }) : null;
  function penFit(scope) {
    $$('.pen-arrow', scope).forEach(arrow);
    $$('.pen-under', scope).forEach(function (s) { under(s); if (underIO && !s._uio) { s._uio = 1; underIO.observe(s); } });
    pen(scope);
  }
  var penBusy = 0;                     // batch 4: one underline at a time on a page with several. When the pen is next free
  function draw(el, delay) {          // job: one-time focus. (Re)start a pen stroke.
    if (!el) return; el.classList.remove('drawn');
    if (el.classList.contains('pen-under')) under(el);   // one that was hidden when the page was fitted
    if (still) { el.classList.add('drawn'); return; }
    void el.getBoundingClientRect();
    var now = performance.now(), at = now + (delay || 0);
    if (el.classList.contains('pen-under') && !penWas(el, 'under')) { at = Math.max(at, penBusy); penBusy = at + 530; }   // its 150 ms wait, its 260 ms stroke, 120 ms of rest
    setTimeout(function () { el.classList.add('drawn'); }, at - now);
  }
  function rollTo(el, from, to, fmt) { // job: cause and effect. A number moves only when the owner's own choice changed it.
    if (!el) return;
    if (still || from === to || from == null) { el.textContent = fmt(to); return; }
    if (rolling && el.closest('#walk, .hm4-hero')) { el.textContent = fmt(to); return; }   // digits-roll: Home's walk total rolls with the other figures (rollFigures), not by counting
    var t0 = performance.now();
    (function step(now) { var k = Math.min(1, (now - t0) / 500), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); })(t0);
  }
  L.ring = ring; L.draw = draw; L.under = under; L.pen = pen;

  /* ================================================================ the figures roll (alive build 2026-10-24) */
  // Franco's pick digits-roll (alive round item 7, Oct 23: "a little more alive", calm). When the owner picks another sample
  // business, each money figure that changes rolls from its old value to its new one, 400ms on the house ease-out: the sheet's rows
  // and total, the walk's heading, each stop's figure, the adding slip and the walk's total. NumberFlow 0.6.2 turns the digits (MIT,
  // Maxwell Barvian; self-hosted in assets/vendor beside this file with its licence, number-flow.LICENSE.md, and esm-env's; SYSTEM.md
  // section 2). It loads on the page's first touch on a phone, or when the pointer, focus or a key first reaches the picker or the
  // walk's line naming the other samples (caught before the chip's own handler), so a page nobody touches loads no extra bytes, and
  // never under reduced motion or ?still, which keep plain figures. It is one file, esm-env's one flag written into it (checkers'
  // pass 2026-10-24): a tap's click comes about 50ms after its pointerdown, and three requests in a row made a phone's first pick
  // miss its roll. setTrade() writes the new figures first, as plain text; rollFigures() then puts a NumberFlow
  // element where each one's digits are, starting from the figure it replaced, and hands the figure back as plain text when the roll
  // ends (animationsfinish, or 1200ms if it never ran). NumberFlow keeps its digits in a shadow root, so until then the page text, a
  // copy and a screen reader find nothing where the number is: the round's own check logged the figures empty. The sheet's live
  // region says the new total once, as before. The pen ring on row 1 hides while its row rolls and draws again after, at the figure's
  // new width. A roll starts in the pick's own frame or not at all: a pick that comes before the module is ready, after a frame has
  // shown its new figures, keeps them without a roll (a WebKit tap painted the new figures, then rolled back from the old ones). check.py
  // roll_problems holds it: no request at load, the roll on a real click, no NumberFlow left after it and every figure trades.js's
  var NF_SRC = (function () { var s = document.currentScript && document.currentScript.src; try { return s ? new URL('assets/vendor/number-flow.mjs', s).href : ''; } catch (e) { return ''; } })();
  var ROLL = ['.hm4-hero .sheet .sh-rows > li .sh-usd', '.hm4-hero .sheet [data-f="total"]', '#walk [data-walk-head] .walk-h-usd',
    '#walk .stops > .stop .find-usd', '#walk [data-f="slip"] li > b', '#walk [data-bind="bigfig"] [data-f="n"]'];
  var nfLoad = null, rolling = false;
  function loadFlow() {
    if (!nfLoad && NF_SRC) nfLoad = import(NF_SRC).catch(function () { nfLoad = null; });   // a failed load leaves the figures plain
    return nfLoad || Promise.resolve();
  }
  function rollWatch() {
    if (still || !NF_SRC || !$('[data-picker]') || !$(ROLL.join(','))) return;
    var go = function () { loadFlow(); };
    $$('[data-picker], [data-walk-also]').forEach(function (el) {
      ['pointerover', 'pointerdown', 'focusin', 'keydown'].forEach(function (t) { el.addEventListener(t, go, { once: true, passive: true, capture: true }); });
    });
    addEventListener('touchstart', go, { once: true, passive: true, capture: true });   // a thumb scrolling to the picker starts the load
  }
  function rollAmount(el) {
    var nf = el.querySelector('number-flow'); if (nf && nf._to != null) return nf._to;   // a figure still rolling: where it is going
    var m = /\$([\d,]+)/.exec(el.textContent); return m ? +m[1].replace(/,/g, '') : null;
  }
  function rollSnap() { return ROLL.map(function (s) { return $$(s).map(rollAmount); }); }
  function rollOne(el, from, to) {
    var tn = Array.prototype.filter.call(el.childNodes, function (n) { return n.nodeType === 3 && /\$[\d,]+/.test(n.nodeValue); })[0];
    if (!tn) return null;
    var v = tn.nodeValue, m = /\$[\d,]+/.exec(v), nf = document.createElement('number-flow'), done = false;
    nf.locales = 'en-US'; nf.format = { style: 'currency', currency: 'USD', maximumFractionDigits: 0 };   // every figure is written "$1,900", on the Spanish pages too
    nf.transformTiming = nf.spinTiming = { duration: 400, easing: 'cubic-bezier(.33,1,.68,1)' };          // the house ease-out
    nf.opacityTiming = { duration: 200, easing: 'ease-out' };
    nf._to = to;
    if (m.index) el.insertBefore(document.createTextNode(v.slice(0, m.index)), tn);
    el.insertBefore(nf, tn); tn.nodeValue = v.slice(m.index + m[0].length);
    nf.update(from);
    function end() {   // the figure as plain text again, the page's own words; a figure a later pick rewrote is gone already
      if (done) return; done = true;
      var p = nf.parentNode; if (!p || !nf.isConnected) return;
      p.replaceChild(document.createTextNode(money(nf._to)), nf); p.normalize();
      if (nf._after) nf._after();
    }
    requestAnimationFrame(function () { if (!nf.isConnected) return; nf.addEventListener('animationsfinish', end, { once: true }); nf.update(to); });
    setTimeout(end, 1200);   // a roll that never ran (the tab hidden): the figure still comes back as text
    return nf;
  }
  function rollRing(nf) {   // the pen ring on row 1 waits for its row's roll, then draws again round the figure's new width
    var usd = nf.parentNode, svg = usd && usd.querySelector('.pen-ring'), sheet = usd && usd.closest('.sheet'); if (!svg || !sheet) return;
    sheet.classList.add('nf-roll');
    nf._after = function () {
      sheet.classList.remove('nf-roll'); ring(svg);
      var ps = $$('path', svg); ps.forEach(function (p) { p.style.animation = 'none'; }); void svg.getBoundingClientRect(); ps.forEach(function (p) { p.style.animation = ''; });   // every layer of the stroke, on one clock
    };
  }
  function rollFigures(was) {
    var ready = function () { return !!(window.customElements && customElements.get('number-flow')); }, shown = false, rolled = false;
    function go() {
      var now = rollSnap();
      ROLL.forEach(function (s, k) { $$(s).forEach(function (el, i) {
        var from = was[k][i], to = now[k][i]; if (from == null || to == null || from === to || !el.getClientRects().length) return;   // a figure not shown (the slip on a phone) just changes
        var nf = rollOne(el, from, to); if (nf && k === 0) rollRing(nf);
      }); });
    }
    if (ready()) return go();   // loaded: the roll starts in the pick's own frame
    // a frame is about to show the new figures: with no roll started, the sheet rises as a plain pick's does (the sheet binder held
    // it still for the roll, .nf-still)
    requestAnimationFrame(function () { shown = true; if (!rolled) $$('.sheet.nf-still').forEach(function (s) { s.classList.remove('nf-still'); }); });
    loadFlow().then(function () { if (ready() && !shown) { rolled = true; go(); } });   // too late once one has: a roll from the old figures would show the number jump back
  }
  // 2026-10-17 (Franco's iPhone: "$399 a month reads like not what we're losing"): a figure that stands alone says it is a loss,
  // "Losing $399 a month" / "Pierde $399 al mes" (per 'yr': a year / al año). Home types or binds the same words
  L.losing = function (n, per) { return tr('Losing ', 'Se pierden ') + money(n) + ' ' + (per === 'yr' ? tr('a year', 'al año') : tr('a month', 'al mes')); };

  /* ================================================================ PEN STROKE (pen-go): the one block every drawn pen mark takes its stroke from */
  // Nov 28 motion run, test T3 (DIRECTION 2.1). A pen lands thin, runs at full width and lifts thin: half width where it touches
  // down, full by 8% of the length, full through the body, a third at the lift. The pressure is stacked strokes of one path, each
  // layer a piece of it at its own width (PEN: share of the width, from, to), all drawn on one clock by stroke-dashoffset: system.css
  // pen-go moves each layer's dash from --pen-from to --pen-to, so every layer's tip is the same point of the path at every frame and
  // a layer that starts later simply isn't there until the tip reaches it. Nothing is masked or clipped, so where a stroke passes
  // itself (a loop's close) the end can never show early. Never wider than sw anywhere. With no motion the layers are plain strokes.
  //   penStroke(box, P, sw, ink[, layers])   P: the stroke's points in the svg's own px, in drawing order; returns its length.
  //                                          box: the svg, or a g when the mark has several strokes; ink: a colour, or null to inherit
  //   penTime(px)                            a closed mark's time: 600 ms round 130px of words, 480 to 680
  // Batch 4 (pen-marks) made this the builder for every pen mark. ring(), under() and pen() above call it; each kind's time and
  // pace are system.css custom properties on the mark (--pen-d, --pen-ease, --pen-lead: .pen-ring 560 ms, .pen-under 260 ms,
  // .pen-arrow 360 ms then its two barbs, 80 ms each). The first layer is always the whole path at its thinnest, so a check
  // that reads a mark's first path (PEN_EDGE, the close's arrow) still measures the whole mark. Each layer carries data-pen-l.
  //   PEN_RING   a closed mark that passes its own start (the ring: 1.08 turns): the lift starts at 88%, before the overlap,
  //              so where the end runs beside the start the two together are about one stroke wide
  //   PEN_FLICK  a barb: lands at full width at the tip and thins out as it leaves
  var PEN = [[.34, 0, 1], [.5, 0, .975], [.68, .027, .955], [.84, .054, .937], [1, .08, .92]];
  var PEN_RING = [[.34, 0, 1], [.5, 0, .97], [.68, .027, .94], [.84, .054, .91], [1, .08, .88]];
  var PEN_FLICK = [[.4, 0, 1], [.7, 0, .78], [1, 0, .55]];
  function penStroke(svg, P, sw, ink, layers) {
    var NS = 'http://www.w3.org/2000/svg', C = [0], f = function (v) { return v.toFixed(2); }, i, T;
    for (i = 1; i < P.length; i++) C.push(C[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    T = C[P.length - 1]; layers = layers || PEN;
    var at = function (s) { var j = 1; while (j < P.length - 1 && C[j] < s) j++; var u = (s - C[j - 1]) / ((C[j] - C[j - 1]) || 1);
      return [P[j - 1][0] + (P[j][0] - P[j - 1][0]) * u, P[j - 1][1] + (P[j][1] - P[j - 1][1]) * u]; };
    layers.forEach(function (ly, n) {
      var a = ly[1] * T, z = ly[2] * T, Q = [at(a)], p = svg.children[n] || svg.appendChild(document.createElementNS(NS, 'path')), d;
      for (i = 0; i < P.length; i++) if (C[i] > a + .6 && C[i] < z - .6) Q.push(P[i]);
      Q.push(at(z)); d = 'M' + f(Q[0][0]) + ' ' + f(Q[0][1]);
      for (i = 0; i < Q.length - 1; i++) {   // Catmull-Rom to cubic Bezier, as ring() and pencil_paths.py
        var p0 = Q[i - 1] || Q[i], p1 = Q[i], p2 = Q[i + 1], p3 = Q[i + 2] || p2;
        d += 'C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f(p1[1] + (p2[1] - p0[1]) / 6) + ' ' + f(p2[0] - (p3[0] - p1[0]) / 6) + ' ' +
          f(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + f(p2[0]) + ' ' + f(p2[1]);
      }
      // pathLength: the layer's own share of the stroke, so one dash unit is the whole stroke's length on every layer
      p.setAttribute('class', 'pen-go'); p.setAttribute('d', d); p.setAttribute('pathLength', (ly[2] - ly[1]).toFixed(4));
      if (ink) p.setAttribute('stroke', ink); else p.removeAttribute('stroke');
      p.setAttribute('stroke-width', +(sw * ly[0]).toFixed(2)); p.setAttribute('data-pen-l', '');
      p.style.setProperty('--pen-from', (1.05 + ly[1]).toFixed(4)); p.style.setProperty('--pen-to', (.05 + ly[1]).toFixed(4));
    });
    while (svg.children.length > layers.length) svg.removeChild(svg.lastChild);
    return T;
  }
  function penTime(px) { return Math.round(Math.max(480, Math.min(680, 600 + 1.4 * (px - 130)))); }
  L.penStroke = penStroke; L.penTime = penTime;
  /* ================================================================ end of PEN STROKE */

  /* ================================================================ the pencil */
  // 2026-10-17 polish (Franco's list item 4: every pencil mark 3 to 4.5px off what it holds, never crowding its neighbours; the
  // CSS ring, inset -3px -8px, ran through the first and last letters of a wide line and into the p of "Llamada perdida"). A pencil
  // circle round words on one line (.pc) is drawn here in real pixels, in Home's hand (pencil_paths.py: level, a light pressure
  // wobble, 1.06 turns so the end passes just inside the start), 4px off the words' own ink: their top and bottom measured on a
  // drawing of the very string, so "Llamada perdida" gets room for its p and "Missed call" gets none (canvas text metrics come
  // rounded to whole pixels on Windows, which put a ring 1.5px into a "(" or a "p"). Its ends are round and a straight run follows
  // the words, so a long line gets the same ends as a short one. The loop is an inline SVG in the .pc (.pc-loop); the .pc's ::after,
  // the page's CSS ring, steps aside and stays the picture with JS off (a paper's one-time draw reveals either, trade-page.css).
  // A ring round a pill or a box, or round more than one
  // line, keeps its page's own loop (Home's Draft pill, the pest form's box, the water checklist). pencil_air.py measures every
  // ring on every page (check.py PENCIL_ALL).
  var PC_AIR = 4, pcCtx = null, pcInk = {};
  function glyphInk(cs, txt) {         // the ink of a string: drawn 4 times up, scanned for any pixel past a tenth of ink
    var key = [cs.fontStyle, cs.fontWeight, cs.fontSize, cs.fontFamily, cs.letterSpacing, txt].join('|');
    if (pcInk[key]) return pcInk[key];
    var S = 4, fs = parseFloat(cs.fontSize), font = function (sz) { return cs.fontStyle + ' ' + cs.fontWeight + ' ' + sz + 'px ' + cs.fontFamily; };
    pcCtx = pcCtx || document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    var c = pcCtx.canvas; pcCtx.font = font(fs);
    var m = pcCtx.measureText(txt), pad = Math.ceil(fs * S), by = pad * 2;
    c.width = Math.ceil(m.width * S + 2 * pad); c.height = Math.ceil(fs * S * 3);
    pcCtx.font = font(fs * S); pcCtx.textBaseline = 'alphabetic'; pcCtx.fillStyle = '#000';
    if ('letterSpacing' in pcCtx) pcCtx.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : parseFloat(cs.letterSpacing) * S + 'px';
    pcCtx.clearRect(0, 0, c.width, c.height); pcCtx.fillText(txt, pad, by);
    var d = pcCtx.getImageData(0, 0, c.width, c.height).data, W = c.width, H = c.height, t = H, b = -1, l = W, r = -1, x, y, ct = [], cb = [], sky = [], j;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 24) { if (y < t) t = y; if (y > b) b = y; if (x < l) l = x; if (x > r) r = x; if (ct[x] === undefined) ct[x] = y; cb[x] = y; }
    for (x = l; x <= r; x += S) {        // the skyline: [x, ink above the baseline, ink below it] for each px across that has ink (Nov 28, the bowed loop)
      var tt = H, bb = -1; for (j = x; j < x + S && j <= r; j++) if (ct[j] !== undefined) { tt = Math.min(tt, ct[j]); bb = Math.max(bb, cb[j]); }
      if (bb >= 0) sky.push([(x + S / 2 - pad) / S, (by - tt) / S, (bb + 1 - by) / S]);
    }
    return (pcInk[key] = b < 0 ? null : { asc: (by - t) / S, desc: (b + 1 - by) / S, l: (l - pad) / S, r: (r + 1 - pad) / S, adv: m.width, fa: m.fontBoundingBoxAscent, sky: sky });
  }
  function pcInkBox(e) {               // the words' ink, in the .pc's own px; null for a pill, a box or more than one line
    var er = e.getBoundingClientRect(); if (!er.width || !er.height) return null;
    // offsetWidth and offsetHeight are whole px: only a real transform scales. The longer side is compared (Nov 28: a figure 6.47px
    // wide read as a picture scaled to 93%)
    var sx = e.offsetHeight > e.offsetWidth ? e.offsetHeight / er.height : e.offsetWidth ? e.offsetWidth / er.width : 1; if (Math.abs(sx - 1) < .05) sx = 1;
    var sy = sx, k = { t: 1e9, b: -1e9, l: 1e9, r: -1e9, sky: [] }, tops = [], w, n;
    if ($$('*', e).some(function (c) { var s = getComputedStyle(c); return c.getClientRects().length && (!/^(transparent|rgba\(0, 0, 0, 0\))$/.test(s.backgroundColor) || parseFloat(s.borderTopWidth) > 0 || s.boxShadow !== 'none'); })) return null;
    w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    while ((n = w.nextNode())) {
      var v = n.nodeValue, i0 = v.search(/\S/); if (i0 < 0) continue;
      var i1 = v.length - v.match(/\s*$/)[0].length, cs = getComputedStyle(n.parentElement); if (cs.visibility === 'hidden') continue;
      var rg = document.createRange(); rg.setStart(n, i0); rg.setEnd(n, i1);
      var rs = Array.prototype.filter.call(rg.getClientRects(), function (q) { return q.width > 0; }); if (!rs.length) continue;
      if (rs.length > 1) return null;
      var q = rs[0], g = glyphInk(cs, v.slice(i0, i1)); if (!g) continue;
      // the baseline where the glyphs are drawn: on the device pixel grid (at 1x a ring could sit a whole px off its words)
      var dpr = window.devicePixelRatio || 1, base = Math.round((q.top + g.fa) * dpr) / dpr, same = Math.abs(g.adv - q.width) < 1.5;   // tabular figures or tracking: keep the box's own sides
      tops.push(q.top);
      k.t = Math.min(k.t, base - g.asc); k.b = Math.max(k.b, base + g.desc);
      k.l = Math.min(k.l, same ? q.left + g.l : q.left); k.r = Math.max(k.r, same ? q.left + g.r : q.right);
      // the skyline, stretched to the line's real width (tabular figures stand a little apart from the canvas's own)
      if (same && k.sky) g.sky.forEach(function (c) { k.sky.push([(q.left + c[0] * q.width / g.adv - er.left) * sx, (base - c[1] - er.top) * sy, (base + c[2] - er.top) * sy]); }); else k.sky = null;
    }
    if (k.t > k.b || Math.max.apply(null, tops) - Math.min.apply(null, tops) > (parseFloat(getComputedStyle(e).fontSize) || 16) * .9) return null;
    return { t: (k.t - er.top) * sy, b: (k.b - er.top) * sy, l: (k.l - er.left) * sx, r: (k.r - er.left) * sx, w: er.width * sx, h: er.height * sy, sky: k.sky };
  }
  function pcLoop(cx, cy, L, rx, b) {  // round ends (superellipse halves, n 2.5), a straight run between them; points even along it
    var B = [], C = [0], P = [], i, T, se = function (v) { return (v < 0 ? -1 : 1) * Math.pow(Math.abs(v), 2 / 2.5); };
    for (i = 0; i <= 45; i++) { var p = (-90 + i * 4) * Math.PI / 180; B.push([L + rx * se(Math.cos(p)), b * se(Math.sin(p))]); }
    for (i = 1; i < 20; i++) B.push([L - 2 * L * i / 20, b]);
    for (i = 0; i <= 45; i++) { var o = (90 + i * 4) * Math.PI / 180; B.push([-L + rx * se(Math.cos(o)), b * se(Math.sin(o))]); }
    for (i = 1; i < 20; i++) B.push([-L + 2 * L * i / 20, -b]);
    for (i = 1; i <= B.length; i++) C.push(C[i - 1] + Math.hypot(B[i % B.length][0] - B[i - 1][0], B[i % B.length][1] - B[i - 1][1]));
    T = C[B.length];
    var at = function (s) { s = ((s % T) + T) % T; var j = 1; while (C[j] < s) j++; var u = (s - C[j - 1]) / (C[j] - C[j - 1]), a = B[j - 1], z = B[j % B.length];
      return [a[0] + (z[0] - a[0]) * u, a[1] + (z[1] - a[1]) * u]; };
    var s0 = C[14], N = Math.max(72, Math.round(T * 1.06 / 5));   // B[14]: 34 degrees above the right end's middle, where Home's loop starts
    for (i = 0; i <= N; i++) {
      var f = i / N, s = s0 + f * 1.06 * T, xy = at(s), th = 2 * Math.PI * (s - s0) / T - 35 * Math.PI / 180,
        k = 1 + .012 * Math.sin(2 * th + .7) - .035 * Math.max(0, (f - .86) / .14), x = xy[0], ax = Math.abs(x);
      P.push([cx + (ax > L ? (x < 0 ? -1 : 1) * (L + (ax - L) * k) : x), cy + xy[1] * k]);
    }
    return P;
  }
  // Nov 28 motion run, test T3: the loop as a hand makes it (the old one above read as a pill button's outline: dead-straight
  // runs, matched ends, the end tucked inside the start). Same start (34 degrees above the right end's middle), same way round,
  // level. The top run bows up and the bottom run sags, 1 to 1.5px (less round a figure or two), their peaks off centre (45% and
  // 60% of the run from the left): away from the words. The right end, where the pen starts, is a rounder turn and the left a tighter
  // one; both are narrower than the old ends, so the loop is never wider than it was (a ring in a spreadsheet cell stays in its
  // cell). The close: the pen lands 2.2px inside the loop's line and eases out onto it down the right end, so when it comes back
  // along the top it passes outside its own start and runs on, thinning, for 8% of the way round or 45% of the way down the right
  // end, whichever is shorter. An ancestor with data-pen="was" keeps the old loop.
  function penLoop(cx, cy, L, b, ins) {
    var rr = b * PL.rr, rl = b * PL.rl, run = 2 * L, M = Math.max(12, Math.round(run / 4)), B = [], C = [0], P = [], i, T,
      small = Math.min(1, run / 40), up = Math.min(1.5, .9 + run / 180) * small, dn = up,   // small: a ring round a figure or two is a plain oval
      se = function (v, n) { return (v < 0 ? -1 : 1) * Math.pow(Math.abs(v), 2 / n); },
      arch = function (t, peak) { return Math.pow(Math.sin(Math.PI * Math.pow(t, Math.log(.5) / Math.log(peak))), 1.5); };
    for (i = 0; i <= 45; i++) { var p = (-90 + i * 4) * Math.PI / 180; B.push([L + rr * se(Math.cos(p), PL.nr), b * se(Math.sin(p), PL.nr)]); }
    for (i = 1; i < M; i++) B.push([L - run * i / M, b + dn * arch(1 - i / M, .6)]);
    for (i = 0; i <= 45; i++) {          // the left end: fuller above its middle, so the turn back along the top is the tight one
      var o = (90 + i * 4) * Math.PI / 180, y = se(Math.sin(o), PL.nl);
      B.push([-L + rl * (se(Math.cos(o), PL.nl) - (y < 0 ? PL.lean * small * y * y * (1 - y * y) : 0)), b * y]);
    }
    for (i = 1; i < M; i++) B.push([-L + run * i / M, -b - up * arch(i / M, .45)]);
    for (i = 1; i <= B.length; i++) C.push(C[i - 1] + Math.hypot(B[i % B.length][0] - B[i - 1][0], B[i % B.length][1] - B[i - 1][1]));
    T = C[B.length];
    var at = function (s) { s = ((s % T) + T) % T; var j = 1; while (C[j] < s) j++; var u = (s - C[j - 1]) / (C[j] - C[j - 1]), a = B[j - 1], z = B[j % B.length];
      return [a[0] + (z[0] - a[0]) * u, a[1] + (z[1] - a[1]) * u]; };
    var s0 = C[14], arc = C[45] - s0, tail = Math.min(PL.past * T, PL.stop * arc), S = T + tail, ease = PL.ease * arc, lead = PL.wide * tail,
      N = Math.max(96, Math.round(S / 3));
    for (i = 0; i <= N; i++) {
      var d = S * i / N, s = s0 + d, v = d - T, xy = at(s), q = at(s + .5), w = at(s - .5), tx = q[0] - w[0], ty = q[1] - w[1], tl = Math.hypot(tx, ty) || 1,
        g = d < ease ? -ins * Math.pow(1 - d / ease, 2) : v < -lead ? 0 : PL.end * Math.pow((v + lead) / (lead + tail), 2);   // inside (-) or outside (+) the loop's own line
      P.push([cx + xy[0] + g * ty / tl, cy + xy[1] - g * tx / tl]);
    }
    P.w = Math.ceil(N * ease / S);     // the landing: the points that sit inside the loop's line
    return P;
  }
  var PL = { rr: .76, rl: .62, nr: 2, nl: 2.15, lean: .6, past: .08, stop: .45, ease: .7, wide: 1.4, in: 2.2, end: .8 };
  function pcAir(P, R, half, sky) {    // the closest the stroke's inner edge comes to the ink box
    // sky: against the words' skyline (the bowed loop), not their box. Each px of it is counted 2px wide, since a letter can
    // stand a little off where the canvas drew it (tabular figures, a scaled picture)
    var m = 1e9, i, j, c;
    for (i = 0; i < P.length - 1; i++) for (j = 0; j < 8; j++) {
      var x = P[i][0] + (P[i + 1][0] - P[i][0]) * j / 8, y = P[i][1] + (P[i + 1][1] - P[i][1]) * j / 8;
      if (sky) for (c = 0; c < sky.length; c++) m = Math.min(m, Math.hypot(Math.max(Math.abs(x - sky[c][0]) - 1, 0), Math.max(sky[c][1] - y, 0, y - sky[c][2])) - half);
      else m = Math.min(m, Math.hypot(Math.max(R.l - x, 0, x - R.r), Math.max(R.t - y, 0, y - R.b)) - half);
    }
    return m;
  }
  function fitRing(e) {
    if (!e.getClientRects().length) return;
    var A = getComputedStyle(e, '::after'); if (A.content === 'none' || A.display === 'none') return;
    if (!e.hasAttribute('data-fit')) { e._pcInk = A.borderTopColor; e._pcW = parseFloat(A.borderTopWidth) || 2; }
    var AIR = +e.getAttribute('data-pc-air') || PC_AIR;   // data-pc-air: a figure that needs more room (the Loss calculator's total, batch 12; not data-air, which check.py's pencil_air uses to tag the rings it measures)
    var k = pcInkBox(e), sw = e._pcW, half = sw / 2, was = penWas(e, 'loop'), P, B;
    // a CSS ring round a box or a block on a paper (the WDO form's box B, the water file's two Missing rows): the same rounded box
    // as a path in the pen's hand, so it can be drawn (batch 3, Dec 4). Anywhere else such a ring keeps its CSS loop
    if (!k) {
      B = !was && e.closest('.pl-docs, .ix-papers') && penBox(e, A);
      if (!B) { e.removeAttribute('data-fit'); if (e._pcSvg) e._pcSvg.remove(); return; }
      P = B;
    } else {
    var cx = (k.l + k.r) / 2, cy = (k.t + k.b) / 2, hw = (k.r - k.l) / 2, hh = (k.b - k.t) / 2;
    var sky = was || hw < 19 ? null : k.sky,   // round a figure or two (a plain oval, hardly bowed) the box is the steadier measure
       b = was ? (hh + AIR + half) / (1 - .012) : hh + AIR + half, ins = PL.in, pass, m;
    // the ends start 1px past the words: a corner letter (the M of "Missed call") measured up to 1px closer than the top on some widths
    if (was) for (pass = 0; pass < 4; pass++) { P = pcLoop(cx, cy, hw + 1, b * .8, b); m = pcAir(P, k, half); if (m >= AIR - .02) break; b += AIR - m; }
    // the new loop is set so its closest point is 4px off the ink itself (the skyline: a bowed run would stand off too far from the
    // box). Where the landing, inside the line, would come nearer than that to a tall last letter, it lands less far inside
    else {
      for (pass = 0; pass < 6; pass++) { P = penLoop(cx, cy, hw + 1, b, 0); m = pcAir(P, k, half, sky); if (sky ? Math.abs(AIR - m) < .03 : m >= AIR - .02) break; b += AIR - m; }
      for (pass = 0; pass < 5 && ins > 0; pass++) { P = penLoop(cx, cy, hw + 1, b, ins); m = pcAir(P.slice(0, P.w + 1), k, half, sky); if (m >= AIR - .08) break; ins = pass < 4 ? Math.max(0, ins - 1.3 * (AIR - m)) : 0; }
      if (!ins) P = penLoop(cx, cy, hw + 1, b, 0);
    }
    }
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, i;
    P.forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
    x0 -= half + 1; y0 -= half + 1; x1 += half + 1; y1 += half + 1;
    var f = function (v) { return v.toFixed(1); };
    // an inline SVG, drawn at its exact sub-pixel place (an SVG background image was snapped to whole px and sat up to .5px off)
    var NS = 'http://www.w3.org/2000/svg', s = e._pcSvg;
    if (!s || s.parentNode !== e) {
      s = e._pcSvg = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'pc-loop'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
      e.appendChild(s);
    }
    s.setAttribute('viewBox', '0 0 ' + f(x1 - x0) + ' ' + f(y1 - y0));
    s.style.cssText = 'left:' + f(x0) + 'px;top:' + f(y0) + 'px;width:' + f(x1 - x0) + 'px;height:' + f(y1 - y0) + 'px';
    // the stroke: PEN STROKE's pressure layers (the old loop keeps its one even stroke); its time goes with the words' length
    penStroke(s, P.map(function (p) { return [p[0] - x0, p[1] - y0]; }), sw, e._pcInk, was ? [[1, 0, 1]] : PEN);
    e._penD = penTime(B ? B.w : 2 * hw);
    e.setAttribute('data-fit', '');
  }
  // the rounded box of a CSS ring (its ::after: insets, border width, corner radii) traced as the pen goes round it: from the upper
  // right corner, down the right side, left along the bottom, up the left side, back along the top and past its start, the same way
  // round as penLoop. The top bows up and the bottom sags up to 1.2px (peaks at 45% and 60%), so the box only gains air; the pen
  // lands 1.5px inside the line and eases onto it, and the end passes outside its own start, thinning. P.w: the box's width (penTime)
  function penBox(e, A) {
    var n = function (v) { return parseFloat(v) || 0; }, bw = n(A.borderTopWidth) || 2, W = e.offsetWidth, H = e.offsetHeight, i;
    if (!W || !H) return null;
    var x0 = n(A.left) + bw / 2, y0 = n(A.top) + bw / 2, x1 = W - n(A.right) - bw / 2, y1 = H - n(A.bottom) - bw / 2, bx = x1 - x0, by = y1 - y0;
    var rad = function (v) { var p = String(v).split(' '), g = function (s, L) { return /%$/.test(s) ? n(s) * (L + bw) / 100 : n(s); };
      return [Math.max(1, Math.min(bx / 2, g(p[0], bx) - bw / 2)), Math.max(1, Math.min(by / 2, g(p[1] || p[0], by) - bw / 2))]; };
    var tr = rad(A.borderTopRightRadius), br = rad(A.borderBottomRightRadius), bl = rad(A.borderBottomLeftRadius), tl = rad(A.borderTopLeftRadius);
    var up = Math.min(1.2, .5 + bx / 300), Q = [], C = [0], P = [], T, M,
      arch = function (t, peak) { return Math.pow(Math.sin(Math.PI * Math.pow(t, Math.log(.5) / Math.log(peak))), 1.5); },
      arc = function (cx, cy, r, a0) { for (var j = 1; j <= 12; j++) { var t = (a0 + j * 7.5) * Math.PI / 180; Q.push([cx + r[0] * Math.cos(t), cy + r[1] * Math.sin(t)]); } },
      run = function (ax, ay, zx, zy, bow, peak, sx, sy) { M = Math.max(6, Math.round(Math.hypot(zx - ax, zy - ay) / 4));
        for (var j = 1; j < M; j++) { var u = j / M, a = bow * arch(sx < 0 ? 1 - u : u, peak); Q.push([ax + (zx - ax) * u, ay + (zy - ay) * u + sy * a]); } };
    Q.push([x1 - tr[0] + tr[0] * Math.cos(-Math.PI / 4), y0 + tr[1] - tr[1] * Math.sin(Math.PI / 4)]);   // the start: halfway round the upper right corner
    for (i = 1; i <= 6; i++) { var t0 = (-45 + i * 7.5) * Math.PI / 180; Q.push([x1 - tr[0] + tr[0] * Math.cos(t0), y0 + tr[1] + tr[1] * Math.sin(t0)]); }
    run(x1, y0 + tr[1], x1, y1 - br[1], 0, .5, 1, 0);
    Q.push([x1, y1 - br[1]]); arc(x1 - br[0], y1 - br[1], br, 0);
    run(x1 - br[0], y1, x0 + bl[0], y1, up, .6, -1, 1);
    arc(x0 + bl[0], y1 - bl[1], bl, 90);
    run(x0, y1 - bl[1], x0, y0 + tl[1], 0, .5, 1, 0);
    arc(x0 + tl[0], y0 + tl[1], tl, 180);
    run(x0 + tl[0], y0, x1 - tr[0], y0, up, .45, 1, -1);
    for (i = 0; i < 6; i++) { var t1 = (-90 + i * 7.5) * Math.PI / 180; Q.push([x1 - tr[0] + tr[0] * Math.cos(t1), y0 + tr[1] + tr[1] * Math.sin(t1)]); }
    for (i = 1; i <= Q.length; i++) C.push(C[i - 1] + Math.hypot(Q[i % Q.length][0] - Q[i - 1][0], Q[i % Q.length][1] - Q[i - 1][1]));
    T = C[Q.length];
    var at = function (s) { s = ((s % T) + T) % T; var j = 1; while (C[j] < s) j++; var u = (s - C[j - 1]) / (C[j] - C[j - 1]), a = Q[j - 1], z = Q[j % Q.length];
      return [a[0] + (z[0] - a[0]) * u, a[1] + (z[1] - a[1]) * u]; };
    var side = by - tr[1] - br[1] + 8, tail = Math.min(PL.past * T, PL.stop * side), S = T + tail, ease = Math.min(PL.ease * side, 24), lead = PL.wide * tail,
      N = Math.max(96, Math.round(S / 3));
    for (i = 0; i <= N; i++) {
      var d = S * i / N, v = d - T, xy = at(d), q = at(d + .5), w = at(d - .5), tx = q[0] - w[0], ty = q[1] - w[1], tl2 = Math.hypot(tx, ty) || 1,
        g = d < ease ? -1.5 * Math.pow(1 - d / ease, 2) : v < -lead ? 0 : PL.end * Math.pow((v + lead) / (lead + tail), 2);
      P.push([xy[0] + g * ty / tl2, xy[1] - g * tx / tl2]);
    }
    P.w = bx;
    return P;
  }
  // a ring that turns up later (a Before layer, a tab, a stop drawn for another trade) is fitted when it comes into view
  var pcIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) fitRing(x.target); }); }) : null;
  function pencil(scope, fresh) {      // fresh: the fonts or the sizes changed, so the words are measured again
    if (fresh) pcInk = {};
    $$('.pc', scope || document).forEach(function (e) { if (pcIO && !e._pcSeen) { e._pcSeen = 1; pcIO.observe(e); } fitRing(e); });
  }
  L.pencil = pencil;
  // Nov 28 motion run, test T3 (DIRECTION 2.5): when a paper's one-time pen mark starts (.pc[data-draw]). Its whole figure is
  // between the sticky header and the phone's call bar (a figure taller than that space: the paper that carries the mark), and
  // the page has been still for 350 ms. Then .drawn, and the CSS runs the rest on one clock (trade-page.css: the lead, the stroke,
  // the flag). A reader who rests with the marked line in view and the paper's top already scrolled off, or with the paper
  // filling 60% of that space, is looking at it too, so it starts (the flag on the other paper must never stay hidden from
  // someone reading it). A reader who scrolls past the line gets the finished mark at once (.pen-now). It never replays, and
  // with two such figures on one tall screen the upper one plays first.
  // Batch 3 (trade-papers, Dec 4): on a paper pair the part that finishes the story is the window with the flag, so on a phone,
  // where the pair is taller than the space, that window has to be whole on screen (or its top already read past). The flag is
  // the app's own message bar now (paperFold); the pair's clock runs a step longer, so a second figure waits for the bar too.
  function penOnce() {
    var todo = $$('.pc[data-draw]:not(.drawn)'), idle = false, free = 0, timer;
    if (still || !todo.length) return;
    todo.forEach(function (e) { var pd = e.closest('.pl-docs'); if (pd) { paperTicks(pd); paperFold(pd, true); } });
    function look() {
      var hd = $('.hdr'), bar = $('.callbar'), top = hd ? Math.max(0, hd.getBoundingClientRect().bottom) : 0,
        bot = bar && bar.getClientRects().length ? bar.getBoundingClientRect().top : innerHeight;
      todo = todo.filter(function (e) {
        var fig = e.closest('figure') || e, r = fig.getBoundingClientRect(), q = e.getBoundingClientRect(), pd = e.closest('.pl-docs'), paper = e, ms = e._penD || 600,
          fw = pd && $('.pl-flag', pd);
        if (!q.height) return true;
        if (q.bottom < top) { e.classList.add('drawn', 'pen-now'); if (pd) paperFold(pd, false); return false; }
        if (!idle || performance.now() < free || q.top < top || q.bottom > bot) return true;
        if (pd && r.height > bot - top) { paper = fw ? fw : e; while (paper.parentNode !== pd) paper = paper.parentNode; r = paper.getBoundingClientRect(); }
        if (pd ? r.top >= top - 1 && r.bottom > bot + 1 && (r.height <= bot - top || bot - r.top < .6 * (bot - top))
          : r.top >= top && r.bottom > bot + 1 && bot - r.top < .6 * (bot - top)) return true;   // still coming up from below
        fig.style.setProperty('--pen-d', ms + 'ms'); e.classList.add('drawn');
        free = performance.now() + (parseFloat(getComputedStyle(e).getPropertyValue('--pen-lead')) || 150) + ms + (pd ? 1020 : 500);
        setTimeout(look, free - performance.now() + 30);
        return false;
      });
      if (!todo.length) { removeEventListener('scroll', move); removeEventListener('resize', move); }
    }
    function move() { idle = false; look(); clearTimeout(timer); timer = setTimeout(function () { idle = true; look(); }, 350); }
    addEventListener('scroll', move, { passive: true }); addEventListener('resize', move); move();
  }
  // Batch 3 (trade-papers, Dec 4): read, caught, flagged. The flag comes the way an app's message bar does: down from behind the
  // window's title bar, pushing the document down by its own height. Before the play the window is drawn at its height without
  // the flag (no empty band; on a phone the figure keeps its final height and the window's last 40 to 60px are desk). Everything
  // under the title bar goes into .pl-drop (still, clipped at the title bar's lower edge, so the bar comes out from behind it) >
  // .pl-slide (the flag and the body, moved up by the flag's height), and the window's white and shadow become .pl-fold::before,
  // which moves with them; so the bar, the body, the lower edge and the shadow are one move by transform alone (trade-page.css).
  // When the bar is down the window is itself again (the two wrappers stay as plain blocks: moving the nodes back would restart
  // the loop's stroke). JS off, ?still and reduced motion never fold.
  function paperFold(pd, on) {
    var f = $('.pl-flag', pd), w = f && f.closest('.scr-win'), k;
    if (!w) return;
    if (on && !w._fold && f.parentNode === w) {
      var drop = document.createElement('div'), slide = document.createElement('div'), kids = [];
      for (k = f; k; k = k.nextSibling) kids.push(k);
      drop.className = 'pl-drop'; slide.className = 'pl-slide'; w.insertBefore(drop, f); drop.appendChild(slide);
      kids.forEach(function (c) { slide.appendChild(c); });
      w._fold = f; w.classList.add('pl-fold'); foldH(w);
      slide.addEventListener('animationend', function (ev) { if (ev.animationName === 'pl-drop') paperFold(pd, false); });
    } else if (!on && w.classList.contains('pl-fold')) { w.classList.remove('pl-fold'); w.style.removeProperty('--flag-h'); }
  }
  function foldH(w) { w.style.setProperty('--flag-h', w._fold.offsetHeight + 'px'); }
  // the extra version (switch check-shown on <html data-papers>, off by default; Plumbing and Electrical): before the pen finds
  // the line with no match, a graphite tick beside the line that does match, on both papers (500 ms, then 140 ms later), and the
  // rest of the clock 600 ms later. The ticks stay in the finished frame, which is why it is the extra
  var papersOpt = (document.documentElement.getAttribute('data-papers') || '').split(/\s+/);
  function paperTicks(pd) {
    if (papersOpt.indexOf('check-shown') < 0 || pd._ticks) return;
    var want = ['WTR HTR 40G ELEC', 'Install 40 gal electric water heater', '1/2 EMT CONN', '1/2 in. EMT connector'], tw = document.createTreeWalker(pd, NodeFilter.SHOW_TEXT), t, hits = [];
    pd._ticks = 1;
    while ((t = tw.nextNode())) if (want.indexOf(t.nodeValue.replace(/ /g, ' ').trim()) >= 0) hits.push(t);
    hits.forEach(function (t, i) {
      var s = document.createElement('span'); s.className = 'pl-tk'; t.parentNode.insertBefore(s, t); s.appendChild(t);
      s.insertAdjacentHTML('beforeend', '<svg class="pl-tick" viewBox="0 0 12 10" aria-hidden="true" focusable="false" style="--tk-lead:' + (500 + 140 * i) + 'ms"><path class="pen-go" pathLength="1" d="M1.6 5.4C2.7 6.3 3.6 7.3 4.5 8.5 6.2 5.8 8 3.6 10.4 1.5"/></svg>');
    });
    if (hits.length) pd.classList.add('pl-checked');
  }
  // Batch 3 (industries-papers, Dec 4): Industries' first band. The pile stays as drawn; its three loops arrive one at a time in
  // reading order, after the headline has been read: the WDO report's box B 1300 ms after the page began to load, the food
  // invoice's "10 CS 9" at 2400, the supply ticket's tank line at 3500 (each one stroke, 480 to 680 ms, so the pen rests about
  // half a second between them). Then still: about 4.1 s, once, so no Pause. trade-page.css holds the clock
  function ixOnce() {
    var ix = $('.ix-papers'), T0 = Math.max(0, 1300 - performance.now());
    if (!ix || still) return;
    [$('.pe-ck.pc', ix), $('.rb-inv .pc', ix), $('.ix-tk .pc', ix)].forEach(function (e, i) {
      if (e) { e.style.setProperty('--pen-lead', Math.round(T0 + 1100 * i) + 'ms'); e.style.setProperty('--pen-d', (e._penD || 600) + 'ms'); } });
    ix.classList.add('ix-go');
  }
  // Nov 28 motion run, batch 12 (the pen draws once on article figures): an article's marks play once each, top to bottom, one at a
  // time, when the whole mark is between the header and the call bar and the page has been still 350 ms (DIRECTION 2.5). The short
  // answer's underline (.a-short b, a CSS background with JS off) is redrawn as one stroke a line, 260 ms; a drawing's one red stroke
  // (path.pen-go, pathLength 1 from build.py) draws in 600 ms after 150 ms; the job-dates tape (.tape-blade) is pulled out to each
  // date (site.css "the job-dates tape"), never before 1300 ms after load. A mark scrolled past is finished at once. Never replays.
  function artMarks() {
    if (still || !$('.art .a-short, .a-svg')) return;
    var NS = 'http://www.w3.org/2000/svg', t0 = performance.now(), idle = false, free = 0, timer, todo = [];
    $$('.a-short b').forEach(function (b) { todo.push({ e: b, k: 'u' }); });
    $$('.a-svg').forEach(function (s) {
      var f = s.closest('.a-b') || s;
      if ($('.tape-blade', s)) todo.push({ e: f, k: 'tape' });
      else if ($('path.pen-go', s)) todo.push({ e: f, k: 'pen' });
    });
    function under(b) {                // one stroke a line of the bold words, where the CSS underline is, then the CSS one again
      var host = b.closest('.a-short'), hr = host.getBoundingClientRect(), at = 150, out = [];
      Array.prototype.forEach.call(b.getClientRects(), function (q) {
        if (q.width < 1) return;
        var w = q.width, s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'), f = function (v) { return v.toFixed(1); };
        s.setAttribute('class', 'a-under'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('viewBox', '0 0 ' + f(w) + ' 10');
        s.style.cssText = 'left:' + f(q.left - hr.left) + 'px;top:' + f(q.bottom - hr.top - 10) + 'px;width:' + f(w) + 'px';
        var X = function (x) { return f(x * w / 400); }, Y = function (y) { return f(y * 10 / 16); };
        p.setAttribute('d', 'M' + X(3) + ' ' + Y(10) + 'C' + X(70) + ' ' + Y(5) + ' ' + X(150) + ' ' + Y(4) + ' ' + X(232) + ' ' + Y(6) + 'S' + X(352) + ' ' + Y(12) + ' ' + X(397) + ' ' + Y(7));
        p.setAttribute('pathLength', '1'); p.style.animationDelay = at + 'ms'; at += 260;
        s.appendChild(p); host.appendChild(s); out.push(s);
      });
      b.classList.add('u-go');
      setTimeout(function () { b.classList.add('u-done'); out.forEach(function (s) { s.remove(); }); }, at + 60);
      return at;
    }
    function look() {
      var hd = $('.hdr'), bar = $('.callbar'), top = hd ? Math.max(0, hd.getBoundingClientRect().bottom) : 0,
        bot = bar && bar.getClientRects().length ? bar.getBoundingClientRect().top : innerHeight, now = performance.now();
      todo.sort(function (a, b) { return a.e.getBoundingClientRect().top - b.e.getBoundingClientRect().top; });
      var go = null;
      todo = todo.filter(function (m) {
        var r = m.e.getBoundingClientRect();
        if (!r.height) return true;
        if (r.bottom < top) { m.e.classList.add(m.k + '-done'); return false; }   // scrolled past: the finished mark
        if (go || !idle || now < free || r.top < top || r.bottom > bot) return true;
        if (m.k === 'tape' && now - t0 < 1300) { clearTimeout(m.t); m.t = setTimeout(look, 1300 - (now - t0) + 10); return true; }
        go = m; return false;
      });
      if (go) {
        var ms = go.k === 'u' ? under(go.e) : go.k === 'pen' ? 750 : 3290;
        if (go.k !== 'u') go.e.classList.add(go.k + '-go');
        free = now + ms + 300; setTimeout(look, ms + 330);
      }
      if (!todo.length) { removeEventListener('scroll', move); removeEventListener('resize', move); }
    }
    function move() { idle = false; look(); clearTimeout(timer); timer = setTimeout(function () { idle = true; look(); }, 350); }
    addEventListener('scroll', move, { passive: true }); addEventListener('resize', move); move();
  }

  /* ================================================================ pictures: before (as we find it) and after (fixed) */
  var txt = function (x, y, s, size, cls, anchor) {
    var parts = String(s).split('|');
    return '<text class="gt ' + (cls || '') + '" x="' + x + '" y="' + y + '" font-size="' + size + '" text-anchor="' + (anchor || 'start') + '">' + esc(parts[0]) +
      (parts[1] ? '<tspan x="' + x + '" dy="' + (size * 1.3).toFixed(1) + '" font-weight="500">' + esc(parts[1]) + '</tspan>' : '') + '</text>';
  };
  var scrib = function (x, y, ws) { return ws.map(function (w, i) { return '<path class="gs l" pathLength="1" d="M' + x + ' ' + (y + i * 26) + ' q ' + (w / 4) + ' -3 ' + (w / 2) + ' 0 t ' + (w / 2) + ' 0"/>'; }).join(''); };
  function ghostSVG(kind, g) {        // the shop as we find it, drawn in thin graphite ink
    var s = '';
    if (kind === 'phone') {
      s = '<rect class="gs f" pathLength="1" x="40" y="10" width="220" height="440" rx="36"/><rect class="gs l" pathLength="1" x="51" y="21" width="198" height="418" rx="28"/>' + txt(150, 84, 'Shop line', 17, 'h', 'middle');
      g.forEach(function (v, i) { var y = 108 + i * 78; s += '<rect class="gs" pathLength="1" x="62" y="' + y + '" width="176" height="64" rx="12"/>' + txt(78, y + 27, v, 17, 'h'); });
    } else if (kind === 'clip') {
      s = '<rect class="gs f" pathLength="1" x="30" y="22" width="240" height="420" rx="14"/><rect class="gs f" pathLength="1" x="104" y="8" width="92" height="34" rx="8"/><rect class="gs" pathLength="1" x="46" y="54" width="208" height="372" rx="2"/>' +
        txt(64, 94, g[0], 20, 'h') + '<path class="gs" pathLength="1" d="M64 108h172"/>' + txt(64, 146, g[1], 18) + txt(64, 214, g[2], 18) + scrib(64, 290, [150, 120, 160, 90]);
    } else if (kind === 'pile') {
      [[48, 64, 0, g[0]], [82, 132, 0, g[1]], [58, 204, 0, g[2]]].forEach(function (q) {   // 2026-10-17 round 3: a pile of straight papers (no words turned off the line; it was -7, 5, -2 degrees)
        s += '<g transform="rotate(' + q[2] + ' ' + (q[0] + 92) + ' ' + (q[1] + 115) + ')"><rect class="gs f pf" pathLength="1" x="' + q[0] + '" y="' + q[1] + '" width="186" height="226" rx="2"/>' + txt(q[0] + 18, q[1] + 34, q[3], 18, 'h') + scrib(q[0] + 18, q[1] + 100, [130, 100, 140]) + '</g>'; });
    } else {
      s = '<rect class="gs f" pathLength="1" x="10" y="92" width="280" height="262" rx="10"/><path class="gs" pathLength="1" d="M10 124h280"/>' + txt(150, 114, g[0], 15, 'h', 'middle') +
        '<path class="gs l" pathLength="1" d="M150 124v230M10 164h280M10 244h280M10 304h280"/>' + txt(24, 194, g[1], 16) + txt(24, 272, g[2], 16) + scrib(164, 196, [96]) + scrib(164, 276, [80]) +
        '<path class="gs l" pathLength="1" d="M120 354l-14 50h88l-14-50M92 404h116"/>';
    }
    return '<div class="ghost"><svg viewBox="0 0 300 460" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' + s + '</svg></div>';
  }
  function whiteboardHTML() {          // plumbing stop: the office whiteboard, live HTML so it stays readable on a phone
    return '<div class="wb"><div class="wb-in"><p class="wb-t">THIS WEEK</p><div class="wb-days">' +
      '<div class="wb-day wide-only"><b>MON</b><p>Smith<small>leak, sink</small></p><p>Brown<small>toilet</small></p></div>' +
      '<div class="wb-day"><b>TUE</b><p>Garcia<small>water heater visit</small></p></div>' +
      '<div class="wb-day wide-only"><b>WED</b><p>Miller<small>pressure</small></p></div>' +
      '<div class="wb-day"><b>THU</b><p>Wilson<small>drain</small></p></div>' +
      '<div class="wb-day"><b>FRI</b><p class="wb-late pc">Quote Garcia</p></div></div>' +
      '<svg class="wb-arrow wide" viewBox="0 0 500 64" preserveAspectRatio="none" aria-hidden="true"><path d="M440 6C420 60 200 62 150 14M140 26l10-14 14 10" vector-effect="non-scaling-stroke"/></svg>' +
      '<svg class="wb-arrow narrow" viewBox="0 0 300 64" preserveAspectRatio="none" aria-hidden="true"><path d="M250 6C230 60 90 62 50 14M40 26l10-14 14 10" vector-effect="non-scaling-stroke"/></svg>' +
      '</div><div class="wb-tray"></div></div>';
  }
  function recentsHTML() {             // plumbing stop: the shop phone, the missed call circled in red
    return '<div class="scr-phone tilt"><div class="ph"><div class="ph-sb"><span>6:58</span><i></i></div><div class="ph-body">' +
      '<div class="ph-seg"><span class="on">All</span><span>Missed</span></div><p class="ph-h">Recents</p><ul class="ph-list">' +
      '<li><b>Dave, truck 1</b><small>mobile</small><time>6:41 PM</time></li>' +
      '<li class="miss pc"><b>(352) 555-0131 (2)</b><small>Gainesville, FL</small><time>6:12 PM</time></li>' +
      '<li><b>Supply counter</b><small>work</small><time>3:22 PM</time></li>' +
      '<li><b>Maria Garcia</b><small>mobile</small><time>11:48 AM</time></li>' +
      '<li><b>John Smith</b><small>mobile</small><time>9:30 AM</time></li></ul></div></div></div>';
  }
  var chip = function (c) { return typeof c === 'object' ? '<span class="st ' + (c.chip === 'nt' ? 'gy' : c.chip) + '">' + esc(c.t) + '</span>' : esc(c); };
  function table(R) {
    if (R.xls) {
      var letters = 'ABCDEFG'.slice(0, R.cols.length).split('');
      return '<table><tr class="cl"><td></td>' + letters.map(function (l, i) { return '<td' + (i > 2 ? ' class="hm"' : '') + '>' + l + '</td>'; }).join('') + '</tr><tr><td>1</td>' +
        R.cols.map(function (c, i) { return '<th' + (i > 2 ? ' class="hm"' : '') + '>' + esc(c) + '</th>'; }).join('') + '</tr>' +
        R.rows.map(function (r) { var c = r.c || r; return '<tr' + (r.n ? ' class="on"' : '') + '>' + c.map(function (v, i) { return '<td' + (i > 3 ? ' class="hm"' : '') + '>' + chip(v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
    }
    var head = R.cols ? '<tr>' + R.cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr>' : '';
    return '<table class="dt">' + head + R.rows.map(function (r) { var c = r.c || r; return '<tr' + (r.n ? ' class="n"' : '') + '>' + c.map(function (v) { return '<td>' + chip(v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
  }
  function docBody(R, withTitle) {
    return (withTitle ? '<div class="dhead"><b>' + esc(R.title) + '</b>' + (R.meta ? '<p class="dmeta">' + esc(R.meta) + '</p>' : '') + '</div>' : (R.meta ? '<p class="dmeta" style="margin:0 0 8px">' + esc(R.meta) + '</p>' : '')) +
      (R.xls ? '<div class="xl">' + table(R) + '</div>' : table(R)) +
      (R.total ? '<div class="dtot"><span>' + esc(R.total[0]) + '</span><span>' + esc(R.total[1]) + '</span></div>' : '') +
      (R.badge ? '<span class="ok' + (R.badge[0] === 'ok' ? '' : ' ' + R.badge[0]) + '">' + (R.badge[0] === 'ok' ? '✓ ' : '') + esc(R.badge[1]) + '</span>' : '') +
      (R.foot ? '<p class="dfoot">' + esc(R.foot) + '</p>' : '');
  }
  function realHTML(R, v4) {           // the fix, as the real screen or paper the shop would use (v4: inside the one phone frame, R6)
    if (R.frame === 'phone') {
      // R4: the text right after a missed call is an SMS text-back, so it shows green (.sms), never blue
      var th = '<div class="ph-who"><i></i>' + esc(R.who) + '</div><div class="thread">' + R.msgs.map(function (m, i) {
        var tb = m[0] === 'out' && i > 0 && /^(Missed call|Llamada perdida)/.test(R.msgs[i - 1][1]);
        return '<p class="' + (m[0] === 'sys' ? 'sys' + (i === R.msgs.length - 1 ? ' k' : '') : 'bub ' + m[0] + (tb ? ' sms' : '')) + '"' + (m[0] === 'sys' ? '' : ' data-ui-ok="nested-card a text bubble on the phone screen (R6): a message, not a box around content"') + '>' + whole(esc(m[1])) + '</p>'; }).join('') + '</div>';
      return v4 ? phoneOf()(th, R.clock || '9:41') : '<div class="scr-phone"><div class="ph"><div class="ph-sb"><span>9:41</span><i></i></div>' + th + '</div></div>';
    }
    if (R.frame === 'clip') return '<div class="doc-clip"><span class="clamp" aria-hidden="true"><i></i></span><div class="doc">' + docBody(R, true) + '</div></div>';
    if (R.frame === 'paper') return '<div class="doc tilt-r">' + docBody(R, true) + '</div>';
    return '<div class="scr-win"><div class="win-tb"><i></i><i></i><i></i><span>' + esc(R.title) + '</span></div><div class="win-b">' + docBody(R, false) + '</div></div>';
  }
  // sentences joined with ". ", never ".." after a part that already ends in a period (Spanish "p. m.", "oct."; review 2026-10-10)
  var sent = function (parts) { return parts.filter(function (s) { return s; }).map(function (s) { s = String(s).trim(); return /[.?]$/.test(s) ? s : s + '.'; }).join(' '); };
  function altAfter(R) {
    return R.frame === 'phone' ? sent([tr('Example, fixed: a text thread on the shop phone with ', 'Ejemplo, con el arreglo: la conversación en el teléfono del negocio con el ') + R.who].concat(R.msgs.map(function (m) { return m[1]; })))
      : sent([tr('Example, fixed: ', 'Ejemplo, con el arreglo: ') + R.title + (R.meta ? ', ' + R.meta : ''), R.badge && R.badge[1], R.total && R.total[0] + ' ' + R.total[1]]);
  }
  function altBefore(row) {
    if (row.before.kind === 'whiteboard') return 'Example, as we find it: the office whiteboard. Garcia\'s water heater visit is under Tuesday; "Quote Garcia" is under Friday, with an arrow back to Tuesday.';
    if (row.before.kind === 'recents') return 'Example, as we find it: the shop phone\'s Recents. Two missed calls from (352) 555-0131 at 6:12 PM, circled, and no call back.';
    return 'Example, as we find it: drawing of ' + row.place.toLowerCase() + ': ' + row.before.g.map(function (v) { return v.replace('|', ' '); }).join(', ') + '.';
  }
  function beforeHTML(row) { return row.before.kind === 'whiteboard' ? whiteboardHTML() : row.before.kind === 'recents' ? recentsHTML() : ghostSVG(row.before.ghost, row.before.g); }

  /* ================================================================ v4 pictures (Home v4, 2026-10-10). Used only by v4 markup:
     the one phone frame (R6), and the same-object Before / After pair (R7). A pair is ONE frame; only the cells that change
     carry two layers (.was, .now), both always laid out, so the frame never changes size and nothing goes blank. A cell
     with tr keeps its old value in the after state, struck in pencil: the trace a still or a printout needs (one pencil
     mark per picture, R8). Pairs are [data-g2r] elements, so the ghost-to-real trigger, buttons and test hook drive them. */
  var TASK = { quotes: 'quotes', retyping: 'retyping', calls: 'calls', followups: 'reminders' };   // R1 task tags from sheet icons
  function SB(white) {                 // iOS status bar icons: signal, wifi, battery
    var c = white ? '#fff' : '#000';
    return '<span class="sb-ic"><svg viewBox="0 0 18 12" width="17" height="11"><rect x="0" y="8" width="3" height="4" rx=".7" fill="' + c + '"/><rect x="5" y="5.5" width="3" height="6.5" rx=".7" fill="' + c + '"/><rect x="10" y="3" width="3" height="9" rx=".7" fill="' + c + '"/><rect x="15" y="0" width="3" height="12" rx=".7" fill="' + c + '"/></svg>' +
      '<svg viewBox="0 0 16 12" width="15" height="11"><path d="M8 2.2c2.4 0 4.6.9 6.3 2.5l1.2-1.3C13.5 1.5 10.9.4 8 .4S2.5 1.5.5 3.4l1.2 1.3C3.4 3.1 5.6 2.2 8 2.2zm0 3.6c1.4 0 2.7.5 3.7 1.4l1.2-1.3C11.6 4.7 9.9 4 8 4s-3.6.7-4.9 1.9l1.2 1.3c1-.9 2.3-1.4 3.7-1.4zm0 3.5c-.6 0-1.2.2-1.6.6L8 11.6l1.6-1.7c-.4-.4-1-.6-1.6-.6z" fill="' + c + '"/></svg>' +
      '<svg viewBox="0 0 27 12" width="24" height="11"><rect x=".5" y=".5" width="22" height="11" rx="3" fill="none" stroke="' + c + '" stroke-opacity=".45"/><rect x="2" y="2" width="17" height="8" rx="1.8" fill="' + c + '"/><path d="M24 4v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2z" fill="' + c + '" fill-opacity=".5"/></svg></span>';
  }
  // R6: the one phone. The frame is Magic UI's iPhone drawing (MIT License, Copyright (c) Magic UI;
  // github.com/magicuidesign/magicui, apps/www/registry/magicui/iphone.tsx; licence file checked 2026-10-10), restyled
  // near-black: body and side buttons, bezel, screen edge, speaker slit, camera island and lens, 433 x 882 (.491 wide to
  // tall). The screen is live HTML laid over the drawing's screen area in percentages (system.css .ph4-scr), so the
  // island sits on top of it as on the real phone. No Apple logo, no tilt. A lock screen passes no clock: its big clock
  // is the time (iOS shows no second time in a lock screen's status bar).
  var SCR = 'M21.25 75C21.25 44.21 46.21 19.25 77 19.25H355C385.79 19.25 410.75 44.21 410.75 75V807C410.75 837.79 385.79 862.75 355 862.75H77C46.21 862.75 21.25 837.79 21.25 807V75Z';
  var PH_FRAME = '<svg class="ph4-f" viewBox="0 0 433 882" aria-hidden="true" focusable="false">' +
    '<path fill="#232326" fill-rule="evenodd" d="M2 73C2 32.68 34.68 0 75 0H357C397.32 0 430 32.68 430 73V809C430 849.32 397.32 882 357 882H75C34.68 882 2 849.32 2 809V73Z' + SCR + '"/>' +
    '<path fill="#232326" d="M0 171C0 170.45.45 170 1 170H3V204H1C.45 204 0 203.55 0 203V171ZM1 234C1 233.45 1.45 233 2 233H3.5V300H2C1.45 300 1 299.55 1 299V234ZM1 319C1 318.45 1.45 318 2 318H3.5V385H2C1.45 385 1 384.55 1 384V319ZM430 279H432C432.55 279 433 279.45 433 280V384C433 384.55 432.55 385 432 385H430V279Z"/>' +
    '<path fill="#0a0a0b" fill-rule="evenodd" d="M6 74C6 35.34 37.34 4 76 4H356C394.66 4 426 35.34 426 74V808C426 846.66 394.66 878 356 878H76C37.34 878 6 846.66 6 808V74Z' + SCR + '"/>' +
    '<path fill="none" stroke="#2c2c30" stroke-width=".5" d="' + SCR + '"/>' +
    '<path opacity=".5" fill="#3a3a3e" d="M174 5H258V5.5C258 6.6 257.1 7.5 256 7.5H176C174.9 7.5 174 6.6 174 5.5V5Z"/>' +
    '<path class="ph4-isl" fill="#000" d="M154 48.5C154 38.28 162.28 30 172.5 30H259.5C269.72 30 278 38.28 278 48.5C278 58.72 269.72 67 259.5 67H172.5C162.28 67 154 58.72 154 48.5Z"/>' +
    '<circle cx="259.5" cy="48.5" r="10.5" fill="#0c0c11"/><circle cx="259.5" cy="48.5" r="5.5" fill="#1b1b24"/></svg>';
  function ph4(inner, clock, dark) {
    return '<div class="ph4"><div class="ph4-scr' + (dark ? ' dark' : '') + '"><div class="ph4-sb" aria-hidden="true"><span>' + esc(clock || '') + '</span>' + SB(dark) + '</div>' + inner + '</div>' + PH_FRAME + '</div>';
  }
  // last pass item 28 (2026-10-26): pc rings the Before value in the red pen, pcs only its grey second line (QuickBooks' "Not sent");
  // st draws QuickBooks' status mark before the word (ok its check, od its overdue mark, in the system's ok green and wt amber,
  // never red), and s, its grey second line, may change with the state too ("Card declined" to "Note drafted")
  var ringed = function (h, on) { return on ? '<span class="pc">' + h + '</span>' : h; };
  function cell(v) {
    if (v && typeof v === 'object') {
      // a ringed chip (Sheets' dropdown, QuickBooks' "Total only") is circled round its words, as a pen would, so the loop is the one
      // system.js fits 4px off the ink of any words (pencil()), not a box's CSS ring
      // the reviewers' round (owners judge): the chip's arrow poked out of the ring round its words, so a ringed chip carries its
      // arrow as a glyph inside the ring (.st-chev, shown only in Google Sheets, which draws one) and the loop is fitted round both
      var wv = v.pc && v.was && typeof v.was === 'object' && v.was.chip ? '<span class="st st-pc ' + (v.was.chip === 'nt' ? 'gy' : v.was.chip) + '"><span class="pc">' + esc(v.was.t) + '<span class="st-chev" aria-hidden="true">\u25BC</span></span></span>' : ringed(cell(v.was), v.pc);
      if ('was' in v || 'now' in v) return '<span class="chg' + (v.tr ? ' tr' : '') + '"><span class="was">' + wv + '</span><span class="now">' + cell(v.now) + '</span></span>';
      if (v.chip) return chip(v);
      var sm = v.s != null && v.s !== '' ? '<small>' + ringed(cell(v.s), v.pcs) + '</small>' : '';
      if (v.st) return '<span class="qs qs-' + v.st + '">' + cell(v.t) + '</span>' + sm;
      return cell(v.t) + sm;
    }
    return esc(v == null ? '' : v);
  }
  // two layers for one spot (the window's status line, the formula bar): the old value, then the new one in its place; with tr
  // (a status line, restaurants 2026-10-12) the old words stay, struck in pencil, as a cell's do: the pair's one pencil trace (R7)
  // last pass item 28 (2026-10-26): pcw names the words inside the old line the red pen circles ("Sent 10/01/2026" in a status line)
  // (the reviewers' round: a comma or colon right after the ringed words goes inside the ring, so no space opens before it)
  var was2 = function (v) { if (typeof v !== 'object') return whole(esc(v)); var w = whole(esc(v.was)), k = v.pcw && whole(esc(v.pcw)); if (k && w.indexOf(k) > -1) { var j = w.indexOf(k) + k.length, pu = /^[,:;.]/.test(w.charAt(j)) ? w.charAt(j) : ''; w = w.slice(0, w.indexOf(k)) + '<span class="pc">' + k + pu + '</span>' + w.slice(j + pu.length); }
    return '<span class="chg' + (v.tr ? ' tr' : '') + '"><span class="was">' + w + '</span><span class="now">' + whole(esc(v.now)) + '</span></span>'; };
  // 2026-10-17 round 3 (judges): a column of money, quantities or short counts is set right (.num, system.css), as .dt sets its
  // amounts, so decimals stack (Water damage stop 1's invoice). An ID (a ticket or job number, four digits or more) stays left. The
  // After values decide, since a Before value may be words ("Not added" in the markup column)
  var NUMV = /^[(\u2212-]?\$?\d[\d,]*(?:\.\d+)?\)?%?$/;
  var cellNow = function (v) { return v && typeof v === 'object' ? ('was' in v || 'now' in v ? cellNow(v.now) : String(v.t == null ? '' : v.t)) : String(v == null ? '' : v); };
  var numCol = function (P, i) { var vals = P.rows.map(function (r) { return cellNow(r.c[i]).trim(); }).filter(Boolean);
    return vals.length > 0 && vals.every(function (s) { return NUMV.test(s) && (/[.,%$(\u2212-]/.test(s) || /^\d{1,3}$/.test(s)); }); };
  function pairHTML(P) {
    // P.line: the app's own label over the caller (a business phone line shows calls and texts in one thread)
    // iPhone Messages (item 28): the number under its grey circle with iOS's small chevron (system.css .ph-n), a centred time over
    // a message (ts, "Today 11:21 AM") and the small grey line under the last one sent (dl, "Sent automatically", where iOS says
    // Delivered)
    if (P.frame === 'phone') return phoneOf()('<div class="ph-who">' + (P.line ? '<small class="ph-line">' + esc(P.line) + '</small>' : '') + '<i></i><span class="ph-n">' + esc(P.who) + '</span></div><div class="thread">' + P.msgs.map(function (m) {
      var o = m[2] || {}, cls = m[0] === 'sys' ? 'sys' + (o.k ? ' k' : '') : m[0] === 'ts' ? 'sys ts' : m[0] === 'dl' ? 'sys dl' : 'bub ' + (m[0] === 'sms' ? 'out sms' : m[0]);
      if (m[0] === 'ts' || m[0] === 'dl') return '<p class="' + cls + (o.add ? ' add' : '') + '">' + whole(esc(m[1])).replace(/^(Today|Hoy) /, '<b>$1</b> ') + '</p>';
      return '<p class="' + cls + (o.add ? ' add' : '') + (o.pc ? ' pc' : '') + '"' + (m[0] === 'sys' ? '' : ' data-ui-ok="nested-card a text bubble on the phone screen (R6): a message, not a box around content"') + '>' + whole(esc(m[1])) + '</p>'; }).join('') + '</div>', P.clock || '9:41');
    if (P.frame === 'mail') return mailHTML(P);
    // hm: a column (or, on a row, the row) the picture crops on a narrow container, as the screens kit does; nw: never wraps
    var NUM = P.cols.map(function (c, i) { return numCol(P, i); });
    var QB = P.view === 'list' || P.view === 'form', GS = P.tool === 'Google Sheets', OL = P.tool === 'Outlook' && P.folders;
    var cl = function (i, th, num) { var c = ((P.hm || []).indexOf(i) > -1 ? 'hm ' : '') + (!th && (P.nw || []).indexOf(i) > -1 ? 'nw ' : '') + (num && NUM[i] ? 'num' : ''); return c.trim() ? ' class="' + c.trim() + '"' : ''; };
    // QuickBooks' list types its column names in capitals (typed, never text-transform) and ends each row on its Action link, a
    // computer's column only (hm); Google Sheets marks the selected cell with its frame and the corner dot (P.sel: "D43")
    var ACT = P.view === 'list' && P.act, colName = function (c) { return P.view === 'list' ? String(c).toUpperCase() : c; };
    // QuickBooks' form numbers its lines in a first "#" column (a computer's only, hm), as its invoice, estimate and bill do
    var NO = P.view === 'form';
    var head = (P.xls ? '<tr class="cl"><td></td>' + P.cols.map(function (c, i) { return '<td' + cl(i, 1) + '>' + 'ABCDEFG'.charAt(i) + '</td>'; }).join('') + '</tr>' : '') +
      '<tr>' + (P.xls ? '<td>1</td>' : '') + (NO ? '<th class="hm qb-no num">#</th>' : '') + P.cols.map(function (c, i) { return '<th' + cl(i, 1, 1) + '>' + esc(colName(c)) + '</th>'; }).join('') + (ACT ? '<th class="hm qb-act">' + tr('ACTION', 'ACCIÓN') + '</th>' : '') + '</tr>';
    var body = P.rows.map(function (r, ri) { var rc = ((r.n ? 'n ' : '') + (r.hm ? 'hm ' : '') + (r.tot ? 'tot' : '')).trim(); return '<tr' + (rc ? ' class="' + rc + '"' : '') + '>' + (P.xls ? '<td>' + esc(r.r) + '</td>' : '') + (NO ? '<td class="hm qb-no num">' + (r.tot ? '' : ri + 1) + '</td>' : '') +
      r.c.map(function (v, i) { var sel = GS && P.sel === 'ABCDEFG'.charAt(i) + r.r; return '<td' + (sel ? cl(i, 0, 1).replace(/^$/, ' class=""').replace(/class="/, 'class="gs-sel ') : cl(i, 0, 1)) + '>' + cell(v) + '</td>'; }).join('') +
      (ACT ? '<td class="hm nw qb-act">' + (ACT[ri] ? tr('Edit', 'Editar') + ' <i>|</i> ' + cell(ACT[ri].t != null ? ACT[ri].t : ACT[ri]) : '') + '</td>' : '') + '</tr>'; }).join('');
    var badge = P.badge ? '<p class="pair-badge">' + (P.badge.was ? '<span class="was">' + esc(P.badge.was) + '</span>' : '') + (P.badge.now ? '<span class="now ok">✓ ' + esc(P.badge.now) + '</span>' : '') + '</p>' : '';
    // the software's own furniture, present in both states so the frame never has an empty band (design review 2026-10-10):
    // a spreadsheet's formula bar (the selected cell, then "fx") and its sheet tabs with "Ready"; an app list's status line
    var fx = P.fx ? '<div class="xl-fx"><span class="fx-c">' + esc(P.fx.cell) + '</span><b>fx</b>' + was2({ was: P.fx.was, now: P.fx.now }) + '</div>' : '';
    // Google Sheets has no "Ready" (noReady) and opens its tab bar on a "+"
    var tabs = P.tabs ? '<div class="xl-tabs">' + (GS ? '<b class="gs-add" aria-hidden="true">+</b>' : '') + P.tabs.map(function (t, i) { return '<span' + (i ? '' : ' class="on"') + '>' + esc(t) + '</span>'; }).join('') + (P.noReady ? '' : '<em>' + tr('Ready', 'Listo') + '</em>') + '</div>' : '';
    // QuickBooks' list ends on its count ("1-3 of 3"; "1-3 of 24" when the list runs past the page, P.of: the reviewers' round,
    // Pest's 3 rows under "24 declined"), with our status line on the left of the same row. Its form ends on its own buttons,
    // "Save and close" and the filled "Review and send" (an invoice or estimate) or "Save and close" alone (a bill), the filled one
    // in ink, never QuickBooks' green (owners judge: only the title bar said QuickBooks on the forms; Intuit's trademark page asks
    // that its logo's colours not be used)
    var qbBtns = P.view === 'form' ? '<span class="qb-btns" aria-hidden="true">' + (/^(bill|factura de proveedor)$/i.test(P.doc || '') ? '<b>' + tr('Save and close', 'Guardar y cerrar') + '</b>' :
      '<span>' + tr('Save and close', 'Guardar y cerrar') + '</span><b>' + tr('Review and send', 'Revisar y enviar') + '</b>') + '</span>' : '';
    var status = P.status ? '<p class="win-st' + (P.view === 'list' || qbBtns ? ' qb-foot' : '') + '">' + (P.view === 'list' ? '<span>' + was2(P.status) + '</span><span class="qb-n">1-' + P.rows.length + ' ' + tr('of', 'de') + ' ' + (P.of || P.rows.length) + '</span>' : qbBtns ? '<span>' + was2(P.status) + '</span>' + qbBtns : was2(P.status)) + '</p>' : '';
    var grid = P.xls ? '<div class="xl' + (GS ? ' gs' : '') + '">' + fx + '<table>' + head + body + '</table>' + tabs + '</div>' : '<div class="ptbl"><table>' + head + body + '</table></div>';
    // QuickBooks' list: its two tabs over the table, the page's in ink. Its form: the document's own word ("ESTIMATE", "INVOICE",
    // "Bill") and the line under it, the table, the Billable line a bill carries, then the status line where its activity shows
    if (P.view === 'list') grid = '<div class="qb-tabs">' + (P.apptabs || []).map(function (t, i) { return '<span' + (i === (P.on || 0) ? ' class="on"' : '') + '>' + esc(t) + '</span>'; }).join('') + '</div>' + grid;
    // The reviewers' round (owners judge): its balance due large at the top right, as QuickBooks sets it (the total row's label and
    // amount, or P.due), on a computer's picture; a phone's keeps the total row alone, so the picture is no taller
    var totR = P.rows.filter(function (r) { return r.tot; })[0], due = P.due || (totR && totR.c[totR.c.length - 1]),
      dueL = P.dueLabel || (totR ? cellNow(totR.c[0]) : tr('Balance due', 'Saldo pendiente'));
    if (P.view === 'form') grid = '<div class="qb-h"><div class="qb-hl"><p class="qb-doc">' + esc(P.doc || '') + '</p>' + (P.meta ? '<p class="qb-meta">' + was2(P.meta) + '</p>' : '') + '</div>' +
      (due ? '<p class="qb-due"><small>' + esc(dueL) + '</small><b>' + cell(due) + '</b></p>' : '') + '</div>' + grid +
      (P.billable ? '<p class="qb-bill">' + was2(P.billable) + '</p>' : '');
    // Outlook: its folder pane beside the list on a computer (system.css shows it in a picture 640px wide and up)
    if (OL) grid = '<div class="ol"><ul class="ol-f" aria-hidden="true">' + P.folders.map(function (f, i) { return '<li' + (i === (P.on || 0) ? ' class="on"' : '') + '>' + esc(f) + '</li>'; }).join('') + '</ul><div class="ol-m">' + grid + '</div></div>';
    return '<div class="scr-win' + (QB ? ' qb qb-' + P.view : GS ? ' gsw' : OL ? ' olw' : '') + '"><div class="win-tb"><i></i><i></i><i></i><span>' + esc(P.title) + '</span></div><div class="win-b">' + grid + status + badge + '</div></div>';
  }
  // Gmail (item 28): one email, as Gmail opens it: the subject as its heading, the sender's grey initial, their name in bold with
  // "to me" under it and the date at the right, the message, a table where the email carries one, the attachment, a draft reply as a
  // plain grey box (never Gmail's red Draft), then Reply and Forward as outline buttons
  function mailHTML(P) {
    var who = String(P.from || ''), ini = who.charAt(0).toUpperCase(),
      body = (P.body || []).map(function (para) { return '<p>' + para.map(function (x) { return typeof x === 'object' ? cell(x) : whole(esc(x)); }).join('') + '</p>'; }).join(''),
      tbl = P.rows && P.rows.length ? '<div class="ptbl gm-t"><table>' + P.rows.map(function (r) { return '<tr' + (r.n ? ' class="n"' : '') + '>' + r.c.map(function (v, i) { return '<td' + (i === r.c.length - 1 ? ' class="num nw"' : '') + '>' + cell(v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>' : '',
      att = P.attach ? '<p class="gm-att">' + esc(P.attach) + '</p>' : '',
      draft = P.draft ? '<p class="gm-draft add">' + esc(P.draft) + '</p>' : '',
      btns = '<p class="gm-btns"><span>' + tr('Reply', 'Responder') + '</span>' + (P.noForward ? '' : '<span>' + tr('Forward', 'Reenviar') + '</span>') + '</p>';
    return '<div class="scr-win gmw"><div class="win-tb"><i></i><i></i><i></i><span>' + esc(P.title) + '</span></div><div class="win-b gm">' +
      '<p class="gm-subj">' + was2(P.page || '') + '</p><div class="gm-from"><span class="gm-av" aria-hidden="true">' + esc(ini) + '</span><p><b>' + esc(who) + '</b><small>' + esc(P.to || '') + '</small></p><span class="gm-when">' + whole(esc(P.when || '')) + '</span></div>' +
      '<div class="gm-body">' + body + tbl + '</div>' + att + draft + btns + (P.status ? '<p class="win-st">' + was2(P.status) + '</p>' : '') + '</div></div>';
  }
  L.render = { ghost: ghostSVG, real: realHTML, whiteboard: whiteboardHTML, recents: recentsHTML, pair: pairHTML, phone: ph4 };
  // the measured iPhone 15 (system.css 28) round a lock screen's own words: Home's night band since 2026-10-17 (data-iph on the band),
  // so Home shows one phone, the same device as its strip (craft judge: the strip's iPhone and the night band's drawn frame, four
  // screens apart, read as two phones). The status bar, padlock, flashlight, camera and home bar are the strip phone's markup.
  // The trade pages keep the drawn .ph4 until Phase D.
  var IPH_TOP = '<span class="iph-isl"></span><div class="iph-sb"><span class="iph-sb-r"><svg class="iph-cell" viewBox="0 0 19.2 12.33" aria-hidden="true"><rect x="0" y="7.33" width="3" height="5" rx=".9"/><rect x="5.4" y="5.33" width="3" height="7" rx=".9"/><rect x="10.8" y="2.66" width="3" height="9.67" rx=".9"/><rect x="16.2" y="0" width="3" height="12.33" rx=".9"/></svg><svg class="iph-wifi" viewBox="0 0 17.14 12.33" aria-hidden="true"><g stroke="currentColor" stroke-width=".6" stroke-linejoin="round"><path d="M0.30 3.73A11.70 11.70 0 0 1 16.84 3.73L15.46 5.11A9.75 9.75 0 0 0 1.68 5.11Z"/><path d="M2.98 6.41A7.90 7.90 0 0 1 14.16 6.41L12.78 7.79A5.95 5.95 0 0 0 4.36 7.79Z"/><path d="M8.57 12.00L5.67 9.10A4.10 4.10 0 0 1 11.47 9.10Z"/></g></svg><svg class="iph-batt" viewBox="0 0 27.33 13" aria-hidden="true"><rect x=".5" y=".5" width="24" height="12" rx="3.8" fill="none" stroke="currentColor" stroke-opacity=".35"/><rect x="2" y="2" width="16.4" height="9" rx="2.4"/><path d="M25.83 4.5v4c.8-.34 1.33-1.1 1.33-2s-.53-1.66-1.33-2z" fill-opacity=".4"/></svg></span><i class="iph-grab"></i></div><svg class="iph-padlock" viewBox="0 0 11 15" aria-hidden="true"><path d="M2.7 6.6V4.4a2.8 2.8 0 0 1 5.6 0v2.2" fill="none" stroke="#fff" stroke-width="1.5"/><rect x=".5" y="6.3" width="10" height="8.2" rx="1.8" fill="#fff"/></svg>',
    IPH_FOOT = '<span class="iph-qb l"><svg class="fl" viewBox="0 0 11.3 25.7" aria-hidden="true"><path fill="#fff" fill-rule="evenodd" d="M1.2 0h8.9c.7 0 1.2.5 1.2 1.2v2.6H0V1.2C0 .5.5 0 1.2 0zM0 4.8h11.3l-1.6 3.6v15.3c0 1.1-.9 2-2 2H3.6c-1.1 0-2-.9-2-2V8.4zM5.65 11.6c-.7 0-1.2.5-1.2 1.2v3.4c0 .7.5 1.2 1.2 1.2s1.2-.5 1.2-1.2v-3.4c0-.7-.5-1.2-1.2-1.2z"/></svg></span><span class="iph-qb r"><svg class="cm" viewBox="0 0 22.3 17.7" aria-hidden="true"><path fill="#fff" fill-rule="evenodd" d="M7.6 0h7.1c.6 0 1.1.3 1.4.8l1.1 1.8h2.1c1.7 0 3 1.3 3 3v9.1c0 1.7-1.3 3-3 3H3c-1.7 0-3-1.3-3-3V5.6c0-1.7 1.3-3 3-3h2.1L6.2.8C6.5.3 7 0 7.6 0zM11.15 4.6a5.6 5.6 0 1 0 0 11.2a5.6 5.6 0 1 0 0-11.2zM11.15 6.3a3.9 3.9 0 1 1 0 7.8a3.9 3.9 0 1 1 0-7.8zM18.6 5.1a1.05 1.05 0 1 0 0 2.1a1.05 1.05 0 1 0 0-2.1z"/></svg></span><i class="iph-home"></i>';
  function iph(inner) { return '<div class="iph" aria-hidden="true"><div class="iph-dev"><i></i><i></i><i></i><i></i><div class="iph-scr iph-lock">' + IPH_TOP + inner + IPH_FOOT + '</div></div></div>'; }
  L.render.iph = iph;
  // 2026-10-17 round 3 (Phase D's one phone, done early on the trade pages): a page that shows the measured iPhone in its night band
  // ([data-iph]) draws its stop phones in it too, as a light Messages screen with the status bar's time, the same thread as before
  // (system.css .iph-msg). Lumora.lint fails a [data-iph] page that still shows the drawn .ph4
  var IPH_SBR = IPH_TOP.slice(IPH_TOP.indexOf('<span class="iph-sb-r">'), IPH_TOP.indexOf('<i class="iph-grab">'));
  function iphMsg(inner, clock) { return '<div class="iph" aria-hidden="true"><div class="iph-dev"><i></i><i></i><i></i><i></i><div class="iph-scr iph-msg" data-ui-ok="nested-card a text thread: the bubbles are the messages on the one phone screen (R6), not boxes around content"><span class="iph-isl"></span><div class="iph-sb"><time>' + esc(clock || '9:41') + '</time>' + IPH_SBR + '</div>' + inner + '<i class="iph-home"></i></div></div></div>'; }
  L.render.iphMsg = iphMsg;
  var phoneOf = function () { return document.querySelector('[data-iph]') ? iphMsg : ph4; };

  /* ================================================================ binders: everything the trade choice rewrites */
  // Nov 6 (Franco: "we shouldn't have every business name and number marked. Sample is made up at the bottom footer unless it is
  // required by law"): the Sample / Ejemplo stamps left every picture, and one footer line says the examples are made up. The law's
  // one exception stays: a result someone got (time back, money won back) says "example" in its own words beside the figure (FTC
  // 16 CFR 255.2(c) and the .com disclosures guide: a footer can't qualify a claim). So a time back names "the example shop" in its
  // own line, on the sheet and at the walk's end (exampleTime). Lint R8 holds it.
  // exampleOf(t): [EN noun, ES noun, ES feminine], the nouns walkHead() uses, a property manager named as one
  function exampleOf(t) {
    var s = (t.short || '').split(',')[0];
    var en = t.per === 'yr' ? 'property manager' : /^Restaurant/.test(s) ? 'restaurant' : / agency$/i.test(s) ? 'agency' : /^(?:Roofing|Pest control|Restoration)$/.test(s) ? 'company' : 'shop';
    var es = (t.es && t.es.short || s).split(',')[0];
    var x = /^Agencia/.test(es) ? ['agencia', 1] : /^Restaurante/.test(es) ? ['restaurante', 0] : /^Control de plagas/.test(es) ? ['compañía', 1] : /^Daños/.test(es) ? ['empresa', 1] : /^Administradora/.test(es) || t.per === 'yr' ? ['administradora', 1] : ['negocio', 0];
    return [en, x[0], x[1]];
  }
  // the time back's lead, "Time back for the example shop: " / "El negocio de ejemplo se ahorra ", one writer for the sheet and the
  // walk end. Nov 7 (reviewers: the sheet said "Time back for you or your office:" while its "An example agency" sat on the business
  // line at the top, 672 to 856px above the figure on a 320 or 375 phone, off its screen, so R8 failed it): the word moved onto the
  // result's own line and the business line is the live one again ("Insurance agency, 10 people"), once a picture
  function exampleTime(t) {
    var x = exampleOf(t);
    return tr('Time back for the example\u00a0' + x[0].replace(/ /g, '\u00a0') + ': ', (x[2] ? 'La ' : 'El ') + x[1] + ' de\u00a0ejemplo se\u00a0ahorra ');   // 'se ahorra' kept together: at 320 the Spanish property manager's sheet left 'ahorra' alone on its next line (check.py's time-back label rule, Nov 7)
  }
  L.exampleTime = exampleTime;
  // the walk opens on its number (Franco 2026-10-19, design round item 3; carried from Home to the eight trade pages by the picks
  // follow-up the same day): "Dunlin Plumbing loses $2,710 a month. Here's where." One writer for Home and every trade page,
  // reading the sheet's own total, so the heading can't drift from the sheet under it; the figure is red with its loss word beside
  // it (check.py MONEY_JS). The Spanish is written in Spanish, usted, its short words bound (item 6). Nov 7 (Franco, note 1: no
  // Sample on every business name; decision D): the heading names the business alone. From 2026-10-19 it opened "Our sample shop,"
  // ("Nuestro negocio de ejemplo,"), the section's sample lead; a loss needs nothing but the footer line, and the result under it
  // (the walk end's time back) says example itself. check.py: Home's item 3 checks and walk_head_problems on the trade pages
  function walkHead(el, t) {
    var h = el.querySelector('[data-walk-head]'); if (!h || !t || !t.rows) return;
    var hx = function (x) { return String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
    // Nov 24 (hero-review-2026-11-23, item 12; Franco: "implement Home's first screen"): where the section's own sheet ends on what was
    // won back (Home's walk film, .cf-won), the heading goes from the loss to the payoff, reading that figure. The loss stays red, the
    // figure won back stays ink (red means money lost, Oct 17). The trade pages have no such sheet and keep theirs
    var won = el.querySelector('.cf-won b'), wm = won && /\$[\d,]+/.exec(won.textContent);
    if (wm) { h.innerHTML = hx(t.shop) + (ES ? ' perdía ' : ' was losing ') + '<span class="walk-h-usd">' + money(total(t)) + '\u00a0' + perWord(t).replace(/ /g, '\u00a0') + '</span>. ' +
      '<span class="walk-won">' + (ES ? 'Los\u00a0arreglos recuperaron\u00a0' : 'The\u00a0fixes won back\u00a0') + wm[0] + '.</span>'; return; }
    // words run, Nov 27 (P1): "Example: a plumbing shop loses $2,710 a month." The trade's phrase (eg in trades-src.json and
    // trades-src-es.json) in place of the made-up name, the word example at the start (lint R8 lets .walk-h open on it, as Home's
    // does), and "Here's where." went. A trade with no phrase keeps its name, so a missing field shows in check.py, not as a blank
    var eg = t.eg;   // localize() put the Spanish phrase in on a Spanish page
    // a Spanish heading never ends a line on a short word (check.py item 6, PICKS_SHORT): "un negocio de plomería"
    if (eg && ES) eg = eg.split(' ').map(function (w, i, a) { return w + (i < a.length - 1 ? (/^(?:a|al|de|del|el|la|las|los|lo|le|se|su|sus|y|e|o|u|en|con|por|que|un|una|no|mi)$/i.test(w) ? '\u00a0' : ' ') : ''); }).join('');
    h.innerHTML = (eg ? (ES ? 'Ejemplo: ' : 'Example: ') + hx(eg) : hx(t.shop)) + (ES ? ' pierde ' : ' loses ') + '<span class="walk-h-usd">' + money(total(t)) + '\u00a0' + perWord(t).replace(/ /g, '\u00a0') + '</span>.';
  }
  var shown = {};
  var BIND = {
    sheet: function (el, t, animate) {
      var f = function (k) { return el.querySelector('[data-f="' + k + '"]'); };
      // 2026-10-15: "2 / trucks" never splits (no-break space). Design round picks, 2026-10-19 (item 1): the place after the short
      // business line sits in span.sh-at, so a trade page's phone reads "Plumbing, 2 trucks" and the Spanish line keeps one line
      // the business line as live (Nov 6 to 7 it said "An example agency" here; the time line below says it now, beside its figure)
      if (f('sub')) { var sb = t.sub.replace(/(\d) /g, '$1\u00a0'), so = (t.short || '').replace(/(\d) /g, '$1\u00a0'), hx = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
        if (so && sb.length > so.length && sb.indexOf(so) === 0) f('sub').innerHTML = hx(so) + '<span class="sh-at">' + hx(sb.slice(so.length)) + '</span>'; else f('sub').textContent = sb; }
      // 2026-10-17: the money column says what its figures are, a loss ("A month" read as a price list)
      if (f('per')) f('per').textContent = t.per === 'yr' ? tr('Lost a year', 'Pérdida al año') : tr('Lost a month', 'Pérdida al mes');
      var ringOn = el.hasAttribute('data-ring'), short = el.hasAttribute('data-short');   // data-short (v4, R9): the row's one short formula
      if (f('rows')) f('rows').innerHTML = t.rows.map(function (r, i) {
        // 2026-10-16 (p1-final): a count keeps its word, so "48+ hours" never splits over two lines
        return '<li style="--i:' + i + '" data-task="' + (TASK[r.icon] || r.icon) + '"><div class="sh-l"><b>' + esc(r.b).replace(/(\d\+?) (?=\S)/g, '$1\u00a0') + '</b><small>' + esc(short && r.fs ? r.fs : r.f) + '</small></div><span class="sh-usd">' + money(r.usd) + (i === 0 && ringOn ? RING_SVG : '') + '</span></li>'; }).join('');
      if (f('total')) f('total').textContent = money(total(t)) + perShort(t);
      // one short line for screen readers when the owner picks another trade (the sheet itself is not a live region: a pick
      // used to read out about 50 changed words). Empty on load, so nothing is announced before he chooses.
      if (f('live') && animate) f('live').textContent = tr('Example business: ', 'Negocio de ejemplo: ') + t.name + ', ' + money(total(t)) + ' ' + perWord(t) + tr(' lost before any fix.', ' que pierde hoy, antes de arreglar nada.');
      // 2026-10-17 round 2 (Franco's iPhone): "your office:" keeps together (WebKit broke it "your / office:"); system.css keeps the figure whole
      var tm = f('time'); if (tm) { tm.hidden = !t.time; if (t.time) tm.innerHTML = exampleTime(t) + '<b>' + esc(t.time) + '</b>'; }   // Nov 7: the example named on the result's own line, never "you or your office"
      // the line about where the numbers come from. 2026-10-16 (p1-final round 2) it named each trade's own records from its
      // morning list's foot; since the promise audit (2026-10-23, D38) it says "your own records" for every pick, because a list of
      // record types read as a method he is bound to. Each trade's records stay in its night log's foot, a sample picture
      var nt = f('note'); if (nt) { if (nt._base == null) nt._base = nt.textContent; nt.textContent = nt._base; }
      $$('.pen-ring', el).forEach(ring);
      // checkers' pass (2026-10-24): when the figures roll (digits-roll) the sheet holds still and the digits are the one motion. Its
      // rise starts at opacity 0, so the roll's first 100ms showed the brown board through a dark sheet. A pick that changes plainly
      // (NumberFlow not ready in time) still rises: rollFigures() takes .nf-still off then
      if (animate && !still) { el.classList.remove('writing', 'swap'); void el.offsetWidth; el.classList.add('swap'); el.classList.toggle('nf-still', rolling); } // job: cause and effect
    },
    // the hero strip has no shop name beside it, so "Plumbing, 2 trucks" read as a list (Franco 2026-10-15: "whats meant by
    // plumbing 2 trucks"). Both languages say the size as a phrase; the Spanish one is written from the idea (Friday run,
    // 2026-10-16): "Un pequeño negocio de plomería con 2 camionetas"
    strip: function (el, t) {
      function stripSize(t) {
        if (ES) {
          var e = /^(.*), (\d+) (.+)$/.exec(t.short); if (!e) return t.short;
          if (t.per === 'yr') return 'Una administradora de propiedades con ' + e[2] + ' unidades';
          if (/^Restaurante/.test(e[1])) return 'Un restaurante y bar con capacidad para ' + e[2] + ' personas';
          if (/^Daños/.test(e[1])) return 'Una empresa de daños por agua con ' + e[2] + ' ' + e[3];
          if (/^Control de plagas$/.test(e[1])) return 'Una compañía de ' + e[1].toLowerCase() + ' con ' + e[2] + ' ' + e[3];   // lane 3b, 2026-10-18
          return 'Un negocio de ' + e[1].charAt(0).toLowerCase() + e[1].slice(1) + ' con ' + e[2] + ' ' + e[3];
        }
        var m = /^(.*), (\d+) (\w+?)s?$/.exec(t.short); if (!m) return t.short;
        // Franco asked again what "2 trucks" meant, so the size keeps the owner's own word: "A plumbing shop with 2 trucks"; "A
        // property manager with 212 rentals" (doors is jargon too). "Small" left on Nov 10 (sweep card HQ D56): it told a bigger
        // owner the page wasn't for him, and the count already says the size
        var trade = /^[A-Z]{2}/.test(m[1]) ? m[1] : m[1].charAt(0).toLowerCase() + m[1].slice(1);
        if (t.per === 'yr') return 'A property manager with ' + m[2] + '\u00a0rentals';   // 2026-10-15: no-break space, the count stays with its noun
        if (/^Restaurant/.test(m[1])) return (/^(8\d*|11|18)$/.test(m[2]) ? 'An ' : 'A ') + m[2] + '-' + m[3] + ' restaurant and bar';
        // agency pass 2026-10-18 (lane 3b): roofers, pest control operators and restoration owners call their business a company
        return (/^[aeiou]/i.test(trade) ? 'An ' : 'A ') + trade + (/^(Roofing|Pest control|Restoration)$/.test(m[1]) ? ' company' : ' shop') + ' with ' + m[2] + '\u00a0' + m[3] + (m[2] === '1' ? '' : 's');
      }
      var s = function (k) { return el.querySelector('[data-s="' + k + '"]'); }, r = t.rows[0];
      if (s('sub')) s('sub').textContent = stripSize(t); if (s('leak')) s('leak').textContent = keepCounts(r.b);
      // 2026-10-17: "Losing" in ink beside the red figure, so the figure never reads as a price
      // resume pass 2026-10-19 (both judges: a trade hero on a phone stood still for its first 4 s): the figure wears the walk's red pen
      // underline, drawn once when the card is in view (initDraw; system.css delays it to 0.8 s). One pen ring a page still holds
      // the figure keeps one line (no-break spaces); where it doesn't fit beside "Losing", it goes under it whole
      if (s('usd')) s('usd').innerHTML = '<span class="loss-k">' + tr('Losing', 'Se pierden') + '</span> <span class="su">' + (money(r.usd) + perShort(t)).replace(/ /g, ' ') + UNDER_SVG + '</span>'; if (s('f')) s('f').textContent = keepCounts(r.f);
      if (el.tagName === 'A') el.href = '#' + ($('[data-bind=sheet]') ? $('[data-bind=sheet]').id || 'sheet' : 'sheet');
    },
    text: function (el, t) { var v = t[el.getAttribute('data-field')]; if (v != null) el.textContent = v; },
    // the trade index (Industries v4, 2026-10-12): each [data-t] row gets its trade's one-problem line (line: the hero-one under the
    // h1 on that trade's own page; check.py fails the two if they drift) and the top line of its sample sheet with the dollars, as
    // Home's Who we work with reads it, so nothing on the index is typed. The row takes that sheet row's task tag (R1). The shop
    // size is home.js size()'s. A Spanish page keeps its prerendered words until trades-src-es.json carries a Spanish line.
    // The sample line opens "From the sheet for a 2-crew shop:" so it reads as its own item, never as the price of the
    // one-problem line above it (Industries review, 2026-10-12: roofing's $771 depreciation row sat under the decking line, and
    // decking is its own $689 row). A trailing number keeps its word ("day 30"). Nov 7 (Franco, note 1): "From the sample sheet" and
    // "De la hoja de ejemplo" lost the word; the footer says the examples are made up.
    index: function (el) {
      $$('[data-t]', el).forEach(function (li) {
        var t = D[li.getAttribute('data-t')], r = t && t.rows[0]; if (!r) return;
        var one = li.querySelector('[data-f="one"]'), leak = li.querySelector('[data-f="leak"]'), m = /, (\d+) (\w+?)s?$/.exec(t.short) || [],
          kind = t.per === 'yr' ? 'property manager' : /^Restaurant/.test(t.short) ? 'restaurant and bar' : 'shop';
        // round 4 (2026-10-18): the property manager's units are rentals, said as the strip says them, never "a 212-rental property manager"
        var who = t.per === 'yr' && m[1] ? 'property manager with ' + m[1] + '\u00a0' + m[2] + 's' : (m[1] ? m[1] + '-' + m[2] + ' ' : '') + kind;
        li.setAttribute('data-task', TASK[r.icon] || r.icon);
        if (one) one.textContent = t.line;
        // Spanish (Friday run, 2026-10-16): trades-src-es.json now carries each trade's line, so the index binds in both
        if (ES) {
          var me = /, (\d+) (.+)$/.exec(t.short) || [], qui = t.per === 'yr' ? 'una administradora de propiedades con ' :
            /^Restaurante/.test(t.short) ? 'un restaurante y bar con capacidad para ' : 'un negocio con ';
          if (leak) leak.innerHTML = 'De la hoja de ejemplo de ' + qui + (me[1] ? me[1] + ' ' + (/^Restaurante/.test(t.short) ? 'personas' : me[2]) : '') + ': ' +
            esc(r.b.charAt(0).toLowerCase() + r.b.slice(1).replace(/ (\d+)$/, '\u00a0$1')) + ', una pérdida de <b class="loss">' + money(r.usd) + perShort(t) + (t.per === 'yr' ? ', ' + money(r.usd / 12) + ' al mes' : '') + '</b>.';
          return;
        }
        // 2026-10-17: the figure is red and says it is a loss ("losing"), so it never reads as the price of the line above
        // Nov 27 (P1): the tile says it is the example
        // sheet's, and the one row counted by the year (property managers) gives its month too, so the eight tiles compare at a glance
        if (leak) leak.innerHTML = 'From the example sheet for a ' + who + ': ' + esc(r.b.charAt(0).toLowerCase() + r.b.slice(1).replace(/ (\d+)$/, '\u00a0$1')) + ', losing <b class="loss">' + money(r.usd) + perShort(t) + (t.per === 'yr' ? ', ' + money(r.usd / 12) + ' a month' : '') + '</b>.';
      });
    },
    bigfig: function (el, t) {
      var f = function (k) { return el.querySelector('[data-f="' + k + '"]'); }, sum = total(t);
      rollTo(f('n'), shown.big, sum, money); shown.big = sum;
      if (f('per')) f('per').textContent = perWord(t);
      if (f('sub')) f('sub').textContent = t.sub.replace(/(\d) /g, '$1\u00a0');   // 2026-10-15: no-break space after a count
      // a page may give the line its own lead (data-lead; the generalist Home's reviewers' round, 2026-10-30; no page does since Nov 7,
      // when Home's "Time back for the example office:" sat under its sheet's "example agency" line). Nov 6: the walk end's time back is a result on a line of its own, so with no lead it
      // names the example business too ("Time back for the example shop:", "El negocio de ejemplo se ahorra"), never "you or your office"
      var lead = f('time') && f('time').getAttribute('data-lead');
      if (f('time')) { f('time').hidden = !t.time; if (t.time) f('time').innerHTML = (lead ? esc(lead) : exampleTime(t)) + '<b>' + esc(t.time) + '.</b>'; }   // space pass fixes (2026-10-25): the period inside the <b>, so Home's 32px time back on a computer has no small dot hanging at its baseline
      if (f('eq')) f('eq').innerHTML = t.rows.map(function (r, i) { return (i ? '<i>+</i>' : '') + '<span>' + money(r.usd) + ' <small>' + esc(r.b.charAt(0).toLowerCase() + r.b.slice(1)) + '</small></span>'; }).join('') +
        '<i>=</i><span class="r">' + money(sum) + ' <small>' + perWord(t) + '</small></span>';
      $$('.pen-ring', el).forEach(function (s) { requestAnimationFrame(function () { ring(s); }); });
    },
    walk: function (el, t, animate) {
      walkHead(el, t);
      // v4 (R7): same-object stops. Picks gate 2026-10-19: a trade with pairs only (property managers, offices) has no ghost to real
      // picture, so it is walked as pairs on the old walk too (the catalog threw on Property managers)
      if (el.getAttribute('data-walk') === 'pairs' || t.rows.some(function (r) { return !r.after; })) return walkPairs(el, t, animate);
      var list = el.querySelector('[data-f="stops"]'); if (!list) return;
      list.innerHTML = t.rows.map(function (r, i) {
        var id = 'stop-' + (i + 1);
        return '<li class="stop page" id="' + id + '" data-usd="' + r.usd + '" data-place="' + esc(r.place) + '">' +
          '<p class="tab"><span class="tab-n">' + (i + 1) + '</span>Stop ' + (i + 1) + ' · ' + esc(r.place) + '</p><h3>' + esc(r.b) + '</h3>' +
          '<div class="stop-body"><div class="pic" data-nosnippet><div class="g2r" data-g2r data-state="after" role="img" aria-label="' + esc(altAfter(r.after)) + '" data-label-before="' + esc(altBefore(r)) + '" data-label-after="' + esc(altAfter(r.after)) + '">' +
          '<div class="before">' + beforeHTML(r) + '</div><div class="after">' + realHTML(r.after) + '</div></div></div>' +   // Nov 6: no Sample stamp
          '<div class="stop-notes"><p class="pencil">' + esc(r.note) + '</p>' +
          '<p class="find"><span class="find-usd money">' + money(r.usd) + ' ' + perWord(t) + UNDER_SVG + '</span><span class="find-f">' + esc(r.f) + '</span></p>' +
          '<p class="fixline"><b>Fix:</b> ' + esc(r.fix) + '</p>' +
          '<div class="seg" role="group" aria-label="Show stop ' + (i + 1) + '"><button type="button" data-show="before" aria-pressed="false">As we find it</button><button type="button" data-show="after" aria-pressed="true">Fixed</button></div>' +
          '</div></div></li>'; }).join('');
      var tl = el.querySelector('[data-tally]');
      if (tl) {
        var ol = tl.querySelector('ol'); if (ol) ol.innerHTML = t.rows.map(function (r, i) { return '<li data-i="' + i + '"><span>' + esc(r.place) + '</span><b>' + money(r.usd) + '</b></li>'; }).join('');
        var sub = tl.querySelector('[data-f="tsub"]'); if (sub) sub.textContent = (t.shop + ', ' + t.short.split(', ').slice(1).join(', ')).replace(/(\d) /g, '$1\u00a0');   // 2026-10-15: no-break space after a count
      }
      var plan = el.querySelector('[data-f="plan-sub"]'); if (plan) plan.textContent = t.shop;
      initG2R(list, animate); initDraw(list); tally.bind(el, t);
    },
    night: function (el, t) {
      var nts = el.querySelector('.nts'); if (!nts) return;
      var PH = '<svg viewBox="0 0 16 16" width="17" height="17"><path fill="#fff" d="M3.6 6.7a8 8 0 0 0 5.7 5.7l1.4-1.4c.2-.2.5-.3.7-.2.7.3 1.5.4 2.3.4.4 0 .7.3.7.7v2.2c0 .4-.3.7-.7.7A11.5 11.5 0 0 1 2 3.1c0-.4.3-.7.7-.7h2.2c.4 0 .7.3.7.7 0 .8.1 1.6.4 2.3.1.2 0 .5-.2.7z"/></svg>',
        MS = '<svg viewBox="0 0 16 16" width="17" height="17"><path fill="#fff" d="M8 2.2c3.6 0 6.4 2.3 6.4 5.2S11.6 12.6 8 12.6c-.7 0-1.3-.1-1.9-.2L3 14l.8-2.7C2.4 10.4 1.6 9 1.6 7.4 1.6 4.5 4.4 2.2 8 2.2z"/></svg>',
        LS = '<svg viewBox="0 0 16 16" width="17" height="17"><path fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" d="M5.5 4.5h7M5.5 8h7M5.5 11.5h7M2.8 4.5h.4M2.8 8h.4M2.8 11.5h.4"/></svg>';
      // one night, told the same way in every place: these numbers and times match each trade's morning log in trades.js
      var N = [['cb', LS, 'Callback list for 7:30', '', '2 callers, both texted back within a minute.', ''],
        ['', PH, 'Missed Call', '6:38 AM', '(352) 555-0148', 'Texted back · 6:39 AM'],
        ['', MS, '(352) 555-0148', '3:06 AM', t.night, 'On the callback list'],
        ['', PH, 'New Voicemail', '3:04 AM', '(352) 555-0148 · 0:41', 'On the callback list'],
        ['', PH, 'Missed Call', '3:02 AM', '(352) 555-0148', 'Texted back · 3:03 AM'],
        ['', PH, 'Missed Call', '11:48 PM', '(352) 555-0119', 'Texted back · 11:49 PM']];
      nts.innerHTML = N.map(function (n) { return '<div class="nt ' + n[0] + '"><span class="ap" aria-hidden="true">' + n[1] + '</span><div><p class="nr"><b>' + esc(n[2]) + '</b>' + (n[3] ? '<span>' + n[3] + '</span>' : '') + '</p><p>' + esc(n[4]) + '</p>' + (n[5] ? '<span class="fx">↩ ' + esc(n[5]) + '</span>' : '') + '</div></div>'; }).join('');
      var lock = el.querySelector('.scr-lock');
      if (lock) lock.setAttribute('aria-label', 'Example: a shop phone\'s lock screen at 6:41 a.m. Missed calls at 11:48 p.m., 3:02 a.m. and 6:38 a.m., a voicemail at 3:04 a.m. and a text at 3:06 a.m. that says "' + t.night + '" With the fix, each caller got a text back within a minute, and a 7:30 a.m. callback list sits on top.');
      loops.forEach(function (lp) { if (lp.el === el || el.contains(lp.el) || lp.el.contains(el)) lp.reset(); });
    },
    morning: function (el, t) {
      var m = t.morning; if (!m) return;
      var list = el.querySelector('[data-f="list"]');
      if (list) {
        list.innerHTML = '<div class="mo-h"><b>Morning list · ' + esc(t.shop) + '</b><span>' + esc(m.at) + '</span></div>' +
          m.lines.map(function (l, i) { return '<div class="mo-row' + (l[3] ? ' flag' : '') + '" style="--i:' + Math.min(i, 5) + '"><span class="l">' + esc(l[0]) + '</span><span class="v">' + esc(l[1]) + '</span>' + (l[2] ? '<span class="d">' + esc(l[2]) + '</span>' : '') + '</div>'; }).join('') +
          '<div class="mo-foot"><span>' + esc(m.src || 'From your own job list, invoices and call log') + '</span></div>';   // m.src: each trade names its own records; Nov 6: no Sample word
        list.setAttribute('role', 'img');
        list.setAttribute('aria-label', 'Example morning list for ' + t.shop + ': ' + m.lines.map(function (l) { return l[0] + ', ' + l[1]; }).join('; ') + '.');
      }
      // a lock screen that opts in (data-f="date") shows the morning list's own day, so the two never disagree
      var day = el.querySelector('.lk-d[data-f="date"]'), md = /(\w{3}), (\w{3}) (\d+)/.exec(m.at), W = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' },
        MO = { Jan: 'January', Feb: 'February', Mar: 'March', Apr: 'April', Jun: 'June', Jul: 'July', Aug: 'August', Sep: 'September', Oct: 'October', Nov: 'November', Dec: 'December' };
      if (day && md) day.textContent = (W[md[1]] || md[1]) + ', ' + (MO[md[2]] || md[2]) + ' ' + md[3];
      var log = el.querySelector('[data-f="log"]');
      if (log) log.innerHTML = m.log.map(function (l) { return '<li><time>' + esc(l[0]) + '</time><span>' + esc(l[1]) + '</span></li>'; }).join('');
    },
    idx: function (el, t, animate, key) {
      $$('a[data-t]', el).forEach(function (a) {
        var tag = a.querySelector('.your'); if (tag) tag.remove();
        if (a.dataset.t === key && L.picked) { /* never "Your trade" on a guess: only once chosen, or on that trade's own page */ var b = a.querySelector('b'); if (b) b.insertAdjacentHTML('beforeend', '<span class="your">Your trade</span>'); }
      });
      showFig(el, key, false);
    },
    // v4 (R5, Home v4 2026-10-10): the night is office work. One lock screen with mixed notifications, one summary and at
    // most one call, its big clock always showing; the paper night log beside it, every row in place from the start so it
    // stays visible, filling in row by row. Restaurants and property managers get the log alone (no overnight lock screen).
    night4: function (el, t) {
      var N = t.night4, figs = el.querySelector('.n4-figs'); if (!N || !figs) return;
      var key = function (s) { var m = /(\d+):(\d+) ([AP]M)/.exec(s) || [0, 0, 0, 'AM'], h = (+m[1] % 12) + (m[3] === 'PM' ? 12 : 0); return (h * 60 + +m[2] + 360) % 1440; };   // minutes since 6 p.m.
      var seq = [], nRow = [], nNt = [];
      N.rows.forEach(function (r, i) { seq.push({ k: key(r[0]), nt: 0, i: i }); });
      N.nts.forEach(function (x, i) { seq.push({ k: key(x.at), nt: 1, i: i }); });
      seq.sort(function (a, b) { return a.k - b.k || a.nt - b.nt; }).forEach(function (s, j) { (s.nt ? nNt : nRow)[s.i] = j; });   // one clock: a log line, then its notification
      // the evening before the morning: rows stamped p.m. happened the night before N.date, so the log's head and the lock
      // screen's ticking date say so ("Sun night to Mon, Oct 5"; review 2026-10-10: a 9:40 PM row under "Mon, Oct 5" was Sunday)
      var d0 = new Date(N.date + ', 2026'), d1 = new Date(d0.getTime() - 864e5), lg = function (d) { return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }); };
      var eve = isNaN(d1) ? N.date : lg(d1), pm = N.rows.some(function (r) { return / PM$/.test(r[0]); });
      var head = N.date.replace(/^(\w{3})\w*, (\w{3})\w* (\d+)$/, '$1, $2 $3'), logDate = pm ? eve.slice(0, 3) + ' night to ' + head : head, day = N.date;
      if (ES && !isNaN(d1)) {   // "lunes, 5 de octubre", as a Spanish lock screen writes it; the log, short as the English: "Dom. a lun. 5 de oct."
        var dl = function (d) { return DIAS[d.getDay()] + ', ' + d.getDate() + ' de ' + MESES[d.getMonth()]; },
          ab = function (d) { return ['dom.', 'lun.', 'mar.', 'mié.', 'jue.', 'vie.', 'sáb.'][d.getDay()]; },
          d5 = ab(d0) + ' ' + d0.getDate() + ' de ' + ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sept.', 'oct.', 'nov.', 'dic.'][d0.getMonth()];
        day = dl(d0); eve = dl(d1); logDate = pm ? ab(d1) + ' a ' + d5 : d5; logDate = logDate.charAt(0).toUpperCase() + logDate.slice(1);
      }
      var lock = '';   // Nov 6: the pair carries no Sample stamp (the footer says the examples are made up)
      if (N.lock) {
        var nts = N.nts.map(function (x, i) { return { x: x, i: i }; }).sort(function (a, b) { return key(b.x.at) - key(a.x.at); });   // newest on top, as a phone shows them
        // data-day / data-eve: the loop ticks the big clock through the night (9:40 ... 6:41) and the date line with it
        lock = '<div class="pic n4-phone" data-nosnippet><div class="lk4 crop-m" data-day="' + esc(day) + '" data-eve="' + esc(eve) + '" role="img" aria-label="' + esc(tr('Example: the shop phone\'s lock screen at 6:41 a.m., ', 'Ejemplo: la pantalla de bloqueo del teléfono del negocio a las 6:41 a. m., ') + day + '. ' +
          nts.map(function (o) { return o.x.t + ', ' + hora(o.x.at) + ': ' + o.x.p + (o.x.fx ? '. ' + o.x.fx : ''); }).join('. ') + '.') + '">' +
          (el.hasAttribute('data-iph') ? iph : function (s) { return ph4(s, '', true); })('<p class="lk4-d' + (el.hasAttribute('data-iph') ? ' iph-date' : '') + '" aria-hidden="true">' + esc(day) + '</p><p class="lk4-t' + (el.hasAttribute('data-iph') ? ' iph-clock' : '') + '" aria-hidden="true">6:41</p><div class="lk4-nts" aria-hidden="true">' + nts.map(function (o) {
            var x = o.x; return '<div class="lk4-nt" data-n="' + nNt[o.i] + '" data-t="' + esc(x.at) + '" data-task="' + x.task + '"><span class="ap ap-' + x.app.toLowerCase() + '">' + (APPS[x.app] || APPS.List) + '</span><div><p class="nr"><b>' + esc(x.t) + '</b><span>' + whole(esc(hora(x.at))) + '</span></p><p>' + esc(x.p) + '</p>' +
              (x.fx ? '<span class="fx">↩ ' + esc(x.fx) + '</span>' : '') + '</div></div>'; }).join('') + '</div>') + '</div></div>';
      }
      figs.innerHTML = lock + '<div class="pic n4-paper" data-nosnippet><div class="np"><div class="np-h"><b>' + esc(N.paper + ', ' + t.shop) + '</b><span>' + esc(logDate) + '</span></div><ol class="np-rows">' +
        N.rows.map(function (r, i) { return '<li data-n="' + nRow[i] + '" data-t="' + esc(r[0]) + '" data-task="' + r[2] + '"><time>' + whole(esc(hora(r[0]))) + '</time><span>' + whole(esc(r[1])) + '</span></li>'; }).join('') +
        '</ol><p class="np-foot">' + esc((t.morning && t.morning.src) || tr('From your own job list, invoices, bills and email', 'De su lista de trabajos, sus facturas, las facturas de proveedores y su correo')) + '</p></div></div>';
      figs.classList.toggle('nolock', !N.lock);
      loops.forEach(function (lp) { if (lp.el === el || el.contains(lp.el) || lp.el.contains(el)) lp.reset(); });
      fitCrops();
    }
  };
  // a cropped phone (.crop-m) ends just under its last line (the callback list, the last notification it keeps), so
  // nothing sits in its 24px fade whatever the trade's words are (Home review 2026-10-10: a fixed crop faded the callback
  // line to 2:1 and cut the last notification in half). A notification still waiting to land sits 12px low (its slide-in),
  // so that offset is taken back out. The CSS height stays the no-JS fallback.
  function fitCrops() {
    $$('.crop-m').forEach(function (c) {
      var items = $$('.thread > *, .lk4-nt', c).filter(function (n) { return n.offsetParent; }), last = items[items.length - 1]; if (!last) return;
      var tf = getComputedStyle(last).transform, ty = tf && tf !== 'none' ? new DOMMatrixReadOnly(tf).m42 : 0;
      c.style.setProperty('--crop-h', Math.ceil(last.getBoundingClientRect().bottom - ty - c.getBoundingClientRect().top + 26) + 'px');
    });
  }
  L.fitCrops = fitCrops;
  // white app glyphs for the lock screen's notifications (v4)
  var APPS = {
    Phone: '<svg viewBox="0 0 16 16" width="16" height="16"><path fill="#fff" d="M3.6 6.7a8 8 0 0 0 5.7 5.7l1.4-1.4c.2-.2.5-.3.7-.2.7.3 1.5.4 2.3.4.4 0 .7.3.7.7v2.2c0 .4-.3.7-.7.7A11.5 11.5 0 0 1 2 3.1c0-.4.3-.7.7-.7h2.2c.4 0 .7.3.7.7 0 .8.1 1.6.4 2.3.1.2 0 .5-.2.7z"/></svg>',
    List: '<svg viewBox="0 0 16 16" width="16" height="16"><path fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" d="M5.5 4.5h7M5.5 8h7M5.5 11.5h7M2.8 4.5h.4M2.8 8h.4M2.8 11.5h.4"/></svg>',
    Files: '<svg viewBox="0 0 16 16" width="16" height="16"><path fill="#fff" d="M1.5 4.2c0-.8.6-1.4 1.4-1.4h3.3l1.5 1.6h5.4c.8 0 1.4.6 1.4 1.4v6.5c0 .8-.6 1.4-1.4 1.4H2.9c-.8 0-1.4-.6-1.4-1.4z"/></svg>',
    Mail: '<svg viewBox="0 0 16 16" width="16" height="16"><rect x="1.8" y="3.5" width="12.4" height="9" rx="1.6" fill="none" stroke="#fff" stroke-width="1.5"/><path d="M2.4 4.4L8 8.6l5.6-4.2" fill="none" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    Calendar: '<svg viewBox="0 0 16 16" width="16" height="16"><rect x="2" y="3" width="12" height="11" rx="1.8" fill="none" stroke="#fff" stroke-width="1.5"/><path d="M2 6.5h12M5.2 1.8v2.6M10.8 1.8v2.6" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></svg>'
  };
  // v4 walk (R7, R9): one stop per sheet row; a stop with an approved same-object pair shows it with Before / After buttons,
  // any other shows just its real screen (the plan's fallback, never a drawing). Each stop ends on its dollar figure and
  // its one short formula; the tally names the stops and ticks them off, with no figures of its own.
  // data-walk-formulas="off" on the walk (the trade pages, PLUMBING-INTEGRATE item 3): no formula under the stops. The sheet
  // already shows each one, and R9 deletes a repeat rather than hiding it, so it is never written (prerender.py copies none).
  function walkPairs(el, t, animate) {
    var list = el.querySelector('[data-f="stops"]'); if (!list) return;
    var noF = el.getAttribute('data-walk-formulas') === 'off';
    // data-walk-skip="ROW ID ..." on the walk: rows the page leaves off its walk and its tally. They stay on the sheet, and the
    // page's total line under the stops names them (property managers, 2026-10-12: the vendor bills row, for the 11,000px budget)
    var skip = (el.getAttribute('data-walk-skip') || '').split(/\s+/), rows = t.rows.filter(function (r) { return skip.indexOf(r.id) < 0; });
    // data-walk-rows="N" (the new Home, 2026-10-16): the walk shows the first N rows only. One stop has no number beside it and no
    // "Stop 1:" (a lone "1" read as a step of one), and its find line says what the figure is in each state: Lost / Won back
    var most = +el.getAttribute('data-walk-rows') || 0; if (most) rows = rows.slice(0, most);
    var one = rows.length === 1;
    // Nov 6 (Franco: no Sample on every business name and number): a stop carries no Sample tag. Its After figure, "Won back", is a
    // result, so its counting line says example in its own words ("Counted in the example shop's quote export"; "sample" until
    // Nov 7); lint R8 holds it.
    // Its alt text opens "Example" (Spanish "Ejemplo"; "Sample" until Nov 7). From 2026-10-17 to Nov 6 a stop with a dollar figure carried a tag
    // a page's own stop (li.stop[data-own="ROW ID"], written in the page) stands where that row's stop would be: the row stays on
    // the sheet and its picture leaves the walk (PLUMBING-INTEGRATE item 37, C9; the AC page walks its change-out quote in place of
    // the phone, 2026-10-12). Read once from the page's own markup, so a re-render and the prerender keep it as written.
    // Checkers' pass (2026-10-24): an own stop marked data-own-trade belongs to that sample alone (Home's printed quotes list is
    // plumbing's). Keyed by row id only, Offices, whose first row is also "quotes", walked Plumbing's quotes list as its second stop,
    // numbered 1 and titled for Dunlin Plumbing, and its stops no longer added up to its total. A trade page's own stop has no mark
    // last pass item 26 (2026-10-26): an own stop that belongs to a sample other than the page's default sits in <template
    // data-own-stops> beside the list (Home's Plumbing quotes list, now that Offices is prerendered into the list); read the same way
    if (!el._own) { el._own = {}; el._ownT = {}; var keep = function (li) { var id = li.getAttribute('data-own'); el._own[id] = li.outerHTML; el._ownT[id] = li.getAttribute('data-own-trade'); };
      $$(':scope > li[data-own]', list).forEach(keep);
      $$('template[data-own-stops]', el).forEach(function (tp) { Array.prototype.forEach.call(tp.content.children, function (li) { if (li.matches('li[data-own]')) keep(li); }); }); }
    var ownFor = function (id) { return el._own[id] && (!el._ownT[id] || el._ownT[id] === L.trade) ? el._own[id] : null; },
      ownPlace = function (id) { var m = ownFor(id) && /data-place="([^"]*)"/.exec(ownFor(id)); return m && m[1]; };
    list.innerHTML = rows.map(function (r, i) {
      if (ownFor(r.id)) return ownFor(r.id);
      var P = r.pair, n = i + 1, task = TASK[r.icon] || r.icon, place = (P && P.place) || r.place;
      var crop = (P ? P.frame : r.after.frame) === 'phone' ? ' crop-m' : '';   // R6 crop option: on a phone only the thread's part of the phone shows
      var inner = P ? pairHTML(P) : realHTML(r.after, true);
      // last pass (2026-10-26): Home's walk (data-hold-first) holds its first stop on Before on a computer, as Plumbing's own stop 1 did
      var pic = P ? '<div class="pair' + crop + '" data-g2r data-pair' + (i === 0 && el.hasAttribute('data-hold-first') ? ' data-g2r-hold' : '') + ' data-state="after" role="img" aria-label="' + esc(P.alt.after) + '" data-label-before="' + esc(P.alt.before) + '" data-label-after="' + esc(P.alt.after) + '">' + inner + '</div>'
        : '<div class="solo' + crop + '" role="img" aria-label="' + esc(altAfter(r.after)) + '">' + inner + '</div>';
      // the stop's head is its pencil-circled number beside the PLACE in the shop ("The shop phone"), with the leak's name on
      // a plain line under it: a walk goes room by room, and a calls row never becomes a heading (R1; review 2026-10-10)
      // the Before / After buttons sit under the picture they switch
      // words run, Nov 27 (D1): every stop picture carries data-nosnippet, so a search snippet never quotes a sample paper as a fact and
      // a prerender keeps it (the night's two pictures in night4 too)
      return '<li class="stop page" id="stop-' + n + '" data-usd="' + r.usd + '" data-place="' + esc(place) + '" data-task="' + task + '"' + (P ? ' data-state="after"' : '') + '>' +
        '<div class="stop-h">' + (one ? '' : '<span class="tab-n">' + n + '</span>') + '<div class="stop-t"><h3>' + (one ? '' : '<span class="sr">' + tr('Stop ', 'Paso ') + n + ': </span>') + esc(headEs(place)) + '</h3><p class="stop-leak">' + esc(r.b) + '</p></div></div>' +
        '<div class="stop-body"><div class="pic' + (P ? ' has-seg' : '') + '" data-nosnippet' + (task === 'calls' ? ' data-pic="calls"' : '') + '>' + pic +
        (P ? '<div class="seg" role="group" aria-label="' + tr('Show stop ', 'Mostrar el paso ') + n + ': ' + esc(place) + '"><button type="button" data-show="before" aria-pressed="false">' + tr('Before', 'Antes') + '</button><button type="button" data-show="after" aria-pressed="true">' + tr('After', 'Después') + '</button></div>' : '') +
        '</div>' +
        // last pass item 5 (2026-10-26): a row with noteAfter says it under the After picture and its note under Before, as Home's
        // stop 1 always did (a phone opens the walk on After, and "Nobody called back" sat under the text-back)
        '<div class="stop-notes"><p class="pencil">' + (P && r.noteAfter ? '<span class="bo">' + esc(r.note) + '</span><span class="ao">' + esc(r.noteAfter) + '</span>' : esc(r.note)) + '</p>' +
        // 2026-10-17: every stop's figure says what it is in each state, not only a one-stop walk's ("$399 a month" alone read as a price)
        // round 4 (2026-10-18): the label sits on the figure's line, "Won back $1,900 a month", as a loss reads "Losing $1,900 a month";
        // words run, Nov 27 (P1, E1): After says "Was losing $1,900 a month" (the fix stopped claiming every dollar came back), and the
        // Spanish says "Se pierden" / "Se perdían", never "Pierde" (the visitor is not the one losing it);
        // "$1,900 a month" alone in big ink under a small label read as a monthly price. It wraps only where the line can't hold both
        '<p class="find"><span class="find-l">' + (P ? '<span class="find-k"><span class="bo">' + tr('Lost', 'Se pierden') + '</span><span class="ao">' + tr('Was losing', 'Se perdían') + '</span></span>' : '<span class="find-k">' + tr('Lost', 'Se pierden') + '</span>') + ' ' +
        '<span class="find-usd money">' + money(r.usd) + ' ' + perWord(t) + UNDER_SVG + '</span></span>' + (noF ? (r.count ? '<span class="find-f">' + esc(r.count) + '</span>' : '') : '<span class="find-f">' + esc(r.fs || r.f) + '</span>') + '</p>' +
        // agency pass 2026-10-18 (rank 8): with no formula under the stops, a row's counting line (trades-src "count") says which of the
        // owner's own records the figure comes from, and names an outside rate once, so a $1,900 never reads as made up for the pitch
        // no "Fix:" line on v4 stops: the After picture shows the fix in the shop's own screen, and the line only repeated it (R9)
        '</div></div></li>'; }).join('');
    var tl = el.querySelector('[data-tally]');
    if (tl) {
      var ol = tl.querySelector('ol'); if (ol) ol.innerHTML = rows.map(function (r, i) { return '<li data-i="' + i + '"><span>' + (ownPlace(r.id) || esc((r.pair && r.pair.place) || r.place)) + '</span></li>'; }).join('');
      var sub = tl.querySelector('[data-f="tsub"]'); if (sub) sub.textContent = (t.shop + ', ' + t.short.split(', ').slice(1).join(', ')).replace(/(\d) /g, '$1\u00a0');   // 2026-10-15: no-break space after a count
    }
    initG2R(list, animate); initDraw(list); tally.bind(el, t); $$('.pair[data-pair]', list).forEach(fitPair); fitCrops(); pencil(el);
  }
  // 2026-10-17 round 3 (judges): on the trade pages (html.fit-pairs) a plain stack shows only its state's layer, so each row is as tall as
  // what it shows (a one-line "Escrito una vez" had sat in a 56px row). The frame keeps its size (R7): the table is measured in both
  // states and the shorter one gets the difference under its table's last row (--fit-pad), so nothing below it moves when the state turns
  function fitPair(p) {
    if (!root.classList.contains('fit-pairs')) return;
    var tb = p.querySelector('.win-b table'); p.classList.toggle('fit', !!tb && !!p.querySelector('.chg:not(.tr)')); if (!p.classList.contains('fit')) return;   // a window's table (a page's own paper pair keeps both layers)
    p.style.removeProperty('--fit-pad');
    var st = p.getAttribute('data-state') || 'after', h = function () { return p.getBoundingClientRect().height; };   // the whole frame: a status line's stack counts too
    p.classList.add('measuring');
    var here = h(); p.setAttribute('data-state', st === 'after' ? 'before' : 'after'); var other = h(); p.setAttribute('data-state', st); h();
    p.classList.remove('measuring');
    if (other > here + 0.5) p.style.setProperty('--fit-pad', (other - here).toFixed(2) + 'px');
    // in a spreadsheet the room under the last row reads as Excel's next empty rows: its row lines at the height of a one-line row,
    // the grey row-number column beside them (system.css paints them from these measures)
    var xl = tb.closest('.xl'); if (!xl || !(other > here + 0.5)) return;
    var rows = [].filter.call(tb.rows, function (r) { return !r.classList.contains('cl') && r.querySelector('td') && r.getClientRects().length; }), rn = tb.rows[0] && tb.rows[0].cells[0];   // a row hidden on a narrow picture has no height
    p.style.setProperty('--fit-top', (tb.getBoundingClientRect().bottom - xl.getBoundingClientRect().top).toFixed(2) + 'px');
    p.style.setProperty('--fit-rowh', Math.min.apply(null, rows.map(function (r) { return r.getBoundingClientRect().height; })).toFixed(2) + 'px');
    if (rn) p.style.setProperty('--fit-rn', rn.getBoundingClientRect().width.toFixed(2) + 'px');
  }
  function showFig(el, key, preview) {
    var box = el.querySelector('[data-f="fig"]'); if (!box || !D[key]) return;
    if (!box.children.length) box.innerHTML = ORDER.map(function (k) { return '<img data-t="' + k + '" src="' + (box.dataset.base || '') + D[k].fig + '" alt="" width="600" height="520" loading="lazy" decoding="async">'; }).join('');
    $$('img', box).forEach(function (im) { var on = im.dataset.t === key; im.classList.toggle('on', on); im.alt = on ? D[key].figAlt : ''; if (on) im.loading = 'eager'; });
    var cap = el.querySelector('[data-f="figcap"]'); if (cap) cap.textContent = D[key].figCap;
    $$('a[data-t]', el).forEach(function (a) { a.classList.toggle('pv', preview && a.dataset.t === key); });
  }

  /* ================================================================ the trade picker */
  var locked = document.body.hasAttribute('data-trade-lock');
  if (locked) root.classList.add('fit-pairs');   // round 3 (system.css): each Before / After stack fits the state it shows (fitPair)
  function setTrade(key, animate) {
    if (!D[key]) return;
    var changed = key !== L.trade; L.trade = key;
    if (animate) L.picked = true;                     // a chip, the select or arrow keys: the visitor chose
    if (L.picked) store.set('lumora.trade', key);     // carried onto the trade pages; a page's default is never stored as a choice
    $$('[data-picker]').forEach(function (p) {
      $$('.chip', p).forEach(function (c) { var on = c.dataset.t === key; c.setAttribute('aria-checked', on ? 'true' : 'false'); c.removeAttribute('aria-current'); c.tabIndex = on ? 0 : -1; });
      var sel = p.querySelector('select'); if (sel) sel.value = key;
    });
    var t = D[key];
    // digits-roll (alive build 2026-10-24): what the figures say before the pick, when a roll can follow it (the module is loading
    // or loaded); a ring still waiting on an earlier pick's roll comes back, since that row is rewritten now
    var was = animate && changed && nfLoad && !still ? rollSnap() : null;
    $$('.sheet.nf-roll').forEach(function (s) { s.classList.remove('nf-roll'); });
    rolling = !!was;
    $$('[data-bind]').forEach(function (el) { var fn = BIND[el.getAttribute('data-bind')]; if (fn) fn(el, t, animate && changed, key); });
    listeners.forEach(function (fn) { fn(key, t, animate && changed); });
    rolling = false;
    if (was) rollFigures(was);
    document.dispatchEvent(new CustomEvent('lumora:trade', { detail: { key: key, trade: t, animate: animate && changed } }));
  }
  L.setTrade = function (k) { setTrade(k, true); };
  function initPickers() {
    $$('[data-picker]').forEach(function (p) {
      var group = p.querySelector('.chips'), chips = $$('.chip', p), sel = p.querySelector('select');
      if (sel && !sel.options.length) sel.innerHTML = ORDER.map(function (k) { return '<option value="' + k + '">' + esc(D[k].name) + '</option>'; }).join('');
      if (sel) sel.addEventListener('change', function () { setTrade(sel.value, true); });
      if (!group) return;
      group.setAttribute('role', 'radiogroup');
      chips.forEach(function (c, i) {
        c.setAttribute('role', 'radio');
        c.addEventListener('click', function (e) { e.preventDefault(); setTrade(c.dataset.t, true); });
        c.addEventListener('keydown', function (e) {  // radiogroup keys: arrows move and choose, Space chooses
          var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
          if (d) { e.preventDefault(); var n = chips[(i + d + chips.length) % chips.length]; n.focus(); setTrade(n.dataset.t, true); }
          else if (e.key === ' ') { e.preventDefault(); setTrade(c.dataset.t, true); }
        });
      });
    });
    $$('[data-bind=idx]').forEach(function (el) {
      el.addEventListener('pointerover', function (e) { var a = e.target.closest('a[data-t]'); if (a && fine.matches) showFig(el, a.dataset.t, true); });
      el.addEventListener('pointerleave', function () { showFig(el, L.trade, false); });
      el.addEventListener('focusin', function (e) { var a = e.target.closest('a[data-t]'); if (a) showFig(el, a.dataset.t, true); });
      el.addEventListener('focusout', function () { showFig(el, L.trade, false); });
    });
  }

  /* ================================================================ ghost to real */
  function setG2R(g, state, held) {   // held: a step of the played fix (playFix); a plain turn ends a play in one frame
    if (!held) endFix(g);
    g.dataset.state = state;
    // 2026-10-16 (the new Home): the stop takes the state too, so its margin note and find label (.bo / .ao, system.css) turn with it
    var stop = g.closest('.stop'); if (stop) stop.setAttribute('data-state', state);
    var lab = g.getAttribute('data-label-' + state); if (lab) g.setAttribute('aria-label', lab);
    var scope = g.closest('.stop, [data-g2r-scope]') || g.parentNode;
    $$('[data-show]', scope).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.show === state ? 'true' : 'false'); });
    // job: cause and effect. The stop's money underline draws as the fix lands, not before it (it waits; see initG2R)
    // data-draw="view" (2026-10-16 repair, Home's stop 1): that mark draws when it comes into view, in Before too, as on the approved desktop
    if (state === 'after' && !held) $$('[data-draw]:not([data-draw=view])', g.closest('.stop, [data-g2r-scope]') || g).forEach(function (p) { p.removeAttribute('data-wait'); draw(p, 380); });
    if (g.hasAttribute('data-pair')) fitPair(g);   // round 3: the rows take the shown layer's height, the frame keeps its own
    pencil(g.closest('.stop, [data-g2r-scope]') || g);   // a ring in the layer just shown is fitted to it
  }
  // job: state change. History: 55% and 600ms showed the "before" for ~1.3 s; then 95% held 2.5 s, and a timed owner skim
  // on a phone (review 2026-10-10, 470px a flick) left every stop on Before the whole way: he saw only the problems.
  // Now a phone opens on After, which already carries the pencil trace of the old value (R7), and Before is the tap. A
  // computer keeps the switch on view, sooner: half in view (or filling 60% of the screen) for 0.9 s.
  var narrow = matchMedia('(max-width: 899px)');
  /* ---- the fix, played (motion run Nov 28, batch 1): a walk stop on an industry page ------------------------------------------
     The pen finds it, the pencil fixes it, in the same cell, while you watch. On a computer a stop below the fold waits on Before
     with no ring drawn (data-ph="w"). When half its picture is in view (or it fills 60% of the screen) it plays, once:
       0.0 s   r  the pen ring round the problem draws itself (system.css pen-go, the loop's own time, about 600 ms)
       2.2 s      the switch's marker slides to After (260 ms)
       2.5 s   k  the pencil strikes the old value left to right (420 ms) and the pen ring fades with it
       2.95 s  1  the screen is set: the new value inks in by the struck one (220 ms, 4px rise), a plain swap is set in that frame,
                  and what arrives (a thread's messages, a draft) rises in, 160 ms apart
       3.2 s   2  the row's green comes in (a tint layer, 220 ms) and the window's foot line is set in that frame
       3.7 s   3  the note beside the screen: the old words out in 140 ms, the new ones in over 220 ms
       4.2 s   4  "Lost" becomes "Was losing" and the figure turns pine in one frame, and the pencil underline draws (260 ms)
     Three regions, one at a time: the cell, the note, the money. data-ph on the stop and on its pair holds back what hasn't
     happened yet (system.css). A picture with nothing to strike and no ring to lift is set at 2.5 s; a long thread pushes the
     note back; a stop with one note for both states goes from the cell to the money. A stop that leaves the screen mid-play is
     After at once. The After button, a real move of the mouse over the picture and a phone's tap on After play it from 2.5 s
     (2 s in all); Before sets Before in one frame. A phone opens on After (SYSTEM 9 row 3).
     Extra version W-phone, off by default (data-w-phone on <html>, or ?w-phone): a phone's stop still opens on After, and once
     60% of its picture is in view it plays the fix from 2.5 s, once.
     Reduced motion, ?still and every page that is not an industry page keep the one-frame turn. */
  var STAGE = locked && !still, WPHONE = STAGE && (root.hasAttribute('data-w-phone') || qs.has('w-phone'));
  function phase(g, v) { var s = g.closest('.stop'); g._ph = v; [g, s].forEach(function (e) { if (!e) return; if (v) e.setAttribute('data-ph', v); else e.removeAttribute('data-ph'); }); }
  function endFix(g) {
    if (!g._ph && !g._wait) return;
    (g._pl || []).forEach(clearTimeout); g._pl = null; g._wait = 0; phase(g, ''); g.classList.remove('foot-now');
    $$('.chg.tr>.was', g).forEach(function (w) { w.style.removeProperty('transform'); w.style.removeProperty('transition'); });
    if (g2rIO) g2rIO.unobserve(g);
  }
  function playFix(g, from) {   // from 'r': the whole play, the ring first; 'k': the fix alone, from 2.5 s
    var stop = g.closest('.stop'), sc = stop || g.parentNode, T = [], at = function (ms, fn) { T.push(setTimeout(fn, ms)); };
    (g._pl || []).forEach(clearTimeout); g._pl = T; g._wait = 0;
    function fix() {
      if (g.dataset.state !== 'before') { setG2R(g, 'before', true); void g.offsetWidth; }   // W-phone: Before only while the pencil strikes it
      $$('[data-show]', sc).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.show === 'after' ? 'true' : 'false'); });
      // something to strike or a ring to lift: the pencil's beat comes first, 450 ms
      var c = $$('.chg.tr>.was, .was .pc', g).some(function (w) { return (w.classList.contains('pc') || !w.closest('.win-st')) && w.getClientRects().length; }) ? 450 : 0;
      phase(g, 'k');
      at(c, function () {
        var was = $$('.chg.tr>.was', g), r0 = was.map(function (w) { return w.getBoundingClientRect(); }), h0 = g.getBoundingClientRect().height;
        // the screen is set with its foot line (.foot-now) so the frame is measured as it will stand (fitPair); the foot line then
        // waits for the green only where waiting costs the frame no height
        g.classList.add('foot-now'); phase(g, '1'); setG2R(g, 'after', true);
        g.classList.remove('foot-now'); if (Math.abs(g.getBoundingClientRect().height - h0) > .5) g.classList.add('foot-now');
        var adds = $$('.add', g).filter(function (a) { return a.getClientRects().length; }); adds.forEach(function (a, i) { a.style.setProperty('--ai', i); });
        // a struck value that the new one moves (a spreadsheet's cell: from the middle of the cell to its first line) slides there
        was.forEach(function (w, i) { var r = w.getBoundingClientRect(), dx = r0[i].left - r.left, dy = r0[i].top - r.top; if (!r.width || (Math.abs(dx) < .5 && Math.abs(dy) < .5)) return;
          w.style.transition = 'none'; w.style.transform = 'translate(' + dx.toFixed(2) + 'px,' + dy.toFixed(2) + 'px)'; void w.offsetWidth;
          w.style.transition = 'transform 220ms cubic-bezier(.33,1,.68,1)'; w.style.transform = 'none'; });
        at(250, function () { phase(g, '2'); });
        var n = Math.max(470, adds.length ? (adds.length - 1) * 160 + 240 : 0) + 280, note = stop && stop.querySelector('.stop-notes .pencil>.ao'), m = n + (note ? 500 : 0);
        if (note) at(n, function () { phase(g, '3'); });
        at(m, function () { phase(g, '4'); $$('[data-draw]:not([data-draw=view])', sc).forEach(function (p) { p.removeAttribute('data-wait'); p.classList.add('pen-q'); draw(p, 0); }); });
        at(m + 300, function () { endFix(g); });
      });
    }
    if (from === 'r') {
      pencil(sc); var pc = g.querySelector('.pc'); sc.style.setProperty('--pen-d', ((pc && pc._penD) || 600) + 'ms');
      phase(g, 'r');
      at(2200, function () { var seg = sc.querySelector('.seg'); if (seg) seg.setAttribute('data-on', '1'); });
      at(2500, fix);
    } else fix();
  }
  var g2rIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { var g = e.target;
      if (g._stage) {
        var r = e.intersectionRatio, h = e.intersectionRect.height;
        if (g._wait) { if (e.isIntersecting && (r >= (g._wait === 'k' ? 0.6 : 0.5) || h >= innerHeight * 0.6) && !g.dataset.touched) playFix(g, g._wait); }
        else if (g._ph && (!e.isIntersecting || (r < 0.25 && h < innerHeight * 0.3))) setG2R(g, 'after');   // it left the screen mid-play: After at once
        return;
      }
      if (!e.isIntersecting || (e.intersectionRatio < 0.5 && e.intersectionRect.height < innerHeight * 0.6)) { clearTimeout(g._g2r); g._g2r = 0; return; }
      if (g._g2r) return;   // still in view, only crossed another threshold: keep the clock running, don't restart it
      g._g2r = setTimeout(function () { g2rIO.unobserve(g); if (!g.dataset.touched) setG2R(g, 'after'); }, 900); });
  }, { threshold: [0, 0.25, 0.5, 0.6, 0.75, 1] }) : null;
  /* the Before / After switch's marker (Franco 2026-10-19, design round item 5; system.css .seg-th). Every two-button .seg gets one
     ink marker holding white copies of its two words; data-on says which half it covers and follows aria-pressed, whoever sets it
     (a stop's switch, the walk's 0.9 s turn, Home's code demo). With a mouse the marker starts on the press, so it and the money it
     changes move together (craft judge: the money swapped at once and the marker got there 260ms later); a press that ends off the
     button puts it back. A touch moves it on the tap, since a touch that starts a scroll is no tap. The arrow keys move it too. A
     marker a prerender copied into the page is replaced, never doubled */
  function segs(scope) {
    $$('.seg', scope).forEach(function (seg) {
      var bs = $$(':scope > button', seg); if (seg._th || bs.length !== 2) return; seg._th = 1;
      $$(':scope > .seg-th', seg).forEach(function (x) { x.remove(); });
      var th = document.createElement('span'); th.className = 'seg-th'; th.setAttribute('aria-hidden', 'true');
      th.innerHTML = '<span class="seg-tx"><span>' + esc(bs[0].textContent.trim()) + '</span><span>' + esc(bs[1].textContent.trim()) + '</span></span>';
      seg.appendChild(th);
      var sync = function () { seg.setAttribute('data-on', bs[1].getAttribute('aria-pressed') === 'true' ? '1' : '0'); };
      sync(); seg.classList.add('th');
      new MutationObserver(sync).observe(seg, { attributes: true, subtree: true, attributeFilter: ['aria-pressed'] });
      requestAnimationFrame(function () { requestAnimationFrame(function () { seg.classList.add('go'); }); });   // no slide on the first paint
      bs.forEach(function (b, i) {
        b.addEventListener('pointerdown', function (e) {
          if (e.pointerType === 'touch' || e.button !== 0) return;
          seg.setAttribute('data-on', String(i));
          addEventListener('pointerup', function () { setTimeout(sync, 0); }, { once: true });   // after the click, or back if there was none
        });
      });
      seg.addEventListener('keydown', function (e) {
        var d = { ArrowLeft: 0, ArrowRight: 1 }[e.key]; if (d == null || e.altKey || e.ctrlKey || e.metaKey) return;
        e.preventDefault(); if (bs[d].getAttribute('aria-pressed') !== 'true') bs[d].click(); bs[d].focus();
      });
    });
  }
  function initG2R(scope, redraw) {
    segs(scope);
    $$('[data-g2r]', scope).forEach(function (g) {
      if (g.dataset.ready) return; g.dataset.ready = '1';
      var sc = g.closest('.stop, [data-g2r-scope]') || g.parentNode;
      $$('[data-show]', sc).forEach(function (b) { b.addEventListener('click', function () { g.dataset.touched = '1';
        // an industry page's stop: After plays the fix from 2.5 s (a play already past its strike runs on); Before is one frame
        if (g._stage && b.dataset.show === 'after') { if (/^[k1234]$/.test(g._ph || '')) return; if (g.dataset.state === 'before') return playFix(g, 'k'); }
        setG2R(g, b.dataset.show); }); });
      // data-g2r-hold (Home's stop 1, 2026-10-17): a computer with motion opens it on Before and keeps it there until the owner turns
      // it, as the approved desktop meant (owner judge: "Visit Tuesday. Quote Friday." turned away after 0.9 s, before anyone read it).
      // No hover turn either. Phones, reduced motion and ?still open on After, as every stop does
      var hold = g.hasAttribute('data-g2r-hold');
      // job: signifier. Hover a ghost and it comes to life, unless the owner chose "As we find it" himself: then the
      // cursor reaching the paper to read it must not undo his choice (trades-2 review, 2026-10-07)
      g.addEventListener('pointerenter', function () { if (!g._stage && fine.matches && !hold && g.dataset.state === 'before' && !g.dataset.touched) setG2R(g, 'after'); });
      // a played stop: a hand that moves over the waiting picture plays the fix from 2.5 s. A real move only: a page scrolled under
      // a resting cursor sends a move of no distance, and that must not cut short the time to read the problem
      g.addEventListener('pointermove', function (e) { if (g._stage && fine.matches && (e.movementX || e.movementY) && (g._ph === 'w' || g._ph === 'r') && !g.dataset.touched) playFix(g, 'k'); });
      if (redraw && !still) $$('.ghost', g).forEach(function (x) { x.classList.add('draw'); });
      // the still default is the fixed state; with motion allowed, figures below the fold start as found and turn real in view
      if (STAGE && g2rIO && !hold && g.hasAttribute('data-pair') && g.closest('.stop')) g._stage = 1;
      if (hold && !still && !narrow.matches) setG2R(g, 'before');
      // W-phone: the money's underline is already drawn when the stop comes into view (it must not draw by itself under the strike)
      else if (g._stage && narrow.matches) { setG2R(g, 'after'); if (WPHONE) { g._wait = 'k'; g2rIO.observe(g); $$('[data-draw]:not([data-draw=view])', sc).forEach(function (p) { p.setAttribute('data-wait', ''); p.classList.add('drawn'); }); } }
      else if (!still && g2rIO && !narrow.matches && g.getBoundingClientRect().top > innerHeight * 0.8) { setG2R(g, 'before'); if (g._stage) { g._wait = 'r'; phase(g, 'w'); } g2rIO.observe(g); $$('[data-draw]:not([data-draw=view])', g.closest('.stop, [data-g2r-scope]') || g).forEach(function (p) { p.setAttribute('data-wait', ''); }); }
      else setG2R(g, g.dataset.state || 'after');
    });
  }

  /* ================================================================ the walk tally (from scroll position, never from "passed" events) */
  var tally = {
    els: [], bind: function (walk, t) {
      if (!this.els.some(function (x) { return x.walk === walk; })) this.els.push({ walk: walk });
      this.update();
    },
    update: function () {
      this.els.forEach(function (x) {
        var t = D[L.trade], walk = x.walk, stops = $$('.stop', walk), line = innerHeight * 0.7, sum = 0, n = 0;
        stops.forEach(function (s, i) {
          var f = s.querySelector('.find'), on = !!f && f.getBoundingClientRect().top < line;   // every stop above the line counts, even after a jump
          s.classList.toggle('passed', on); if (on) { sum += +s.dataset.usd; n = i + 1; }
          var li = walk.querySelector('[data-tally] li[data-i="' + i + '"]'); if (li) li.classList.toggle('on', on);
        });
        var all = n === stops.length && n > 0;
        if (walk.getAttribute('data-walk') === 'pairs') {   // v4 (R9): progress only, no dollar figures; the walk's one total line follows the stops
          var nx = stops[Math.min(n, stops.length - 1)], lc = function (s) { return s.charAt(0).toLowerCase() + s.slice(1); };
          var pg = walk.querySelector('[data-tally] [data-f="tprog"]'), b1 = walk.querySelector('[data-f="bar-stop"]'), b2 = walk.querySelector('[data-f="bar-n"]');
          var of = tr(' of ', ' de '), st = tr(' stops', ' pasos');   // Spanish "paso": a "parada" is a bus stop (native read 2026-10-10)
          // round 4: the counts keep their words here too ("3 of 3 stops"), as keepCounts() writes them everywhere else
          if (pg) pg.textContent = keepCounts(all ? tr('Walk done, ', 'Visita terminada, ') + n + of + n + st : n ? n + of + stops.length + st : stops.length + tr(' stops on this walk', ' pasos en esta visita'));
          if (b1) b1.textContent = keepCounts(all ? tr('Walk done', 'Visita terminada') : n ? tr('Next: ', 'Sigue: ') + lc(nx ? nx.dataset.place : '') : tr('The walk, ', 'La visita, ') + stops.length + st);
          if (b2) b2.textContent = n ? keepCounts(n + of + stops.length) : '';   // Nov 6: empty before the first stop (it said Sample business until then)
          return;
        }
        var tot = walk.querySelector('[data-tally] [data-f="tot"]'), tper = walk.querySelector('[data-tally] [data-f="tper"]');
        if (tot) tot.textContent = n ? money(sum) : '';                                     // never "$0": empty until a stop counts
        if (tper) tper.textContent = n ? (t.per === 'yr' ? 'A year' : 'A month') + (all ? '' : ', so far') : 'Adds up as you scroll';
        var bs = walk.querySelector('[data-f="bar-stop"]'), bu = walk.querySelector('[data-f="bar-usd"]');
        var next = stops[Math.min(n, stops.length - 1)];
        // one line on a phone at the start, and it names the NEXT stop (the counted one can still be on screen)
        if (bs) bs.textContent = keepCounts(all ? 'Walk done, ' + n + ' of ' + n + ' stops' : n ? 'Next: ' + (next ? next.dataset.place : '') : 'The walk, ' + stops.length + ' stops');
        if (bu) bu.textContent = n ? money(sum) + ' ' + perWord(t) + (all ? '' : ' so far') : '';  // never "$0 so far"; Nov 6: empty (it said Sample business)
      });
    }
  };
  var tick = 0;
  addEventListener('scroll', function () { if (tick) return; tick = requestAnimationFrame(function () { tick = 0; tally.update(); padTally(); }); }, { passive: true });
  // 2026-10-17 round 3: while a walk's sticky tally bar is stuck under the header, the page's scroll padding takes its height too, so the
  // browser's own focus scroll (smooth, so the focus handler's one frame came too early) stops a control under the bar, not under the tally
  function padTally() { var hdr = $('.hdr'), top = hdr ? hdr.getBoundingClientRect().bottom : 0, pad = 0;
    $$('.tally').forEach(function (t) { if (!t.getClientRects().length || getComputedStyle(t).position !== 'sticky') return; var q = t.getBoundingClientRect(); if (q.height && q.top <= top + 1 && q.bottom > top) pad = Math.max(pad, q.bottom); });
    if (pad) root.style.scrollPaddingTop = Math.ceil(pad + 16) + 'px'; else root.style.removeProperty('scroll-padding-top'); }
  addEventListener('resize', function () { clearTimeout(L._rz); L._rz = setTimeout(function () { $$('.pen-ring').forEach(ring); $$('.pen-under').forEach(under); tally.update(); $$('.pair[data-pair]').forEach(fitPair); fitCrops(); pencil(document, true); $$('.pl-fold').forEach(foldH); seatBar(); }, 150); });

  /* ================================================================ the phone call bar lands between two lines (round 3, 2026-10-17)
     Franco's iPhone review, after Home's p1-final rule: the call bar's top edge lands between two lines of the first screen, never
     across a line, a figure or a button. A page opts in with data-bar-seat on its first section (Home too since Nov 24:
     its gaps were tuned at nine sizes, and between them the bar cut the caption). On load, when the fonts settle and when the width changes (never on a height change alone, so
     iPhone Safari's toolbar can't make the page jump), the block that holds the cut line moves the least it can: up into the air
     above it (12px at most, keeping 8px of that air) or down until the line clears the bar, and never so far that the page's
     first-screen musts ([data-first], the strip's figure, the headline) leave the screen. check.py BAR_JS measures every page that
     opts in, and every trade page, at 393 x 659, 375 x 667, 375 x 812 and 320 x 568 in WebKit and Chromium */
  var seatW = 0, SEAT_ATOM = '.strip, .cta-row, .lf, label, ul, ol, dl, table, figure, .pic, .clip, .facts4, .btn';
  function seatBar(force) {
    var sec = $('main > section[data-bar-seat]'), bar = $('.callbar');
    if (!sec || (!force && innerWidth === seatW)) return; seatW = innerWidth;
    $$('[data-seated]', sec).forEach(function (e) { e.style.marginTop = ''; e.removeAttribute('data-seated'); });
    if (!bar || !bar.getClientRects().length || scrollY > 0) return;
    var B = bar.getBoundingClientRect().top, hdr = $('.hdr'), floor = hdr ? hdr.getBoundingClientRect().bottom + 28 : 0, TOL = 0.5;
    // design round picks, 2026-10-19 (item 1): a line in a sheet that writes itself in ([data-fill]) counts while it is still at
    // opacity 0, since it lands in that place a moment later (the bar was seated, then "$411" wrote in under its edge)
    var shown = function (e) { var s = getComputedStyle(e); return e.getClientRects().length > 0 && s.visibility !== 'hidden' && (+s.opacity > 0 || !!e.closest('.sheet[data-fill]')); };
    // every line of words, and every box the bar must not cross; a button or a field keeps 8px from the bar (a black button on the black
    // bar read as one shape), a line or a small box 2px. y is where it starts, before that room
    var lines = function () { var out = [], tw = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT), n;
      while ((n = tw.nextNode())) { var e = n.parentElement; if (!n.nodeValue.trim() || !e || e.closest('.sr') || !shown(e)) continue;
        var r = document.createRange(); r.selectNodeContents(n); [].forEach.call(r.getClientRects(), function (q) { if (q.width > 0.5) out.push({ e: e, t: q.top, b: q.bottom, y: q.top }); }); }
      // round 4 (2026-10-18): a filter chip is a button too (What we automate at 375 x 667: the bar sat on the second row of chips with
      // their top 8px showing), so it keeps a button's 8px
      $$('.btn, .stamp, .samp, .seg, select, input:not([type=radio]):not([type=checkbox]), .wa-chip, .chip', sec).forEach(function (e) { if (!shown(e)) return;
        var q = e.getBoundingClientRect(), p = e.matches('.btn, .seg, select, input, .wa-chip, .chip') ? 6 : 0; if (q.height > 4) out.push({ e: e, t: q.top - p, b: q.bottom + p, y: q.top }); });
      if ($('.hero-eg', sec)) $$('.pen-ring', sec).forEach(function (e) { if (!shown(e)) return; var q = e.getBoundingClientRect(); out.push({ e: e, t: q.top, b: q.bottom, y: q.top }); });   // Nov 24: on Home the bar clears the ring too (hero-review-2026-11-23, item 1)
      return out; };
    var cut = function (o, s) { return o.t + s < B + TOL && o.b + s > B - TOL; };   // a line within half a pixel of the edge counts as cut
    // design round picks, 2026-10-19 (item 1): a trade page's phone opens on the sheet, so its ringed row 1 is a must too
    var mustBoxes = function () { return $$('[data-first], .hero-strip .strip-usd, h1, [data-bind=sheet][data-ring] .sh-rows > li:first-child .pen-ring', sec).filter(shown).map(function (e) {   // by the words' own boxes
      var r = document.createRange(); r.selectNodeContents(e); var q = r.getBoundingClientRect(); return q.height ? q : e.getBoundingClientRect(); }); };
    var unitOf = function (e) { var c = e, a = c.closest(SEAT_ATOM);
      while (a && sec.contains(a)) { c = a; a = a.parentElement && a.parentElement.closest(SEAT_ATOM); }   // the outermost unit that holds it
      while (c.parentElement && c.parentElement !== sec && /^inline/.test(getComputedStyle(c).display)) c = c.parentElement;
      return c; };
    for (var pass = 0; pass < 6; pass++) {   // a pass moves one chip of a cut row; What we automate's first row holds four since the Offices chip (Nov 27)
      var L = lines(), first = L.filter(function (o) { return cut(o, 0); }).sort(function (a, b) { return a.t - b.t; })[0]; if (!first) return;
      // the unit that holds the cut line, and up to two blocks before it in the same column. A push down happens at that unit alone; a
      // lift is shared by them in proportion to the air over each (each keeps 6px of it, a card with a shadow 16, and gives 16px at most), so no one gap closes
      var units = [unitOf(first.e)], x = units[0];   // a unit with nothing before it in its box takes its box's place: the button row is the first thing in its call block
      while (units.length < 3) { var pv = x.previousElementSibling; while (!pv && x.parentElement && x.parentElement !== sec) { x = x.parentElement; pv = x.previousElementSibling; }
        if (!pv) break; x = pv; if (shown(pv) && getComputedStyle(pv).position !== 'absolute' && pv.getBoundingClientRect().top < units[0].getBoundingClientRect().top) units.push(pv); }   // Nov 24: a block the grid sets under this one (Home's vision line) gives it no air
      var tops = units.map(function (c) { return c.getBoundingClientRect().top; });
      // a card with a shadow above a block counts down to its shadow's reach (12px under its edge), so a lift never sets words in it
      var cards = $$('.strip, .clip, .board, .contact-card, .sheet, .page, .card', sec).filter(function (e) { return shown(e) && getComputedStyle(e).boxShadow !== 'none'; }).map(function (e) { var q = e.getBoundingClientRect(); return { y: q.top, b: q.bottom + 12 }; });
      var caps = units.map(function (c, i) { var air = tops[i] - Math.max.apply(null, L.concat(cards).filter(function (o) { return o.y < tops[i] - 0.5; }).map(function (o) { return o.b; }).concat([floor])); return Math.max(0, Math.min(16, air - (getComputedStyle(c).boxShadow !== 'none' ? 16 : 6))); });   // a card keeps 16px, clear of its own shadow
      var room = caps.reduce(function (a, b) { return a + b; }, 0);
      var after = L.filter(function (o) { return o.y >= tops[0] - 0.5; }).sort(function (x, y) { return x.t - y.t; });
      var musts = mustBoxes().filter(function (q) { return q.top >= tops[0] - 0.5 && q.bottom <= B - TOL; });
      var moved = function (o, s) { if (s >= 0) return o.y >= tops[0] - 0.5 ? s : 0;   // how far a line moves when the units move by s
        var d = 0; for (var i = 0; i < units.length; i++) if (o.y >= tops[i] - 0.5) d += s * caps[i] / room; return d; };
      // where the bar's edge can land: 2px over or under any line (clear of a descender), or the middle of a gap of 2.5px or more
      // between two lines (a narrower one left WebKit's sub-pixel layout too little room; Home's sheet rule); the smallest move wins,
      // a lift on a tie, and a push down never sends a first-screen must under the bar
      var iv = []; after.forEach(function (o) { var l = iv[iv.length - 1]; if (l && o.t < l.b) l.b = Math.max(l.b, o.b); else iv.push({ t: o.t, b: o.b }); });
      var spots = []; iv.forEach(function (v) { spots.push(v.t - 2, v.b + 2); });
      for (var k = 0; k + 1 < iv.length; k++) if (iv[k + 1].t - iv[k].b >= 2.5) spots.push((iv[k].b + iv[k + 1].t) / 2);
      var best = null;
      spots.forEach(function (y) { var s = B - y;   // s > 0 moves the unit down, s < 0 lifts it
        if (s > 0 && musts.some(function (q) { return q.bottom + s > B - TOL; })) return;
        if (s < 0 && -s > room) return;
        if (L.some(function (o) { return cut(o, moved(o, s)); })) return;
        if (best === null || Math.abs(s) < Math.abs(best) - 0.01 || (Math.abs(Math.abs(s) - Math.abs(best)) <= 0.01 && s < 0 && best > 0)) best = s; });
      if (best === null) return;
      // each unit's margin moves it by its share, or by less where a float's clearance takes some of it (the Loss calculator's first
      // field): so it is set, measured and set again until the unit has moved that far
      (best > 0 ? [[units[0], best]] : units.map(function (c, i) { return [c, best * caps[i] / room]; })).forEach(function (cs) {
        var c = cs[0], d = cs[1]; if (Math.abs(d) < 0.25) return;
        var want = c.getBoundingClientRect().top + d, m = parseFloat(getComputedStyle(c).marginTop);
        for (var t = 0; t < 4 && Math.abs(d) > 0.25; t++) { m += d; c.style.marginTop = m.toFixed(2) + 'px'; d = want - c.getBoundingClientRect().top; }
        c.setAttribute('data-seated', ''); });
    }
  }
  L.seatBar = seatBar;

  /* ================================================================ loops: the night band (pause control, off-screen pause) */
  var loops = [];
  function Loop(el) {
    var self = this, btn = el.querySelector('.pause'), timer = 0, user = false, seen = false;
    self.el = el;
    // v4 [data-steps]: every [data-n] item (log rows and notifications) lands in its own clock order; else the v3 calls, oldest first.
    // v4 never opens on an empty frame (review 2026-10-10: a blank paper and a bare lock screen read as unfinished): each
    // play starts with the first row in, the rows still to come stay on the paper dimmed (CSS) and ink in one by one, and
    // the lock screen's big clock and date tick with the night (9:40 ... 6:38), ending on 6:41.
    var steps = el.hasAttribute('data-steps'), ITEM = steps ? '[data-n]' : '.nt', first = steps ? 0 : -1, step = first;
    var items = function () { return steps ? $$('[data-n]', el).sort(function (a, b) { return a.dataset.n - b.dataset.n; }) : $$('.nt:not(.cb)', el).reverse(); };
    // last pass item 9 (2026-10-26, Home's night band, data-loop-open): a play opens with the first notification already on the lock
    // screen, lands the other two 0.8 and 1.6 s in with the night log in step, then holds. A phone shows the newest two notifications
    // under the clock (the third is not drawn), so only the ones shown count
    var NS = steps && el.hasAttribute('data-loop-open'), inCrop = function (n) { var c = n.closest('.crop-m'), b = c && c.getBoundingClientRect(); return !!n.getClientRects().length && (!b || !b.height || n.getBoundingClientRect().bottom <= b.bottom - 12); },
      NSK = function () { var k = []; items().forEach(function (n, i) { if (n.classList.contains('lk4-nt') && inCrop(n)) k.push(i); }); k.push(items().length - 1); return k; },
      F = function () { return NS ? NSK()[0] : first; };
    if (NS) step = F();
    // ---- the night as a film (motion run 2026-11-28): the industry pages' band, [data-steps] with no [data-loop-open] ----
    // The clock is the night. A play is built from the page's own [data-n] items, so no page carries timing of its own:
    //   the first frame: the first item and the notifications stamped with its time, held 1.4 s (words before motion);
    //   then one slot for each later log row. +0 the lock screen's clock swaps (old digits out in 140 ms, the new ones in over the
    //   next 140 ms with a 4px rise), the date with it when the day changes, and the night layer over the wallpaper steps on (600 ms):
    //   one change in one place. +0.5 s the row inks on the paper (its time 150 ms, its words 140 ms later, 220 ms; system.css).
    //   +1.1 s what the row causes: a notification stamped with the row's time, or the card picked up (the row with data-cue, else
    //   data-n 2). Then the row is held 1 s plus 0.45 s for each line its words take at this width, 1.6 to 2.8 s;
    //   a notification with a time of its own takes a slot too: the clock, the notice at +0.5 s, held 1 s;
    //   the last slot is the end clock (data-end, else 6:41) with the night layer at 0, held 4.4 s;
    //   the rewind: the later rows dim and the night's notifications fade in one 300 ms change, 300 ms later the clock swaps back
    //   and the night layer returns over 600 ms. No notification is still fading under a reset clock.
    // Only opacity and transform move. Pause, reduced motion and ?still show the finished frame, as before.
    var FILM = steps && !NS, q = [], subs = [], fresh = true;
    var isRow = function (n) { return !!n.closest('.np-rows'); };
    var hm = function (s) { var m = /^(\d+):(\d\d)\s*([AP])M$/.exec(s || ''); return m ? { c: m[1] + ':' + m[2], pm: m[3] === 'P', min: (m[1] % 12 + (m[3] === 'P' ? 12 : 0)) * 60 + +m[2] } : null; };
    var lock = function () { var lk = el.querySelector('.lk4'); return { lk: lk, clk: lk && lk.querySelector('.lk4-t'), day: lk && lk.querySelector('.lk4-d') }; };
    var lines = function (li) { var s = li.querySelector('span') || li, lh = parseFloat(getComputedStyle(s).lineHeight); return lh ? Math.max(1, Math.round(s.getBoundingClientRect().height / lh)) : 1; };
    function settle() { subs.forEach(clearTimeout); subs = []; $$('.tk-out,.tk-in', el).forEach(function (e) { e.classList.remove('tk-out', 'tk-in'); }); }
    function swap(e, txt, now) {
      if (!e || txt == null || e.textContent === txt) return;
      if (now) { e.textContent = txt; return; }
      e.classList.add('tk-out');
      subs.push(setTimeout(function () { e.textContent = txt; e.classList.add('tk-in'); e.classList.remove('tk-out'); void e.offsetWidth; e.classList.remove('tk-in'); }, 140));
    }
    function clock(t, dark, now) {   // t: an item's data-t, or null for the end clock; dark: the night layer's opacity
      var K = lock(), m = hm(t);
      if (K.clk) { swap(K.clk, m ? m.c : (K.lk.dataset.end || '6:41'), now); swap(K.day, m && m.pm ? K.lk.dataset.eve : K.lk.dataset.day, now); }
      el.style.setProperty('--night', dark);
    }
    function night() {   // the page's own night: what opens it, its slots, and how dark each clock is
      var it = items(); if (!it.length) return null;
      var t0 = it[0].dataset.t, open = [it[0]], slots = [], i = 1;
      while (i < it.length && !isRow(it[i]) && it[i].dataset.t === t0) open.push(it[i++]);
      for (; i < it.length; i++) { var n = it[i], last = slots[slots.length - 1];
        if (!isRow(n) && last && last.row && last.t === n.dataset.t) last.cues.push(n); else slots.push({ n: n, row: isRow(n), t: n.dataset.t, cues: [] }); }
      // the night layer goes from .85 on the first frame to 0 at the end clock, a step a slot: half of each step is even and half follows
      // the clock's own hours, so the long dark gap takes the biggest step. Only a clock that passes midnight has a night
      // (electrical's band runs through one working day)
      var K = lock(), end = /^(\d+):(\d\d)/.exec((K.lk && K.lk.dataset.end) || '6:41'), N = slots.length + 1, mins = [], wrap = false;
      [t0].concat(slots.map(function (s) { return s.t; })).forEach(function (t, k) { var m = hm(t), v = m ? m.min : (mins[k - 1] || 0);
        if (k) while (v < mins[k - 1]) { v += 1440; wrap = true; } mins.push(v); });
      mins.push(mins[N - 1] + ((((end[1] % 12) * 60 + +end[2] - mins[N - 1]) % 720) + 720) % 720);
      var span = mins[N] - mins[0], dark = mins.map(function (m, k) { return wrap && K.clk ? +(0.85 * (1 - (k / N + (span ? (m - mins[0]) / span : k / N)) / 2)).toFixed(3) : 0; });
      // batch 1: a morning list's lines carry data-by, the data-n of the log row that produced each (the pages with no phone: the
      // list plays the phone's part). A line inks when its row is done; the lines of the row that sends the list ink as the card lifts
      return { it: it, open: open, slots: slots, dark: dark, clk: !!K.clk, card: el.querySelector('.pl-card'), by: $$('.pl-card [data-by]', el),
        cue: el.querySelector('.np-rows li[data-cue]') || el.querySelector('.np-rows li[data-n="2"]') };
    }
    function opening(M) { M.it.forEach(function (n) { n.classList.toggle('on', M.open.indexOf(n) >= 0); }); if (M.card) M.card.classList.remove('up');
      M.by.forEach(function (b) { b.classList.toggle('on', M.open.some(function (n) { return n.dataset.n === b.dataset.by; })); }); }
    function firstFrame() { var M = night(); if (!M) return; opening(M); el.classList.remove('fixed', 'rw'); clock(M.it[0].dataset.t, M.dark[0], true); }
    function lastFrame() { $$(ITEM + ',.pl-card [data-by]', el).forEach(function (n) { n.classList.add('on'); }); $$('.pl-card.up', el).forEach(function (c) { c.classList.remove('up'); }); el.classList.remove('rw'); el.classList.add('fixed'); clock(null, 0, true); }
    function cut(fn) { settle(); el.classList.add('cut'); fn(); void el.offsetWidth; el.classList.remove('cut'); }   // a frame set at once, no transition: the first frame on load
    function plan() {   // one play as [wait before it in ms, what happens]; measured when the play starts, so a rotated phone fits the next play
      var M = night(), ev = [], T = 1400, add = function (t, fn) { ev.push([t, fn]); }; if (!M) return ev;
      if (!fresh) {
        add(0, function () { el.classList.add('rw'); opening(M); });
        add(320, function () { el.classList.remove('fixed'); clock(M.it[0].dataset.t, M.dark[0]); });   // a frame after the 300 ms fade has ended
        add(920, function () { el.classList.remove('rw'); });
        T = 920 + 1400;
      }
      fresh = false;
      M.slots.forEach(function (s, k) {
        var p = M.clk ? 500 : 0, done = T + p + (s.row ? 400 : 200), cues = s.cues.slice();
        if (M.clk) add(T, function () { clock(s.t, M.dark[k + 1]); });
        add(T + p, function () { s.n.classList.add('on'); });
        var mine = s.row ? M.by.filter(function (b) { return b.dataset.by === s.n.dataset.n; }) : [], lift = s.row && s.n === M.cue && M.card;
        if (lift) cues.push(M.card); else cues = cues.concat(mine);
        cues.forEach(function (c, j) { var ct = T + p + 600 * (j + 1); add(ct, function () { c.classList.add(c === M.card ? 'up' : 'on'); if (c === M.card) mine.forEach(function (b) { b.classList.add('on'); }); }); done = ct + 200; });
        T = done + (s.row ? Math.min(2800, Math.max(1600, 1000 + 450 * lines(s.n))) : 1000);
        if (cues.indexOf(M.card) >= 0) add(T - 820, function () { M.card.classList.remove('up'); });   // set down (320 ms) half a second before the clock moves again
      });
      add(T, function () { el.classList.add('fixed'); clock(null, 0); });
      add(T + (M.clk ? 600 : 0) + 4400, function () {});   // the finished frame's hold
      ev.sort(function (a, b) { return a[0] - b[0]; });
      return ev.map(function (e, i) { return [e[0] - (i ? ev[i - 1][0] : 0), e[1]]; });
    }
    function run() {
      clearTimeout(timer); if (!running()) return;
      if (!q.length) q = plan(); if (!q.length) return;
      timer = setTimeout(function () { var e = q.shift(); e[1](); run(); }, q[0][0]);
    }
    function tick(it) {
      var lk = el.querySelector('.lk4'), clk = lk && lk.querySelector('.lk4-t'), day = lk && lk.querySelector('.lk4-d'); if (!clk) return;
      var cur = el.classList.contains('run') && !still && step < it.length ? it[Math.max(step, 0)] : null, m = cur && /^(\d+:\d\d) ([AP]M)$/.exec(cur.dataset.t || '');
      clk.textContent = m ? m[1] : (lk.dataset.end || '6:41');   // data-end: a night that ends on another clock (electrical's band: Thursday, 2:46 PM)
      if (day) day.textContent = m && m[2] === 'PM' ? lk.dataset.eve : lk.dataset.day;
    }
    function frame() {
      var it = items();
      if (still || !el.classList.contains('run')) { $$(ITEM, el).forEach(function (n) { n.classList.add('on'); }); el.classList.add('fixed'); if (steps) tick(it); return; }
      it.forEach(function (n, i) { n.classList.toggle('on', i <= step); });
      var cb = steps ? null : el.querySelector('.nt.cb'); if (cb) cb.classList.toggle('on', step >= it.length);
      el.classList.toggle('fixed', step >= it.length);
      if (steps) tick(it);
    }
    // the control: one pattern, the label swaps (no aria-pressed beside a swapping label). Nov 6 (Franco, on Home's films: the
    // 1 2 3 and Play again "feel like a video"): it loops while it is on screen, with no 3-play stop and no Play again, so the
    // control is the round Pause icon alone (system.css .pause), and keyboard focus stays on it
    function label(mode) {
      if (!btn) return;
      var vis = (ES ? { pause: 'Pausar', play: 'Reproducir' } : { pause: 'Pause', play: 'Play' })[mode], lab = btn.querySelector('.pt');
      btn.setAttribute('aria-label', (ES ? { pause: 'Pausar la animación', play: 'Reproducir la animación' } : { pause: 'Pause animation', play: 'Play animation' })[mode]);
      btn.classList.toggle('is-paused', mode !== 'pause'); if (lab) lab.textContent = vis;
    }
    function next() {                                   // job: cause and effect. The night's work lands line by line, in clock order
      clearTimeout(timer);
      var n = items().length;
      if (step >= n) step = F(); else if (NS) { var nx = NSK().filter(function (x) { return x > step; })[0]; step = nx == null ? n : nx; } else step++;
      frame();
      timer = setTimeout(next, NS ? (step < n - 1 ? 800 : 4400) : step === first ? (steps ? 1100 : 700) : step < n - 1 ? (steps ? 650 : 850) : step === n - 1 ? 1600 : 4400);   // about 10 to 13 s a play, the finished frame held 4.4 s; loops while on screen (Nov 6)
    }
    function running() { return el.classList.contains('run') && !user && seen && !document.hidden; }
    function sync() { if (FILM) return run(); clearTimeout(timer); if (running()) timer = setTimeout(next, NS ? 800 : 600); }
    self.reset = function () { if (FILM && !still) { q = []; fresh = !user; cut(user ? lastFrame : firstFrame); return sync(); } step = F(); frame(); sync(); };
    if (still) { if (btn) btn.hidden = true; frame(); return; }
    el.classList.add('run'); if (FILM) cut(firstFrame); else frame();
    if (btn) btn.addEventListener('click', function () {
      user = !user; label(user ? 'play' : 'pause');
      // paused, the night shows finished, every row at full strength, as reduced motion does (phone-access review 2026-10-10: a
      // pause froze 4 of 7 log rows dimmed); Play starts a fresh play from the first row
      if (FILM) { if (user) { clearTimeout(timer); q = []; settle(); lastFrame(); } return sync(); }   // Play: the rewind, then a fresh play
      if (user && steps) { step = items().length; frame(); }
      sync();
    });
    label('pause');
    document.addEventListener('visibilitychange', sync);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; sync(); }, { threshold: 0.25 }).observe(el);
  }

  /* ================================================================ What we automate's picture reads itself (industry pages) */
  // job: cause and effect, once. The paperwork's marked fields lift off the document and land in the row (trade-page.css holds the
  // layers and the clock; this says when, measures, and writes each beat's time). One choreography for every trade, read from the
  // page's own still: the marks outside the sheet in reading order, 1.2 s apart; a mark whose words (or the same name turned round,
  // or the same figures written another way) are in the new row flies there, one that is only used to work something out is laid
  // and stays. 0.3 s after the last landing the values the program works out are set in place and the row takes its tint. The
  // search window (water damage and mold) types its claim number and lands its three groups of results instead. It starts when the
  // whole picture is between the header and the call bar and the page has been still for 350 ms (DIRECTION 2.5); a reader who
  // scrolls past first gets the finished frame. Reduced motion, ?still, no JS, print and under 900px keep today's still.
  // Extra version (switch: data-auto-loop on the figure, or ?auto-loop): it holds its end 3 s and plays again while in view, with
  // the house Pause, and waits while a night loop is on screen
  function initAutoPic() {
    var fig = $('#automate .pl-auto-pic'); if (!fig) return;
    if (qs.has('auto-loop')) fig.setAttribute('data-auto-loop', '');
    var wide = matchMedia('(min-width:900px)'), loop = fig.hasAttribute('data-auto-loop');
    if (still || !('IntersectionObserver' in window) || !wide.matches) return;
    var mode = 'idle', made = [], wait = 0, hold = 0, paused = false, btn = null;
    var norm = function (s) { return (s || '').replace(/\s+/g, ' ').trim(); }, digits = function (s) { return (s || '').replace(/\D/g, ''); };
    var hdrB = function () { var h = $('.hdr'); return h ? Math.max(0, h.getBoundingClientRect().bottom) : 0; };
    var barT = function () { var b = $('.callbar'); return b && b.getClientRects().length && b.offsetHeight ? b.getBoundingClientRect().top : innerHeight; };
    function rel(el) { var r = el.getBoundingClientRect(), f = fig.getBoundingClientRect(); return { x: r.left - f.left, y: r.top - f.top, w: r.width, h: r.height }; }
    function px(n) { return Math.round(n * 100) / 100 + 'px'; }
    function cellFor(m, cells) {                     // the cell a mark's words go to, or none when they are only read
      var t = norm(m.textContent), w = t.split(' '), turned = w.length === 2 ? w[1] + ', ' + w[0] : null, d = digits(t);
      var by = function (f) { var c = cells.filter(f); return c.length === 1 ? c[0] : null; };
      return by(function (c) { return norm(c.textContent) === t; }) || (turned && by(function (c) { return norm(c.textContent) === turned; })) ||
        (d && by(function (c) { return digits(c.textContent) === d; })) || null;
    }
    function track(el) { made.push(el); return el; }
    function finish() {                              // hand the frame back to the still: the markup as it was, nothing left over
      clearTimeout(wait);
      fig.classList.remove('ap-wait', 'ap-go', 'hl-wait', 'hl-go');
      fig.style.removeProperty('--ap-set'); fig.style.removeProperty('--ap-late'); fig.style.removeProperty('--ap-end'); fig.style.removeProperty('--ap-type');
      $$('.ap-v', fig).forEach(function (s) { var p = s.parentNode; while (s.firstChild) p.insertBefore(s.firstChild, s); p.removeChild(s); });
      $$('mark.hl', fig).forEach(function (m) { m.classList.remove('hl', 'hl-ml'); m.style.removeProperty('--hl-at'); });
      $$('.ap-late,.ap-grp,.ap-ml-host', fig).forEach(function (e) { e.classList.remove('ap-late', 'ap-grp', 'ap-ml-host'); e.style.removeProperty('--at'); });
      $$('[data-ap-n]', fig).forEach(function (e) { e.removeAttribute('data-ap-n'); });
      var ty = $('.ap-typed', fig); if (ty) { ty.classList.remove('ap-typed'); ty.style.removeProperty('--ap-w'); }
      made.forEach(function (e) { if (e.parentNode) e.parentNode.removeChild(e); }); made = [];
      var was = mode; mode = 'done';
      if (loop && was === 'play' && !paused) { clearTimeout(hold); hold = setTimeout(again, 3000); }
    }
    function again() { if (mode !== 'done' || paused) return; arm(); check(); }
    function arm() {                                 // the first frame: the document with no yellow, the row empty and its number grey
      mode = 'armed';
      var row = $('tr.on', fig);
      if (row) $$('td', row).forEach(function (td, i) {
        if (i === 0 && $('.xl', fig)) { td.setAttribute('data-ap-n', norm(td.textContent)); return; }
        var s = document.createElement('span'); s.className = 'ap-v'; while (td.firstChild) s.appendChild(td.firstChild); td.appendChild(s);
      });
      var st = $('.win-st', fig); if (st) st.classList.add('ap-late');
      var q = $('.wt-q span', fig);
      if (q) {
        q.classList.add('ap-typed'); q.style.setProperty('--ap-w', px(q.offsetWidth + 2));
        var cv = track(document.createElement('i')); cv.className = 'ap-cover'; cv.setAttribute('aria-hidden', 'true'); q.appendChild(cv);
        var em = $('.wt-q em', fig); if (em) { var e2 = document.createElement('span'); e2.className = 'ap-v'; while (em.firstChild) e2.appendChild(em.firstChild); em.appendChild(e2); }
        $$('.wt-g, .wt-res', fig).forEach(function (g) { g.classList.add('ap-grp'); });
      }
      $$('mark', fig).filter(function (m) { return !m.closest('table'); }).forEach(function (m) { m.classList.add('hl'); });
      fig.classList.add('ap-wait', 'hl-wait');
    }
    function play() {                                // measure, write each beat's time, go
      mode = 'play';
      var fx = track(document.createElement('div')); fx.className = 'ap-fx'; fx.setAttribute('aria-hidden', 'true'); fig.appendChild(fx);
      var end = 0, q = $('.ap-typed', fig);
      if (q) {                                       // the search: the claim number types in (0.5 s), then Mail, Files, Estimate and calendar 0.5 s apart
        fig.style.setProperty('--ap-type', '0ms');
        $$('.wt-g', fig).forEach(function (g, i) {
          var at = 700 + i * 500 + 'ms'; g.style.setProperty('--at', at);
          var ul = g.nextElementSibling; if (ul && ul.classList.contains('wt-res')) ul.style.setProperty('--at', at);
          end = 700 + i * 500 + 240;
        });
        var res = $('.wt-q em .ap-v', fig); if (res) res.style.setProperty('--at', end - 240 + 'ms');
      } else {
        var row = $('tr.on', fig), cells = row ? $$('td', row).filter(function (td) { return $('.ap-v', td) && td.getClientRects().length; }) : [];
        var marks = $$('mark.hl', fig), last = 0;
        marks.forEach(function (m, i) {
          var t = i * 1200, rs = m.getClientRects();
          if (rs.length > 1) {                       // over two lines: one layer a line, laid one after the other
            var host = m.closest('.ap-page, .ticket') || m.parentNode, hb = host.getBoundingClientRect();
            host.classList.add('ap-ml-host'); m.classList.add('hl-ml');
            [].forEach.call(rs, function (r, k) {
              var ln = track(document.createElement('i')); ln.className = 'hl-line';
              ln.style.cssText = 'left:' + px(r.left - hb.left - host.clientLeft) + ';top:' + px(r.top - hb.top - host.clientTop) + ';width:' + px(r.width) + ';height:' + px(r.height) + ';--hl-at:' + (t + k * 220) + 'ms';
              host.insertBefore(ln, host.firstChild);
            });
            last = Math.max(last, t + rs.length * 220);
          } else { m.style.setProperty('--hl-at', t + 'ms'); last = Math.max(last, t + 220); }
          var c = cellFor(m, cells); if (!c) return;
          var v = $('.ap-v', c), a = t + 350, mb = rel(m), cs = getComputedStyle(m), vb = rel(v), vs = getComputedStyle(v);
          var s = parseFloat(vs.fontSize) / parseFloat(cs.fontSize), pad = parseFloat(cs.paddingLeft) || 0;
          var dx = vb.x - mb.x - pad * s, dy = vb.y + vb.h / 2 - (mb.y + mb.h * s / 2);
          [['ap-flysh', ''], ['ap-fly', m.textContent]].forEach(function (k) {
            var e = track(document.createElement('span')); e.className = k[0]; e.textContent = k[1];
            e.style.cssText = 'left:' + px(mb.x) + ';top:' + px(mb.y) + ';width:' + px(mb.w) + ';height:' + px(mb.h) + ';--a:' + a + 'ms;--dx:' + px(dx) + ';--dy:' + px(dy) + ';--s:' + s.toFixed(4) +
              ';font:' + cs.fontWeight + ' ' + cs.fontSize + '/' + px(mb.h) + ' ' + cs.fontFamily;
            fx.appendChild(e);
          });
          v.style.setProperty('--at', a + 640 + 'ms');   // it lands: the copy goes, the cell keeps the words in its own wording
          last = Math.max(last, a + 640);
        });
        var set = last + 300; fig.style.setProperty('--ap-set', set + 'ms'); end = set + 220;
        if ($('.ap-late', fig)) { fig.style.setProperty('--ap-late', end + 80 + 'ms'); end += 80 + 220; }
      }
      fig.style.setProperty('--ap-end', end + 'ms');
      void fig.offsetWidth;
      fig.classList.add('ap-go', 'hl-go');
    }
    function nightOn() {                             // the page's own loop on screen takes the turn (the extra version waits for it)
      return loop && $$('[data-loop]').some(function (l) { var r = l.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; });
    }
    function check() {
      if (!wide.matches) { if (mode !== 'idle' && mode !== 'done') finish(); return; }
      var r = fig.getBoundingClientRect();
      if (mode === 'armed') {
        if (r.top >= hdrB() - 1 && r.bottom <= barT() + 1) { if (nightOn()) { wait = setTimeout(check, 1000); return; } play(); }
        else if (r.bottom < hdrB() && !loop) finish();   // scrolled by without stopping: the finished frame, at once
      } else if (mode === 'play' && (r.bottom < 0 || r.top > innerHeight)) finish();
    }
    function settle() { clearTimeout(wait); wait = setTimeout(check, 350); }
    fig.addEventListener('animationend', function (e) { if (e.target === fig && e.animationName === 'apEnd') finish(); });
    if (loop) {                                      // the house Pause, as the night loop's (one pattern, the label swaps)
      var ctl = document.createElement('div'); ctl.className = 'ap-ctl';
      ctl.innerHTML = '<button type="button" class="pause"><span class="pi" aria-hidden="true"></span><span class="pt"></span></button>';
      fig.appendChild(ctl); btn = ctl.firstChild;
      var label = function () {
        var k = paused ? 'play' : 'pause';
        btn.setAttribute('aria-label', (ES ? { pause: 'Pausar la animación', play: 'Reproducir la animación' } : { pause: 'Pause animation', play: 'Play animation' })[k]);
        btn.classList.toggle('is-paused', paused); btn.querySelector('.pt').textContent = (ES ? { pause: 'Pausar', play: 'Reproducir' } : { pause: 'Pause', play: 'Play' })[k];
      };
      btn.addEventListener('click', function () {
        paused = !paused; clearTimeout(hold); label();
        if (paused) { if (mode !== 'done') finish(); }   // paused: the finished frame, as reduced motion shows it
        else { mode = 'done'; again(); }
      });
      label();
    }
    // armed only while it is still ahead: a reload that lands past it keeps the still
    if (fig.getBoundingClientRect().bottom < hdrB() && !loop) { mode = 'done'; return; }
    arm();
    addEventListener('scroll', settle, { passive: true }); addEventListener('resize', settle);
    wide.addEventListener && wide.addEventListener('change', check);
    settle();
  }

  /* ================================================================ the leak check (only his own input moves the figure) */
  function initLeak(form) {
    // 2026-10-15: a comma with one or two digits after it is a decimal comma ("1,5" is 1.5, never 15); other commas group thousands
    var num = function (v) { v = String(v).replace(/[$%\s]/g, '').replace(/^(\d*),(\d{1,2})$/, '$1.$2').replace(/,/g, ''); return v === '' ? NaN : +v; };
    var g = function (n) { return form.querySelector('[name="' + n + '"]'); };
    var scope = form.closest('[data-leak-scope], section') || document;
    var out = function (k) { return form.querySelector('[data-f="' + k + '"]') || scope.querySelector('[data-f="' + k + '"]') || document.createElement('span'); };
    var last = null;
    function calc(animate) {
      var rang = num(g('rang').value), back = num(g('back').value), book = num(g('book').value), profit = num(g('profit').value), err = '';
      if ([rang, back, book, profit].some(function (x) { return isNaN(x) || x < 0; })) err = 'Use a number of 0 or more in each box.';
      else if (back > rang) err = 'Calls you call back cannot be more than the calls that rang out.';
      else if (book > 100) err = 'Use a share from 0 to 100.';
      out('err').textContent = err;
      if (err) { out('math').textContent = 'Put a number in each box to see your estimate.'; return; }
      var notBack = rang - back, month = notBack * 52 / 12, jobs = month * book / 100, usd = Math.round(jobs * profit / 10) * 10;
      out('math').textContent = notBack + ' call' + (notBack === 1 ? '' : 's') + ' a week nobody returned × 52 ÷ 12 = ' + month.toFixed(1) + ' a month. × ' + book + '% = ' + jobs.toFixed(1) + ' jobs. × ' + money(profit) + ' = ' + money(usd) + ' a month.';
      var dots = out('dots');
      if (dots) {
        var n = Math.min(Math.round(month), 60), full = Math.floor(jobs), part = jobs - full, h = '';
        for (var i = 0; i < n; i++) { var c = i < full ? 'dot job' : (i === full && part > 0.05 ? 'dot part' : 'dot'); h += '<span class="' + c + '"' + (c === 'dot part' ? ' style="--p:' + Math.round(part * 100) + '%"' : '') + '></span>'; }
        dots.innerHTML = h; dots.setAttribute('aria-label', month.toFixed(1) + ' calls a month nobody returned; about ' + jobs.toFixed(1) + ' of them would have booked.');
      }
      var el = out('usd'); rollTo(el, animate ? last : null, usd, money); last = usd;
      if (animate && !still && el) { el.classList.remove('roll'); void el.offsetWidth; el.classList.add('roll'); }
    }
    $$('[data-step]', form).forEach(function (b) { b.addEventListener('click', function () { var i = g(b.dataset.for), v = num(i.value); i.value = Math.max(0, (isNaN(v) ? 0 : v) + +b.dataset.step); calc(true); }); });
    var t; $$('input', form).forEach(function (i) { i.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { calc(true); }, 250); }); });
    form.addEventListener('submit', function (e) { e.preventDefault(); calc(true); });
    calc(false);
  }

  /* ================================================================ tabs ("Pick your tool") */
  function initTabs(box) {
    var tabs = $$('[role=tab]', box);
    function sel(tab, focus) {
      tabs.forEach(function (t) { var on = t === tab; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1;
        var p = document.getElementById(t.getAttribute('aria-controls')); if (p) p.hidden = !on; });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { sel(t); });
      t.addEventListener('keydown', function (e) { var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); sel(tabs[(i + d + tabs.length) % tabs.length], true); } });
    });
    sel(tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabs[0]);
  }

  /* ================================================================ reveals and pen draws on view */
  var seeIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (!e.isIntersecting) return; var t = e.target; seeIO.unobserve(t);
      if (t.classList.contains('rv')) t.classList.add('in');
      if (t.hasAttribute('data-draw')) draw(t, 0);
      if (t.classList.contains('plan')) t.classList.add('drawn');
      if (t.classList.contains('pen-ring')) { ring(t); draw(t, 120); }
    });
  }, { threshold: 0.2 }) : null;
  function initDraw(scope) {
    penFit(scope);                       // batch 4: the underlines in real pixels, the arrow's switch, pressure for every pen-go stroke
    $$('.rv, [data-draw], .plan', scope).forEach(function (el) {
      if (still || !seeIO) { el.classList.add('in', 'drawn'); return; }
      if (el.classList.contains('pc') && el.hasAttribute('data-draw')) return;   // a paper's pen loop: penOnce starts it
      if (!el.hasAttribute('data-wait')) seeIO.observe(el);       // data-wait: a ghost-to-real fix draws it instead
    });
    // stagger siblings that reveal together: 50ms apart, at most 6
    $$('.rv', scope).forEach(function (el) { var sib = $$(':scope > .rv', el.parentNode); var i = sib.indexOf(el); if (i > 0 && !el.style.getPropertyValue('--i')) el.style.setProperty('--i', Math.min(i, 5)); });
  }

  /* ================================================================ header menu */
  function initMenu() {
    var b = $('.menu-b'), nav = $('#nav'); if (!b || !nav) return;
    // 2026-10-16 repair: #nav comes before the button in the header, so Tab from Close skipped every link and landed on the
    // hero's button, hidden behind the open sheet. Now Tab from the button goes to the first link and Shift+Tab from the first link
    // comes back (the header's language link closes the loop), and the page behind is inert until the menu closes. Nov 24 (reviewers): the
    // call bar is not part of the page behind. It stays in view under the phone menu, which has no Contact link, and a tap on it fell
    // through to the nav; it calls now, and Tab goes calculator button, Call, Text, language. check.py's MENU_JS holds it on every page
    var open = function () { return nav.classList.contains('open'); };
    var set = function (o) { nav.classList.toggle('open', o); b.setAttribute('aria-expanded', o ? 'true' : 'false'); $('.menu-w', b).textContent = o ? tr('Close', 'Cerrar') : tr('Menu', 'Menú');   // Nov 24: the word beside the three lines; only the word changes
      $$('body > main, body > .foot').forEach(function (el) { el.inert = o; }); };
    b.addEventListener('click', function () { set(!open()); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    b.addEventListener('keydown', function (e) { var a = $('a', nav); if (e.key === 'Tab' && !e.shiftKey && open() && a) { e.preventDefault(); a.focus(); } });
    nav.addEventListener('keydown', function (e) { if (e.key === 'Tab' && e.shiftKey && open() && e.target === $('a', nav)) { e.preventDefault(); b.focus(); } });
    var bar = $$('body > .callbar a'), calc = $('.nav-calc', nav), lang = $('.hdr-in > .lang') || b;   // the bar's place in the Tab loop: after the calculator button, before the language
    if (bar.length && calc) [[calc, bar[0], 0], [bar[0], calc, 1], [bar[bar.length - 1], lang, 0], [lang, bar[bar.length - 1], 1]].forEach(function (m) {
      m[0].addEventListener('keydown', function (e) { if (e.key === 'Tab' && e.shiftKey === !!m[2] && open() && bar[0].getClientRects().length) { e.preventDefault(); m[1].focus(); } }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open()) { set(false); b.focus(); } });
    document.addEventListener('click', function (e) { if (open() && !e.target.closest('.hdr')) set(false); });   // a tap on the page under a dropdown (Spanish, 900 to 959px) closes it
    addEventListener('resize', function () { if (open() && !b.getClientRects().length) set(false); });   // the window grew past the Menu button: never leave the page inert
  }

  // test hook (E10): put every Before / After picture in one state, as if the visitor had pressed the button, so check.py can
  // lint and measure both states (the in-view trigger alone would leave most of them on one)
  L.showStops = function (state) { $$('[data-g2r]').forEach(function (g) { g.dataset.touched = '1'; setG2R(g, state); }); };

  /* ================================================================ v4 rules (redesign plan R1, R2, R4, R5, R7, R8, R9, R11, R13, R14)
     Only on pages that opt in with body[data-rules=v4]; the v3 pages were built before these rules. check.py runs lint() at
     390 and 1440 and, on Home, for every trade in both stop states. The page budgets (R9) bind the page's default view; for
     the other trades they warn, since those trades' pictures wait on their own owner read (Home 1.5). */
  function lintV4(E, W, vis, text) {
    var shown = function (s, r) { return $$(s, r).filter(vis); }, def = L.trade === (document.body.dataset.trade || 'plumbing'), B = def ? E : W;
    var STAMP_WORDS = /^\s*(?:(?:an?\s+)?(?:sample|example)(?:\s+(?:data|business|only|figures?|numbers?|page|shop))?|(?:datos|negocio|cifras|caso)\s+de\s+ejemplo|(?:un\s+)?ejemplo|muestra)\s*[:.]?\s*$/i;   // R8's stamp in words (Nov 7)
    var texts = function (fn) { var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { var nd = w.currentNode, pe = nd.parentElement;
      if (pe && nd.nodeValue.trim() && !pe.closest('.sr,script,style') && vis(pe)) fn(nd.nodeValue, pe); } };
    // R1: back office leads; calls are one row per list, one call per stack, one calls picture per page, never a heading
    var tasks = {}; shown('[data-task]').forEach(function (x) { tasks[x.dataset.task] = 1; });
    if (Object.keys(tasks).length < 6) E.push('R1: ' + Object.keys(tasks).length + ' kinds of task in view (6 at least).');
    $$('ul,ol,.lk4-nts').forEach(function (l) { var c = $$(':scope > [data-task="calls"]', l).filter(vis).length; if (c > 1) E.push('R1: a list or stack with ' + c + ' calls.'); });
    // motion restore, 2026-10-18: Home's hero strip shows the walk's three problems at a glance and the walk fixes each one, so the
    // strip's cropped phone previews stop 3, as its quotes slice previews stop 1; it counts only on a page whose walk has no calls stop
    var cs = !!document.querySelector('.stop [data-pic="calls"]'), cp = shown('[data-pic="calls"]').filter(function (x) { return !(cs && x.closest('.recog')); }).length;
    if (cp > 1) E.push('R1: ' + cp + ' calls pictures (one per page).');
    shown('h1,h2,h3').forEach(function (h) { if (/missed call|voicemail|text ?back|rang out|ring out|calls after hours|after-hours call|calls that ring|llamadas? perdidas?|buz[oó]n de voz|mensaje de voz|fuera de horario/i.test(h.innerText)) E.push('R1: call words in a heading: ' + h.innerText.slice(0, 50)); });
    // R4: nothing incoming stamped 11 p.m. to 5 a.m.; a text-back is a green SMS bubble (Spanish pages write "11:48 p. m.")
    shown('.lk4-nt, [data-task="calls"], .bub.in').forEach(function (x) { if (/\b(11:\d\d\s?(?:PM\b|p\.\s?m\.)|12:\d\d\s?(?:AM\b|a\.\s?m\.)|[1-4]:\d\d\s?(?:AM\b|a\.\s?m\.))/i.test(x.innerText)) E.push('R4: something incoming between 11 p.m. and 5 a.m.: ' + x.innerText.slice(0, 50)); });
    $$('.thread .sys').forEach(function (s) { var b = s.nextElementSibling; if (/^(Missed call|Llamada perdida)/.test(s.textContent) && b && b.classList.contains('out') && !b.classList.contains('sms')) E.push('R4: a text-back in a blue bubble.'); });
    // R2: What we automate, second, at least 6 rows; on Home third since the alive build (2026-10-24, Franco's Oct 23 yes to Oct 19
    // idea 15: the walk comes right under the promise), still before How it works. This code counts rows, not the place; check.py
    // home_src_problems holds Home's section order. A link to the full list before that page is live is golive.py's push gate
    // (full_list_problems): the browser can't know what is live (moved there when /what-we-automate/ was readied, 2026-10-11)
    var auto = document.getElementById('automate'); if (!auto || shown('[data-task]', auto).length < 6) E.push('R2: What we automate is missing or has under 6 rows.');
    // R5: the night band's headline has no call word, and its lock screen clock never hides
    shown('[data-ground=night] h2').forEach(function (h) { if (/\bcalls?\b|voicemail|missed|\bring|llamad|buz[oó]n|perdid/i.test(h.innerText)) E.push('R5: a call word in the night band headline.'); });
    $$('.lk4').forEach(function (k) { var c = k.querySelector('.lk4-t'); if (!c || !vis(c) || +getComputedStyle(c).opacity < 0.9) E.push('R5: the lock screen clock is hidden.'); });
    // R7: one label pair, Before / After; every pair keeps a pencil trace
    if (/as we find it|with the fix/i.test(text)) E.push('R7: an old Before / After label ("As we find it" or "With the fix").');
    shown('button').forEach(function (b) { if (/^\s*(fixed|arreglado)\s*$/i.test(b.innerText)) E.push('R7: a "Fixed" switch.'); });
    $$('[data-pair]').forEach(function (p) { if (!p.querySelector('.chg.tr, .pc')) E.push('R7: a Before / After picture with no pencil trace.'); });
    // R8: no drawings, straight papers, no Sample stamp, a result says example in its own words, slots in one of the 3 shapes
    if (shown('.ghost').length) E.push('R8: an ink ghost drawing.');
    if ($$('img').some(function (i) { return /\/figs\//.test(i.getAttribute('src') || ''); })) E.push('R8: a trade drawing.');
    // papers sit straight too (PLUMBING-INTEGRATE item 42; system.css straightens .ticket and .doc.tilt-* on v4 pages): a move is fine, a turn is not
    shown('.ticket,.doc').forEach(function (d) { var tf = getComputedStyle(d).transform; if (tf && tf !== 'none' && !/^matrix\(1, 0, 0, 1,/.test(tf)) E.push('R8: a tilted paper (' + d.className + ').'); });
    // Nov 6 (Franco: "we shouldn't have every business name and number marked"; lead decision D): no Sample / Ejemplo stamp on any
    // picture. One footer line says the examples are made up (check.py example_note_problems holds it on every page). From
    // 2026-10-17 to Nov 6 this rule asked for exactly one Sample label a picture. A stamp is a .stamp or .samp, or any shown element
    // whose whole text is the word; the Loss calculator's own tags (data-ex, its bar's data-o="barl") mark the example numbers in
    // the boxes he is meant to overwrite, a state of the form, so they stay
    $$('.stamp,.samp').filter(vis).forEach(function (s) { E.push('R8: a Sample stamp is back (' + s.className + ': "' + s.textContent.trim() + '").'); });
    // Nov 7 (Franco, note 1, on the words left after the stamps): no "Our sample shop," on a heading, no "a sample job" on a finding,
    // no "From the sample sheet for" on a list. Alt text (not shown) may still say it; a result's own note says example. Nov 7,
    // reviewers: the rule let through most of the wordings this pass took out ("At a sample 2-truck plumbing shop", "A sample
    // supplier bill", "Our sample property manager", "En un contrato de estudiante de ejemplo", "Una factura de proveedor de
    // ejemplo"), so "a / the / our sample" before any word fails now, but for the sample sheet, its numbers and a rate, fee or
    // figure, and in Spanish "un / una X de Y de ejemplo" fails as "Nuestro X de ejemplo" did
    // Nov 7, second review: the copy says example now, so the mark's likeliest way back is in that word, which passed: "Our example
    // shop, Dunlin Plumbing, loses", "Example shop: Dunlin Plumbing", "Sample: Dunlin Plumbing", "Dunlin Plumbing (sample)", "(ejemplo)"
    // and "The businesses and numbers here are samples." fail now; "the example shop" in a result's own line stays (its FTC note)
    // Nov 24 (hero-review-2026-11-23, item 1; Franco: "implement Home's first screen"): the phone caption over Home's clipboard opens
    // "Example:", the one line that tells a stranger what the sheet is before he reaches it (.hero-eg); everywhere else the word fails
    // words run, Nov 27 (P1): the trade walk headings open "Example:" (.walk-h) and the Industries tiles say "From the example sheet
    // for" / "De la hoja de ejemplo de" (.ix-leak)
    // and "our example sheet" / "nuestra hoja de ejemplo" names the sheet, not a business, as "the sample sheet" always could (P10's
    // "we also walk" line on Industries and What we automate)
    texts(function (v, pe) { var m = /\bour\s+example\b(?!\s+sheets?\b)|^\s*(?:an?\s+)?(?:samples?|examples?|ejemplos?|muestras?)(?:\s+[^\s:]+)?\s*:|\((?:samples?|examples?|ejemplos?|muestras?)\)|\b(?:are|is)\s+(?:all\s+)?(?:samples|examples)\b|\bson\s+(?:todos\s+)?(?:muestras|ejemplos)\b|\b(?:our|the|a|an)\s+sample\s+(?!sheets?\b|numbers?\b|(?:win\s+)?rates?\b|(?:yearly\s+)?fee\b|figures?\b|data\b|\$)\S+|\b(?:our|the|a|an)\s+sample\s*$|, a sample[.,]|\bsample sheet for\b|\bsample business\b|\bNuestr[oa]s?\s+(?!hojas?\s)\S+\s+de\s+ejemplo\b|\bUn ejemplo(?::|\s+con\b)|\bhoja de ejemplo de\b|\b(?:un|una)\s+\S+\s+de\s+\S+(?:\s+\S+)?\s+de\s+ejemplo\b|\bnegocio de ejemplo, hoy\b/i.exec(v);
      if (m && !pe.closest('.hero-eg, .walk-h, .ix-leak')) E.push('R8: "' + m[0].trim() + '" marks a business or a job as a sample in shown words (' + (pe.className || pe.tagName.toLowerCase()) + '); the footer says the examples are made up.'); });
    // a stamp in words: any shown element whose whole text is the word, in either language and with or without a second word or a
    // colon ("Sample", "Example", "EXAMPLE", "Sample data", "Ejemplo:", "Datos de ejemplo"; Nov 7, reviewers: an "Example" badge was the
    // likeliest way one comes back, and only the bare Sample / Ejemplo failed), the calculator's own tags aside
    texts(function (v, pe) { if (STAMP_WORDS.test(v) && !pe.closest('[data-ex], [data-o="barl"], .stamp, .samp')) E.push('R8: a visible "' + v.trim() + '" label (' + (pe.className || pe.tagName.toLowerCase()) + ').'); });
    // the law's one exception (FTC 16 CFR 255.2(c), the .com disclosures guide: the note sits with the claim, a footer can't qualify
    // it): a result someone got from the work (Won back, Time back, Recupera, se ahorra) says example (ejemplo) in the words of its
    // own picture, stop or walk end, shown with it
    var RES = /\b(?:Won back|Was losing|Time back|fixes won back)\b|\bRecupera\b|\bSe perdían\b|\barreglos recuperaron\b|\bLo que recupera\b|\bse ahorran?\b|\bWhat the fix did\b|\bLo que logró el arreglo\b/;
    // Nov 6, benchmark pass: the word is body size (12px or more) and shares one screen with the figure (How it works' full sheet
    // had "example" on its business line 1,264px above its time back at 393 wide, so its time line says it now). The word is
    // example, for the shop or for a rate ("1 in 2 is an example rate", "una tasa de ejemplo"); until Nov 7 "sample" counted too,
    // and the pages mixed both (reviewers, Nov 7)
    var EXW = /\bexample\b|\bejemplo\b/i;
    texts(function (v, pe) { if (!RES.test(v)) return; var c = pe.closest('.pic, .stop, .walk-end, .sheet, figure, .report') || (pe.closest('.walk-won') && pe.closest('section')) || pe, near = null, far = null;
      var w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT), r = pe.getBoundingClientRect();
      while (w.nextNode()) { var xe = w.currentNode.parentElement; if (!xe || !EXW.test(w.currentNode.nodeValue) || xe.closest('.sr') || !vis(xe)) continue;
        var xr = xe.getBoundingClientRect(), span = Math.max(r.bottom, xr.bottom) - Math.min(r.top, xr.top);
        if (parseFloat(getComputedStyle(xe).fontSize) >= 12 && span <= innerHeight) { near = xe; break; } far = far || xe; }
      if (!near) E.push('R8: a result with no example word beside it' + (far ? ' (the word is under 12px or off the screen the figure is on)' : '') + ': "' + v.trim().slice(0, 60) + '" (' + (c.className || c.tagName.toLowerCase()) + ').'); });
    // Nov 7, reviewers: every stop's counting line names the example business. The rows that already had "an example rate" kept
    // "From your job files" when the rest became "From the example company's job files", so the same records were the visitor's in one
    // stop and the example's in the next, and "your" under "Won back $700 a month" made the result read as his own (FTC 255.2(c)).
    // A line fails on "your", or in Spanish on "su" or "sus" before the word ejemplo ("De sus expedientes"; "del restaurante de
    // ejemplo ... contra su meta" passes)
    $$('.stop .find-f').filter(vis).forEach(function (s) { var v = s.textContent;
      if (/\byour\b/i.test(v) || /^(?:(?!ejemplo)[\s\S])*\bsus?\b/i.test(v)) E.push('R8: a counting line speaks to the visitor ("' + v.trim().slice(0, 60) + '"); every stop names the example business.'); });
    $$('.slot').forEach(function (s) { if (['16:9', '1:1', '4:5'].indexOf(s.dataset.shape) < 0) E.push('R8: a picture slot that is not 16:9, 1:1 or 4:5.'); });
    // R9: no dollar figure more than twice, 16 or fewer, counted per width; the phone-only top-leak strip is the named exception.
    // The bound price sentence counts its bold price only: the plain words after it are the credit's terms, and their $1,500
    // floor (Franco, 2026-10-13, premortem item 9) is a condition the law needs beside the credit, not a figure on show.
    // 2026-10-16 (Franco's GO on the new Home; a budget, BIG-PLAN-DETAIL R9's table "Dollar figures 16 or fewer"): R9 counts the
    // page's own words. Text inside a .pic Sample picture is the shop's own screen (the quotes app alone brings about 32 figures,
    // $1,912.40 three times) and is not counted; the copy stays held to 16 and to twice each
    var seen = {}, total = 0;
    // Round 2 (2026-10-17, judges): Home's strip under the sheet (.recog) says where each of the sheet's figures comes from, so like
    // the old phone-only strip it repeats the sheet by design and is not counted
    // Design round picks on Home's walk (Franco 2026-10-19, items 3 and 13): the walk heading opens on the sheet's total, the
    // number its end pays off, and on a computer the adding slip lists the three stops it adds up. Both repeat by design, as the
    // strip does, so neither is counted
    texts(function (s, pe) { if (pe.closest('.hero-strip, .recog, .walk-h-usd, .walk-slip') || pe.closest('.pic') || pe.matches('[data-shared^="price"]')) return; (s.match(/\$\d[\d,]*(?:\.\d+)?/g) || []).forEach(function (m) { var k = m.replace(/\.0+$/, ''); seen[k] = (seen[k] || 0) + 1; total++; }); });
    Object.keys(seen).forEach(function (k) { if (seen[k] > 2) B.push('R9: ' + k + ' shows ' + seen[k] + ' times (twice at most).'); });
    if (total > 16) B.push('R9: ' + total + ' dollar figures on the page (16 or fewer).');
    // R11: the picked chip is never filled black on a computer screen
    if (innerWidth >= 700) shown('.chip[aria-checked=true]').forEach(function (c) { if (getComputedStyle(c).backgroundColor === 'rgb(17, 17, 16)') E.push('R11: the picked trade chip is filled black.'); });
    // R13: all eight trade links visible on a phone, outside any menu
    if (innerWidth <= 430) { var tl = shown('[data-trades] a').filter(function (a) { return /\/industries\/[^/]+\/$/.test(a.getAttribute('href') || ''); }).length; if (tl < 8) E.push('R13: ' + tl + ' of 8 trade links visible on a phone.'); }
    // R14: no "AI" in the hero, one two-tone heading at most, no "word · word" label outside the pictures
    var hero = document.querySelector('.hero'); if (hero && /\b(AI|IA)\b/.test(hero.innerText)) E.push('R14: "AI" in the hero.');
    var two = $$('.two').filter(function (h) { return vis(h) && h.querySelector('span'); }).length; if (two > 1) E.push('R14: ' + two + ' two-tone headings (one at most).');
    texts(function (s, pe) { if (!pe.closest('.pic,.clip,.np,.ph4,.scr-win,.tally') && /\S · \S/.test(s)) E.push('R14: a "word · word" label: ' + s.trim().slice(0, 40)); });
    if (/data\s+entry|(?:entrada|captura|ingreso)\s+de\s+datos/i.test(text)) E.push('R2: the retired category phrase (Franco: never on the site) is on the page.');   // the phrase itself stays out of this file: propagation_lint bans it under site/
    // ---- added with the Home review fixes (2026-10-10), so what the reviewers caught by eye cannot come back
    // R4: every text-back is the RULES.md script word for word, and the time it promises is the callback list's own time
    // the Spanish script (RULES.md, the same rule) on a Spanish page: "Hola, le escribe ... / Reply STOP to stop texts."
    var SCRIPT = /^Hi, this is .+?\. Sorry we missed your call\. Someone will call you back .+?\. If texting is easier, reply here\. Reply STOP to stop texts\. \/ Responda STOP \(o ALTO\) para no recibir mensajes\.$/;
    var SCRIPT_ES = /^Hola, le escribe .+?\. Disculpe que no pudimos contestar\. Le devolveremos la llamada .+?\. Si le es más fácil, responda por aquí\. Responda STOP \(o ALTO\) para no recibir mensajes\. \/ Reply STOP to stop texts\.$/;
    var hm = function (s) { var m = /(\d{1,2}):?(\d\d)?\s*([ap])\.?\s?m\b/i.exec(s || ''); return m ? (+m[1]) + ':' + (m[2] || '00') + ' ' + m[3].toUpperCase() + 'M' : null; };
    $$('.thread').forEach(function (th) {
      var tb = th.querySelector('.bub.sms') || $$('.bub.out', th).filter(function (b) { var p = b.previousElementSibling; return p && /^(Missed call|Llamada perdida)/.test(p.textContent); })[0]; if (!tb) return;
      var s = tb.textContent.trim(); if (!SCRIPT.test(s) && !SCRIPT_ES.test(s)) E.push('R4: a text-back off the RULES.md script: ' + s.slice(0, 60));
      var said = hm((/call you back by ([^.]*?(?:[ap]\.m\.)[^.]*)|devolveremos la llamada ([^.]*?[ap]\.\s?m\.)/i.exec(s) || []).slice(1).join('')),
        list = $$('.sys', th).filter(function (x) { return /callback list|lista para devolver llamadas|anotad[oa] para devolver(?:le)? la llamada/i.test(x.textContent); })[0];   // Spanish since the native read of 2026-10-10: "Anotado para devolver la llamada a las 12:30 p. m."
      if (said && list && said !== hm(list.textContent)) E.push('R4: the text-back promises ' + said + ' but the callback list says ' + hm(list.textContent) + '.');
    });
    // money back names the walk fee (hard rule 2026-10-10); the old line, "every dollar back", read as the fix money too, right after the price sentence.
    // Spanish: "lo que pagó por la visita", never "todo su dinero" (the old Spanish line) and never a figure
    if (/every dollar back|todo su dinero/i.test(text)) E.push('Money back: "every dollar back" is retired; the line says "the walk fee".');
    // agency pass 2026-10-18 (rank 5): the bound short fact too; the old one, "Money back up to 7 days...", sat under the $1,500 floor and read as the fix money
    shown('.mb, [data-shared^=moneyback]').forEach(function (m) { if (!/walk fee|lo que pagó por la visita/i.test(m.innerText)) E.push('Money back: a money-back line without "the walk fee": ' + m.innerText.slice(0, 50)); });
    // R6: one phone component (the drawn frame with its camera island), never rotated, one width on a computer, .491 wide to tall
    if (shown('.scr-phone, .scr-lock').length) E.push('R6: an old phone style (.scr-phone or .scr-lock) on a v4 page.');
    // 2026-10-16 (the new Home): the measured iPhone 15 (.iph, system.css section 28) is a phone component too: the device keeps its
    // 432.2 x 891.2 shape and is never turned. A page that shows it and the drawn frame (.ph4) warns until Phase D makes them one
    shown('.iph-dev').forEach(function (p) { var tf = getComputedStyle(p).transform;
      if (Math.abs(p.offsetWidth / p.offsetHeight - 432.2 / 891.2) > 0.01) E.push('R6: a measured phone ' + (p.offsetWidth / p.offsetHeight).toFixed(3) + ' wide to tall (0.485).');
      if (tf && tf !== 'none' && tf !== 'matrix(1, 0, 0, 1, 0, 0)') E.push('R6: a rotated phone.'); });
    // 2026-10-17 polish: a page whose night band shows the measured iPhone (data-iph: Home) fails a second drawing; elsewhere it warns
    if (shown('.iph-dev').length && shown('.ph4').length) (document.querySelector('[data-iph]') ? E : W).push('R6: two phone drawings on the page (the measured .iph and the drawn .ph4); Phase D makes them one.');
    var phs = shown('.ph4'), widths = {};
    phs.forEach(function (p) { var r = p.getBoundingClientRect(), tf = getComputedStyle(p).transform;
      if (!p.querySelector('.ph4-f .ph4-isl')) E.push('R6: a phone without the drawn frame and camera island.');
      if (Math.abs(p.offsetWidth / p.offsetHeight - 433 / 882) > 0.01) E.push('R6: a phone frame ' + (p.offsetWidth / p.offsetHeight).toFixed(3) + ' wide to tall (0.491).');
      if (tf && tf !== 'none' && tf !== 'matrix(1, 0, 0, 1, 0, 0)') E.push('R6: a rotated phone.');
      widths[Math.round(r.width)] = 1; });
    if (innerWidth >= 900 && Object.keys(widths).length > 1) E.push('R6: phones in ' + Object.keys(widths).join(' and ') + 'px widths (one width).');
    // a cropped phone (.crop-m) fades only its last 24px, and no text may sit in that fade (review: the callback line was faded to 2:1)
    shown('.crop-m').forEach(function (c) { if (getComputedStyle(c).overflow !== 'hidden') return; var b = c.getBoundingClientRect();
      $$('p, span, b, small', c).filter(function (x) { return vis(x) && x.children.length === 0 && x.textContent.trim(); }).forEach(function (x) {
        var nt = x.closest('.lk4-nt'), tf = nt && getComputedStyle(nt).transform, ty = tf && tf !== 'none' ? new DOMMatrixReadOnly(tf).m42 : 0, r = x.getBoundingClientRect();   // where it lands, not mid slide-in
        if (r.top - ty < b.bottom && r.bottom - ty > b.bottom - 24) E.push('Crop: "' + x.textContent.trim().slice(0, 30) + '" sits in a cropped phone\'s fade.'); }); });
    // sample data: two pictures of the same spreadsheet agree, row by row (review: rows 975 to 977 skipped jobs 4522 and 4523)
    var files = {};
    shown('.scr-win').forEach(function (w) { var tt = w.querySelector('.win-tb span'), heads = $$('th', w).map(function (h) { return h.textContent.trim(); }); if (!tt || !/\.xlsx$/.test(tt.textContent) || ['Job', 'Trabajo'].indexOf(heads[0]) < 0) return;
      var last = 0, f = files[tt.textContent] = files[tt.textContent] || {};
      $$('tr', w).forEach(function (tr) { var td = tr.querySelectorAll('td'); if (td.length < 2 || !/^\d+$/.test(td[0].textContent.trim())) return; var rn = td[0].textContent.trim(), job = +td[1].textContent.trim();
        if (f[rn] && f[rn] !== job) B.push('Sample: ' + tt.textContent + ' row ' + rn + ' is job ' + f[rn] + ' in one picture and ' + job + ' in another.');
        if (job < last) B.push('Sample: ' + tt.textContent + ' job numbers go down at row ' + rn + '.'); f[rn] = job; last = job; }); });
    // alive build 2026-10-24 (Franco's pick phone-scale, alive round item 12): on a phone the headline is the loudest line. Every
    // section head is smaller than the h1 and the closing line is never bigger than it (system.css section 3: 28px heads and a 28 to
    // 32px closing line; at 44 the phone page ended louder than it started)
    if (innerWidth <= 430) { var h1 = shown('main h1')[0], fsz = function (e) { return parseFloat(getComputedStyle(e).fontSize); };
      if (h1) { var hf = fsz(h1); shown('main h2, main .t-close').forEach(function (h) { if (h.closest('.pic,.clip,.ph4,.scr-win,.iph')) return;
        var f = fsz(h), cl = h.matches('.close-h, .t-close');
        if (cl ? f > hf + 0.05 : f > hf - 0.05) E.push('Type: on a phone the ' + (cl ? 'closing line' : 'section head') + ' "' + h.innerText.trim().slice(0, 30) + '" is ' + f + 'px, the headline ' + hf + 'px (the headline is the loudest line).'); }); } }
    // one type scale outside the pictures, measured on a computer where every clamp sits at its top (review: 16 sizes)
    if (innerWidth >= 1280) {
      var SCALE = [15, 17, 20, 24, 32, 44, 64], odd = {};
      texts(function (s, pe) { if (pe.closest('.pic,.clip,.np,.ph4,.scr-win,.slot,.samp,.stamp,.tally,svg,.util,.foot,.skip')) return;
        var fs = parseFloat(getComputedStyle(pe).fontSize);
        if (pe.closest('h1 .phr') && Math.abs(fs - 58) < 0.6) return;
        if (pe.closest('h1') && document.querySelector('#top .hero-eg') && Math.abs(fs - 52) < 0.6) return;   // Nov 24 (hero-build-2026-11-24, decision 1): Home's headline up to 960px tall, two lines in both languages (SYSTEM.md 4)
        if (pe.closest('.walk-sum .walk-total > b') && Math.abs(fs - 120) < 0.6) return;   // design round item 13 (2026-10-19): the walk end's one display figure (SYSTEM.md 4)   // design round picks, 2026-10-19 (item 6): the Spanish trade h1 set by phrase, the 64 role's one step (SYSTEM.md)
        if (!SCALE.some(function (v) { return Math.abs(v - fs) < 0.6; })) odd[Math.round(fs * 10) / 10 + 'px'] = s.trim().slice(0, 24); });
      Object.keys(odd).forEach(function (k) { E.push('Type: ' + k + ' is off the scale (15, 17, 20, 24, 32, 44, 64): "' + odd[k] + '"'); });
    }
    // papers from outside the shop keep their English (lang="en", as they arrive), so the Spanish checks skip them (2026-10-16)
    if (ES) { var tES = text; $$('[lang="en"]').forEach(function (n) { var t = n.innerText; if (t && t.trim()) tES = tES.split(t).join(' '); }); lintES(E, tES); }
  }
  // Spanish pages (2026-10-10): the picked trade's Spanish is complete, its figures, times, dates and numbers are the English
  // data's (digit groups compared field by field), and none of this file's English words show
  function lintES(E, text) {
    var k = L.trade, en = EN[k], es = D[k]; if (!en || !es) return;
    ESMISS.filter(function (m) { return m.split(/[ :]/)[0] === k; }).forEach(function (m) { E.push('Spanish: missing in trades-src-es.json or sheets.json: ' + m); });
    var dg = function (o) { return (JSON.stringify(o == null ? '' : o).match(/\d+/g) || []).sort().join(' '); };
    var same = function (what, a, b) { if (b != null && dg(a) !== dg(b)) E.push('Spanish: ' + k + ' ' + what + ' has other numbers than the English (' + dg(a) + ' / ' + dg(b) + ').'); };
    en.rows.forEach(function (r, i) { var x = es.rows[i]; same(r.id + ' note', r.note, x.note); same(r.id + ' picture', r.pair || r.after, x.pair || x.after); same(r.id + ' row', [r.b, r.fs], [x.b, x.fs]); });
    if (en.night4) { en.night4.rows.forEach(function (r, i) { same('night row ' + (i + 1), r[1], es.night4.rows[i][1]); });
      en.night4.nts.forEach(function (x, i) { same('notification ' + (i + 1), [x.t, x.p], [es.night4.nts[i].t, es.night4.nts[i].p]); }); }
    var left = (text.match(/\b(?:Sample|Before|After|Walk done|a month|a year|Time back|Pause|Play again|Ready)\b|\bNext:|\bStop \d/g) || []);
    if (left.length) E.push('Spanish: English words on the page: ' + left.slice(0, 6).join(', '));
    // lines the native read of 2026-10-10 retired (calques and notary register), so they cannot come back
    var old = text.match(/arreglamos cómo funciona|negocios de oficios|lista para devolver llamadas|Pérdida antes de cualquier arreglo|Tiempo que recuperan|\bparadas?\b|\bprospectos\b|previo acuerdo|con sede en|Hace más de uno|Puede detenerse|\bGanada\b|dentro de los 7 días siguientes/gi);
    if (old) E.push('Spanish: a line the native read retired is back: ' + old.slice(0, 4).join(', '));
  }

  /* ================================================================ lint: the variety and trust rules, checkable */
  // Lumora.lint() returns {errors, warnings}. check.py calls it; ?lint in the URL prints it in the console.
  L.lint = function () {
    var E = [], W = [], catalog = document.body.hasAttribute('data-catalog');
    var vis = function (el) { var r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
    var text = document.body.innerText;
    if (/[\u2014\u2013]/.test(text)) E.push('Em or en dash in visible text.');
    if (/!/.test(text.replace(/<!--[\s\S]*?-->/g, ''))) E.push('Exclamation mark in visible text.');
    (text.match(/\(352\) \d{3}-\d{4}/g) || []).forEach(function (p) { if (p !== '(352) 226-0681' && !/\(352\) 555-01\d\d/.test(p)) E.push('Phone outside the sample range: ' + p); });
    if (!catalog) {
      // the price sentence (shared-text.json "price", bound with data-shared) may appear twice: the hero and step 2 (Oct 8). Home's hero
      // binds "price.home" (Nov 24), which says what the walk is first; shared_text.py holds it to Home
      var prices = $$('[data-shared^="price"]').filter(vis).length, p500 = (text.match(/\$500\b/g) || []).length;
      if (prices > 2) E.push('The price sentence appears ' + prices + ' times (at most twice: the hero and step 2).');
      if (p500 > prices) E.push('"$500" appears ' + (p500 - prices) + ' time(s) outside the bound price sentence.');
      var rings = $$('.pen-ring').filter(vis).length; if (rings > 1) E.push(rings + ' pen rings on the page (one per page).');
      var disp = $$('.t-display').length; if (disp > 1) E.push(disp + ' display money figures (one per page).');
      var nights = $$('main [data-ground=night]').length; if (nights > 1) E.push(nights + ' ink bands (one per page).');
      // alive build 2026-10-24 (Franco's pick pine-field, alive round item 4): one pine band a page at most, as one ink band. Nov 9
      // (Franco's pick blotter): Home alone adds the pine pad under the hero clipboard (.clip[data-pine=pad]), with no words on it,
      // and two pine surfaces are never on one screen (a screen's height or more apart). Nov 24 (hero-review-2026-11-23, item 1): the pad
      // is drawn from 900px only; under it the clipboard lies on the page's paper, so there the pad counts for nothing and may not show
      var pineEls = $$('main [data-ground=pine]'), pines = pineEls.length; if (pines > 1) E.push(pines + ' pine bands (one per page at most).');
      var pads = $$('main [data-pine=pad]');
      if (pads.length > 1) E.push(pads.length + " pine pads (one, under Home's hero clipboard).");
      pads.forEach(function (pd) {
        if (!pd.closest('.hm4-hero')) E.push("A pine pad outside Home's hero (" + (pd.className || pd.tagName) + ').');
        var bd = pd.querySelector('.board'); if (!bd) return;
        var cs = getComputedStyle(bd, '::before');
        if (cs.content === 'none') return;   // not drawn: a phone
        if (innerWidth < 900) { E.push('The pine pad shows at ' + innerWidth + "px wide (from 900px only; under it the clipboard lies on the page's paper)."); return; }
        var r = bd.getBoundingClientRect(), top = r.top + scrollY + (parseFloat(cs.top) || 0), bot = r.bottom + scrollY - (parseFloat(cs.bottom) || 0);
        pineEls.filter(vis).forEach(function (band) {
          var q = band.getBoundingClientRect(), bt = q.top + scrollY, bb = q.bottom + scrollY, gap = bt > bot ? bt - bot : top - bb;
          if (gap < innerHeight) E.push('The pine pad and the pine band are ' + Math.round(gap) + 'px apart, on one screen (a screen or more apart).');
        });
      });
      var secs = $$('main > section, main > [data-ground]').filter(function (s) { return s.dataset.ground; });
      var KEYS = ['ground', 'density', 'width', 'loud'];
      for (var i = 1; i < secs.length; i++) {
        var a = secs[i - 1].dataset, b = secs[i].dataset, same = KEYS.filter(function (k) { return a[k] && a[k] === b[k]; });
        if (same.length > 2) E.push('Neighbouring sections share ' + same.join(', ') + ': ' + (secs[i - 1].id || i - 1) + ' / ' + (secs[i].id || i));
        if (a.medium && a.medium === b.medium) E.push('Neighbouring sections use the same medium (' + a.medium + '): ' + (secs[i - 1].id || i - 1) + ' / ' + (secs[i].id || i));
        KEYS.forEach(function (k) { if (!b[k] && i === 1 && !a[k]) W.push('Sections need data-' + k + ' for the beat lint.'); });
      }
      var abstract = $$('[data-medium]').filter(function (s) { return /diagram|chart|code/.test(s.dataset.medium); }).length;
      if (abstract > 1) E.push(abstract + ' abstract formats (one per page at most).');
    }
    $$('[data-loop]').forEach(function (l) { if (!l.querySelector('.pause')) E.push('A loop has no pause button.'); });
    // WCAG 2.5.3: a pause button's accessible name starts with the words it shows ("Pausa" vs "Pausar la animación" missed it, 2026-10-10)
    $$('.pause').forEach(function (b) { var v = ((b.querySelector('.pt') || {}).textContent || '').trim(), a = (b.getAttribute('aria-label') || '').trim();
      if (v && a && a.toLowerCase().indexOf(v.toLowerCase()) !== 0) E.push('A pause button shows "' + v + '" but is named "' + a + '" (the name must start with the visible words).'); });
    // 2026-10-17 iPhone round: a picture's alt text says it is a sample ("Sample, after: ..."), so a screen reader hears what the
    // footer line says. Nov 6: the stamps left the pictures (R8), so the alt text, or the picture's own words, carries it alone; a
    // picture read word for word (no role="img" in it, the night log's paper) is the footer's alone, as the page's own text is
    $$('.pic, .sheet, .morning').filter(function (p) { return p.matches('[role=img]') || p.querySelector('[role=img]'); }).forEach(function (p) { var alt = $$('[aria-label]', p).map(function (a) { return a.getAttribute('aria-label'); }).join(' ');
      if (!/sample|ejemplo|example/i.test(p.innerText + (p.getAttribute('aria-label') || '') + ' ' + alt)) W.push('Picture whose alt text never says it is a sample: ' + (p.id || p.className)); });
    $$('a[href^="sms:"]').forEach(function (a) { if (!/body=/.test(a.getAttribute('href'))) W.push('sms: link without a prefilled body.'); });
    // agency pass 2026-10-18 (rank 22): a trade page's texts say which page they came from ("Hi, I saw your plumbing page."), so the
    // generic website body on a page locked to one trade is a slip
    if (document.body.hasAttribute('data-trade-lock')) $$('a[href^="sms:"]').forEach(function (a) { var b = decodeURIComponent((a.getAttribute('href').split('body=')[1] || ''));
      if (/saw your website|vi su página web/i.test(b)) W.push('sms: a trade page texts the generic website body; name the trade (SYSTEM 11).'); });
    // type floors at the current width: 12px inside pictures always; 15px for key text outside pictures on phones
    if (innerWidth <= 430) {
      var small = [], tiny = [];
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        var n = walker.currentNode, el = n.parentElement; if (!n.nodeValue.trim() || !el || el.closest('.sr,script,style,noscript')) continue;   // aria-hidden text still has to be readable
        if (!vis(el)) continue;
        var fs = parseFloat(getComputedStyle(el).fontSize);
        if (el instanceof SVGElement && el.getScreenCTM) { var m = el.getScreenCTM(); if (m) fs *= Math.hypot(m.a, m.b); }   // svg text: the size it renders at
        var inPic = el.closest('.pic,.clip,.plan,.inpic,.fn,.ghost,.scr-lock,.morning,.wb,.ticket,.doc,.xl,.county,.samp,.slot');   // .slot: review-only placeholder; .clip (2026-10-16): the printed sheet is a picture, as BUDGET_JS counts it
        if (fs < 12) tiny.push(n.nodeValue.trim().slice(0, 30) + ' (' + fs + 'px)');
        else if (fs < 15 && !inPic) small.push(n.nodeValue.trim().slice(0, 30) + ' (' + fs + 'px)');
      }
      if (tiny.length) E.push('Text under 12px: ' + tiny.slice(0, 8).join('; '));
      if (small.length) W.push('Text under 15px outside pictures: ' + small.slice(0, 8).join('; '));
    }
    // alive build 2026-10-24 (Franco's picks pine-field and won-pine): no money and no red on the pine field, and pine as a text
    // colour means money won back only, a walk figure After (.stop[data-state=after] .find-usd). Red still means money lost only
    // Nov 25 2026 (everything run, job B): "on the pine field" means straight on it, the nearest ancestor with an opaque background is the
    // pine element itself (or a box inside it painted the same green). What is printed on a sheet, a paper, a ticket or a window that
    // lies on the field has that paper for its ground, as Home's walk sheet on its pad has. Won figures gain How it works' report, $2,021
    (function () {
      var rs = getComputedStyle(document.documentElement), solid = function (c) { var m = /^rgba?\(([^)]+)\)$/.exec(c); if (!m) return c !== 'transparent'; var q = m[1].split(/[\s,\/]+/).filter(Boolean); return q.length < 4 || parseFloat(q[3]) >= 1; };
      var fieldOf = function (el) { var f = el.closest('[data-ground=pine]'); if (!f) return null;
        for (var a = el; a && a !== f; a = a.parentElement) { var b = getComputedStyle(a).backgroundColor; if (solid(b) && b !== pine) return null; } return f; };
      var tone = function (v) { var i = document.createElement('i'); i.style.color = v; document.body.appendChild(i); var c = getComputedStyle(i).color; i.remove(); return c; };
      var pv = rs.getPropertyValue('--pine').trim(), pine = pv ? tone(pv) : null, reds = ['--red', '--pen', '--red-night', '--mark'].map(function (k) { return tone(rs.getPropertyValue(k).trim()); });
      var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), seen = {};
      while (tw.nextNode()) {
        var n = tw.currentNode, el = n.parentElement; if (!n.nodeValue.trim() || !el || el.closest('script,style,noscript,.sr') || !vis(el)) continue;
        var c = getComputedStyle(el).color, field = fieldOf(el), t = n.nodeValue.trim().slice(0, 30);
        if (field && /\$\s?\d/.test(n.nodeValue) && !seen.usd) { seen.usd = 1; E.push('Money on the pine field: "' + t + '" (no money and no red on it).'); }
        if (field && reds.indexOf(c) > -1 && !seen.red) { seen.red = 1; E.push('Red text on the pine field: "' + t + '" (no money and no red on it).'); }
        // the walk film's sheet ends on "Won back $2,922 a month" (the rows it wins back, Nov 10), a figure won back too (direction C since Nov 5, .cf-won; the
        // generalist Home's film of 2026-10-30 had it as .wk-won); since the review fixes of Nov 10 a line won back in part says its dollars back (.cf-bk)
        if (pine && c === pine && !el.closest('.stop[data-state=after] .find-usd, .cf .cf-won b, .cf .cf-res .cf-bk, .rp-big .money') && !seen.pine) { seen.pine = 1; E.push('Pine text outside a figure won back: "' + t + '" (pine means money won back only).'); }
      }
    })();
    if (!catalog && document.body.dataset.rules === 'v4') lintV4(E, W, vis, text);
    return { errors: E, warnings: W };
  };

  /* ================================================================ the call card (design round item 2, Franco 2026-10-19)
     On a computer a tel: link opens an app picker, FaceTime or nothing, and an sms: link does nothing at all. With a mouse from 900px,
     Call us, the number beside it and "Or send a text" open a small card under the control instead: the shared reply line
     (since 2026-10-23; it said whether someone picked up now on Gainesville's clock), a code the phone's camera reads to call or text (QR version 2, level M, written by segno; check.py decodes
     it back), the number, "Call from this computer" and the email. Phones keep the dialer exactly as before. Nothing here touches
     the clipboard: the number is plain text. An sms: link whose words the page rewrote since it loaded (the calculator's estimate)
     is left alone, so the visitor's own figure is never dropped on the way to his phone */
  var QR = { tel: 'M0 0.5h7M8 0.5h3M14 0.5h3M18 0.5h7M0 1.5h1M6 1.5h1M8 1.5h1M10 1.5h2M18 1.5h1M24 1.5h1M0 2.5h1M2 2.5h3M6 2.5h1M8 2.5h1M12 2.5h1M15 2.5h2M18 2.5h1M20 2.5h3M24 2.5h1M0 3.5h1M2 3.5h3M6 3.5h1M11 3.5h1M16 3.5h1M18 3.5h1M20 3.5h3M24 3.5h1M0 4.5h1M2 4.5h3M6 4.5h1M8 4.5h4M14 4.5h2M18 4.5h1M20 4.5h3M24 4.5h1M0 5.5h1M6 5.5h1M10 5.5h1M18 5.5h1M24 5.5h1M0 6.5h7M8 6.5h1M10 6.5h1M12 6.5h1M14 6.5h1M16 6.5h1M18 6.5h7M10 7.5h1M13 7.5h1M0 8.5h1M3 8.5h7M12 8.5h2M15 8.5h1M17 8.5h1M20 8.5h1M22 8.5h3M0 9.5h2M3 9.5h1M8 9.5h2M11 9.5h1M13 9.5h1M15 9.5h3M20 9.5h2M0 10.5h1M2 10.5h1M5 10.5h3M9 10.5h1M13 10.5h1M15 10.5h1M17 10.5h2M21 10.5h1M24 10.5h1M2 11.5h1M8 11.5h2M11 11.5h1M13 11.5h1M16 11.5h2M22 11.5h1M24 11.5h1M0 12.5h2M3 12.5h2M6 12.5h1M9 12.5h2M12 12.5h2M17 12.5h2M24 12.5h1M0 13.5h1M3 13.5h1M7 13.5h1M10 13.5h1M13 13.5h3M17 13.5h1M19 13.5h2M22 13.5h1M0 14.5h4M6 14.5h1M9 14.5h5M15 14.5h2M18 14.5h1M21 14.5h1M23 14.5h2M0 15.5h1M2 15.5h1M4 15.5h1M8 15.5h1M10 15.5h2M15 15.5h1M19 15.5h2M22 15.5h1M24 15.5h1M0 16.5h1M2 16.5h1M4 16.5h4M14 16.5h9M24 16.5h1M8 17.5h2M11 17.5h6M20 17.5h1M0 18.5h7M8 18.5h1M11 18.5h1M16 18.5h1M18 18.5h1M20 18.5h1M24 18.5h1M0 19.5h1M6 19.5h1M8 19.5h1M10 19.5h1M12 19.5h1M14 19.5h1M16 19.5h1M20 19.5h1M24 19.5h1M0 20.5h1M2 20.5h3M6 20.5h1M8 20.5h1M12 20.5h9M24 20.5h1M0 21.5h1M2 21.5h3M6 21.5h1M8 21.5h3M14 21.5h1M16 21.5h1M18 21.5h2M22 21.5h3M0 22.5h1M2 22.5h3M6 22.5h1M9 22.5h2M12 22.5h1M14 22.5h2M20 22.5h1M23 22.5h2M0 23.5h1M6 23.5h1M9 23.5h2M14 23.5h2M18 23.5h3M22 23.5h3M0 24.5h7M8 24.5h1M10 24.5h1M13 24.5h5M19 24.5h2M24 24.5h1', sms: 'M0 0.5h7M8 0.5h1M12 0.5h1M14 0.5h1M18 0.5h7M0 1.5h1M6 1.5h1M10 1.5h2M18 1.5h1M24 1.5h1M0 2.5h1M2 2.5h3M6 2.5h1M12 2.5h2M15 2.5h2M18 2.5h1M20 2.5h3M24 2.5h1M0 3.5h1M2 3.5h3M6 3.5h1M8 3.5h4M14 3.5h3M18 3.5h1M20 3.5h3M24 3.5h1M0 4.5h1M2 4.5h3M6 4.5h1M8 4.5h2M11 4.5h4M18 4.5h1M20 4.5h3M24 4.5h1M0 5.5h1M6 5.5h1M8 5.5h1M10 5.5h1M12 5.5h3M16 5.5h1M18 5.5h1M24 5.5h1M0 6.5h7M8 6.5h1M10 6.5h1M12 6.5h1M14 6.5h1M16 6.5h1M18 6.5h7M8 7.5h2M14 7.5h3M0 8.5h1M4 8.5h1M6 8.5h3M13 8.5h2M16 8.5h6M24 8.5h1M0 9.5h2M3 9.5h3M7 9.5h2M10 9.5h1M15 9.5h1M17 9.5h1M19 9.5h2M23 9.5h1M1 10.5h1M4 10.5h1M6 10.5h1M8 10.5h1M10 10.5h1M13 10.5h5M20 10.5h1M0 11.5h1M3 11.5h2M7 11.5h3M13 11.5h1M15 11.5h4M21 11.5h2M0 12.5h2M6 12.5h1M8 12.5h1M12 12.5h2M15 12.5h2M18 12.5h1M21 12.5h3M0 13.5h1M3 13.5h1M7 13.5h1M9 13.5h2M13 13.5h3M17 13.5h1M19 13.5h2M22 13.5h1M2 14.5h1M6 14.5h1M8 14.5h1M10 14.5h1M15 14.5h3M19 14.5h1M21 14.5h1M2 15.5h1M4 15.5h1M7 15.5h1M10 15.5h1M12 15.5h1M14 15.5h1M17 15.5h3M21 15.5h2M24 15.5h1M0 16.5h2M5 16.5h2M8 16.5h4M13 16.5h2M16 16.5h5M22 16.5h1M24 16.5h1M8 17.5h3M12 17.5h1M15 17.5h2M20 17.5h1M22 17.5h2M0 18.5h7M8 18.5h2M11 18.5h4M16 18.5h1M18 18.5h1M20 18.5h1M0 19.5h1M6 19.5h1M9 19.5h1M11 19.5h1M13 19.5h1M15 19.5h2M20 19.5h4M0 20.5h1M2 20.5h3M6 20.5h1M8 20.5h1M10 20.5h1M12 20.5h2M16 20.5h7M24 20.5h1M0 21.5h1M2 21.5h3M6 21.5h1M9 21.5h2M13 21.5h2M18 21.5h1M23 21.5h2M0 22.5h1M2 22.5h3M6 22.5h1M9 22.5h1M15 22.5h2M18 22.5h1M22 22.5h2M0 23.5h1M6 23.5h1M12 23.5h1M14 23.5h1M19 23.5h5M0 24.5h7M8 24.5h1M10 24.5h2M13 24.5h2M19 24.5h6' };
  // The card's first line is the shared reply, word for word (shared-text.json reply; check.py close_static_problems compares them).
  // The open-now line, its holiday list and OUT went on 2026-10-23: Franco, "They can just open the Google business" (the Google
  // profile carries the hours, so the site keeps no second copy that can go stale), and the promise audit (PROPAGATION D38, D46)
  // moved the 10 a.m. clock to the free call script and the voicemail greeting. Words run, Nov 27 (S4): the call line is the shared
  // reply ("by call or text"); the text card opens on "Text us any time." with the short reply, so a text is welcome at any hour
  function callStatus(text) {
    return text ? tr('Text us any time. We usually reply the same business day.', 'Mándenos un mensaje a cualquier hora. Por lo general le respondemos el mismo día hábil.')
      : tr('We usually reply the same business day, by call or text.', 'Por lo general le respondemos el mismo día hábil, por llamada o por mensaje de\u00a0texto.');
  }
  L.callStatus = callStatus;   // test hook: check.py reads the line the card would show
  function initCallCard() {
    if (!('popover' in HTMLElement.prototype)) return;   // an older browser: the links dial, as on a phone
    var fine = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 900px)');
    var card = null, anchor = null, closedAt = 0, closedFrom = null, first = new WeakMap();
    var links = function () { return $$('a[href^="tel:"], a[href^="sms:"]').filter(function (a) { return !a.closest('.callcard, .callbar'); }); };
    links().forEach(function (a) { first.set(a, a.getAttribute('href')); });
    // words run, Nov 27 (P6): an sms: link whose words the page rewrote (the calculator's estimate) opened nothing on a computer, where
    // the browser drops an sms: link. It opens the card now, with the estimate on a first line above the reply line, so the figure
    // still reaches us: he says it when he calls or texts. The code stays the plain text code; a phone still opens the message
    var own = function (a) { return /^sms:/.test(a.getAttribute('href')) && first.has(a) && first.get(a) !== a.getAttribute('href'); };
    var estimate = function (a) { var b = ''; try { b = decodeURIComponent((a.getAttribute('href').split(/[?&]body=/)[1] || '').split('&')[0]); } catch (e) {}
      var m = /\$\d[\d,]*/.exec(b); return m ? m[0] : ''; };
    function mark() {   // the controls say they open a dialog only where they do
      links().forEach(function (a) {
        if (fine.matches) { a.setAttribute('aria-haspopup', 'dialog'); a.setAttribute('aria-controls', 'callcard'); a.setAttribute('aria-expanded', card && a === anchor && card.matches(':popover-open') ? 'true' : 'false'); }
        else ['aria-haspopup', 'aria-controls', 'aria-expanded'].forEach(function (n) { a.removeAttribute(n); });
      });
    }
    function build() {
      var mail = 'franco@lumorafl.com';
      card = document.createElement('div');
      card.className = 'callcard'; card.id = 'callcard'; card.tabIndex = -1;
      card.setAttribute('popover', 'auto'); card.setAttribute('role', 'dialog');
      card.setAttribute('aria-label', tr('Call or text us', 'Llámenos o escríbanos')); card.setAttribute('aria-describedby', 'cc-st');
      card.innerHTML = '<p class="cc-est" hidden></p><p class="cc-st" id="cc-st"></p>' +
        '<div class="cc-qr"><svg viewBox="-2 -2 29 29" aria-hidden="true" focusable="false"><path d=""/></svg><p class="cc-qc"></p></div>' +
        '<p class="cc-n">(352) 226-0681</p>' +
        '<p class="cc-tel"><a class="u" href="tel:+13522260681">' + tr('Call from this computer', 'Llamar desde esta computadora') + '</a></p>' +
        '<p class="cc-mail">' + tr('Or email ', 'O mándenos un correo a ') + '<a class="u" href="mailto:' + mail + '">' + mail + '</a></p>';
      document.body.appendChild(card);
      card.addEventListener('toggle', function (e) {
        if (e.newState === 'closed') {
          closedAt = performance.now(); closedFrom = anchor; mark();
          var a = document.activeElement; if (anchor && (!a || a === document.body || card.contains(a))) anchor.focus({ preventScroll: true });
        }
      });
      card.addEventListener('focusout', function (e) {   // Tab past the last link: the card steps aside and focus goes on
        if (e.relatedTarget && !card.contains(e.relatedTarget) && e.relatedTarget !== anchor && card.matches(':popover-open')) { anchor = null; card.hidePopover(); }
      });
    }
    function place() {
      var r = anchor.getBoundingClientRect(), hdr = anchor.closest('.hdr'), pin = pinned(anchor), w = card.offsetWidth, vw = document.documentElement.clientWidth;
      var x = r.left + r.width / 2 > vw / 2 ? r.right - w : r.left;   // its edge on the control's edge, on the control's side
      x = Math.max(16, Math.min(x, vw - w - 16));
      var top = hdr ? hdr.getBoundingClientRect().bottom + 8 : r.bottom + 10;
      if (pin && !hdr && top + card.offsetHeight > innerHeight - 16) top = Math.max(16, r.top - card.offsetHeight - 10);   // pinned and no room under it: above, never off the screen
      card.style.position = pin ? 'fixed' : 'absolute';
      card.style.left = (x + (pin ? 0 : scrollX)) + 'px';
      card.style.top = (top + (pin ? 0 : scrollY)) + 'px';
      var over = top + card.offsetHeight + 16 - innerHeight;   // under the control, never over the headline: the page moves up instead
      if (!pin && over > 0 && !noScroll) scrollBy({ top: over, behavior: still ? 'instant' : 'smooth' });
    }
    // a control that rides the screen (the header, the calculator's sticky estimate): the card is fixed to the screen too, and
    // follows it on scroll, since the page moving under it would leave the card behind
    function pinned(a) { for (var e = a.parentElement; e && e !== document.body; e = e.parentElement) { var p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') return e; } return null; }
    var noScroll = false;
    addEventListener('scroll', function () { if (card && anchor && card.matches(':popover-open') && pinned(anchor)) { noScroll = true; place(); noScroll = false; } }, { passive: true });
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="tel:"], a[href^="sms:"]');
      if (!a || !fine.matches || a.closest('.callcard, .callbar') || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (closedFrom === a && performance.now() - closedAt < 400) { closedFrom = null; return; }   // the press that closed it was on this control
      if (!card) build();
      var text = /^sms:/.test(a.getAttribute('href'));
      anchor = a;
      $('.cc-st', card).innerHTML = callStatus(text);
      var est = own(a) ? estimate(a) : '', ce = $('.cc-est', card);
      ce.hidden = !est;
      ce.textContent = est ? tr('Your estimate: about ' + est + ' a month. Mention it when you call or text, and we start from there.', 'Su cálculo: unos ' + est + ' al mes. Díganoslo cuando llame o escriba, y empezamos por ahí.') : '';
      $('.cc-qr path', card).setAttribute('d', QR[text ? 'sms' : 'tel']);
      $('.cc-qc', card).textContent = text
        ? tr('Point your phone\'s camera at this code to text us. It opens a new message to our number.', 'Apunte la cámara de su celular a este código para escribirnos. Se abre un mensaje nuevo a nuestro número.')
        : tr('Point your phone\'s camera at this code to call. It opens your dialer with our number in it.', 'Apunte la cámara de su celular a este código para llamarnos. Se abre el teclado con nuestro número ya marcado.');
      $('.cc-tel', card).hidden = text;
      if (card.matches(':popover-open')) card.hidePopover();
      card.showPopover(); place(); mark();
      card.focus({ preventScroll: true });
    });
    addEventListener('resize', function () { if (!card || !card.matches(':popover-open')) return; if (fine.matches) place(); else card.hidePopover(); });
    if (fine.addEventListener) fine.addEventListener('change', mark);
    mark();
  }

  /* ================================================================ focus never hides under the sticky header or the call bar (WCAG 2.4.11) */
  // Browsers do not scroll an element that is already "in view" but sits under a fixed bar; scrollIntoView honours scroll-padding.
  // Industries review (2026-10-12): the call bar is position:fixed, so its offsetParent is always null and this never saw it
  // (the close's phone link sat 18px under it at 390); a bar counts when it has a box. A stretched link (its ::after covers the
  // whole row, the Industries index) draws its ring on that row, so the row is what must show. The test waits one frame, until
  // the browser's own focus scroll is done. check.py's FOCUS_JS measures the same box (ringBox).
  // Agency pass 2026-10-18 (QA, WCAG 2.4.7): only a link that is not positioned itself is a stretched row link. The footer logo's
  // ::after is its red layer at inset 0 on a position:relative link, its offsetParent the body, so Tab to it threw the page to the top
  var ringBox = function (el) { var a = getComputedStyle(el, '::after'); return a.position === 'absolute' && a.content !== 'none' && a.top === '0px' && a.bottom === '0px' && getComputedStyle(el).position === 'static' && el.offsetParent || el; };
  document.addEventListener('focusin', function (e) {
    var el = e.target; if (!el || !el.getBoundingClientRect || el.closest('.hdr, .callbar')) return;
    el = ringBox(el);
    var fix = function () {
      // checkers' pass (2026-10-24): an element a script has replaced since measures 0 and read as under the header, so a tap on the
      // walk's line (which rewrote its names) threw the page up 73px twice
      if (!el.isConnected) return;
      var r = el.getBoundingClientRect(), hdr = $('.hdr'), bar = $('.callbar');
      var top = hdr ? hdr.getBoundingClientRect().bottom : 0, bottom = bar && bar.getClientRects().length ? bar.getBoundingClientRect().top : innerHeight;
      // 2026-10-17 round 3: a walk's sticky tally bar stuck under the header covers focus too (Shift+Tab left Before / After 66% under it)
      $$('.tally').forEach(function (t) { if (t.contains(el) || !t.getClientRects().length || getComputedStyle(t).position !== 'sticky') return; var q = t.getBoundingClientRect();
        if (q.height && q.top <= top + 1 && q.bottom > top && q.left < r.right && q.right > r.left) top = q.bottom; });
      if (r.top < top) scrollBy({ top: r.top - top - 8, behavior: 'instant' }); else if (r.bottom > bottom) el.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    };
    // round 3: the browser's own focus scroll can land after the first frame (a long Shift+Tab jump into the walk), so the test runs again
    requestAnimationFrame(fix); setTimeout(fix, 60);
  });

  /* ================================================================ the footer's folds (alive build 2026-10-24, Franco's pick foot-fold,
     alive round item 16). Under 700px the How it works and Industries lists fold under their headings, half a screen off the end
     of every page. Each heading gets a button holding its own words, aria-expanded and aria-controls pointing at its list, which
     is hidden; Enter, Space or a tap shows it. The heading stays an h2 with the button inside (the WAI disclosure pattern): the
     round's details and summary made the heading a button and took it out of heading navigation. From 700px the button goes and
     every list shows, live as the width changes; with JavaScript off every list is open. The contact column and the legal rows
     never fold, and the footer part (parts/foot.*.html) is unchanged. system.css section 25; check.py FOLD_JS */
  function initFolds() {
    // checkers' pass (2026-10-24): only a page that loads system.css has the fold's look (section 25). The old build's pages (the
    // articles, Privacy, 404, /hi/, /met/) load /v4/system.js for the header but not system.css, and their footers have the same
    // columns: folded there, each heading became a bare grey browser button 19px tall. Their lists stay open (fold_old_problems held it until Nov 25, 2026)
    if (!$('link[rel="stylesheet"][href*="system.css"]')) return;
    var mq = matchMedia('(max-width: 699px)');
    var cols = $$('.foot nav.foot-col').map(function (nav, i) {
      var h = $('.foot-h', nav), ul = $(':scope > ul', nav); if (!h || !ul) return null;
      if (!ul.id) ul.id = (h.id || 'foot-col-' + i) + '-list';
      return { h: h, ul: ul, words: h.textContent };
    }).filter(Boolean);
    var set = function () {
      cols.forEach(function (c) {
        var b = $('.foot-fold', c.h);
        if (mq.matches && !b) {
          b = document.createElement('button'); b.type = 'button'; b.className = 'foot-fold';
          b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', c.ul.id);
          b.textContent = c.words; c.h.textContent = ''; c.h.appendChild(b); c.ul.hidden = true;
          b.addEventListener('click', function () { var open = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', open ? 'true' : 'false'); c.ul.hidden = !open; });
        } else if (!mq.matches && b) { c.h.textContent = c.words; c.ul.hidden = false; }
      });
    };
    set();
    if (mq.addEventListener) mq.addEventListener('change', set); else if (mq.addListener) mq.addListener(set);
  }

  /* ================================================================ start */
  // Franco 2026-10-19: each nav link carries its own label, so .nav ul a::after reserves its semibold width and the row never shifts
  // between pages (with JS off only that reserve goes, never the mark)
  $$('.nav ul a').forEach(function (a) { a.dataset.label = a.textContent.trim(); });
  initMenu();
  initFolds();   // alive build 2026-10-24 (foot-fold)
  initPickers();
  rollWatch();   // alive build 2026-10-24 (digits-roll): NumberFlow loads on the first touch of the picker
  initCallCard();   // design round item 2 (2026-10-19)
  var start = [qs.get('trade'), locked ? null : store.get('lumora.trade'), document.body.dataset.trade, 'plumbing'].filter(function (k) { return k && D[k]; })[0];
  if (locked) start = document.body.dataset.trade;
  // the generalist Home (2026-10-30; Franco, Oct 27: "just keeping it generalist, so the offices"): body data-sample-lock shows the
  // page's own sample whatever a ?trade= link or a stored pick says, and never stores it, so the industry pages keep remembering the
  // visitor's own trade. Unlike data-trade-lock it makes the page no trade page (no fit-pairs, no trade page's checks)
  var fixed = document.body.hasAttribute('data-sample-lock') && D[document.body.dataset.trade];
  if (fixed) start = document.body.dataset.trade;
  // a choice already made: this trade's own page, ?trade= or a pick stored on an earlier page (trades-1 fix, 2026-10-07)
  L.picked = locked || (!fixed && (!!(qs.get('trade') && D[qs.get('trade')]) || !!(store.get('lumora.trade') && D[store.get('lumora.trade')])));
  $$('[data-loop]').forEach(function (el) { loops.push(new Loop(el)); });
  initAutoPic();
  if (start) setTrade(start, false);
  initG2R(document, false);
  // item 5 (2026-10-19): iPhone Safari shows a control's :active press only when the page listens for touches; one passive listener
  // turns on the press states the system already defines (the switch, the call bar, the buttons)
  document.addEventListener('touchstart', function () {}, { passive: true });
  initDraw(document);
  $$('.pl-docs').forEach(paperTicks);
  pencil(document);
  ixOnce();
  penOnce();
  artMarks();
  $$('[data-leak]').forEach(initLeak);
  $$('[data-tabs]').forEach(initTabs);
  // job: show our work, once on load (no loop, so no pause is needed)
  // The writing is CSS on .sheet[data-fill] (so prerendered rows never flash before it starts). On a phone the sheet
  // sits below the fold, so it holds its first frame (.wait) until it comes into view, instead of writing unseen. Resume pass
  // 2026-10-19 (craft judge: on Plumbing's phone the sheet arrived with a blank band where its total writes in, 600ms after the
  // scroll stopped): it starts when its top passes 85% of the screen, so the total has landed by the time the sheet is in view.
  $$('.sheet[data-fill]').forEach(function (s) {
    if (still) { s.classList.add('still'); return; }
    s.classList.add('writing');
    if (!('IntersectionObserver' in window) || s.getBoundingClientRect().top < innerHeight * 0.8) return;
    s.classList.add('wait'); s.style.setProperty('--sh-lead', '150ms');   // batch 4: below the fold the new clock has no 700 ms lead (system.css)
    var io = new IntersectionObserver(function (es) { if (!es[0].isIntersecting) return;
      io.disconnect(); s.classList.remove('wait'); }, { rootMargin: '0px 0px -15% 0px', threshold: 0 });
    io.observe(s);
  });
  $$('.pen-ring').forEach(ring);
  // batch 4: the hero ring's layers are made here, some ms after the sheet's CSS clock started, and a new layer's wait counts
  // from its own start. --pen-off hands them the time the rows have already run, so the ring still lands on the sheet's clock
  $$('.sheet[data-fill] .pen-ring').forEach(function (r) {
    var a = r.closest('.sheet').querySelector('.sh-rows li > *'); a = a && a.getAnimations && a.getAnimations()[0];
    if (a && a.currentTime > 0) r.style.setProperty('--pen-off', Math.round(a.currentTime) + 'ms');
  });
  seatBar(true);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { $$('.pen-ring').forEach(ring); $$('.pen-under').forEach(under); tally.update(); $$('.pair[data-pair]').forEach(fitPair); fitCrops(); pencil(document, true); seatBar(true); });
  if (qs.has('lint')) { var r = L.lint(); console.log('Lumora lint', r); }
})();

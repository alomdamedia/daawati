/* دعواتي — بحث شامل في كل محتوى التطبيق (بيشتغل أوفلاين) */
(function () {
  'use strict';
  var D = window.__DW;
  if (!D) return;
  var $ = D.$, el = D.el, ar = D.ar, esc = D.esc;

  var IDX = null, pending = null;
  var DIAC = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
  function norm(s) {
    return String(s || '').replace(DIAC, '')
      .replace(/[\u0671\u0623\u0625\u0622\u0624\u0626]/g, 'ا')
      .replace(/\u0649/g, 'ي').replace(/\u0629/g, 'ه').replace(/\u0640/g, '')
      .replace(/[^\u0621-\u064A0-9a-zA-Z ]/g, ' ')
      .replace(/\s+/g, ' ').trim().toLowerCase()
      .split(' ').map(function (w) { return w.replace(/^ال/, '').replace(/^و/, ''); }).join(' ');
  }

  function load() {
    if (IDX) return Promise.resolve(IDX);
    if (pending) return pending;
    pending = D.getJSON('data/search.json').then(function (j) { IDX = j; return j; });
    return pending;
  }

  var CACHE_ENTRIES = null;
  function getEntries() {
    if (CACHE_ENTRIES) return CACHE_ENTRIES;
    var out = [];
    IDX.q.forEach(function (a) { out.push({ ty: 'q', s: a[0], n: a[1], txt: a[2], hay: norm(a[2]) }); });
    IDX.h.forEach(function (h) { out.push({ ty: 'h', book: h[0], num: h[1], txt: h[2], topic: h[3], hay: norm(h[2]) }); });
    IDX.a.forEach(function (a) { out.push({ ty: 'a', cid: a[0], title: a[1], txt: a[2], hay: norm(a[2] + ' ' + a[1]) }); });
    IDX.p.forEach(function (p) { out.push({ ty: 'p', name: p[0], cat: p[1], txt: p[2], kind: p[3], hay: norm(p[0] + ' ' + p[1] + ' ' + p[2]) }); });
    IDX.f.forEach(function (f) { out.push({ ty: 'f', name: f[0], txt: f[1], hay: norm((f[0] || '') + ' ' + (f[1] || '')) }); });
    CACHE_ENTRIES = out;
    return out;
  }

  function rank(q) {
    var nq = norm(q);
    if (!nq) return [];
    var toks = nq.split(' ').filter(function (t) { return t.length > 1; });
    if (!toks.length) toks = [nq];
    var all = getEntries(), full = [], part = [];
    for (var i = 0; i < all.length; i++) {
      var e = all[i], hay = e.hay, hits = 0, score = 0;
      for (var k = 0; k < toks.length; k++) {
        if (hay.indexOf(toks[k]) !== -1) { hits++; score += 10; }
      }
      if (!hits) continue;
      if (hay.indexOf(nq) !== -1) score += 60;
      if (e.ty === 'p' || e.ty === 'f') score += 12;
      var nm = norm(e.name || e.title || '');
      if (nm) {
        if (nm === nq || nm.indexOf(nq) === 0) score += 80;
        else if (nm.indexOf(toks[0]) !== -1) score += 25;
      }
      score += Math.max(0, 12 - Math.floor(hay.length / 150));
      if (hits === toks.length) full.push({ e: e, sc: score + 40 });
      else if (toks.length > 1) part.push({ e: e, sc: score });
    }
    full.sort(function (a, b) { return b.sc - a.sc; });
    part.sort(function (a, b) { return b.sc - a.sc; });
    var out = full.concat(full.length >= 6 ? [] : part).slice(0, 30);
    return out.map(function (x) { return x.e; });
  }

  function href(e) {
    if (e.ty === 'q') return '#/quran/' + e.s;
    if (e.ty === 'h') return '#/hadith/t/' + e.topic;
    if (e.ty === 'a') return '#/dua/c/' + e.cid;
    if (e.ty === 'p') return e.kind === 'remedy' ? '#/remedy' : '#/health';
    return '#/fiqh';
  }
  function label(e) {
    if (e.ty === 'q') return 'القرآن · سورة رقم ' + ar(e.s) + ' — آية ' + ar(e.n);
    if (e.ty === 'h') return 'حديث · ' + e.book + ' رقم ' + ar(e.num);
    if (e.ty === 'a') return 'أذكار وأدعية · ' + e.title;
    if (e.ty === 'p') return (e.kind === 'remedy' ? 'العلاج الطبيعي · ' : 'الصحة العامة · ') + e.cat;
    return 'آراء الفقهاء · ' + e.name;
  }
  function head(e) { return (e.ty === 'p' || e.ty === 'f') ? e.name : ''; }

  function answerCard(e) {
    if (!e) return '';
    var body = '';
    if (e.ty === 'q') body = 'أقرب آية لسؤالك في سورة رقم ' + ar(e.s) + ' آية ' + ar(e.n) + ':';
    else if (e.ty === 'h') body = 'أقرب حديث: ' + e.book + ' رقم ' + ar(e.num) + '.';
    else if (e.ty === 'a') body = 'من ' + e.title + ':';
    else if (e.ty === 'p') body = e.name + ' — ' + (e.kind === 'remedy' ? 'من ركن العلاج الطبيعي:' : 'من ركن الصحة العامة:');
    else body = e.name + ':';
    return '<div class="ansbox"><div class="anslab">أقرب إجابة من محتوى التطبيق</div>' +
      '<div class="anstxt">' + esc(body) + '</div>' +
      '<div class="ansbody">' + esc(String(e.txt).slice(0, 260)) + (String(e.txt).length > 260 ? '…' : '') + '</div>' +
      '<a class="anslink" href="' + href(e) + '">افتح الموضوع كامل ‹</a></div>';
  }

  var SUGGEST = ['فوايد التمر', 'دعاء قبل النوم', 'حديث عن الصبر', 'آية عن الصلاة', 'علاج تساقط الشعر', 'حكم صلاة الجماعة', 'أذكار الصباح', 'خشونة الركبة'];

  function render(q) {
    var frag = document.createDocumentFragment();
    var box = el('div', 'searchbox');
    box.innerHTML = '<svg viewBox="0 0 24 24"><path d="M10 3a7 7 0 0 1 5.6 11.2l4.6 4.6a1 1 0 0 1-1.4 1.4l-4.6-4.6A7 7 0 1 1 10 3zm0 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"/></svg>';
    var inp = document.createElement('input');
    inp.type = 'search';
    inp.value = q || '';
    inp.placeholder = 'اسأل عن أي حاجة: آية، حديث، دعاء، فايدة، علاج…';
    inp.setAttribute('enterkeyhint', 'search');
    box.appendChild(inp);
    frag.appendChild(box);

    var out = el('div', '');
    out.id = 'findOut';
    out.style.marginTop = '12px';
    frag.appendChild(out);

    var lab = el('div', 'muted', 'اقتراحات:');
    lab.style.margin = '14px 2px 6px';
    lab.style.fontSize = '12.5px';
    frag.appendChild(lab);

    var sugg = el('div', 'chips');
    SUGGEST.forEach(function (s) {
      var c = el('button', 'chip', s);
      c.onclick = function () { inp.value = s; run(); };
      sugg.appendChild(c);
    });
    frag.appendChild(sugg);

    D.view.appendChild(frag);

    function run() {
      var query = inp.value.trim();
      if (!query) { out.innerHTML = '<div class="empty">اكتب كلمة أو سؤال وأنا أدور في القرآن والأحاديث والأدعية والصحة والعلاج.</div>'; return; }
      out.innerHTML = '<div class="loading">بندور…</div>';
      load().then(function () {
        var res = rank(query);
        if (!res.length) {
          out.innerHTML = '<div class="empty">مفيش حاجة طابقت «' + esc(query) + '». جرّب كلمة واحدة أو كلمتين مختلفين.</div>';
          return;
        }
        var html = answerCard(res[0]);
        html += '<div class="sect-title" style="margin-top:6px"><h2>النتايج</h2><span class="muted">' + ar(res.length) + '</span></div>';
        html += '<div class="fres">';
        res.slice(1, 21).forEach(function (e) {
          html += '<a class="fitem" href="' + href(e) + '">' +
            '<div class="flab">' + esc(label(e)) + '</div>' +
            (head(e) ? '<div class="fhead">' + esc(head(e)) + '</div>' : '') +
            '<div class="ftxt">' + esc(String(e.txt).slice(0, 150)) + (String(e.txt).length > 150 ? '…' : '') + '</div>' +
            '</a>';
        });
        html += '</div>';
        out.innerHTML = html;
      }).catch(function () {
        out.innerHTML = '<div class="empty">مش قادرين نحمّل فهرس البحث. جرّب تفتح النت مرة وتاني.</div>';
      });
    }

    var t = null;
    inp.addEventListener('input', function () { clearTimeout(t); t = setTimeout(run, 220); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); clearTimeout(t); run(); } });
    if (q) run();
    else {
      out.innerHTML = '<div class="empty">اكتب كلمة أو سؤال وأنا أدور في القرآن والأحاديث والأدعية والصحة والعلاج.</div>';
      setTimeout(function () { try { inp.focus(); } catch (e) {} }, 300);
    }
  }

  D.route(/^find$/, function () { render(D.query().q || ''); });
})();

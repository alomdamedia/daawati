/* دعواتي — ركن الصحة العامة + ركن العلاج الطبيعي */
(function () {
  'use strict';
  var D = window.__DW;
  if (!D) return;
  var el = D.el, ar = D.ar, esc = D.esc;

  var DIAC = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
  function norm(s) {
    return String(s || '').replace(DIAC, '')
      .replace(/[\u0671\u0623\u0625\u0622\u0624\u0626]/g, 'ا')
      .replace(/\u0649/g, 'ي').replace(/\u0629/g, 'ه')
      .replace(/\s+/g, ' ').trim();
  }

  function hadithBox(h) {
    if (!h) return '';
    return '<div class="phad">' +
      '<div class="phad-t">قال رسول الله ﷺ:</div>' +
      '<div class="phad-x">«' + esc(h.text) + '»</div>' +
      (h.note ? '<div class="phad-n">' + esc(h.note) + '</div>' : '') +
      '<div class="phad-s">' + esc(h.src) + ' — حديث رقم ' + esc(h.num) + '</div>' +
      '</div>';
  }

  function card(it, kind) {
    var c = el('div', 'pcard');
    var title = kind === 'health' ? it.name : it.title;
    var body = '';
    if (kind === 'health') {
      body = '<ul class="pben">' + (it.benefits || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        (it.nut ? '<div class="pnut"><b>القيمة الغذائية:</b> ' + esc(it.nut) + '</div>' : '') +
        (it.use ? '<div class="puse"><b>إزاي تستفيد:</b> ' + esc(it.use) + '</div>' : '');
    } else {
      body = (it.problem ? '<div class="pprob">' + esc(it.problem) + '</div>' : '') +
        '<div class="plab">العلاج من الطبيعة:</div>' +
        '<ul class="pben">' + (it.natural || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        (it.how ? '<div class="puse"><b>طريقة الاستخدام:</b> ' + esc(it.how) + '</div>' : '');
    }
    c.innerHTML = '<div class="phead"><span class="pbadge">' + esc(String(title || '•').slice(0, 1)) + '</span>' +
      '<span class="pname">' + esc(title) + '</span></div>' + body +
      (it.warn ? '<div class="pwarn"><b>خد بالك:</b> ' + esc(it.warn) + '</div>' : '') +
      hadithBox(it.hadith);
    return c;
  }

  function renderPage(file, kind) {
    var frag = document.createDocumentFragment();
    var head = el('div', '');
    head.innerHTML = '<div class="loading">بنحمّل المحتوى…</div>';
    frag.appendChild(head);
    D.view.appendChild(frag);

    D.getJSON(file).then(function (data) {
      head.innerHTML = '';
      var total = 0;
      data.cats.forEach(function (c) { total += (c.items || []).length; });

      var top = el('div', 'sect-title');
      top.innerHTML = '<h2>' + esc(data.title) + '</h2><span class="muted">' + ar(total) + ' موضوع</span>';
      head.appendChild(top);
      if (data.intro) {
        var p = el('p', 'muted', data.intro);
        p.style.margin = '0 2px 10px';
        head.appendChild(p);
      }

      var box = el('div', 'searchbox');
      box.innerHTML = '<svg viewBox="0 0 24 24"><path d="M10 3a7 7 0 0 1 5.6 11.2l4.6 4.6a1 1 0 0 1-1.4 1.4l-4.6-4.6A7 7 0 1 1 10 3zm0 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"/></svg>';
      var inp = document.createElement('input');
      inp.type = 'search';
      inp.placeholder = kind === 'health' ? 'دوّر على فاكهة أو خضار أو عشبة…' : 'دوّر على مشكلة (شعر، ركبة، ظهر…)';
      box.appendChild(inp);
      head.appendChild(box);

      var chips = el('div', 'chips');
      chips.style.margin = '10px 0 4px';
      data.cats.forEach(function (c) {
        var a = el('button', 'chip', c.title + ' (' + ar(c.items.length) + ')');
        a.onclick = function () { inp.value = c.title; paint(c.title); window.scrollTo(0, 0); };
        chips.appendChild(a);
      });
      head.appendChild(chips);

      var out = el('div', '');
      out.style.marginTop = '8px';
      head.appendChild(out);

      var note = el('div', 'pnote');
      note.innerHTML = '⚠️ ' + esc(data.note || '');
      head.appendChild(note);
      if (data.hadith) {
        var hb = el('div', '');
        hb.innerHTML = hadithBox(data.hadith);
        head.appendChild(hb);
      }
      var wa = el('a', 'btn ghost wide', 'لو عندك سؤال، كلّمنا');
      wa.href = D.waLink ? D.waLink() : '#';
      wa.target = '_blank';
      wa.style.marginTop = '12px';
      head.appendChild(wa);

      var CHUNK = 12;
      function paint(q) {
        var nq = norm(q || '').toLowerCase();
        var list = [];
        data.cats.forEach(function (c) {
          c.items.forEach(function (it) {
            if (!nq) { list.push({ c: c, it: it }); return; }
            var hay = norm((it.name || it.title || '') + ' ' + (it.benefits || []).join(' ') + ' ' +
              (it.problem || '') + ' ' + (it.natural || []).join(' ') + ' ' + (it.use || '') + ' ' + (it.nut || '')).toLowerCase();
            if (hay.indexOf(nq) !== -1) list.push({ c: c, it: it });
          });
        });
        out.innerHTML = '';
        if (!list.length) {
          out.innerHTML = '<div class="empty">مفيش حاجة بالاسم ده. جرّب كلمة تانية.</div>';
          return;
        }
        var shown = 0, moreBtn = null;
        function step() {
          var end = Math.min(shown + CHUNK, list.length);
          for (var i = shown; i < end; i++) out.appendChild(card(list[i].it, kind));
          shown = end;
          if (moreBtn) { moreBtn.remove(); moreBtn = null; }
          if (shown < list.length) {
            moreBtn = el('button', 'btn ghost wide', 'شوف ' + ar(Math.min(CHUNK, list.length - shown)) + ' كمان (' + ar(list.length - shown) + ' فاضل)');
            moreBtn.style.marginTop = '6px';
            moreBtn.onclick = step;
            out.appendChild(moreBtn);
          } else if (list.length > CHUNK) {
            var endLab = el('div', 'muted', 'خلصنا — ' + ar(list.length) + ' موضوع');
            endLab.style.cssText = 'text-align:center;font-size:12px;margin:8px 0';
            out.appendChild(endLab);
          }
        }
        step();
      }

      var t = null;
      inp.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { paint(inp.value); }, 180); });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); paint(inp.value); } });
      paint('');
    }).catch(function () {
      head.innerHTML = '<div class="empty">مش قادرين نجيب المحتوى دلوقتي. جرّب تفتح النت وتاني.</div>';
    });
  }

  D.route(/^health$/, function () { renderPage('data/health.json', 'health'); });
  D.route(/^remedy$/, function () { renderPage('data/remedy.json', 'remedy'); });
})();

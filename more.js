/* دعواتي — الحديث والأدعية والفقه والتنزيل */
(function () {
  'use strict';
  var D = window.__DW;
  if (!D) return;
  var $ = D.$, el = D.el, ar = D.ar, esc = D.esc, load = D.load, save = D.save, S = D.S, settings = D.settings;

  /* ================= الحديث ================= */
  var HADITH_BOOKS = null;

  function renderHadithHome() {
    var frag = document.createDocumentFragment();
    var head = el('div', 'card');
    head.innerHTML = '<p class="muted">اختار موضوع تشوف أحاديثه من كتب السنة المعتمدة، أو افتح أي كتاب وتصفح أبوابه كاملة.</p>';
    frag.appendChild(head);

    var grid = el('div', 'tiles');
    grid.id = 'topicGrid';
    grid.style.gridTemplateColumns = 'repeat(2,1fr)';
    grid.innerHTML = '<div class="loading">بنجهز المواضيع…</div>';
    frag.appendChild(grid);

    var booksBtn = el('a', 'btn ghost wide', 'تصفح الكتب التسعة كاملة');
    booksBtn.href = '#/hadith/books';
    booksBtn.style.marginTop = '14px';
    frag.appendChild(booksBtn);

    D.view.appendChild(frag);

    D.getJSON('data/hadith/topics.json').then(function (topics) {
      grid.innerHTML = '';
      topics.forEach(function (t) {
        var a = el('a', 'tile');
        a.href = '#/hadith/t/' + t.id;
        a.style.alignItems = 'flex-start';
        a.style.textAlign = 'right';
        a.innerHTML = '<span style="font-size:14px;font-weight:700;color:var(--green)">' + esc(t.title) + '</span>' +
          '<span class="muted" style="font-size:11px">' + ar(t.count) + ' حديث</span>';
        grid.appendChild(a);
      });
    }).catch(function () {
      grid.innerHTML = '<div class="empty">مش قادرين نجيب المواضيع</div>';
    });
  }

  function renderTopic(id) {
    var frag = document.createDocumentFragment();
    var top = el('div', '');
    top.id = 'topicHead';
    frag.appendChild(top);
    var out = el('div', '');
    out.id = 'topicOut';
    out.innerHTML = '<div class="loading">بنجيب الأحاديث…</div>';
    frag.appendChild(out);
    D.view.appendChild(frag);

    D.getJSON('data/hadith/topics.json').then(function (topics) {
      var t = topics.filter(function (x) { return x.id === id; })[0] || { title: 'أحاديث', count: 0 };
      document.getElementById('topicHead').innerHTML =
        '<div class="chips" style="margin-bottom:10px"><a class="chip" href="#/hadith">‹ المواضيع</a></div>' +
        '<div class="sect-title"><h2>' + esc(t.title) + '</h2><span class="muted">' + ar(t.count) + ' حديث</span></div>';
      return D.getJSON('data/hadith/t/' + id + '.json');
    }).then(function (items) {
      return booksMeta().then(function (meta) {
        var out = document.getElementById('topicOut');
        out.innerHTML = '';
        var box = el('div', '');
        out.appendChild(box);
        var shown = 0;
        var filter = '';
        var moreBtn = el('button', 'btn ghost wide', 'اعرض المزيد');
        moreBtn.style.marginTop = '10px';

        function draw() {
          box.innerHTML = '';
          var list = items.filter(function (it) {
            if (!filter) return true;
            return it[2].indexOf(filter) !== -1;
          });
          var slice = list.slice(0, shown);
          slice.forEach(function (it) { box.appendChild(hadithCard(it[0], it[1], it[2], meta)); });
          if (!list.length) box.innerHTML = '<div class="empty">مفيش أحاديث بالكلمة دي في الموضوع ده</div>';
          moreBtn.style.display = shown < list.length ? 'block' : 'none';
          if (shown < list.length) moreBtn.textContent = 'اعرض المزيد (' + ar(list.length - shown) + ')';
        }

        var searchBox = el('div', 'searchbox');
        searchBox.style.marginBottom = '10px';
        searchBox.innerHTML = '<svg viewBox="0 0 24 24"><path d="M10 3a7 7 0 0 1 5.6 11.2l4.6 4.6a1 1 0 0 1-1.4 1.4l-4.6-4.6A7 7 0 1 1 10 3zm0 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"/></svg>';
        var inp = document.createElement('input');
        inp.type = 'search';
        inp.placeholder = 'دوّر داخل أحاديث الموضوع…';
        searchBox.appendChild(inp);
        inp.oninput = function () { filter = inp.value.trim(); shown = 15; draw(); };
        out.insertBefore(searchBox, box);

        shown = 15;
        draw();
        moreBtn.onclick = function () { shown += 15; draw(); };
        out.appendChild(moreBtn);
      });
    }).catch(function () {
      var o = document.getElementById('topicOut');
      if (o) o.innerHTML = '<div class="empty">مش قادرين نجيب أحاديث الموضوع</div>';
    });
  }

  function booksMeta() {
    if (HADITH_BOOKS) return Promise.resolve(HADITH_BOOKS);
    return D.getJSON('data/hadith/idx.json').then(function (b) { HADITH_BOOKS = b; return b; });
  }

  function hadithCard(book, num, text, meta) {
    var card = el('div', 'hcard');
    var bname = (meta && meta[book] && meta[book].name) || book;
    card.innerHTML = '<div class="htxt">' + esc(text) + '</div>' +
      '<div class="hfoot"><span class="href">' + esc(bname) + ' · حديث ' + ar(num) + '</span>' +
      '<span class="hact">' +
      '<button class="icon-btn" data-a="copy" aria-label="انسخ"><svg viewBox="0 0 24 24"><path d="M9 2h9a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-2v-2h2V4H9v2H7V4a2 2 0 0 1 2-2zm-2 4h9a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zm0 2v12h9V8H7z"/></svg></button>' +
      '<button class="icon-btn" data-a="share" aria-label="شارك"><svg viewBox="0 0 24 24"><path d="M18 16a3 3 0 0 0-2.3 1.1l-6.2-3.4a3.1 3.1 0 0 0 0-1.4l6.2-3.4A3 3 0 1 0 15 7l-6.2 3.4a3 3 0 1 0 0 3.2L15 17a3 3 0 1 0 3-1z"/></svg></button>' +
      ((window.dwCanSpeak && window.dwCanSpeak()) ? '<button class="icon-btn" data-a="speak" aria-label="اسمع"><svg viewBox="0 0 24 24"><path d="M4 9h3l4-4v14l-4-4H4V9zm11.5-1.3a1 1 0 0 1 1.4 0A5.5 5.5 0 0 1 18.5 12a5.5 5.5 0 0 1-1.6 4.3 1 1 0 1 1-1.4-1.4A3.5 3.5 0 0 0 16.5 12a3.5 3.5 0 0 0-1-2.5 1 1 0 0 1 0-1.4z"/></svg></button>' : '') +
      '</span></div>';
    var full = text + ' — ' + bname + '، حديث ' + num;
    $('[data-a=copy]', card).onclick = function () { D.copy(full); };
    $('[data-a=share]', card).onclick = function () { D.share('حديث', full); };
    var spk = $('[data-a=speak]', card);
    if (spk) spk.onclick = function () { D.speak(text); };
    return card;
  }

  function renderBooks() {
    var frag = document.createDocumentFragment();
    var bar = el('div', 'chips');
    bar.style.marginBottom = '10px';
    var b = el('a', 'chip', '‹ المواضيع');
    b.href = '#/hadith';
    bar.appendChild(b);
    frag.appendChild(bar);
    var rows = el('div', 'rows');
    rows.id = 'bookRows';
    rows.innerHTML = '<div class="loading">…</div>';
    frag.appendChild(rows);
    D.view.appendChild(frag);

    booksMeta().then(function (meta) {
      var rows = document.getElementById('bookRows');
      rows.innerHTML = '';
      Object.keys(meta).forEach(function (k) {
        var bk = meta[k];
        var r = el('a', 'row');
        r.href = '#/hadith/b/' + k;
        r.innerHTML = '<div class="num">' + ar(bk.sections.length) + '</div>' +
          '<div class="grow"><div class="t">' + esc(bk.name) + '</div>' +
          '<div class="s">' + ar(bk.count) + ' حديث</div></div><div class="arrow">‹</div>';
        rows.appendChild(r);
      });
    });
  }

  function renderBook(id) {
    var frag = document.createDocumentFragment();
    var bar = el('div', 'chips');
    bar.style.marginBottom = '10px';
    var b = el('a', 'chip', '‹ الكتب');
    b.href = '#/hadith/books';
    bar.appendChild(b);
    frag.appendChild(bar);
    var rows = el('div', 'rows');
    rows.id = 'secRows';
    rows.innerHTML = '<div class="loading">…</div>';
    frag.appendChild(rows);
    D.view.appendChild(frag);

    booksMeta().then(function (meta) {
      var bk = meta[id];
      if (!bk) { document.getElementById('secRows').innerHTML = '<div class="empty">الكتاب مش موجود</div>'; return; }
      var rows = document.getElementById('secRows');
      rows.innerHTML = '';
      bk.sections.forEach(function (s) {
        var r = el('a', 'row');
        r.href = '#/hadith/s/' + id + '/' + s.n;
        var title = s.t || 'أحاديث متفرقة';
        r.innerHTML = '<div class="num">' + ar(s.n) + '</div>' +
          '<div class="grow"><div class="t">' + esc(title) + '</div>' +
          '<div class="s">' + ar(s.c) + ' حديث</div></div><div class="arrow">‹</div>';
        rows.appendChild(r);
      });
    });
  }

  function renderSection(book, sec) {
    var frag = document.createDocumentFragment();
    var bar = el('div', 'chips');
    bar.style.marginBottom = '10px';
    var b = el('a', 'chip', '‹ الأبواب');
    b.href = '#/hadith/b/' + book;
    bar.appendChild(b);
    frag.appendChild(bar);
    var out = el('div', '');
    out.id = 'secOut';
    out.innerHTML = '<div class="loading">بنجيب الأحاديث…</div>';
    frag.appendChild(out);
    D.view.appendChild(frag);

    Promise.all([booksMeta(), D.getJSON('data/hadith/s/' + book + '-' + sec + '.json')]).then(function (res) {
      var meta = res[0], items = res[1];
      var out = document.getElementById('secOut');
      out.innerHTML = '';
      var shown = 12;
      var box = el('div', '');
      out.appendChild(box);
      var more = el('button', 'btn ghost wide', 'اعرض المزيد');
      more.style.marginTop = '10px';
      function draw() {
        box.innerHTML = '';
        items.slice(0, shown).forEach(function (it) { box.appendChild(hadithCard(book, it[0], it[1], meta)); });
        more.style.display = shown < items.length ? 'block' : 'none';
        more.textContent = 'اعرض المزيد (' + ar(items.length - shown) + ')';
      }
      draw();
      more.onclick = function () { shown += 12; draw(); };
      out.appendChild(more);
    }).catch(function () {
      document.getElementById('secOut').innerHTML = '<div class="empty">مش قادرين نجيب الأحاديث</div>';
    });
  }

  /* ================= الأدعية والأذكار ================= */
  function renderDuaHome() {
    var frag = document.createDocumentFragment();
    var c1 = el('a', 'card');
    c1.href = '#/dua/adhkar';
    c1.innerHTML = '<div class="row" style="padding:0"><div class="num">☀</div>' +
      '<div class="grow"><div class="t">أذكار وأدعية مأثورة</div>' +
      '<div class="s">أذكار الصباح والمساء والنوم والصلاة… من حصن المسلم</div></div><div class="arrow">‹</div></div>';
    frag.appendChild(c1);

    var c2 = el('a', 'card');
    c2.href = '#/dua/mine';
    c2.innerHTML = '<div class="row" style="padding:0"><div class="num">♡</div>' +
      '<div class="grow"><div class="t">دعواتي المحفوظة</div>' +
      '<div class="s">الدعوات اللي حفظتها + دعوة جديدة على مزاجك</div></div><div class="arrow">‹</div></div>';
    frag.appendChild(c2);

    var c3 = el('div', 'card');
    c3.innerHTML = '<div class="sect-title" style="margin:0 0 6px"><h2>اسمك في الدعاء</h2></div>' +
      '<p class="muted">اكتب اسمك عشان الدعوات تبقى باسمك.</p>';
    var inp = document.createElement('input');
    inp.type = 'text';
    inp.placeholder = 'اسمك';
    inp.value = settings.name || '';
    inp.style.marginTop = '10px';
    inp.style.maxWidth = '100%';
    inp.style.width = '100%';
    var b = el('button', 'btn primary sm', 'احفظ');
    b.style.marginTop = '10px';
    b.onclick = function () {
      settings.name = inp.value.trim();
      save(S.settings, settings);
      D.toast('اتحفظ يا ' + (settings.name || 'صاحبي'));
    };
    c3.appendChild(inp);
    c3.appendChild(b);
    frag.appendChild(c3);

    var wa = el('a', 'btn primary wide', 'تواصل معانا على واتساب');
    wa.href = D.waLink(); wa.target = '_blank';
    wa.style.marginTop = '14px';
    frag.appendChild(wa);

    D.view.appendChild(frag);
  }

  function renderAdhkarList() {
    var frag = document.createDocumentFragment();
    var bar = el('div', 'chips');
    bar.style.marginBottom = '10px';
    var b = el('a', 'chip', '‹ الأدعية');
    b.href = '#/dua';
    bar.appendChild(b);
    frag.appendChild(bar);

    var box = el('div', 'searchbox');
    box.style.marginBottom = '10px';
    box.innerHTML = '<svg viewBox="0 0 24 24"><path d="M10 3a7 7 0 0 1 5.6 11.2l4.6 4.6a1 1 0 0 1-1.4 1.4l-4.6-4.6A7 7 0 1 1 10 3zm0 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"/></svg>';
    var inp = document.createElement('input');
    inp.type = 'search';
    inp.placeholder = 'دوّر على ذكر…';
    box.appendChild(inp);
    frag.appendChild(box);

    var rows = el('div', 'rows');
    rows.id = 'adhkarRows';
    rows.innerHTML = '<div class="loading">…</div>';
    frag.appendChild(rows);
    D.view.appendChild(frag);

    D.getJSON('data/adhkar.json').then(function (chs) {
      window.__ADHKAR = chs;
      var rows = document.getElementById('adhkarRows');
      function draw(q) {
        rows.innerHTML = '';
        chs.filter(function (c) { return !q || c.title.indexOf(q) !== -1; }).forEach(function (c) {
          var r = el('a', 'row');
          r.href = '#/dua/c/' + c.id;
          r.innerHTML = '<div class="num">' + ar(c.items.length) + '</div>' +
            '<div class="grow"><div class="t">' + esc(c.title) + '</div></div><div class="arrow">‹</div>';
          rows.appendChild(r);
        });
      }
      draw('');
      inp.oninput = function () { draw(inp.value.trim()); };
    }).catch(function () {
      document.getElementById('adhkarRows').innerHTML = '<div class="empty">مش قادرين نجيب الأذكار</div>';
    });
  }

  function renderAdhkarChapter(id) {
    var frag = document.createDocumentFragment();
    var bar = el('div', 'chips');
    bar.style.marginBottom = '10px';
    var b = el('a', 'chip', '‹ الأذكار');
    b.href = '#/dua/adhkar';
    bar.appendChild(b);
    frag.appendChild(bar);
    var out = el('div', '');
    out.innerHTML = '<div class="loading">…</div>';
    frag.appendChild(out);
    D.view.appendChild(frag);

    D.getJSON('data/adhkar.json').then(function (chs) {
      var c = chs.filter(function (x) { return String(x.id) === String(id); })[0];
      out.innerHTML = '';
      if (!c) { out.innerHTML = '<div class="empty">الذكر مش موجود</div>'; return; }
      out.appendChild(el('div', 'sect-title', '<h2>' + esc(c.title) + '</h2>'));
      c.items.forEach(function (it, i) {
        var card = el('div', 'dcard');
        var rep = it.r || 1;
        card.innerHTML = '<div class="dtxt">' + esc(it.t) + '</div>' +
          '<div class="dfoot"><span class="rep" data-i="' + i + '">' + (rep > 1 ? 'التكرار: ' + ar(rep) : 'مرة واحدة') + '</span>' +
          '<span class="hact">' +
          '<button class="icon-btn" data-a="copy"><svg viewBox="0 0 24 24"><path d="M9 2h9a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-2v-2h2V4H9v2H7V4a2 2 0 0 1 2-2zm-2 4h9a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zm0 2v12h9V8H7z"/></svg></button>' +
          ((window.dwCanSpeak && window.dwCanSpeak()) ? '<button class="icon-btn" data-a="speak"><svg viewBox="0 0 24 24"><path d="M4 9h3l4-4v14l-4-4H4V9zm11.5-1.3a1 1 0 0 1 1.4 0A5.5 5.5 0 0 1 18.5 12a5.5 5.5 0 0 1-1.6 4.3 1 1 0 1 1-1.4-1.4A3.5 3.5 0 0 0 16.5 12a3.5 3.5 0 0 0-1-2.5 1 1 0 0 1 0-1.4z"/></svg></button>' : '') +
          '</span></div>';
        var left = rep, elRep = $('.rep', card);
        card.addEventListener('click', function (e) {
          if (e.target.closest('.icon-btn')) return;
          if (left > 0) {
            left--;
            elRep.textContent = left > 0 ? 'فاضل ' + ar(left) : 'خلص ✓';
            elRep.classList.toggle('done', left === 0);
            if (navigator.vibrate) navigator.vibrate(12);
          }
        });
        $('[data-a=copy]', card).onclick = function () { D.copy(it.t); };
        var spk2 = $('[data-a=speak]', card);
        if (spk2) spk2.onclick = function () { D.speak(it.t); };
        out.appendChild(card);
      });
      out.appendChild(el('p', 'note', 'المصدر: حصن المسلم — أذكار وأدعية من الكتاب والسنة. اضغط على الذكر عشان تعدّه.'));
    });
  }

  function renderMine() {
    var favs = load(S.favs, []);
    var DUAS = window.DUAS || [];
    var frag = document.createDocumentFragment();
    var bar = el('div', 'chips');
    bar.style.marginBottom = '10px';
    var b = el('a', 'chip', '‹ الأدعية');
    b.href = '#/dua';
    bar.appendChild(b);
    frag.appendChild(bar);

    var newBtn = el('button', 'btn primary wide', 'دعوة جديدة');
    newBtn.onclick = function () {
      var profile = { name: settings.name || '', status: 'work', married: 'yes', kids: 'no' };
      var d = window.pickDua(profile, load(S.duaHist, []), new Date());
      if (!d) return;
      D.sheet('<h3>دعوة</h3><p class="ayah" style="font-size:21px">' + esc(d.t) + '</p>' +
        '<div class="acts"><button class="btn primary sm" onclick="dwCopy(' + JSON.stringify(d.t).replace(/"/g, '&quot;') + ')">انسخ</button>' +
        '<button class="btn ghost sm" onclick="dwSpeak(' + JSON.stringify(d.t).replace(/"/g, '&quot;') + ')">اسمع</button>' +
        '<button class="btn ghost sm" onclick="closeSheet()">قفل</button></div>');
    };
    frag.appendChild(newBtn);

    frag.appendChild(el('div', 'sect-title', '<h2>المحفوظة (' + ar(favs.length) + ')</h2>'));
    if (!favs.length) {
      frag.appendChild(el('div', 'empty', 'لسه مفيش دعوات محفوظة. من الرئيسية اضغط ♡ على الدعوة اللي تعجبك.'));
    } else {
      favs.forEach(function (id) {
        var d = DUAS.filter(function (x) { return x.id === id; })[0];
        if (!d) return;
        var card = el('div', 'dcard');
        card.innerHTML = '<div class="dtxt">' + esc(window.duaFill ? window.duaFill(d.t, { name: settings.name || '' }) : d.t) + '</div>' +
          '<div class="dfoot"><span class="rep">محفوظة</span><span class="hact"><button class="icon-btn" data-a="del"><svg viewBox="0 0 24 24"><path d="M6 7h12l-1 13a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L6 7zm3-4h6l1 2h4v2H4V5h4l1-2z"/></svg></button></span></div>';
        $('[data-a=del]', card).onclick = function () {
          var nf = favs.filter(function (x) { return x !== id; });
          save(S.favs, nf);
          D.renderRoute();
        };
        frag.appendChild(card);
      });
    }
    D.view.appendChild(frag);
  }

  /* ================= الفقه ================= */
  function renderFiqhHome() {
    var frag = document.createDocumentFragment();
    var head = el('div', 'card');
    head.innerHTML = '<p class="muted">اختار موضوع تشوف فيه آراء الفقهاء من المذاهب الأربعة، والدليل، والمصدر. ' +
      'دي ملخصات من كتب الفقه المعتمدة — ولو محتاج فتوى في حالتك بالذات، اسأل عالم.</p>';
    frag.appendChild(head);
    var rows = el('div', 'rows');
    rows.id = 'fiqhRows';
    rows.style.marginTop = '12px';
    rows.innerHTML = '<div class="loading">…</div>';
    frag.appendChild(rows);
    D.view.appendChild(frag);

    D.getJSON('data/fiqh.json').then(function (topics) {
      window.__FIQH = topics;
      var rows = document.getElementById('fiqhRows');
      rows.innerHTML = '';
      topics.forEach(function (t) {
        var r = el('a', 'row');
        r.href = '#/fiqh/t/' + t.id;
        r.innerHTML = '<div class="num">' + esc(t.icon || '◆') + '</div>' +
          '<div class="grow"><div class="t">' + esc(t.title) + '</div>' +
          '<div class="s">' + esc(t.q || '') + '</div></div><div class="arrow">‹</div>';
        rows.appendChild(r);
      });
    }).catch(function () {
      document.getElementById('fiqhRows').innerHTML = '<div class="empty">مش قادرين نجيب المواضيع</div>';
    });
  }

  function renderFiqhTopic(id) {
    var frag = document.createDocumentFragment();
    var bar = el('div', 'chips');
    bar.style.marginBottom = '10px';
    var b = el('a', 'chip', '‹ الفقه');
    b.href = '#/fiqh';
    bar.appendChild(b);
    frag.appendChild(bar);
    var out = el('div', '');
    out.innerHTML = '<div class="loading">…</div>';
    frag.appendChild(out);
    D.view.appendChild(frag);

    var src = window.__FIQH ? Promise.resolve(window.__FIQH) : D.getJSON('data/fiqh.json');
    src.then(function (topics) {
      var t = topics.filter(function (x) { return x.id === id; })[0];
      out.innerHTML = '';
      if (!t) { out.innerHTML = '<div class="empty">الموضوع مش موجود</div>'; return; }
      var card = el('div', 'card');
      var html = '<h2 style="font-size:17px;color:var(--green)">' + esc(t.title) + '</h2>' +
        '<p class="muted" style="margin-top:6px">' + esc(t.q || '') + '</p>' +
        '<div style="height:1px;background:var(--line);margin:12px 0"></div>' +
        '<p style="font-size:14px;line-height:1.9">' + esc(t.summary || '') + '</p>';
      (t.views || []).forEach(function (v) {
        html += '<div class="view-block"><span class="sch">' + esc(v.s) + '</span><p>' + esc(v.t) + '</p></div>';
      });
      if (t.evidence) {
        html += '<div style="height:1px;background:var(--line);margin:14px 0"></div>' +
          '<p class="muted" style="font-weight:700;color:var(--gold)">الدليل</p>' +
          '<p style="font-size:13.5px;line-height:1.9;margin-top:4px">' + esc(t.evidence) + '</p>';
      }
      if (t.refs) {
        html += '<p class="muted" style="margin-top:12px"><b>المراجع:</b> ' + esc(t.refs) + '</p>';
      }
      card.innerHTML = html;
      out.appendChild(card);
      out.appendChild(el('p', 'note', 'الملخص ده للاسترشاد، والفتوى في حالتك بترجع لعالم متخصص.'));
      var wa = el('a', 'btn primary wide', 'اسأل عن الموضوع ده');
      wa.href = D.waLink(); wa.target = '_blank';
      wa.style.marginTop = '12px';
      out.appendChild(wa);
    });
  }

  /* ================= التنزيل ================= */
  function renderInstall() {
    var standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
    var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    var frag = document.createDocumentFragment();

    var card = el('div', 'card');
    if (standalone) {
      card.innerHTML = '<h2 style="font-size:17px;color:var(--green)">التطبيق متسطّب عندك ✓</h2>' +
        '<p class="muted" style="margin-top:8px">إنت فاتح التطبيق من الشاشة الرئيسية. كده بيشتغل من غير إنترنت في الأقسام اللي فتحتها، وبيفتح على طول.</p>';
    } else if (isIOS) {
      card.innerHTML = '<h2 style="font-size:17px;color:var(--green)">نزّل التطبيق على الآيفون</h2>' +
        '<p class="muted" style="margin-top:6px">لازم تفتحه من سفاري (مش كروم) وتعمله إضافة للشاشة الرئيسية:</p>' +
        '<ol class="steps">' +
        '<li>افتح اللينك ده في سفاري على الآيفون.</li>' +
        '<li>اضغط زرار المشاركة <b>⬆️</b> اللي تحت في النص.</li>' +
        '<li>انزل في القايمة واختار <b>«إضافة إلى الشاشة الرئيسية» (Add to Home Screen)</b>.</li>' +
        '<li>اضغط <b>إضافة</b> — هيظهر أيقونة «دعواتي» مع تطبيقاتك.</li>' +
        '</ol>' +
        '<p class="muted">بعد كده افتحه من الأيقونة: هيبقى شكله تطبيق كامل من غير شريط المتصفح.</p>';
    } else {
      card.innerHTML = '<h2 style="font-size:17px;color:var(--green)">نزّل التطبيق على الموبايل</h2>' +
        '<p class="muted" style="margin-top:6px">من قايمة المتصفح (⋮) اختار <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.</p>';
    }
    frag.appendChild(card);

    var prompt = window.__installPrompt;
    if (prompt && !standalone) {
      var b = el('button', 'btn primary wide', 'ثبّت التطبيق دلوقتي');
      b.style.marginTop = '12px';
      b.onclick = function () {
        prompt.prompt();
        prompt.userChoice.then(function () { window.__installPrompt = null; });
      };
      frag.appendChild(b);
    }

    var info = el('div', 'card');
    info.style.marginTop = '12px';
    info.innerHTML = '<div class="kv"><span>الحجم</span><b>بيحمّل البيانات أول مرة وبعدين بيشتغل أوفلاين</b></div>' +
      '<div class="kv"><span>الإشعارات</span><b>وقت كل صلاة (والتطبيق مفتوح على iOS قبل 16.4)</b></div>' +
      '<div class="kv"><span>التكلفة</span><b>مجاني بالكامل</b></div>';
    frag.appendChild(info);

    var wa = el('a', 'btn primary wide', 'تواصل معانا على واتساب');
    wa.href = D.waLink(); wa.target = '_blank';
    wa.style.marginTop = '14px';
    frag.appendChild(wa);

    D.view.appendChild(frag);
  }

  /* ================= المسارات ================= */
  D.route(/^hadith$/, renderHadithHome);
  D.route(/^hadith\/t\/([a-z]+)$/, function (m) { renderTopic(m[1]); });
  D.route(/^hadith\/books$/, renderBooks);
  D.route(/^hadith\/b\/([a-z]+)$/, function (m) { renderBook(m[1]); });
  D.route(/^hadith\/s\/([a-z]+)\/(\d+)$/, function (m) { renderSection(m[1], m[2]); });
  D.route(/^dua$/, renderDuaHome);
  D.route(/^dua\/adhkar$/, renderAdhkarList);
  D.route(/^dua\/c\/(\d+)$/, function (m) { renderAdhkarChapter(m[1]); });
  D.route(/^dua\/mine$/, renderMine);
  D.route(/^fiqh$/, renderFiqhHome);
  D.route(/^fiqh\/t\/([a-z-]+)$/, function (m) { renderFiqhTopic(m[1]); });
  D.route(/^install$/, renderInstall);

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    window.__installPrompt = e;
    var parts = (location.hash.replace(/^#/, '') || '/').split('/').filter(Boolean);
    if (!parts.length || parts[0] === 'home') D.renderRoute();
  });
})();

/* دعواتي — جزء القرآن: قائمة السور، القراءة، البحث */
(function () {
  'use strict';
  var D = window.__DW;
  if (!D) return;
  var $ = D.$, el = D.el, ar = D.ar, esc = D.esc, load = D.load, save = D.save, S = D.S, settings = D.settings;

  var DIAC = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
  function norm(s) {
    return String(s).replace(DIAC, '')
      .replace(/[\u0671\u0623\u0625\u0622]/g, '\u0627')
      .replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647')
      .replace(/\u0624/g, '\u0648').replace(/\u0626/g, '\u064A')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/\s+/g, ' ').trim();
  }

  function surahs() { return D.getJSON('data/quran/surahs.json'); }
  function surahFile(n) { return D.getJSON('data/quran/s/' + ('00' + n).slice(-3) + '.json'); }

  /* ---------- تلاوة الآيات: تسجيلات حقيقية لقُرّاء ---------- */
  var RECITERS = [
    { id: 'Minshawy_Murattal_128kbps', name: 'المنشاوي (مرتل)' },
    { id: 'Alafasy_128kbps', name: 'مشاري العفاسي' },
    { id: 'Abdul_Basit_Murattal_192kbps', name: 'عبد الباسط عبد الصمد' }
  ];
  var audio = null, queue = [], cur = null, playing = false, liveAyah = null;

  function pad3(n) { return ('000' + n).slice(-3); }
  function reciterId() {
    var id = settings.reciter;
    var ok = RECITERS.filter(function (r) { return r.id === id; })[0];
    return ok ? ok.id : RECITERS[0].id;
  }
  function ayahUrl(sn, an) {
    return 'https://everyayah.com/data/' + reciterId() + '/' + pad3(sn) + pad3(an) + '.mp3';
  }
  function markLive(an) {
    if (liveAyah) { liveAyah.classList.remove('live'); liveAyah = null; }
    if (an == null) return;
    var node = document.getElementById('ay-' + an);
    if (node) { node.classList.add('live'); liveAyah = node; }
  }
  function scrollToAyah(an) {
    var node = document.getElementById('ay-' + an);
    if (node && node.scrollIntoView) {
      try { node.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { node.scrollIntoView(); }
    }
  }
  function ensureAudio() {
    if (audio) return audio;
    audio = new Audio();
    audio.preload = 'auto';
    audio.addEventListener('ended', function () { queue.shift(); playNext(); });
    audio.addEventListener('error', function () {
      if (!playing) return;
      stopAudio(true);
      D.toast('الصوت مش راضي يجيب — اتأكد من النت وجرّب تاني');
    });
    return audio;
  }
  function updateBar() {
    var btn = document.getElementById('qPlayBtn');
    if (btn) btn.innerHTML = playing ? '⏹ وقف التلاوة' : '▶ اسمع من الأول';
  }
  function playNext() {
    if (!queue.length || !cur) { stopAudio(true); return; }
    var an = queue[0];
    var a = ensureAudio();
    a.src = ayahUrl(cur.n, an);
    markLive(an);
    scrollToAyah(an);
    playing = true;
    updateBar();
    var pr = a.play();
    if (pr && pr.catch) pr.catch(function () {
      stopAudio(true);
      D.toast('دوس على الآية نفسها عشان الصوت يشتغل');
    });
  }
  function stopAudio(quiet) {
    if (audio) { try { audio.pause(); } catch (e) {} }
    queue = []; playing = false;
    markLive(null);
    updateBar();
    if (!quiet) D.toast('وقفنا التلاوة');
  }
  function playFrom(s, an) {
    if (!s || !s.ayahs) return;
    var nums = s.ayahs.map(function (x) { return x[0]; });
    var i = nums.indexOf(an);
    if (i < 0) return;
    cur = s;
    if (playing && audio && !audio.paused && queue[0] === an) { stopAudio(true); return; }
    queue = nums.slice(i);
    playNext();
  }
  window.__dwQuranPlay = function (sn, an) {
    if (cur && cur.n === sn) { playFrom(cur, an); return; }
    surahFile(sn).then(function (s) { playFrom(s, an); });
  };
  window.__dwQuranStop = function () { stopAudio(false); };

  window.addEventListener('hashchange', function () { if (playing) stopAudio(true); });

  /* ---------- قائمة السور ---------- */
  function renderList() {
    var frag = document.createDocumentFragment();

    var box = el('div', 'searchbox');
    box.innerHTML = '<svg viewBox="0 0 24 24"><path d="M10 3a7 7 0 0 1 5.6 11.2l4.6 4.6a1 1 0 0 1-1.4 1.4l-4.6-4.6A7 7 0 1 1 10 3zm0 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"/></svg>';
    var inp = document.createElement('input');
    inp.type = 'search';
    inp.placeholder = 'ابحث في نص القرآن كله…';
    inp.setAttribute('enterkeyhint', 'search');
    box.appendChild(inp);
    box.style.marginBottom = '12px';
    frag.appendChild(box);

    var last = load(S.lastRead, null);
    var rows = el('div', 'rows');
    rows.id = 'surahRows';
    frag.appendChild(rows);

    var goSearch = function () {
      var q = inp.value.trim();
      if (!q) return;
      D.go('#/search?q=' + encodeURIComponent(q));
    };
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); goSearch(); } });
    inp.addEventListener('search', goSearch);

    if (last) {
      var c = el('div', 'card');
      c.style.marginBottom = '12px';
      c.innerHTML = '<div class="row" style="padding:0"><div class="num">' + ar(last.n) + '</div>' +
        '<div class="grow"><div class="t">كمّل سورة ' + esc(last.name) + '</div>' +
        '<div class="s">آية ' + ar(last.a) + '</div></div><div class="arrow">‹</div></div>';
      c.onclick = function () { D.go('#/quran/' + last.n); };
      frag.appendChild(c);
    }

    D.view.appendChild(frag);

    surahs().then(function (list) {
      var rows = document.getElementById('surahRows');
      rows.innerHTML = '';
      list.forEach(function (s) {
        var r = el('a', 'row');
        r.href = '#/quran/' + s.n;
        r.innerHTML = '<div class="num">' + ar(s.n) + '</div>' +
          '<div class="grow"><div class="t">سورة ' + esc(s.name) + '</div>' +
          '<div class="s">' + s.type + ' · ' + ar(s.ayahs) + ' آية</div></div>' +
          '<div class="arrow">‹</div>';
        rows.appendChild(r);
      });
    }).catch(function () {
      document.getElementById('surahRows').innerHTML = '<div class="empty">مش قادرين نجيب قائمة السور</div>';
    });
  }

  /* ---------- قراءة سورة ---------- */
  function renderSurah(n) {
    n = parseInt(n, 10);
    var frag = document.createDocumentFragment();

    var bar = el('div', 'chips');
    bar.style.marginBottom = '10px';
    var back = el('a', 'chip', '‹ السور');
    back.href = '#/quran';
    bar.appendChild(back);
    var prev = el('a', 'chip', 'السابقة');
    if (n > 1) { prev.href = '#/quran/' + (n - 1); } else { prev.style.opacity = '.4'; }
    bar.appendChild(prev);
    var next = el('a', 'chip', 'التالية');
    if (n < 114) { next.href = '#/quran/' + (n + 1); } else { next.style.opacity = '.4'; }
    bar.appendChild(next);

    var fs = el('div', 'chips');
    fs.style.marginRight = 'auto';
    fs.style.gap = '6px';
    var minus = el('button', 'chip fsbtn', 'أ−');
    minus.setAttribute('aria-label', 'تصغير خط القرآن');
    var plus = el('button', 'chip fsbtn', 'أ+');
    plus.setAttribute('aria-label', 'تكبير خط القرآن');
    fs.appendChild(minus); fs.appendChild(plus);
    bar.appendChild(fs);
    frag.appendChild(bar);

    var card = el('div', 'card');
    card.id = 'surahCard';
    card.innerHTML = '<div class="loading">بنفتح السورة…</div>';
    frag.appendChild(card);
    D.view.appendChild(frag);

    var applyFs = function () {
      card.style.setProperty('--qfs', settings.qfs + 'px');
    };
    applyFs();
    minus.onclick = function () { settings.qfs = Math.max(18, settings.qfs - 2); save(S.settings, settings); applyFs(); };
    plus.onclick = function () { settings.qfs = Math.min(40, settings.qfs + 2); save(S.settings, settings); applyFs(); };

    surahFile(n).then(function (s) {
      cur = s;
      var html = '<div class="surah-head"><div class="nm">سورة ' + esc(s.name) + '</div>' +
        '<div class="mt">' + ar(s.ayahs.length) + ' آية</div></div>';
      if (n !== 1 && n !== 9) html += '<div class="bismillah">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>';
      html += '<div class="ayah" id="ayahBox"></div>';
      card.innerHTML = html;

      var player = el('div', 'qplayer');
      var opts = RECITERS.map(function (r) {
        return '<option value="' + r.id + '"' + (r.id === reciterId() ? ' selected' : '') + '>' + esc(r.name) + '</option>';
      }).join('');
      player.innerHTML = '<button class="btn primary sm" id="qPlayBtn">▶ اسمع من الأول</button>' +
        '<select id="qReciter" aria-label="اختيار القارئ">' + opts + '</select>';
      card.insertBefore(player, document.getElementById('ayahBox'));
      var sel = document.getElementById('qReciter');
      sel.onchange = function () {
        settings.reciter = sel.value; save(S.settings, settings);
        if (playing && cur) { var from = queue[0]; stopAudio(true); playFrom(cur, from); }
      };
      document.getElementById('qPlayBtn').onclick = function () {
        if (playing) { stopAudio(false); return; }
        playFrom(s, s.ayahs[0][0]);
      };

      var box = document.getElementById('ayahBox');
      s.ayahs.forEach(function (a) {
        var span = document.createElement('span');
        span.className = 'ayah-s';
        span.id = 'ay-' + a[0];
        span.innerHTML = esc(a[1]) + ' <span class="mark">' + ar(a[0]) + '</span> ';
        span.onclick = function () {
          playFrom(s, a[0]);
          ayahSheet(s.n, s.name, a[0], a[1]);
        };
        box.appendChild(span);
      });
      var last = load(S.lastRead, {});
      save(S.lastRead, { n: s.n, name: s.name, a: last.n === s.n ? last.a : 1, at: Date.now() });
    }).catch(function () {
      card.innerHTML = '<div class="empty">السورة مش راضية تفتح. جرّب تفتح النت مرة وتاني.</div>';
    });
  }

  function ayahSheet(sn, sname, an, text) {
    D.sheet('<h3>سورة ' + esc(sname) + ' — آية ' + ar(an) + '</h3>' +
      '<p class="ayah" style="font-size:21px">' + esc(text) + '</p>' +
      '<div class="acts">' +
      '<button class="btn primary sm" onclick="dwCopy(' + JSON.stringify(text).replace(/"/g, '&quot;') + ')">انسخ الآية</button>' +
      '<button class="btn ghost sm" onclick="dwShare(\'آية\', ' + JSON.stringify(text + ' — سورة ' + sname + ' (' + an + ')').replace(/"/g, '&quot;') + ')">شارك</button>' +
      '<button class="btn primary sm" onclick="__dwQuranPlay(' + sn + ',' + an + ')">▶ اسمع الآية</button>' +
      '<button class="btn ghost sm" onclick="__dwQuranStop()">⏹ وقف</button>' +
      '</div>' +
      '<div class="acts"><button class="btn ghost sm" onclick="closeSheet()">قفل</button></div>');
  }

  /* ---------- البحث ---------- */
  var searchData = null;
  function renderSearch(q) {
    var frag = document.createDocumentFragment();
    var box = el('div', 'searchbox');
    box.innerHTML = '<svg viewBox="0 0 24 24"><path d="M10 3a7 7 0 0 1 5.6 11.2l4.6 4.6a1 1 0 0 1-1.4 1.4l-4.6-4.6A7 7 0 1 1 10 3zm0 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"/></svg>';
    var inp = document.createElement('input');
    inp.type = 'search';
    inp.value = q || '';
    inp.placeholder = 'ابحث في نص القرآن كله…';
    box.appendChild(inp);
    frag.appendChild(box);

    var out = el('div', '');
    out.id = 'searchOut';
    out.style.marginTop = '12px';
    out.innerHTML = '<div class="loading">بندور…</div>';
    frag.appendChild(out);

    var back = el('a', 'chip', '‹ السور');
    back.href = '#/quran';
    back.style.marginTop = '12px';
    frag.appendChild(back);

    D.view.appendChild(frag);

    var run = function () {
      var term = inp.value.trim();
      if (!term) return;
      if (location.hash.indexOf('q=') === -1) { D.go('#/search?q=' + encodeURIComponent(term)); return; }
      doSearch(term);
    };
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); run(); } });
    inp.addEventListener('search', run);
    if (q) doSearch(q);
    else document.getElementById('searchOut').innerHTML = '<div class="empty">اكتب كلمة وندور عليها في ٦٢٣٦ آية</div>';
  }

  function doSearch(term) {
    var out = document.getElementById('searchOut');
    if (!out) return;
    out.innerHTML = '<div class="loading">بندور في القرآن كله…</div>';
    var q = norm(term);
    var words = q.split(' ').filter(function (w) { return w.length > 0; });
    if (!words.length) { out.innerHTML = '<div class="empty">اكتب كلمة الأول</div>'; return; }

    var go = function () {
      var hits = [];
      for (var i = 0; i < searchData.length && hits.length < 120; i++) {
        var t = searchData[i][2];
        var ok = true;
        for (var j = 0; j < words.length; j++) { if (t.indexOf(words[j]) === -1) { ok = false; break; } }
        if (ok) hits.push(searchData[i]);
      }
      showHits(hits, term, out);
    };

    if (searchData) { go(); return; }
    D.getJSON('data/quran/search.json').then(function (d) {
      searchData = d;
      go();
    }).catch(function () {
      out.innerHTML = '<div class="empty">مش قادرين نحمّل فهرس البحث. جرّب تاني والنت شغال.</div>';
    });
  }

  function showHits(hits, term, out) {
    if (!hits.length) {
      out.innerHTML = '<div class="empty">مفيش آية فيها «' + esc(term) + '» — جرّب كلمة تانية</div>';
      return;
    }
    surahs().then(function (list) {
      var names = {};
      list.forEach(function (s) { names[s.n] = s.name; });
      out.innerHTML = '<p class="muted" style="margin-bottom:10px">لقينا ' + ar(hits.length) + ' آية' + (hits.length >= 120 ? ' (أول ١٢٠)' : '') + '</p>';
      var groups = {};
      hits.forEach(function (h) { (groups[h[0]] = groups[h[0]] || []).push(h[1]); });
      var surahNums = Object.keys(groups).map(Number).slice(0, 12);
      var loaded = {};
      var box = el('div', '');
      out.appendChild(box);
      surahNums.forEach(function (sn) {
        surahFile(sn).then(function (s) {
          loaded[sn] = s;
          var card = el('div', 'card');
          card.style.marginBottom = '10px';
          var html = '<div class="sect-title" style="margin:0 0 8px"><h2>سورة ' + esc(names[sn] || s.name) + '</h2>' +
            '<a href="#/quran/' + sn + '">افتح السورة</a></div>';
          groups[sn].forEach(function (an) {
            var ay = s.ayahs.filter(function (a) { return a[0] === an; })[0];
            if (!ay) return;
            html += '<p class="ayah" style="font-size:19px;margin-bottom:10px">' + esc(ay[1]) +
              ' <span class="mark">' + ar(an) + '</span></p>';
          });
          card.innerHTML = html;
          box.appendChild(card);
        }).catch(function () {});
      });
    });
  }

  D.route(/^quran$/, function () { renderList(); });
  D.route(/^quran\/(\d+)$/, function (m) { renderSurah(m[1]); });
  D.route(/^search$/, function () { renderSearch(D.query().q || ''); });
})();

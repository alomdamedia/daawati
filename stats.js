/* دعواتي — عدّادات الاستخدام (مجانية، بدون تسجيل) + صفحة إدارية مخفية بمفتاح */
(function () {
  'use strict';
  var D = window.__DW;
  if (!D) return;
  var NS = 'daawati-alomda';
  var API = 'https://abacus.jasoncameron.dev';
  var ADMIN_KEY = 'omda-9x4k-26dec';

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function dayKey() {
    var d = new Date();
    return 'day-' + d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function hit(key) {
    return fetch(API + '/hit/' + NS + '/' + key, { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (j) { return j && typeof j.value === 'number' ? j.value : null; })
      .catch(function () { return null; });
  }
  function readOnce(key) {
    var ctl = null;
    var opt = { cache: 'no-store' };
    try { ctl = new AbortController(); opt.signal = ctl.signal; setTimeout(function () { try { ctl.abort(); } catch (e) {} }, 9000); } catch (e) {}
    return fetch(API + '/get/' + NS + '/' + key, opt)
      .then(function (r) {
        if (r.status === 404) return { v: 0, st: 'ok' };
        if (!r.ok) return { v: null, st: 'http ' + r.status };
        return r.json().then(function (j) {
          return { v: (j && typeof j.value === 'number') ? j.value : 0, st: 'ok' };
        });
      })
      .catch(function (e) { return { v: null, st: (e && e.name === 'AbortError') ? 'بطيء' : 'مفيش اتصال' }; });
  }
  function read(key) {
    return readOnce(key).then(function (a) {
      if (a.v != null) return a;
      return new Promise(function (res) {
        setTimeout(function () { readOnce(key).then(res); }, 700);
      });
    });
  }

  /* كل فتحة للتطبيق */
  hit('views-live');

  /* جلسة جديدة (مرة في كل جلسة متصفح) + عدّاد اليوم */
  try {
    if (!sessionStorage.getItem('dw.pv')) {
      sessionStorage.setItem('dw.pv', '1');
      hit('visits-live');
      hit(dayKey());
    }
  } catch (e) {
    hit('visits-live');
  }

  /* تثبيت: appinstalled على أندرويد، أو فتح من الشاشة الرئيسية على iOS */
  function markInstall(where) {
    var already = false;
    try { already = !!localStorage.getItem('dw.installed'); } catch (e) {}
    if (already) return;
    try { localStorage.setItem('dw.installed', where || '1'); } catch (e) {}
    hit('installs-live');
  }
  window.addEventListener('appinstalled', function () {
    markInstall('android');
    if (D.toast) D.toast('التطبيق اتثبت على جهازك ✓');
  });
  var standalone = false;
  try {
    standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true;
  } catch (e) {}
  if (standalone) markInstall('standalone');

  /* ---------------- صفحة إدارية مخفية (مش مربوطة في أي منيو) ---------------- */
  D.route(/^admin$/, function () {
    var given = D.query().k || '';
    if (given !== ADMIN_KEY) {
      var gate = el('div', 'card');
      gate.innerHTML = '<h2 style="font-size:17px;color:var(--green)">صفحة إدارية</h2>' +
        '<p class="muted" style="margin-top:6px">اكتب مفتاح الإدارة عشان تظهر الأرقام.</p>' +
        '<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;align-items:center">' +
        '<input id="admKey" type="password" inputmode="text" autocomplete="off" placeholder="مفتاح الإدارة" ' +
        'style="flex:1 1 150px;min-width:0;width:100%;padding:10px 12px;border-radius:12px;border:1px solid var(--line);font:inherit;background:#fff;color:var(--ink)">' +
        '<button class="btn primary sm" id="admGo">دخول</button></div>' +
        '<p class="muted" id="admErr" style="margin-top:10px;color:#a3372f"></p>';
      D.view.appendChild(gate);
      var inp = document.getElementById('admKey');
      var go = function () {
        var v = (inp.value || '').trim();
        if (v === ADMIN_KEY) { D.go('#/admin?k=' + encodeURIComponent(v)); return; }
        document.getElementById('admErr').textContent = 'المفتاح مش مظبوط. اتأكد منه وجرّب تاني.';
        if (D.toast) D.toast('المفتاح مش مظبوط');
      };
      document.getElementById('admGo').onclick = go;
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } });
      return;
    }
    var frag = document.createDocumentFragment();
    var card = el('div', 'card');
    card.innerHTML = '<h2 style="font-size:17px;color:var(--green)">إحصائيات الاستخدام</h2>' +
      '<p class="muted" style="margin-top:6px">صفحة إدارية — أرقام حقيقية من عدّاد Abacus المجاني، بتتحدث تلقائيًا كل ٢٠ ثانية.</p>' +
      '<div id="statRows" style="margin-top:10px"><div class="loading">بنجيب الأرقام…</div></div>' +
      '<p class="muted" id="statAt" style="margin-top:10px"></p>';
    frag.appendChild(card);

    var row = el('div', 'chips');
    row.style.marginTop = '12px';
    var refresh = el('button', 'btn ghost sm', 'حدّث الأرقام');
    var test = el('button', 'btn ghost sm', 'اختبر العدّاد');
    row.appendChild(refresh);
    row.appendChild(test);
    frag.appendChild(row);

    frag.appendChild(el('p', 'note', '«الزيارات» = جلسة فتح واحدة لكل متصفح (فتح تاني في نفس الجلسة مش بيزوّد). ' +
      '«مرات الفتح» = كل تحميل للصفحة. «النهارده» = جلسات اليوم. «التثبيت» = حدث التثبيت على أندرويد ' +
      'أو أول فتح من الشاشة الرئيسية على الآيفون (مرة واحدة لكل جهاز). ' +
      'الأرقام تقديرية: مانع الإعلانات أو الوضع الخاص بيمنع العد، ومسح بيانات المتصفح بيرجّع العد.'));

    D.view.appendChild(frag);

    function draw() {
      var box = document.getElementById('statRows');
      if (!box) return;
      box.innerHTML = '<div class="loading">بنجيب الأرقام…</div>';
      var keys = ['visits-live', 'views-live', dayKey(), 'installs-live'];
      Promise.all(keys.map(read))
        .then(function (res) {
          var v = res.map(function (x) { return x.v; });
          var bad = res.filter(function (x) { return x.v == null; }).length;
          var visits = v[0], views = v[1], today = v[2], installs = v[3];
          var pct = (visits && installs != null) ? Math.round(installs / visits * 100) : null;
          box.innerHTML = (bad === keys.length
            ? '<div class="empty" style="margin-bottom:10px">مش قادرين نجيب الأرقام من العدّاد دلوقتي.<br>' +
              'اتأكد إن فيه نت ودوس «حدّث الأرقام». لو فضلت فاضية، ابعتلي صورة الشاشة دي.</div>'
            : (bad ? '<div class="note" style="margin-bottom:10px">بعض الأرقام مش راجعة من العدّاد — ظاهرها «—».</div>' : '')) +
            '<div class="kv"><span>زيارات التطبيق (جلسات)</span><b>' + (visits == null ? '—' : ar(visits)) + '</b></div>' +
            '<div class="kv"><span>مرات فتح التطبيق (كل فتحة)</span><b>' + (views == null ? '—' : ar(views)) + '</b></div>' +
            '<div class="kv"><span>زيارات النهارده</span><b>' + (today == null ? '—' : ar(today)) + '</b></div>' +
            '<div class="kv"><span>تثبيت التطبيق</span><b>' + (installs == null ? '—' : ar(installs)) + '</b></div>' +
            '<div class="kv"><span>نسبة التثبيت من الزيارات</span><b>' + (pct == null ? '—' : ar(pct) + '٪') + '</b></div>';
          var at = document.getElementById('statAt');
          if (at) {
            var d = new Date();
            at.textContent = 'آخر قراءة: ' + ar(pad2(d.getHours())) + ':' + ar(pad2(d.getMinutes())) + ':' + ar(pad2(d.getSeconds())) +
              ' · حالة العدّاد: ' + (bad === 0 ? 'متصل ✓' : (bad === keys.length ? 'مفيش رد ✗' : 'رد ناقص (' + ar(bad) + ' من ' + ar(keys.length) + ')'));
          }
        });
    }

    refresh.onclick = draw;
    test.onclick = function () {
      test.textContent = '…';
      hit('views-live').then(function (v) {
        test.textContent = 'اختبر العدّاد';
        if (D.toast) D.toast('العدّاد رد: ' + (v == null ? 'مفيش رد' : v));
        draw();
      });
    };
    draw();
    var timer = setInterval(function () {
      if (!document.getElementById('statRows')) { clearInterval(timer); return; }
      draw();
    }, 20000);
  });

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function ar(n) { return D.ar ? D.ar(n) : String(n); }
})();

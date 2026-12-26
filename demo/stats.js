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
  function read(key) {
    return fetch(API + '/get/' + NS + '/' + key, { cache: 'no-store' })
      .then(function (r) { return r.status === 404 ? 0 : r.json(); })
      .then(function (j) { return j && typeof j.value === 'number' ? j.value : 0; })
      .catch(function () { return null; });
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
    if (D.query().k !== ADMIN_KEY) {
      D.view.innerHTML = '<div class="empty">الصفحة مش موجودة</div>';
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
      Promise.all([read('visits-live'), read('views-live'), read(dayKey()), read('installs-live')])
        .then(function (v) {
          var visits = v[0], views = v[1], today = v[2], installs = v[3];
          var pct = (visits && installs != null) ? Math.round(installs / visits * 100) : null;
          box.innerHTML =
            '<div class="kv"><span>زيارات التطبيق (جلسات)</span><b>' + (visits == null ? '—' : ar(visits)) + '</b></div>' +
            '<div class="kv"><span>مرات فتح التطبيق (كل فتحة)</span><b>' + (views == null ? '—' : ar(views)) + '</b></div>' +
            '<div class="kv"><span>زيارات النهارده</span><b>' + (today == null ? '—' : ar(today)) + '</b></div>' +
            '<div class="kv"><span>تثبيت التطبيق</span><b>' + (installs == null ? '—' : ar(installs)) + '</b></div>' +
            '<div class="kv"><span>نسبة التثبيت من الزيارات</span><b>' + (pct == null ? '—' : ar(pct) + '٪') + '</b></div>';
          var at = document.getElementById('statAt');
          if (at) {
            var d = new Date();
            at.textContent = 'آخر قراءة: ' + ar(pad2(d.getHours())) + ':' + ar(pad2(d.getMinutes())) + ':' + ar(pad2(d.getSeconds()));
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

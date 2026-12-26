/* دعواتي — أبلكيشن إسلامي شامل
   أجزاء الملف: الأساسيات والرئيسية | الصلاة | القرآن | الحديث والأدعية والفقه */
(function () {
  'use strict';

  /* ================= الأساسيات ================= */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var view = $('#view');

  var S = {
    settings: 'dw.settings',
    profile: 'dw.profile',
    favs: 'dw.favs',
    lastRead: 'dw.lastRead',
    timings: 'dw.timings',
    duaHist: 'dw.duaHist',
    notifLog: 'dw.notifLog'
  };

  function load(k, d) {
    try { var raw = localStorage.getItem(k); return raw == null ? d : JSON.parse(raw); }
    catch (e) { return d; }
  }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var settings = Object.assign({
    mode: 'gps', city: 'القاهرة', country: 'مصر', lat: null, lon: null, place: '',
    method: 5, school: 0, notify: true, pre: 10, qfs: 25, name: ''
  }, load(S.settings, {}));

  function setSetting(k, v) { settings[k] = v; save(S.settings, settings); }

  var AR_D = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return AR_D[+d]; });
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }
  function sheet(html) {
    var sh = $('#sheet');
    $('#sheetBody').innerHTML = html;
    sh.hidden = false;
    sh.onclick = function (e) { if (e.target === sh) closeSheet(); };
  }
  function closeSheet() { $('#sheet').hidden = true; }
  window.closeSheet = closeSheet;

  var dataCache = {};
  var CFG = window.DW_CONFIG || {};
  function dataURL(url) {
    if (!CFG.dataBase) return url;
    var base = CFG.dataBase;
    if (base.charAt(base.length - 1) !== '/') base += '/';
    return base + url;
  }
  function getJSON(url) {
    var real = dataURL(url);
    if (dataCache[real]) return Promise.resolve(dataCache[real]);
    return fetch(real).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (j) { dataCache[real] = j; return j; });
  }

  function copy(text, label) {
    var done = function () { toast(label || 'اتنسخ'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () { fallback(); });
    } else fallback();
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { toast('مش عارف أنسخ'); }
      document.body.removeChild(ta);
    }
  }
  function share(title, text) {
    if (navigator.share) { navigator.share({ title: title, text: text }).catch(function () {}); }
    else copy(text, 'اتنسخ، تقدر تلصقه في أي مكان');
  }
  window.dwCopy = copy;
  window.dwShare = share;

  /* ================= التبويبات والراوتر ================= */
  var ROUTES = [];
  function route(re, fn) { ROUTES.push({ re: re, fn: fn }); }

  function parseHash() {
    var h = location.hash.replace(/^#/, '') || '/';
    return h.split('?')[0].split('/').filter(function (x) { return x !== ''; });
  }
  function query() {
    var q = {};
    var s = location.hash.split('?')[1];
    if (!s) return q;
    s.split('&').forEach(function (kv) {
      var p = kv.split('=');
      q[decodeURIComponent(p[0])] = decodeURIComponent((p[1] || '').replace(/\+/g, ' '));
    });
    return q;
  }
  window.dwQuery = query;

  function renderRoute() {
    var parts = parseHash();
    var tab = parts[0] || 'home';
    var tabs = document.querySelectorAll('#tabbar a');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].classList.toggle('on', tabs[i].getAttribute('data-tab') === tab);
    }
    var scrollY = window.scrollY;
    view.innerHTML = '';
    var handled = false;
    for (var j = 0; j < ROUTES.length; j++) {
      var m = ROUTES[j].re.exec(parts.join('/'));
      if (m) {
        try { ROUTES[j].fn(m, parts); }
        catch (err) {
          view.innerHTML = '<div class="empty">في مشكلة في فتح الصفحة دي.<br><button class="btn ghost sm" onclick="location.reload()">حدّث الصفحة</button></div>';
          if (window.console && console.error) console.error(err);
        }
        handled = true; break;
      }
    }
    if (!handled) { view.appendChild(el('div', 'empty', 'الصفحة مش موجودة')); }
    if (!renderRoute._keepScroll) window.scrollTo(0, 0);
    renderRoute._keepScroll = false;
  }
  window.addEventListener('hashchange', renderRoute);
  window.dwRender = renderRoute;
  function go(hash, keepScroll) { renderRoute._keepScroll = !!keepScroll; location.hash = hash; }

  /* ================= التاريخ الهجري ================= */
  var HIJRI_MONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة',
    'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
  function hijriString(d) {
    try {
      var f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'Africa/Cairo' });
      var p = f.formatToParts ? f.formatToParts(d) : null;
      if (p) {
        var o = {};
        p.forEach(function (x) { o[x.type] = x.value; });
        var m = parseInt(o.month, 10);
        return ar(parseInt(o.day, 10)) + ' ' + HIJRI_MONTHS[(m - 1 + 12) % 12] + ' ' + ar(parseInt(o.year, 10)) + ' هـ';
      }
    } catch (e) {}
    return '';
  }
  function gregString(d) {
    var days = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    var months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    return days[d.getDay()] + ' ' + ar(d.getDate()) + ' ' + months[d.getMonth()];
  }
  function setTopDate() {
    var d = new Date();
    var h = hijriString(d);
    $('#hijri').textContent = gregString(d) + (h ? ' · ' + h : '');
  }

  /* ================= الرئيسية ================= */
  var TIPS = null;

  function duaCard() {
    var card = el('div', 'card duacard');
    card.id = 'duaCard';
    card.innerHTML = '<div class="loading">بنجهز الدعوة…</div>';
    setTimeout(function () { paintDua(card); }, 30);
    return card;
  }

  function canSpeak() {
    if (!('speechSynthesis' in window)) return false;
    var vs = [];
    try { vs = window.speechSynthesis.getVoices() || []; } catch (e) { vs = []; }
    if (!vs.length) return true;
    for (var i = 0; i < vs.length; i++) { if (/^ar/i.test(vs[i].lang || '')) return true; }
    return false;
  }
  window.dwCanSpeak = canSpeak;

  function speak(text) {
    if (!canSpeak()) { toast('الصوت العربي مش متاح على الجهاز ده'); return; }
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'ar-EG';
      var vs = window.speechSynthesis.getVoices() || [];
      var arv = vs.filter(function (v) { return /^ar/i.test(v.lang || ''); });
      if (arv.length) u.voice = arv[0];
      u.rate = 0.92;
      window.speechSynthesis.speak(u);
    } catch (e) { toast('الصوت مش شغال دلوقتي'); }
  }
  window.dwSpeak = speak;
  window.dwCanSpeak = canSpeak;

  function tile(href, label, iconPath) {
    var a = el('a', 'tile');
    a.href = href;
    a.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + iconPath + '"/></svg><span>' + label + '</span>';
    return a;
  }

  /* ---------- دعوة الساعة ---------- */
  var DUAS = null;
  function ownerName() {
    var c = window.DW_CONFIG || {};
    return (c.ownerName || 'محمد');
  }
  function duaEvery() {
    var v = settings.duaEvery;
    if (v === 0 || v === 30 || v === 60) return v;
    return 60;
  }
  function duaIndex(len) {
    var slot = Math.floor(Date.now() / (duaEvery() * 60000));
    return Math.abs((slot * 2654435761) % len);
  }
  function duaOptsHtml(cur) {
    var o = [['كل نص ساعة', 30], ['كل ساعة', 60], ['متوقف', 0]];
    return '<div class="duaopts">' + o.map(function (x) {
      return '<button class="duaopt' + (cur === x[1] ? ' on' : '') + '" data-every="' + x[1] + '">' + x[0] + '</button>';
    }).join('') + '</div>';
  }
  function bindDuaOpts(box) {
    var btns = (box || document).querySelectorAll('.duaopt[data-every]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].onclick = function () {
        setSetting('duaEvery', parseInt(this.getAttribute('data-every'), 10));
        drawDua();
      };
    }
  }
  function paintDua(box) {
    if (!box) return;
    var every = duaEvery();
    if (!every) {
      box.innerHTML = '<div class="duahead"><span class="dualab">دعوة الساعة</span></div>' +
        '<div style="font-size:14px;line-height:1.8;color:var(--ink2)">الدعوة متوقفة دلوقتي. تقدر تشغّلها كل نص ساعة أو كل ساعة.</div>' +
        duaOptsHtml(0);
      bindDuaOpts(box);
      return;
    }
    var paint = function (list) {
      if (!list || !list.length) { box.innerHTML = '<div class="empty">مش قادرين نجيب الدعوة.</div>'; return; }
      var d = list[duaIndex(list.length)];
      box.innerHTML = '<div class="duahead"><span class="dualab">دعوة الساعة</span>' +
        '<button class="duaopt" id="duaNext">دعوة تانية</button></div>' +
        '<div class="duatxt">' + esc(d.t) + '</div>' +
        '<div class="duasrc">' + esc(d.s) + '</div>' +
        '<div class="duaend">اللهم تقبّل من ' + esc(ownerName()) + ' 🤲</div>' +
        duaOptsHtml(every) +
        '<div id="notifyRow"></div>';
      bindDuaOpts(box);
      if (window.dwNotifyMount) { try { window.dwNotifyMount(box.querySelector('#notifyRow')); } catch (e) {} }
      var nx = box.querySelector('#duaNext');
      if (nx) nx.onclick = function () {
        var i = list.indexOf(d);
        var n = list[(i + 1) % list.length];
        var tEl = box.querySelector('.duatxt'), sEl = box.querySelector('.duasrc');
        if (tEl) tEl.textContent = n.t;
        if (sEl) sEl.textContent = n.s;
      };
    };
    if (DUAS) { paint(DUAS); return; }
    getJSON('data/dua-rotate.json').then(function (j) { DUAS = j.duas || []; paint(DUAS); })
      .catch(function () { box.innerHTML = '<div class="empty">مش قادرين نجيب الدعوة دلوقتي.</div>'; });
  }

  function drawDua() {
    var box = document.getElementById('duaCard');
    if (box) paintDua(box);
  }

  setInterval(function () {
    if (document.getElementById('duaCard')) { drawDua(); }
  }, 60000);

  function renderHome() {
    var wrap = document.createDocumentFragment();

    var heroBox = el('div', 'hero');
    heroBox.id = 'homeHero';
    heroBox.innerHTML = '<div class="h-row"><div><div class="h-lab">الصلاة الجاية</div>' +
      '<div class="h-next">—</div><div class="h-time">…</div></div>' +
      '<div style="text-align:left"><div class="h-lab">التاريخ</div><div class="h-city" id="heroHijri" style="margin-top:4px"></div></div></div>' +
      '<div class="h-cd" id="heroCd">بنحسب المواقيت…</div>' +
      '<div class="h-city" id="heroCity">حدد مكانك في تبويب الصلاة</div>' +
      '<div class="h-times" id="heroTimes"></div>';
    wrap.appendChild(heroBox);

    if (window.__installPrompt) {
      var ban = el('div', 'banner');
      ban.innerHTML = '<span class="bt">ثبّت التطبيق على موبايلك: بيفتح على طول من الشاشة الرئيسية وبيشتغل أوفلاين.</span>';
      var bb = el('button', '', 'ثبّت');
      bb.onclick = function () {
        var pr = window.__installPrompt;
        if (!pr) return;
        pr.prompt();
        pr.userChoice.then(function () { window.__installPrompt = null; ban.remove(); });
      };
      ban.appendChild(bb);
      wrap.appendChild(ban);
    }

    // آيفون: مفيش beforeinstallprompt — بانر إرشادي مرة واحدة
    var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    var standaloneNow = false;
    try { standaloneNow = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true; } catch (e) {}
    var dismissed = false;
    try { dismissed = localStorage.getItem('dw.iosTip') === 'off'; } catch (e) {}
    if (isIOS && !standaloneNow && !dismissed && !window.__installPrompt) {
      var ib = el('div', 'banner');
      ib.innerHTML = '<span class="bt">خلّيه أبلكيشن: اضغط زرار المشاركة ⬆️ تحت في سفاري واختار «إضافة إلى الشاشة الرئيسية».</span>';
      var show = el('button', '', 'إزاي؟');
      show.onclick = function () { go('#/install'); };
      var close = el('button', '', '✕');
      close.onclick = function () { try { localStorage.setItem('dw.iosTip', 'off'); } catch (e) {} ib.remove(); };
      ib.appendChild(show); ib.appendChild(close);
      wrap.appendChild(ib);
    }

    var tiles = el('div', 'tiles');
    tiles.appendChild(tile('#/quran', 'القرآن', 'M4 4.5A1.5 1.5 0 0 1 5.5 3H10a3 3 0 0 1 2 .8A3 3 0 0 1 14 3h4.5A1.5 1.5 0 0 1 20 4.5v14a1.5 1.5 0 0 1-1.5 1.5H14a2 2 0 0 0-2 2 2 2 0 0 0-2-2H5.5A1.5 1.5 0 0 1 4 18.5v-14z'));
    tiles.appendChild(tile('#/hadith', 'الأحاديث', 'M6 3h11a2 2 0 0 1 2 2v13.5a2.5 2.5 0 0 1-2.5 2.5H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm0 2v2h11V5H6zm0 4v9h10.5c.3 0 .5.2.5.5s-.2.5-.5.5H6v.5h10.5a.5.5 0 0 0 .5-.5V9H6z'));
    tiles.appendChild(tile('#/dua', 'أذكار وأدعية', 'M12 21s-7-4.3-7-9.2A4.3 4.3 0 0 1 9.2 7.5c1.2 0 2.2.5 2.8 1.3.6-.8 1.6-1.3 2.8-1.3A4.3 4.3 0 0 1 19 11.8C19 16.7 12 21 12 21z'));
    tiles.appendChild(tile('#/fiqh', 'آراء الفقهاء', 'M12 2 3 6.5v2h18v-2L12 2zM4 10v8H2v2h20v-2h-2v-8h-2v8h-3v-8h-2v8H9v-8H7v8H4v-8z'));
    tiles.appendChild(tile('#/prayer', 'مواقيت الصلاة', 'M12 2c.7 0 1.3.4 1.6 1l1.6 2.8c.3.6.3 1.3 0 1.9l-.9 1.6h4.2c.8 0 1.5.7 1.5 1.5v1H4v-1c0-.8.7-1.5 1.5-1.5h4.2l-.9-1.6a2 2 0 0 1 0-1.9L10.4 3c.3-.6.9-1 1.6-1zM4 13h16v6a1 1 0 0 1-1 1h-3v-4H8v4H5a1 1 0 0 1-1-1v-6z'));
    tiles.appendChild(tile('#/find', 'بحث', 'M10 3a7 7 0 0 1 5.6 11.2l4.6 4.6a1 1 0 0 1-1.4 1.4l-4.6-4.6A7 7 0 1 1 10 3zm0 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10z'));
    tiles.appendChild(tile('#/health', 'الصحة العامة', 'M12 21s-7-4.3-7-9.2A4.3 4.3 0 0 1 9.2 7.5c1.2 0 2.2.5 2.8 1.3.6-.8 1.6-1.3 2.8-1.3A4.3 4.3 0 0 1 19 11.8C19 16.7 12 21 12 21z'));
    tiles.appendChild(tile('#/remedy', 'العلاج الطبيعي', 'M12 2c1.1 0 2 .9 2 2v1h1a2 2 0 0 1 2 2v2h1a2 2 0 0 1 0 4h-1v2a2 2 0 0 1-2 2h-1v1a2 2 0 0 1-4 0v-1H9a2 2 0 0 1-2-2v-2H6a2 2 0 0 1 0-4h1V7a2 2 0 0 1 2-2h1V4c0-1.1.9-2 2-2z'));
    tiles.appendChild(tile('#/install', 'نزّل التطبيق', 'M12 3a1 1 0 0 1 1 1v9.6l2.3-2.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L11 13.6V4a1 1 0 0 1 1-1zM4 19a1 1 0 0 1 1-1h14a1 1 0 1 1 0 2H5a1 1 0 0 1-1-1z'));
    wrap.appendChild(tiles);

    var last = load(S.lastRead, null);
    if (last) {
      var cont = el('div', 'card');
      cont.style.marginTop = '14px';
      cont.innerHTML = '<div class="row" style="padding:0"><div class="num">' + ar(last.n) + '</div>' +
        '<div class="grow"><div class="t">كمّل قراءة سورة ' + esc(last.name) + '</div>' +
        '<div class="s">واقف عند آية ' + ar(last.a) + '</div></div><div class="arrow">‹</div></div>';
      cont.onclick = function () { go('#/quran/' + last.n); };
      wrap.appendChild(cont);
    }

    var tipsSec = el('div', '');
    tipsSec.innerHTML = '<div class="sect-title"><h2>آية وحديث اليوم</h2><a href="#/hadith">تصفح الأحاديث</a></div>';
    var tipCard = el('div', 'card');
    tipCard.id = 'tipCard';
    tipCard.innerHTML = '<p class="muted">بنحضّر لك ورد النهارده…</p>';
    tipsSec.appendChild(tipCard);
    wrap.appendChild(tipsSec);

    wrap.appendChild(el('div', '', ''));
    var duaSec = el('div', '');
    duaSec.innerHTML = '<div class="sect-title"><h2>دعوة الساعة</h2><a href="#/dua/mine">المحفوظة</a></div>';
    wrap.appendChild(duaSec);
    wrap.appendChild(duaCard());

    var about = el('div', 'card');
    about.style.marginTop = '14px';
    about.innerHTML = '<p class="muted">التطبيق مجاني بالكامل، من غير إعلانات ولا واترمارك. ' +
      'القرآن الكريم بالنص العثماني، والأحاديث من كتب السنة المعتمدة، ومواقيت الصلاة من حساب الهيئة المصرية العامة للمساحة.</p>';
    var wa = el('a', 'btn primary wide', 'تواصل معانا على واتساب');
    wa.style.marginTop = '10px';
    wa.href = waLink();
    wa.target = '_blank';
    about.appendChild(wa);
    wrap.appendChild(about);

    view.appendChild(wrap);
    setTopDate();
    var hh = $('#heroHijri');
    if (hh) hh.textContent = hijriString(new Date());
    refreshHero();
    loadTips();
  }

  function waLink() {
    var num = (window.DW_CONFIG && window.DW_CONFIG.whatsapp) || '201555772577';
    var appName = (window.DW_CONFIG && window.DW_CONFIG.name) || 'دعواتي';
    var msg = 'السلام عليكم، جاي من تطبيق ' + appName;
    return 'https://wa.me/' + num + '?text=' + encodeURIComponent(msg);
  }
  function waLabel() {
    return (window.DW_CONFIG && window.DW_CONFIG.whatsappLabel) || 'تواصل معانا';
  }
  window.dwWaLink = waLink;

  function loadTips() {
    getJSON('data/tips.json').then(function (t) {
      TIPS = t;
      var i = Math.floor(Date.now() / 864e5) % t.length;
      var x = t[i];
      var card = $('#tipCard');
      if (!card) return;
      card.innerHTML = '<p class="ayah" style="font-size:19px;line-height:1.95">' + esc(x.ayah) + '</p>' +
        '<p class="muted" style="color:#b8912f;font-weight:700;margin-top:6px">' + esc(x.ayahRef) + '</p>' +
        '<div style="height:1px;background:var(--line);margin:12px 0"></div>' +
        '<p style="font-family:\'Noto Naskh Arabic\',\'Geeza Pro\',serif;font-size:15.5px;line-height:1.9">' + esc(x.hadith) + '</p>' +
        '<p class="muted" style="color:#b8912f;font-weight:700;margin-top:6px">' + esc(x.hadithRef) + '</p>' +
        '<div style="height:1px;background:var(--line);margin:12px 0"></div>' +
        '<p class="muted">💡 ' + esc(x.tip) + '</p>';
    }).catch(function () {
      var card = $('#tipCard');
      if (card) card.innerHTML = '<p class="muted">مش قادرين نجيب ورد النهارده. جرّب تفتح النت.</p>';
    });
  }

  /* الرئيسية: تحديث الهيرو */
  function refreshHero() {
    prayerToday().then(function (t) {
      var hero = $('#homeHero');
      if (!hero) return;
      var next = nextPrayer(t);
      var nm = $('.h-next', hero), tm = $('.h-time', hero), cd = $('#heroCd', hero), ct = $('#heroCity', hero);
      if (!next) { nm.textContent = 'خلصت صلوات النهارده'; tm.textContent = ''; cd.textContent = 'ربنا يتقبل'; }
      else {
        nm.textContent = next.name;
        tm.textContent = fmt12(t.times[next.key]);
        cd.textContent = 'فاضل ' + countdown(next.at);
      }
      ct.textContent = (t.place || '') + (t.hijri ? ' · ' + t.hijri : '');
      var times = $('#heroTimes', hero);
      times.innerHTML = '';
      PRAYERS.forEach(function (p) {
        var d = el('div', '', p.label + '<b>' + fmt12(t.times[p.key]) + '</b>');
        times.appendChild(d);
      });
    }).catch(function () {
      var hero = $('#homeHero');
      if (!hero) return;
      $('#heroCd', hero).textContent = 'حدد مكانك في تبويب الصلاة';
    });
  }

  function fmt12(hhmm) {
    if (!hhmm) return '—';
    var p = hhmm.split(':');
    var h = parseInt(p[0], 10);
    var m = p[1];
    var suf = h < 12 ? 'ص' : 'م';
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return ar(h12) + ':' + ar(m) + ' ' + suf;
  }
  function countdown(at) {
    var ms = at.getTime() - Date.now();
    if (ms < 0) ms = 0;
    var h = Math.floor(ms / 36e5), m = Math.floor((ms % 36e5) / 6e4);
    if (h > 0) return ar(h) + ' ساعة و' + ar(m) + ' دقيقة';
    return ar(m) + ' دقيقة';
  }
  window.dwFmt12 = fmt12;

  /* تسجيل المسارات الأساسية */
  route(/^$/, function () { renderHome(); });
  route(/^home$/, function () { renderHome(); });

  /* تهيئة */
  function shade(hex, k) {
    var m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ''));
    if (!m) return hex;
    var n = parseInt(m[1], 16);
    return 'rgb(' + Math.round(((n >> 16) & 255) * k) + ',' + Math.round(((n >> 8) & 255) * k) + ',' + Math.round((n & 255) * k) + ')';
  }
  function rgba(hex, a) {
    var m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ''));
    if (!m) return 'rgba(227,200,119,' + a + ')';
    var n = parseInt(m[1], 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function applyBrand() {
    var c = window.DW_CONFIG || {};
    if (c.name) {
      document.title = c.name + (c.tagline ? ' — ' + c.tagline : '');
      var b = document.querySelector('.tb-brand');
      if (b) b.textContent = c.name;
      var at = document.querySelector('meta[name="apple-mobile-web-app-title"]');
      if (at) at.setAttribute('content', c.name);
    }
    var mt = document.querySelector('meta[name="theme-color"]');
    if (mt && c.theme) mt.setAttribute('content', c.theme);
    var root = document.documentElement.style;
    if (c.theme) {
      root.setProperty('--green', c.theme);
      root.setProperty('--green-d', shade(c.theme, 0.72));
      root.setProperty('--green2', shade(c.theme, 1.35));
    }
    if (c.accent) {
      root.setProperty('--gold', c.accent);
      root.setProperty('--glow', rgba(c.accent, 0.22));
    }
    if (c.bg) { root.setProperty('--sand', c.bg); }
    var wa = document.getElementById('waBtn');
    if (wa) {
      wa.href = waLink();
      var sp = wa.querySelector('span');
      if (sp) sp.textContent = waLabel();
    }
    if (c.logo) {
      var ic = document.querySelector('link[rel="apple-touch-icon"]');
      if (ic) ic.href = c.logo;
    }
    if (c.city && !settings.city) settings.city = c.city;
  }

  function boot() {
    if (boot._done) return;
    boot._done = true;
    applyBrand();
    setTopDate();
    setInterval(setTopDate, 60000);
    setInterval(function () {
      var cd = $('#heroCd');
      if (cd && window.__nextAt) cd.textContent = 'فاضل ' + countdown(window.__nextAt);
    }, 30000);
    if (!location.hash) location.hash = '#/';
    try { renderRoute(); } catch (e) { if (window.__dwFail) window.__dwFail(String(e && e.message || e)); }
    window.__DW_READY = true;
    var bm = document.getElementById('bootMsg');
    if (bm) { bm.hidden = true; bm.style.display = 'none'; }
    registerSW();
    setTimeout(prayerTick, 1500);
    setInterval(prayerTick, 60000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      navigator.serviceWorker.ready.then(function (r) { window.__swReg = r; });
      try { reg.update(); } catch (e) {}
      reg.addEventListener('updatefound', function () {});
    }).catch(function () {});
  }

  /* ================= باقي الأجزاء ================= */
  window.__DW = {
    $: $, el: el, load: load, save: save, S: S, ar: ar, esc: esc, getJSON: getJSON,
    view: view, route: route, go: go, toast: toast, sheet: sheet, copy: copy, share: share,
    settings: settings, setSetting: setSetting, query: query, speak: speak, fmt12: fmt12,
    hijriString: hijriString, gregString: gregString, renderRoute: renderRoute,
    setTopDate: setTopDate, waLink: waLink
  };
})();

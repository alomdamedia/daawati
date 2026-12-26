/* دعواتي — إشعارات الدعوة (Notification API + Service Worker) */
(function () {
  'use strict';
  var D = window.__DW;
  if (!D) return;
  var el = D.el, ar = D.ar, esc = D.esc, load = D.load, save = D.save, S = D.S;

  function hasNotif() { return typeof window.Notification !== 'undefined'; }
  function perm() { return hasNotif() ? Notification.permission : 'unsupported'; }
  function hasSW() { return 'serviceWorker' in navigator; }
  function isIOS() { return /iPad|iPhone|iPod/.test(navigator.userAgent); }
  function isStandalone() {
    try { return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true; } catch (e) { return false; }
  }
  function every() {
    var v = D.settings && D.settings.duaEvery;
    return (v === 30 || v === 60) ? v : 0;
  }

  var DUAS = null;
  function getDua() {
    if (DUAS && DUAS.length) return Promise.resolve(DUAS);
    return D.getJSON('data/dua-rotate.json').then(function (j) { DUAS = j.duas || []; return DUAS; });
  }
  function pick(list) {
    var slot = Math.floor(Date.now() / (every() * 60000));
    return list[Math.abs((slot * 2654435761) % list.length)];
  }

  function show(dua) {
    var title = 'دعوة الساعة 🤲';
    var body = dua.t.length > 180 ? dua.t.slice(0, 177) + '…' : dua.t;
    if (hasSW() && navigator.serviceWorker.controller) {
      navigator.serviceWorker.ready.then(function (reg) {
        reg.showNotification(title, {
          body: body,
          icon: 'icons/icon-192.png',
          badge: 'icons/icon-192.png',
          tag: 'dua-hour',
          renotify: true,
          dir: 'rtl',
          lang: 'ar'
        });
      }).catch(function () {});
      return;
    }
    try { new Notification(title, { body: body, icon: 'icons/icon-192.png', dir: 'rtl', lang: 'ar' }); } catch (e) {}
  }

  var timer = null;
  function loop() {
    if (timer) { clearInterval(timer); timer = null; }
    if (perm() !== 'granted' || !every()) return;
    timer = setInterval(function () {
      if (perm() !== 'granted' || !every()) return;
      var slot = Math.floor(Date.now() / (every() * 60000));
      var last = 0;
      try { last = parseInt(localStorage.getItem('dw.notifSlot') || '0', 10); } catch (e) {}
      if (slot === last) return;
      try { localStorage.setItem('dw.notifSlot', String(slot)); } catch (e) {}
      getDua().then(function (list) { if (list && list.length) show(pick(list)); }).catch(function () {});
    }, 60000);
  }

  function statusText() {
    var p = perm();
    if (!hasNotif()) return 'الجهاز/المتصفح ده مش بيدعم الإشعارات — الدعوة بتظهر جوه التطبيق.';
    if (p === 'granted') return 'الإشعارات مفعّلة ✓ هتجيلك كل ' + (every() === 30 ? 'نص ساعة' : 'ساعة') + ' طول ما التطبيق شغّال في الخلفية أو مفتوح.';
    if (p === 'denied') return 'الإشعارات مرفوضة من إعدادات المتصفح. لازم تسمح بيها من إعدادات الموقع في المتصفح الأول.';
    return 'الإشعارات مش مفعّلة. دوس «فعّل الإشعارات» ووافق.';
  }

  function mount(box) {
    if (!box) return;
    var p = perm();
    var html = '<div class="notifrow">' +
      '<div class="notiftitle">إشعارات الدعوة</div>' +
      '<div class="notifstate">' + esc(statusText()) + '</div>';
    if (hasNotif() && p === 'default') html += '<button class="duaopt" id="nAsk">فعّل الإشعارات</button>';
    if (hasNotif() && p === 'granted') html += '<button class="duaopt" id="nTest">جرّب إشعار دلوقتي</button>';
    html += '</div>';
    box.innerHTML = html;

    var ask = document.getElementById('nAsk');
    if (ask) ask.onclick = function () {
      Notification.requestPermission().then(function () {
        loop();
        mount(box);
        if (D.toast) D.toast(perm() === 'granted' ? 'الإشعارات اتفعّلت ✓' : 'الإشعارات مش مفعّلة');
      }).catch(function () {});
    };
    var test = document.getElementById('nTest');
    if (test) test.onclick = function () {
      getDua().then(function (list) { if (list && list.length) show(pick(list)); }).catch(function () {});
    };
    loop();
  }

  window.dwNotifyMount = mount;
  window.dwNotifyShow = function () {
    return getDua().then(function (list) { if (list && list.length) show(pick(list)); });
  };
  document.addEventListener('visibilitychange', function () { if (!document.hidden) loop(); });
  setTimeout(loop, 1500);
})();

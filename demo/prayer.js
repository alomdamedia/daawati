/* دعواتي — جزء الصلاة: الموقع، المواقيت، الإشعارات */
(function () {
  'use strict';
  var D = window.__DW;
  if (!D) return;
  var $ = D.$, el = D.el, ar = D.ar, esc = D.esc, load = D.load, save = D.save, S = D.S;
  var settings = D.settings;

  var PRAYERS = [
    { key: 'Fajr', label: 'الفجر' },
    { key: 'Sunrise', label: 'الشروق', notPrayer: true },
    { key: 'Dhuhr', label: 'الظهر' },
    { key: 'Asr', label: 'العصر' },
    { key: 'Maghrib', label: 'المغرب' },
    { key: 'Isha', label: 'العشاء' }
  ];
  window.PRAYERS = PRAYERS;


  var ICONS = {
    Fajr: 'M12 4a1 1 0 0 1 1 1v2a1 1 0 1 1-2 0V5a1 1 0 0 1 1-1zm-5.7 2.3a1 1 0 0 1 1.4 0l1.4 1.4a1 1 0 1 1-1.4 1.4L6.3 7.7a1 1 0 0 1 0-1.4zm11.4 0a1 1 0 0 1 0 1.4l-1.4 1.4a1 1 0 1 1-1.4-1.4l1.4-1.4a1 1 0 0 1 1.4 0zM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm-6 2h1a1 1 0 1 1 0 2H6a1 1 0 1 1 0-2zm11 0h1a1 1 0 1 1 0 2h-1a1 1 0 1 1 0-2zM4 16h16a1 1 0 0 1 0 2H4a1 1 0 0 1 0-2z',
    Sunrise: 'M12 3a1 1 0 0 1 1 1v3a1 1 0 1 1-2 0V4a1 1 0 0 1 1-1zM6 8h12a1 1 0 0 1 0 2H6a1 1 0 0 1 0-2zm-2 4h16a1 1 0 0 1 0 2H4a1 1 0 0 1 0-2zm0 4h16a1 1 0 0 1 0 2H4a1 1 0 0 1 0-2z',
    Dhuhr: 'M12 3a1 1 0 0 1 1 1v2a1 1 0 1 1-2 0V4a1 1 0 0 1 1-1zm6.4 2.6a1 1 0 0 1 0 1.4l-1.4 1.4a1 1 0 1 1-1.4-1.4l1.4-1.4a1 1 0 0 1 1.4 0zM5.6 5.6a1 1 0 0 1 1.4 0L8.4 7a1 1 0 1 1-1.4 1.4L5.6 7a1 1 0 0 1 0-1.4zM12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8zm-8 3h2a1 1 0 1 1 0 2H4a1 1 0 1 1 0-2zm14 0h2a1 1 0 1 1 0 2h-2a1 1 0 1 1 0-2zM4 17h16a1 1 0 0 1 0 2H4a1 1 0 0 1 0-2z',
    Asr: 'M12 3a1 1 0 0 1 1 1v2a1 1 0 1 1-2 0V4a1 1 0 0 1 1-1zm6.4 2.6a1 1 0 0 1 0 1.4l-1.4 1.4a1 1 0 1 1-1.4-1.4l1.4-1.4a1 1 0 0 1 1.4 0zM5.6 5.6a1 1 0 0 1 1.4 0L8.4 7a1 1 0 1 1-1.4 1.4L5.6 7a1 1 0 0 1 0-1.4zM12 8a4 4 0 0 1 4 4h-8a4 4 0 0 1 4-4zm-8 5h16a1 1 0 0 1 0 2H4a1 1 0 0 1 0-2zm0 4h16a1 1 0 0 1 0 2H4a1 1 0 0 1 0-2z',
    Maghrib: 'M4 16h16a1 1 0 0 1 0 2H4a1 1 0 0 1 0-2zm8-11a5 5 0 0 1 5 5h-2a3 3 0 0 0-6 0H7a5 5 0 0 1 5-5zM4 20h16a1 1 0 0 1 0 2H4a1 1 0 0 1 0-2zM6 8h2v2H6V8zm10 0h2v2h-2V8z',
    Isha: 'M13.5 3a8.5 8.5 0 1 0 7.2 12.5A9 9 0 0 1 13.5 3z'
  };
  function prayIcon(key) {
    return '<svg viewBox="0 0 24 24" style="width:18px;height:18px;fill:currentColor"><path d="' + (ICONS[key] || ICONS.Dhuhr) + '"/></svg>';
  }

  var METHODS = [
    { v: 5, t: 'الهيئة المصرية' },
    { v: 4, t: 'أم القرى' },
    { v: 3, t: 'رابطة العالم الإسلامي' },
    { v: 2, t: 'أمريكا الشمالية' },
    { v: 1, t: 'كراتشي' },
    { v: 8, t: 'جامعة الملك عبدالعزيز' }
  ];

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function dstr(d) { return pad(d.getDate()) + '-' + pad(d.getMonth() + 1) + '-' + d.getFullYear(); }

  function cacheKey(loc) {
    return dstr(new Date()) + '|' + (loc.lat ? ('ll:' + loc.lat.toFixed(2) + ',' + loc.lon.toFixed(2)) : ('c:' + loc.q + ',' + loc.cq)) + '|' + settings.method + '|' + settings.school;
  }

  /* --- تحديد الموقع --- */
  function geo() {
    return new Promise(function (res, rej) {
      if (!navigator.geolocation) return rej(new Error('no geo'));
      navigator.geolocation.getCurrentPosition(function (p) {
        res({ lat: p.coords.latitude, lon: p.coords.longitude, acc: Math.round(p.coords.accuracy || 0) });
      }, function (err) {
        rej(new Error(err && err.code === 1 ? 'denied' : 'failed'));
      }, { timeout: 12000, maximumAge: 600000, enableHighAccuracy: true });
    });
  }

  /* اسم المكان من الإحداثيات (عربي) */
  function reverseGeo(lat, lon) {
    return fetch('https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=' + lat +
      '&longitude=' + lon + '&localityLanguage=ar')
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var parts = [];
        if (j.locality) parts.push(j.locality);
        if (j.city && j.city !== j.locality) parts.push(j.city);
        if (j.principalSubdivision && parts.indexOf(j.principalSubdivision) === -1) parts.push(j.principalSubdivision);
        if (j.countryName) parts.push(j.countryName);
        return parts.join('، ');
      });
  }
  function coordText(lat, lon) {
    return lat.toFixed(5) + '، ' + lon.toFixed(5);
  }

  function resolveLoc() {
    var st = settings;
    if (st.mode === 'gps') {
      if (st.lat != null && st.lon != null) return Promise.resolve({ lat: st.lat, lon: st.lon, place: st.place || 'موقعك' });
      return geo().then(function (g) {
        st.lat = g.lat; st.lon = g.lon; st.acc = g.acc;
        save(S.settings, st);
        if (st.place && st.place !== 'موقعك الحالي' && st.placeAt && (Date.now() - st.placeAt) < 86400000) {
          return { lat: g.lat, lon: g.lon, place: st.place, acc: st.acc };
        }
        return reverseGeo(g.lat, g.lon).then(function (name) {
          st.place = name || 'موقعك الحالي';
          st.placeAt = Date.now();
          save(S.settings, st);
          return { lat: g.lat, lon: g.lon, place: st.place, acc: st.acc };
        }).catch(function () {
          return { lat: g.lat, lon: g.lon, place: st.place || 'موقعك الحالي', acc: st.acc };
        });
      }).catch(function (e) {
        st.mode = 'city';
        st.geoDenied = (e && e.message === 'denied');
        save(S.settings, st);
        return cityLoc();
      });
    }
    return Promise.resolve(cityLoc());
  }

  function cityLoc() {
    var c = findCity(settings.city);
    return { q: c.q, cq: c.c, place: c.n };
  }
  function findCity(name) {
    var list = window.__CITIES || [];
    for (var i = 0; i < list.length; i++) if (list[i].n === name) return list[i];
    return { n: settings.city || 'القاهرة', q: settings.city || 'Cairo', c: 'Egypt', cq: 'Egypt' };
  }

  /* --- جلب المواقيت --- */
  function fetchTimings() {
    return resolveLoc().then(function (loc) {
      var key = cacheKey(loc);
      var all = load(S.timings, {});
      if (all[key] && all[key].times) return all[key];
      var url;
      if (loc.lat != null) {
        url = 'https://api.aladhan.com/v1/timings/' + dstr(new Date()) +
          '?latitude=' + loc.lat + '&longitude=' + loc.lon +
          '&method=' + settings.method + '&school=' + settings.school;
      } else {
        url = 'https://api.aladhan.com/v1/timingsByCity/' + dstr(new Date()) +
          '?city=' + encodeURIComponent(loc.q) + '&country=' + encodeURIComponent(loc.cq) +
          '&method=' + settings.method + '&school=' + settings.school;
      }
      return fetch(url).then(function (r) { return r.json(); }).then(function (j) {
        if (!j || j.code !== 200) throw new Error('bad api');
        var t = j.data.timings;
        var out = {
          times: {
            Fajr: t.Fajr, Sunrise: t.Sunrise, Dhuhr: t.Dhuhr, Asr: t.Asr, Maghrib: t.Maghrib, Isha: t.Isha
          },
          place: loc.place || '',
          hijri: (function () {
            var h = j.data.date.hijri;
            return ar(h.day) + ' ' + h.month.ar + ' ' + ar(h.year) + ' هـ';
          })(),
          tz: j.data.meta && j.data.meta.timezone,
          at: Date.now()
        };
        var fresh = {};
        Object.keys(all).slice(-6).forEach(function (k) { fresh[k] = all[k]; });
        fresh[key] = out;
        save(S.timings, fresh);
        return out;
      });
    });
  }
  window.prayerToday = fetchTimings;

  function atToday(hhmm) {
    var p = hhmm.split(':');
    var d = new Date();
    d.setHours(parseInt(p[0], 10), parseInt(p[1], 10), 0, 0);
    return d;
  }
  window.nextPrayer = function (t) {
    var now = Date.now();
    for (var i = 0; i < PRAYERS.length; i++) {
      var p = PRAYERS[i];
      if (p.notPrayer) continue;
      var at = atToday(t.times[p.key]);
      if (at.getTime() > now) return { name: p.label, key: p.key, at: at };
    }
    var f = atToday(t.times.Fajr);
    f.setDate(f.getDate() + 1);
    return { name: 'الفجر', key: 'Fajr', at: f };
  };

  /* --- الإشعارات --- */
  function chime() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      var ctx = new Ctx();
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = 660;
      g.gain.value = 0.0001;
      o.connect(g); g.connect(ctx.destination);
      o.start();
      g.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.6);
      o.stop(ctx.currentTime + 1.7);
      setTimeout(function () { try { ctx.close(); } catch (e) {} }, 2200);
    } catch (e) {}
  }

  function notifSupported() {
    return typeof Notification !== 'undefined';
  }
  function notifPerm() { return notifSupported() ? Notification.permission : 'unsupported'; }

  function notify(title, body) {
    var opts = { body: body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'dw-' + Date.now(), dir: 'rtl', lang: 'ar' };
    chime();
    if (notifSupported() && Notification.permission === 'granted') {
      if (window.__swReg && window.__swReg.showNotification) {
        window.__swReg.showNotification(title, opts).catch(function () {
          try { new Notification(title, opts); } catch (e) {}
        });
      } else {
        try { new Notification(title, opts); } catch (e) {}
      }
    }
    D.toast(title + ' — ' + body);
  }

  function requestNotif() {
    if (!notifSupported()) { D.toast('المتصفح ده مش بيدعم الإشعارات، هنبهك جوه التطبيق'); return Promise.resolve(false); }
    return Notification.requestPermission().then(function (p) {
      if (p === 'granted') D.toast('الإشعارات اتفعلت');
      else D.toast('الإشعارات مقفولة من إعدادات المتصفح');
      return p === 'granted';
    });
  }

  var firedKey = 'dw.fired';
  function prayerTick() {
    if (!settings.notify) return;
    fetchTimings().then(function (t) {
      var fired = load(firedKey, {});
      var today = dstr(new Date());
      PRAYERS.forEach(function (p) {
        if (p.notPrayer) return;
        var at = atToday(t.times[p.key]);
        var pre = parseInt(settings.pre, 10) || 0;
        var k1 = today + '|' + p.key + '|now';
        var k2 = today + '|' + p.key + '|pre';
        var now = Date.now();
        if (now >= at.getTime() && now - at.getTime() < 90000 && !fired[k1]) {
          fired[k1] = 1;
          notify('حان الآن وقت صلاة ' + p.label, 'الله أكبر — ' + D.fmt12(t.times[p.key]));
        } else if (pre > 0 && now >= at.getTime() - pre * 60000 && now < at.getTime() && !fired[k2]) {
          fired[k2] = 1;
          notify('فاضل ' + ar(pre) + ' دقيقة على صلاة ' + p.label, 'استعد للصلاة — ' + D.fmt12(t.times[p.key]));
        }
      });
      var keys = Object.keys(fired);
      if (keys.length > 40) { fired = {}; keys.slice(-10).forEach(function (k) { fired[k] = 1; }); }
      save(firedKey, fired);
    }).catch(function () {});
  }
  window.prayerTick = prayerTick;


  /* --- تنزيل مواقيت الشهر كملف تقويم (حل بديل لإشعارات iOS) --- */
  function icsStamp() {
    var d = new Date();
    function p2(x) { return (x < 10 ? '0' : '') + x; }
    return d.getUTCFullYear() + p2(d.getUTCMonth() + 1) + p2(d.getUTCDate()) + 'T' +
      p2(d.getUTCHours()) + p2(d.getUTCMinutes()) + p2(d.getUTCSeconds()) + 'Z';
  }
  function exportICS(btn) {
    var now = new Date(), y = now.getFullYear(), mo = now.getMonth() + 1;
    resolveLoc().then(function (loc) {
      var url;
      if (loc.lat != null) {
        url = 'https://api.aladhan.com/v1/calendar/' + y + '/' + mo +
          '?latitude=' + loc.lat + '&longitude=' + loc.lon + '&method=' + settings.method + '&school=' + settings.school;
      } else {
        url = 'https://api.aladhan.com/v1/calendarByCity/' + y + '/' + mo +
          '?city=' + encodeURIComponent(loc.q) + '&country=' + encodeURIComponent(loc.cq) +
          '&method=' + settings.method + '&school=' + settings.school;
      }
      return fetch(url).then(function (r) { return r.json(); });
    }).then(function (j) {
      if (!j || j.code !== 200 || !j.data || !j.data.length) throw new Error('api');
      var tz = (j.data[0].meta && j.data[0].meta.timezone) || 'Africa/Cairo';
      var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Daawati//Prayer Times//AR',
        'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:مواقيت الصلاة',
        'X-WR-TIMEZONE:' + tz];
      var names = [['Fajr', 'الفجر'], ['Dhuhr', 'الظهر'], ['Asr', 'العصر'], ['Maghrib', 'المغرب'], ['Isha', 'العشاء']];
      var count = 0;
      j.data.forEach(function (day) {
        var g = (day.date && day.date.gregorian && day.date.gregorian.date) || '';
        var p = g.split('-');
        if (p.length !== 3) return;
        var ymd = p[2] + p[1] + p[0];
        names.forEach(function (pr) {
          var t = String(day.timings[pr[0]] || '').replace(/[^0-9]/g, '').slice(0, 4);
          if (t.length !== 4) return;
          count++;
          lines.push('BEGIN:VEVENT',
            'UID:' + ymd + t + '-' + pr[0] + '@daawati',
            'DTSTAMP:' + icsStamp(),
            'DTSTART:' + ymd + 'T' + t + '00',
            'SUMMARY:صلاة ' + pr[1],
            'DESCRIPTION:مواقيت الصلاة من تطبيق دعواتي',
            'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY',
            'DESCRIPTION:صلاة ' + pr[1], 'END:VALARM',
            'END:VEVENT');
        });
      });
      lines.push('END:VCALENDAR');
      if (!count) throw new Error('empty');
      var blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'mawaqit-' + y + '-' + (mo < 10 ? '0' + mo : mo) + '.ics';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
      D.toast('اتنزّل ملف المواقيت — افتحه واختار «إضافة للتقويم»');
    }).catch(function () {
      D.toast('مش قادرين نجهز ملف التقويم دلوقتي، جرّب والنت شغال');
    }).then(function () {
      if (btn) btn.textContent = 'نزّل مواقيت الشهر (.ics)';
    });
  }


  /* --- كارت الموقع --- */
  function locationCard() {
    var card = el('div', 'card');
    card.id = 'locCard';
    card.style.marginBottom = '12px';
    var gps = settings.mode === 'gps';
    var html = '<div class="sect-title" style="margin:0 0 8px"><h2>موقعك</h2>' +
      '<span class="muted">' + (gps ? 'GPS' : 'مدينة يدوية') + '</span></div>';

    if (!gps) {
      html += '<p style="font-size:15px;font-weight:700;color:var(--green)">' + esc(settings.city) + '</p>' +
        '<p class="muted" style="margin-top:4px">المواقيت محسوبة على المدينة دي. تقدر تغيّرها من الإعدادات تحت، ' +
        'أو تشغّل «موقعي» عشان نستخدم مكانك بالظبط.</p>';
    } else if (settings.lat != null) {
      html += '<p style="font-size:15px;font-weight:700;color:var(--green)">' + esc(settings.place || 'موقعك الحالي') + '</p>' +
        '<p class="muted" style="margin-top:4px">الإحداثيات: ' +
        '<a href="https://maps.google.com/?q=' + settings.lat + ',' + settings.lon + '" target="_blank" rel="noopener" ' +
        'style="color:#b8912f;font-weight:700"><span dir="ltr">' + coordText(settings.lat, settings.lon) + '</span></a>' +
        (settings.acc ? ' · دقة ±' + ar(settings.acc) + ' متر' : '') + '</p>' +
        '<p class="muted" style="margin-top:2px">اضغط على الإحداثيات تفتح مكانك على الخريطة.</p>' +
        '<p class="muted" style="margin-top:4px">المواقيت محسوبة على مكانك ده بالظبط.</p>';
    } else {
      html += '<p class="muted">لسه محددناش مكانك. اضغط «حدّد موقعي» ووافق على إذن الموقع.</p>';
    }
    card.innerHTML = html;

    var row = el('div', 'chips');
    row.style.marginTop = '10px';
    var btn = el('button', 'btn primary sm', settings.lat != null && gps ? 'حدّث موقعي' : 'حدّد موقعي');
    btn.onclick = function () {
      btn.textContent = 'بنجيب موقعك…';
      geo().then(function (g) {
        settings.mode = 'gps';
        settings.lat = g.lat; settings.lon = g.lon; settings.acc = g.acc;
        settings.geoDenied = false;
        save(S.settings, settings);
        return reverseGeo(g.lat, g.lon).then(function (name) {
          settings.place = name || 'موقعك الحالي';
          settings.placeAt = Date.now();
          save(S.settings, settings);
          D.toast('موقعك: ' + settings.place);
          D.renderRoute();
        });
      }).catch(function (e) {
        settings.geoDenied = (e && e.message === 'denied');
        save(S.settings, settings);
        D.toast(e && e.message === 'denied'
          ? 'إذن الموقع مقفول — افتحه من إعدادات المتصفح، أو اختار مدينتك يدويًا'
          : 'مش قادرين نحدد موقعك دلوقتي — اختار مدينتك يدويًا');
        D.renderRoute();
      });
    };
    row.appendChild(btn);

    var manual = el('button', 'btn ghost sm', 'اختار مدينتي يدويًا');
    manual.onclick = function () {
      settings.mode = 'city';
      save(S.settings, settings);
      D.renderRoute();
      setTimeout(function () {
        var el2 = document.getElementById('cityField');
        if (el2 && el2.scrollIntoView) el2.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 200);
    };
    row.appendChild(manual);
    card.appendChild(row);

    if (settings.geoDenied && settings.mode === 'gps') {
      card.appendChild(el('p', 'note', 'إذن الموقع مرفوض من المتصفح. من سفاري: أأيقونة «أأ» جنب اللينك ← إعدادات الموقع ← ' +
        'الموقع ← «اسمح». أو اختار مدينتك يدويًا من الزرار فوق.'));
    }
    return card;
  }

  /* --- واجهة تبويب الصلاة --- */
  function renderPrayer() {
    var frag = document.createDocumentFragment();

    frag.appendChild(locationCard());

    var head = el('div', 'card');
    head.innerHTML = '<div id="pHead"><p class="muted">بنحدد مكانك ونجيب مواقيت النهارده…</p></div>';
    frag.appendChild(head);

    var list = el('div', 'rows pt-list');
    list.id = 'pList';
    list.style.marginTop = '12px';
    frag.appendChild(list);

    var notifBox = el('div', 'card');
    notifBox.style.marginTop = '12px';
    var perm = notifPerm();
    notifBox.innerHTML = '<div class="sect-title" style="margin:0 0 6px"><h2>التنبيه بكل صلاة</h2></div>' +
      '<p class="muted">' + (perm === 'granted'
        ? 'الإشعارات مفعّلة. التطبيق ينبهك وقت كل صلاة وهو مفتوح.'
        : perm === 'unsupported'
          ? 'جهازك أو المتصفح مش بيدعم إشعارات الويب. هنبهك بصوت ورسالة جوه التطبيق وقت الصلاة.'
          : 'فعّل الإشعارات عشان ننبهك وقت كل صلاة.') + '</p>';
    var btnRow = el('div', 'chips');
    btnRow.style.marginTop = '10px';
    if (perm !== 'granted' && perm !== 'unsupported') {
      var b = el('button', 'btn primary sm', 'فعّل الإشعارات');
      b.onclick = function () { requestNotif().then(function () { D.renderRoute(); }); };
      btnRow.appendChild(b);
    }
    var bt = el('button', 'btn ghost sm', 'جرّب إشعار دلوقتي');
    bt.onclick = function () { notify('تجربة', 'كده هنبهك وقت كل صلاة بإذن الله'); };
    btnRow.appendChild(bt);
    notifBox.appendChild(btnRow);
    notifBox.appendChild(el('p', 'note', 'ملاحظة: على الآيفون بنظام أقدم من iOS 16.4، الإشعارات في الخلفية مش متاحة من المتصفح — ' +
      'التطبيق ينبهك بصوت ورسالة وهو مفتوح، وبيوريك العد التنازلي لكل صلاة على الشاشة الرئيسية.'));
    frag.appendChild(notifBox);

    var cal = el('div', 'card');
    cal.style.marginTop = '12px';
    cal.innerHTML = '<div class="sect-title" style="margin:0 0 6px"><h2>حل بديل: المواقيت في تقويم التليفون</h2></div>' +
      '<p class="muted">لو الإشعارات مش متاحة على جهازك، نزّل مواقيت الشهر كله وأضفها لتقويم التليفون — ' +
      'التقويم نفسه ينبهك وقت كل صلاة حتى والتطبيق مقفول.</p>';
    var calBtn = el('button', 'btn ghost sm', 'نزّل مواقيت الشهر (.ics)');
    calBtn.style.marginTop = '10px';
    calBtn.onclick = function () { calBtn.textContent = 'بنجهز الملف…'; exportICS(calBtn); };
    cal.appendChild(calBtn);
    frag.appendChild(cal);

    var set = el('div', 'card');
    set.style.marginTop = '12px';
    set.innerHTML = '<div class="sect-title" style="margin:0 0 4px"><h2>إعدادات الموقع والحساب</h2></div>';

    var f1 = el('div', 'field');
    f1.innerHTML = '<div><label>المكان</label><div class="hint">GPS أو اختيار مدينة</div></div>';
    var seg = el('div', 'chips');
    [['gps', 'موقعي'], ['city', 'مدينة']].forEach(function (o) {
      var c = el('button', 'chip' + (settings.mode === o[0] ? ' on' : ''), o[1]);
      c.onclick = function () {
        settings.mode = o[0]; save(S.settings, settings);
        if (o[0] === 'gps') { settings.lat = null; settings.lon = null; }
        D.renderRoute();
      };
      seg.appendChild(c);
    });
    f1.appendChild(seg);
    set.appendChild(f1);

    if (settings.mode === 'city') {
      var f2 = el('div', 'field');
      f2.id = 'cityField';
      f2.innerHTML = '<div><label>المدينة</label><div class="hint">' + esc(settings.city) + '</div></div>';
      var sel = document.createElement('select');
      (window.__CITIES || []).forEach(function (c) {
        var op = document.createElement('option');
        op.value = c.n; op.textContent = c.n + ' — ' + c.c;
        if (c.n === settings.city) op.selected = true;
        sel.appendChild(op);
      });
      sel.onchange = function () {
        settings.city = sel.value;
        var c = findCity(sel.value);
        if (c.m && settings.method !== 5) settings.method = c.m;
        save(S.settings, settings);
        D.renderRoute();
      };
      f2.appendChild(sel);
      set.appendChild(f2);
    } else {
      var f2b = el('div', 'field');
      f2b.innerHTML = '<div><label>الموقع الحالي</label><div class="hint">' +
        (settings.lat ? esc(settings.place || '') + ' · ' + settings.lat.toFixed(3) + ', ' + settings.lon.toFixed(3) : 'لسه محددناش') + '</div></div>';
      var gb = el('button', 'btn ghost sm', 'حدّث');
      gb.onclick = function () {
        gb.textContent = '…';
        geo().then(function (g) {
          settings.lat = g.lat; settings.lon = g.lon; settings.place = 'موقعك الحالي';
          save(S.settings, settings); D.renderRoute();
        }).catch(function () { D.toast('مقدرناش نجيب موقعك — اختر مدينة'); });
      };
      f2b.appendChild(gb);
      set.appendChild(f2b);
    }

    var f3 = el('div', 'field');
    f3.innerHTML = '<div><label>طريقة الحساب</label><div class="hint">افتراضي: الهيئة المصرية</div></div>';
    var msel = document.createElement('select');
    METHODS.forEach(function (m) {
      var op = document.createElement('option');
      op.value = m.v; op.textContent = m.t;
      if (m.v === settings.method) op.selected = true;
      msel.appendChild(op);
    });
    msel.onchange = function () { settings.method = +msel.value; save(S.settings, settings); D.renderRoute(); };
    f3.appendChild(msel);
    set.appendChild(f3);

    var f4 = el('div', 'field');
    f4.innerHTML = '<div><label>مذهب العصر</label><div class="hint">الشافعي: الظل مثل الشيء</div></div>';
    var ssel = document.createElement('select');
    [['0', 'الجمهور'], ['1', 'الحنفي']].forEach(function (o) {
      var op = document.createElement('option');
      op.value = o[0]; op.textContent = o[1];
      if (String(settings.school) === o[0]) op.selected = true;
      ssel.appendChild(op);
    });
    ssel.onchange = function () { settings.school = +ssel.value; save(S.settings, settings); D.renderRoute(); };
    f4.appendChild(ssel);
    set.appendChild(f4);

    var f5 = el('div', 'field');
    f5.innerHTML = '<div><label>تنبيه قبل الصلاة</label><div class="hint">بالدقايق (٠ = من غير تنبيه)</div></div>';
    var pn = document.createElement('input');
    pn.type = 'number'; pn.min = '0'; pn.max = '60'; pn.value = String(settings.pre); pn.style.maxWidth = '80px';
    pn.onchange = function () { settings.pre = Math.max(0, Math.min(60, parseInt(pn.value, 10) || 0)); save(S.settings, settings); D.toast('اتحفظ'); };
    f5.appendChild(pn);
    set.appendChild(f5);

    var f6 = el('div', 'field');
    f6.innerHTML = '<div><label>التنبيه بكل صلاة</label></div>';
    var sw = el('label', 'switch', '<input type="checkbox" ' + (settings.notify ? 'checked' : '') + '><i></i>');
    var cb = $('input', sw);
    cb.onchange = function () {
      settings.notify = cb.checked; save(S.settings, settings);
      if (cb.checked) requestNotif();
      D.renderRoute();
    };
    f6.appendChild(sw);
    set.appendChild(f6);

    frag.appendChild(set);

    var wa = el('a', 'btn primary wide', 'تواصل معانا على واتساب');
    wa.href = D.waLink(); wa.target = '_blank';
    wa.style.marginTop = '14px';
    frag.appendChild(wa);

    D.view.appendChild(frag);

    fetchTimings().then(function (t) {
      var lc = document.getElementById('locCard');
      if (lc && lc.parentNode) lc.parentNode.replaceChild(locationCard(), lc);
      var h = document.getElementById('pHead');
      var next = nextPrayer(t);
      window.__nextAt = next ? next.at : null;
      h.innerHTML = '<div class="h-lab muted">' + esc(t.place || '') + '</div>' +
        '<div style="font-size:20px;font-weight:800;color:var(--green);margin-top:4px">' +
        (next ? 'الصلاة الجاية: ' + next.name + ' ' + D.fmt12(t.times[next.key]) : 'خلصت صلوات النهارده') + '</div>' +
        '<div class="muted" style="margin-top:6px">' + esc(t.hijri || '') + '</div>';

      var list = document.getElementById('pList');
      list.innerHTML = '';
      PRAYERS.forEach(function (p) {
        var at = atToday(t.times[p.key]);
        var isNext = next && next.key === p.key && !p.notPrayer;
        var row = el('div', 'row' + (isNext ? ' next' : ''));
        row.innerHTML = '<div class="num">' + prayIcon(p.key) + '</div>' +
          '<div class="grow"><div class="t">' + p.label + '</div>' +
          '<div class="s">' + (isNext ? 'الصلاة الجاية · فاضل ' + D.fmt12(t.times[p.key]) : '') + '</div></div>' +
          '<div style="font-size:15px;font-weight:700;color:var(--green)">' + D.fmt12(t.times[p.key]) + '</div>';
        list.appendChild(row);
      });
    }).catch(function () {
      var h = document.getElementById('pHead');
      if (h) h.innerHTML = '<p class="muted">مش قادرين نجيب المواقيت. اتأكد من النت أو اختار مدينة من الإعدادات تحت.</p>';
    });
  }

  D.route(/^prayer$/, function () { renderPrayer(); });

  D.getJSON('data/cities.json').then(function (c) { window.__CITIES = c; }).catch(function () { window.__CITIES = []; });
})();

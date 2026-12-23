/* صلاحية عرض السعر: علامة واضحة لو العرض منتهي أو قرب ينتهي.
   المقارنة بالتاريخ المحلي (YYYY-MM-DD) — نفس التاريخ اللي المستخدم شايفه. */
(function (g) {
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function todayISO(now) {
    var d = now || new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function norm(v) {
    var s = String(v == null ? '' : v).trim().slice(0, 10);
    return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : '';
  }
  function daysLeft(valid, today) {
    var v = norm(valid), t = norm(today || todayISO());
    if (!v || !t) return null;
    var a = Date.UTC(+v.slice(0, 4), +v.slice(5, 7) - 1, +v.slice(8, 10));
    var b = Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 1, +t.slice(8, 10));
    return Math.round((a - b) / 86400000);
  }
  function isExpired(valid, today) {
    var n = daysLeft(valid, today);
    return n === null ? false : n < 0;
  }
  function banner(valid, today, lang) {
    var v = norm(valid), n = daysLeft(valid, today), ar = lang !== 'en';
    if (!v || n === null) return { show: false, kind: '', days: null, text: '' };
    if (n < 0) {
      return { show: true, kind: 'expired', days: n, text: ar
        ? 'انتهت صلاحية هذا العرض في ' + v + ' — اطلب عرضًا محدّثًا قبل الاعتماد.'
        : 'This quotation expired on ' + v + ' — please request an updated one before approving.' };
    }
    if (n <= 3) {
      var arLeft = n === 0 ? 'ينتهي اليوم' : (n === 1 ? 'باقي يوم واحد' : 'باقي ' + n + ' أيام');
      return { show: true, kind: 'soon', days: n, text: ar
        ? 'هذا العرض ساري حتى ' + v + ' — ' + arLeft + '.'
        : 'This quotation is valid until ' + v + ' — ' + (n === 0 ? 'expires today' : (n === 1 ? '1 day left' : n + ' days left')) + '.' };
    }
    return { show: false, kind: '', days: n, text: '' };
  }
  var api = { todayISO: todayISO, daysLeft: daysLeft, isExpired: isExpired, banner: banner };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  g.QuoteExpiry = api;
})(typeof window !== 'undefined' ? window : globalThis);

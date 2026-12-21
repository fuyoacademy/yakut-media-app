/* video-draft.js — مسودة فيديو دراسة حالة (أداة داخلية للفريق، مش جزء من واجهة الزوار)
 *
 * بتجمع ٣ عناصر من دراسة الحالة: المشكلة، لقطة من الشغل، والنتيجة الموثّقة لو موجودة.
 * قاعدتان صارمتان:
 *   ١) مفيش رقم أو نسبة من غير مصدر موثّق — لو مفيش نتيجة موثّقة، المسودة بتقول كده.
 *   ٢) أي لقطة مش معتمدة للنشر ما تظهرش في المسودة، وبيتكتب مكانها إنها محتاجة اعتماد.
 * التعليق الصوتي بشري دايمًا، والمراجعة قبل النشر إلزامية.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.VideoDraft = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var NOT_DOCUMENTED = 'مش موثّقة — مفيش أرقام أداء مسجّلة لهذا المشروع، وما ينفعش نضيف أرقام من عندنا.';
  var NOT_APPROVED = 'مش معتمدة للنشر — استبدلها بلقطة معتمدة قبل المونتاج.';
  var HUMAN_NOTE = 'التعليق الصوتي بشري، والمراجعة النهائية للفريق إلزامية قبل النشر.';
  var NUMBER_RE = /(\d+(?:[.,]\d+)?\s*%|٪|\d+\s*(?:ألف|مليون|ضعف|مرة|متابع|مشاهدة|عميل))/;

  /** النتيجة الموثّقة: لازم نص + مصدر. أي رقم بلا مصدر بيتشال. */
  function documentedResult(meta) {
    meta = meta || {};
    var text = meta.result == null ? '' : String(meta.result).trim();
    var source = meta.result_source == null ? '' : String(meta.result_source).trim();
    if (!text) return { text: NOT_DOCUMENTED, documented: false, dropped: false };
    if (!source) return { text: NOT_DOCUMENTED, documented: false, dropped: true };
    return { text: text + ' (المصدر: ' + source + ')', documented: true, dropped: false };
  }

  /** اللقطة: تظهر بس لو معتمدة للنشر وليها مسار. الوصف في النص، والصورة نفسها للمعاينة. */
  function approvedShot(meta) {
    meta = meta || {};
    var src = meta.shot ? String(meta.shot) : '';
    if (!src) return { src: '', label: '', approved: false, reason: 'مفيش لقطة مرفقة للفيديو.' };
    if (meta.shot_approved !== true) return { src: '', label: '', approved: false, reason: NOT_APPROVED };
    var label = 'صورة العمل المنشورة على الصفحة العامة';
    return { src: src, label: label, approved: true, reason: '' };
  }

  /**
   * الحقول المسموح قراءتها — من الصفحة العامة بس:
   *   c[0] الاسم · c[1] القطاع · c[2] المطلوب · c[3] ما سُلّم · c[4] رابط العينة المنشور
   *   meta.shot (أصل الصورة المعتمدة) · meta.shot_approved · meta.result · meta.result_source
   * أي مفتاح تاني في meta بيتجاهل تمامًا، حتى لو حد مرّره بالغلط.
   *
   * buildVideoDraft(c, meta)
   * c    = [الاسم، القطاع، المشكلة، المسلَّم، رابط العينة] زي ما هي في صفحة الأعمال
   * meta = {shot, shot_approved, shot_note, result, result_source}
   */
  function buildVideoDraft(c, meta) {
    c = c || [];
    meta = meta || {};
    var name = c[0] || '';
    var sector = c[1] || '';
    var problem = c[2] || '';
    var delivered = c[3] || '';
    var res = documentedResult(meta);
    var shot = approvedShot(meta);

    var lines = [];
    lines.push('مسودة فيديو — دراسة حالة: ' + name + (sector ? ' (' + sector + ')' : ''));
    lines.push('المدة المقترحة: 45–60 ثانية · ' + HUMAN_NOTE);
    lines.push('');
    lines.push('١) المشكلة');
    lines.push(problem || '— مفيش نص مشكلة مسجّل لهذا المشروع.');
    lines.push('');
    lines.push('٢) لقطة من الشغل');
    if (shot.approved) {
      lines.push('اللقطة: ' + shot.label);
    } else {
      lines.push('اللقطة: ' + shot.reason);
    }
    lines.push('المسلَّم: ' + (delivered || '—'));
    if (c[4]) lines.push('رابط العينة المنشور: ' + c[4]);
    lines.push('');
    lines.push('٣) النتيجة الموثّقة');
    lines.push(res.text);
    lines.push('');
    lines.push('قبل النشر: راجع الأرقام دي مع مصدرها، وسجّل التعليق الصوتي بصوت بشري.');
    var text = lines.join('\n');
    buildVideoDraft.lastShot = shot.approved ? shot.src : '';
    return text;
  }

  return {
    buildVideoDraft: buildVideoDraft,
    documentedResult: documentedResult,
    approvedShot: approvedShot,
    NOT_DOCUMENTED: NOT_DOCUMENTED,
    NOT_APPROVED: NOT_APPROVED,
    HUMAN_NOTE: HUMAN_NOTE,
    NUMBER_RE: NUMBER_RE
  };
});

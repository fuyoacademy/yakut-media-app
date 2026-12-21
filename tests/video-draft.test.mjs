// مسودة فيديو دراسة الحالة: ما تخترعش أرقام، وما تعرضش صورة غير معتمدة للنشر.
import test from 'node:test';
import assert from 'node:assert';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const V = require('../video-draft.js');

const CASE = ['ماضي أوغلو', 'أغذية', 'علامة أغذية محتاجة متجر يعرض منتجاتها ويستقبل الطلبات على واتساب.', 'تطبيق ويب بثلاث لغات بسلة ترسل الطلب إلى واتساب.', 'https://example.test/mady'];
const APPROVED = { shot: 'shot.jpg', shot_label: 'غلاف شبكة المنشورات', shot_approved: true, shot_note: 'لقطة من المتجر', result: '', result_source: '' };

test('مفيش نتيجة موثّقة: المسودة بتقول كده ومفيها ولا نسبة مئوية', () => {
  const d = V.buildVideoDraft(CASE, APPROVED);
  assert.match(d, /مش موثّقة/);
  assert.ok(!V.NUMBER_RE.test(d.replace(/45–60/g, '')), 'مافيش أرقام أداء مخترعة في المسودة: ' + d);
  assert.match(d, /علامة أغذية محتاجة متجر/);
  assert.match(d, /تطبيق ويب بثلاث لغات/);
});

test('رقم من غير مصدر بيتشال ويستبدل بجملة «مش موثّقة»', () => {
  const r = V.documentedResult({ result: 'نمو 240% في التفاعل', result_source: '' });
  assert.strictEqual(r.documented, false);
  assert.strictEqual(r.dropped, true);
  assert.strictEqual(r.text, V.NOT_DOCUMENTED);
  const d = V.buildVideoDraft(CASE, { shot: 's.jpg', shot_approved: true, result: 'نمو 240% في التفاعل', result_source: '' });
  assert.ok(!/240/.test(d), 'الرقم غير الموثّق ما يظهرش');
});

test('رقم بمصدر موثّق بيظهر مع مصدره', () => {
  const r = V.documentedResult({ result: 'نمو 240% في التفاعل', result_source: 'تقرير إنستغرام، ديسمبر ٢٠٢٦' });
  assert.strictEqual(r.documented, true);
  assert.match(r.text, /240%/);
  assert.match(r.text, /تقرير إنستغرام/);
});

test('صورة غير معتمدة للنشر ما تظهرش في المسودة', () => {
  const s = V.approvedShot({ shot: 'secret.jpg', shot_approved: false });
  assert.strictEqual(s.approved, false);
  assert.strictEqual(s.src, '');
  const d = V.buildVideoDraft(CASE, { shot: 'secret.jpg', shot_approved: false });
  assert.ok(!d.includes('secret.jpg'), 'مسار الصورة غير المعتمدة ما يظهرش');
  assert.strictEqual(V.buildVideoDraft.lastShot, '', 'مفيش معاينة لصورة غير معتمدة');
  assert.match(d, /مش معتمدة للنشر/);
});

test('صورة معتمدة بتظهر، والمسودة بتذكّر بالتعليق الصوتي البشري', () => {
  const d = V.buildVideoDraft(CASE, APPROVED);
  assert.ok(d.includes('غلاف شبكة المنشورات'), 'وصف اللقطة المعتمدة يظهر');
  assert.ok(!d.includes('shot.jpg'), 'مسار الملف الخام ما يتحطش في نص المسودة');
  assert.strictEqual(V.buildVideoDraft.lastShot, 'shot.jpg', 'الصورة نفسها متاحة للمعاينة لما تكون معتمدة');
  assert.match(d, /التعليق الصوتي بشري/);
});

test('مفيش صورة أصلًا: المسودة بتقول إن اللقطة ناقصة', () => {
  const d = V.buildVideoDraft(CASE, { shot_approved: true });
  assert.match(d, /مفيش لقطة مرفقة/);
  assert.ok(!/اللقطة: shot/.test(d));
});

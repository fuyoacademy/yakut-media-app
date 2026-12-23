// صلاحية عرض السعر: العرض المنتهي لازم يبان عليه إنه منتهي، وما ينفعش يتبعت كأنه ساري.
import test from 'node:test';
import assert from 'node:assert';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const E = require('../quote-expiry.js');

test('عرض منتهي: بينفع يتعرف عليه وبيرجّع تنبيه بالتاريخ', () => {
  assert.strictEqual(E.isExpired('2026-12-20', '2026-12-23'), true);
  const b = E.banner('2026-12-20', '2026-12-23', 'ar');
  assert.strictEqual(b.show, true);
  assert.strictEqual(b.kind, 'expired');
  assert.match(b.text, /2026-12-20/);
  assert.match(b.text, /انتهت صلاحية/);
});

test('يوم الانتهاء نفسه لسه ساري (مش منتهي)', () => {
  assert.strictEqual(E.isExpired('2026-12-23', '2026-12-23'), false);
  assert.strictEqual(E.daysLeft('2026-12-23', '2026-12-23'), 0);
  assert.strictEqual(E.banner('2026-12-23', '2026-12-23', 'ar').kind, 'soon');
});

test('آخر ٣ أيام: تنبيه «قرب ينتهي» بالعدد الصح', () => {
  assert.strictEqual(E.banner('2026-12-24', '2026-12-23', 'ar').text, 'هذا العرض ساري حتى 2026-12-24 — باقي يوم واحد.');
  assert.strictEqual(E.banner('2026-12-26', '2026-12-23', 'ar').text, 'هذا العرض ساري حتى 2026-12-26 — باقي 3 أيام.');
  assert.strictEqual(E.banner('2026-12-23', '2026-12-23', 'ar').text, 'هذا العرض ساري حتى 2026-12-23 — ينتهي اليوم.');
});

test('بعيد عن الانتهاء: مفيش تنبيه خالص', () => {
  const b = E.banner('2027-01-07', '2026-12-23', 'ar');
  assert.strictEqual(b.show, false);
  assert.strictEqual(b.text, '');
});

test('من غير تاريخ صلاحية: مفيش تنبيه ومفيش كسر', () => {
  assert.strictEqual(E.isExpired('', '2026-12-23'), false);
  assert.strictEqual(E.daysLeft(null, '2026-12-23'), null);
  assert.strictEqual(E.banner(undefined, '2026-12-23', 'ar').show, false);
});

test('النسخة الإنجليزية للعميل الأجنبي', () => {
  assert.match(E.banner('2026-12-01', '2026-12-23', 'en').text, /expired on 2026-12-01/);
  assert.match(E.banner('2026-12-24', '2026-12-23', 'en').text, /1 day left/);
});

test('حساب الأيام عبر حدود الشهر والسنة', () => {
  assert.strictEqual(E.daysLeft('2027-01-02', '2026-12-30'), 3);
  assert.strictEqual(E.daysLeft('2026-03-01', '2026-02-27'), 2);
});

test('تاريخ غلط أو نص مش تاريخ ما بيعملش انهيار', () => {
  assert.strictEqual(E.isExpired('قريبًا', '2026-12-23'), false);
  assert.strictEqual(E.banner('2026-12', '2026-12-23', 'ar').show, false);
});

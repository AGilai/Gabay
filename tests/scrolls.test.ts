import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { daysBetween, fromISODate } from '../core/dates.ts';
import { isRestDay } from '../core/day.ts';
import { scrollAlerts, scrollNotice, scrollsIcs } from '../core/scrolls.ts';
import type { TorahData } from '../core/torah.ts';

const data: TorahData = JSON.parse(readFileSync(new URL('../web/data/torah.json', import.meta.url), 'utf8'));

test('one alert per run of two-scroll days: ראש חודש טבת 5787 is Thu+Fri, prepare on Tuesday', () => {
  const a = scrollAlerts(data, '2026-12-01', '2027-01-31');
  assert.equal(a.length, 1);
  assert.equal(a[0].date, '2026-12-10');
  assert.equal(a[0].prepare, '2026-12-08');
  assert.equal(a[0].first, 'במדבר כ״ח א');
  assert.equal(a[0].second, 'במדבר ז׳ מב');
});

test('חול המועד פסח 5787: one alert, prepared on ערב פסח (not on the Yom Tov in between)', () => {
  const a = scrollAlerts(data, '2027-04-01', '2027-05-01');
  assert.deepEqual(a.map((x) => [x.date, x.prepare]), [['2027-04-23', '2027-04-21']]);
  assert.equal(a[0].second, 'במדבר כ״ח יט');
});

test('every alert is at least 2 days ahead and never on Shabbat or Yom Tov', () => {
  const all = scrollAlerts(data, '2026-10-01', '2036-12-31');
  assert.ok(all.length >= 15, String(all.length));
  for (const x of all) {
    assert.ok(daysBetween(x.prepare, x.date) >= 2, x.date);
    assert.ok(!isRestDay(x.prepare), x.date + ' ' + x.prepare);
  }
  assert.ok(isRestDay('2026-12-12') && isRestDay('2027-04-22') && !isRestDay('2027-04-21'));
  assert.ok(all.some((x) => fromISODate(x.date).getDay() === 1 || daysBetween(x.prepare, x.date) > 2), 'some alert steps back over Shabbat/Yom Tov');
});

test('in-app notice: from the prepare day until the day before, not on the day itself', () => {
  assert.equal(scrollNotice(data, '2026-12-07'), null);
  assert.equal(scrollNotice(data, '2026-12-08')?.date, '2026-12-10');
  assert.equal(scrollNotice(data, '2026-12-09')?.date, '2026-12-10');
  assert.equal(scrollNotice(data, '2026-12-10'), null);
});

test('calendar file: a timed event on the prepare day at 12:00 with an alarm, lines folded under 75 bytes', () => {
  const ics = scrollsIcs(scrollAlerts(data, '2026-12-01', '2027-05-01'), '20261210T090000Z');
  assert.match(ics, /^BEGIN:VCALENDAR\r\n/);
  assert.match(ics, /END:VCALENDAR\r\n$/);
  assert.equal(ics.match(/BEGIN:VEVENT/g)?.length, 2);
  assert.match(ics, /DTSTART:20261208T120000\r\n/);
  assert.match(ics, /BEGIN:VALARM\r\nACTION:DISPLAY/);
  const unfolded = ics.replace(/\r\n /g, '');
  assert.match(unfolded, /SUMMARY:להכין ספר תורה שני · ראש חודש טבת/);
  for (const line of ics.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75, line);
});

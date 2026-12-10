// Days with two Torah scrolls, ahead of time: the gabbai has to roll the second scroll to its place.
// An alert per run of such days (ראש חודש טבת is often two days, חול המועד פסח a week), two days before
// the first, moved earlier past Shabbat and Yom Tov. Shown in the app and exported as a calendar file.
import { addDays, daysBetween } from './dates.ts';
import { isRestDay } from './day.ts';
import { readingFor, refStart, secondScrollAt, type TorahData } from './torah.ts';
import type { ISODate } from './types.ts';

export interface ScrollAlert {
  date: ISODate;     // the first two-scroll day of the run
  prepare: ISODate;  // when to remind
  name: string;      // "ראש חודש טבת · חנוכה"
  first: string;     // where the first scroll is rolled to
  second: string;    // where the second scroll is rolled to
}

const AHEAD = 2;
const RUN_GAP = 7; // two-scroll days closer than this belong to one run

export function scrollAlerts(data: TorahData, from: ISODate, until: ISODate): ScrollAlert[] {
  const out: ScrollAlert[] = [];
  let last: ISODate | null = null;
  for (const date of Object.keys(data.days).sort()) {
    if (date > until) break;
    const r = readingFor(data, date, 'shacharit')!;
    const at = secondScrollAt(r.aliyot.map((a) => a.ref));
    if (at === null) continue;
    const newRun = last === null || daysBetween(last, date) >= RUN_GAP;
    last = date;
    if (!newRun || date < from) continue;
    let prepare = addDays(date, -AHEAD);
    while (isRestDay(prepare)) prepare = addDays(prepare, -1);
    out.push({ date, prepare, name: r.name.replace(/ · יום .*$/, ''), first: refStart(r.aliyot[0].ref), second: refStart(r.aliyot[at].ref) });
  }
  return out;
}

// The alert to show in the app today: from its prepare day until the day before.
export function scrollNotice(data: TorahData, today: ISODate): ScrollAlert | null {
  return scrollAlerts(data, addDays(today, 1), addDays(today, 14)).find((a) => a.prepare <= today && today < a.date) ?? null;
}

// Asked once per alert when the app opens: the next one whose reminder day is today or within 60 days.
export function nextToAsk(data: TorahData, today: ISODate, asked: ISODate[], within = 60): ScrollAlert | null {
  const a = scrollAlerts(data, today, addDays(today, within + 7)).find((x) => x.prepare >= today);
  return a && daysBetween(today, a.prepare) <= within && !asked.includes(a.date) ? a : null;
}

const summaryOf = (a: ScrollAlert) => `להכין ספר תורה שני · ${a.name}`;
const detailsOf = (a: ScrollAlert) =>
  `ב־${a.date.split('-').reverse().join('.')}: שני ספרי תורה.\nספר ראשון: ${a.first}\nספר שני: ${a.second}\n2 מגביהים ו־2 גוללים`;

// Opens Google Calendar (app or site) with the event filled in; the gabbai taps Save.
export function calendarUrl(a: ScrollAlert): string {
  const d = a.prepare.replace(/-/g, '');
  const q = new URLSearchParams({ action: 'TEMPLATE', text: summaryOf(a), dates: `${d}T120000/${d}T123000`, ctz: 'Asia/Jerusalem', details: detailsOf(a) });
  return 'https://calendar.google.com/calendar/render?' + q.toString();
}

// iCalendar: a 30-minute event at 12:00 (local time) on the prepare day, with an alarm at its start.
// A timed event still reminds when a calendar drops the alarm on import and uses its own default.
export function scrollsIcs(alerts: ScrollAlert[], stamp: string): string {
  const esc = (s: string) => s.replace(/[\;,]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
  const day = (d: ISODate) => d.replace(/-/g, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//gabay//scrolls//HE', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:גבאי · ספרי תורה'];
  for (const a of alerts) {
    const summary = summaryOf(a);
    const desc = detailsOf(a);
    lines.push('BEGIN:VEVENT', `UID:scrolls-${a.date}@gabay`, `DTSTAMP:${stamp}`,
      `DTSTART:${day(a.prepare)}T120000`, `DTEND:${day(a.prepare)}T123000`,
      `SUMMARY:${esc(summary)}`, `DESCRIPTION:${esc(desc)}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(summary)}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}

// Lines of at most 75 bytes; continuation lines start with a space. Never splits a character.
function fold(line: string): string {
  const enc = new TextEncoder();
  const parts: string[] = [];
  let cur = '';
  let bytes = 0;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    const limit = parts.length ? 74 : 75;
    if (bytes + n > limit) { parts.push(cur); cur = ''; bytes = 0; }
    cur += ch; bytes += n;
  }
  parts.push(cur);
  return parts.join('\r\n ');
}

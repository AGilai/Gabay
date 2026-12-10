import { hebcal } from './hebcal.ts';
import { addDays, fromISODate } from './dates.ts';
import type { ISODate, Yahrzeit } from './types.ts';

export interface DayInfo {
  date: ISODate;
  weekday: string;
  hebrew: string;
  reading: boolean;
  defaultCount: 3 | 4;
  banner: string | null;
  parasha: string | null;
  hasMincha: boolean;
}

const HE = 'he-x-NoNikud';
const WEEKDAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
const NO_PUBLIC_READING = ["Ta'anit Bechorot"];

function hdate(date: ISODate): any {
  return new hebcal.HDate(fromISODate(date));
}

// 1–10 Tishrei: half kaddish says לְעֵלָּא וּלְעֵלָּא.
export function isTenDays(date: ISODate): boolean {
  const hd = hdate(date);
  return hd.getMonth() === hebcal.months.TISHREI && hd.getDate() <= 10;
}

function isChanukah(hd: any): boolean {
  const start = new hebcal.HDate(25, hebcal.months.KISLEV, hd.getFullYear());
  const n = hd.deltaDays(start);
  return n >= 0 && n <= 7;
}

function parashaOfComingShabbat(date: ISODate): string | null {
  const dow = fromISODate(date).getDay();
  const sat = hdate(addDays(date, dow === 6 ? 0 : 6 - dow));
  const sedra = hebcal.getSedra(sat.getFullYear(), true).lookup(sat);
  if (sedra.chag) return null;
  return sedra.parsha.map((p: string) => hebcal.Locale.gettext(p, HE)).join('־');
}

// Shabbat or Yom Tov (Israel): no reminder to prepare a scroll on such a day.
export function isRestDay(date: ISODate): boolean {
  if (fromISODate(date).getDay() === 6) return true;
  const events: any[] = hebcal.HebrewCalendar.getHolidaysOnDate(hdate(date), true) ?? [];
  return events.some((e) => e.getFlags() & hebcal.flags.CHAG);
}

export function dayInfo(date: ISODate): DayInfo {
  const { flags } = hebcal;
  const hd = hdate(date);
  const dow = fromISODate(date).getDay();
  const events: any[] = hebcal.HebrewCalendar.getHolidaysOnDate(hd, true) ?? [];
  const has = (flag: number) => events.filter((e) => e.getFlags() & flag);

  const roshChodesh = has(flags.ROSH_CHODESH);
  const cholHamoed = has(flags.CHOL_HAMOED);
  // Erev Tisha B'Av and Yom Kippur Katan carry fast flags but have no public Torah reading.
  const fasts = has(flags.MINOR_FAST | flags.MAJOR_FAST)
    .filter((e) => !(e.getFlags() & (flags.EREV | flags.YOM_KIPPUR_KATAN)) && !NO_PUBLIC_READING.includes(e.getDesc()));
  const purim = events.filter((e) => e.getDesc() === 'Purim');
  const chanukah = isChanukah(hd);
  const chag = has(flags.CHAG).length > 0;

  const banner = [
    ...roshChodesh.map((e) => e.render(HE)),
    ...cholHamoed.map((e) => e.render(HE)),
    ...(chanukah ? ['חנוכה'] : []),
    ...purim.map((e) => e.render(HE)),
    ...fasts.map((e) => e.render(HE)),
  ];
  const special = banner.length > 0;
  const reading = dow !== 6 && !chag && (dow === 1 || dow === 4 || special);

  return {
    date,
    weekday: 'יום ' + WEEKDAYS[dow],
    hebrew: hebcal.gematriya(hd.getDate()) + ' ב' + hebcal.Locale.gettext(hd.getMonthName(), HE),
    reading,
    defaultCount: roshChodesh.length || cholHamoed.length ? 4 : 3,
    banner: reading && special ? banner.join(' · ') : null,
    parasha: parashaOfComingShabbat(date),
    hasMincha: reading && fasts.length > 0,
  };
}

export function yahrzeitThisWeek(y: Yahrzeit, date: ISODate): boolean {
  for (let i = 0; i < 7; i++) {
    const hd = hdate(addDays(date, i));
    if (hd.getDate() === y.day && hd.getMonth() === y.month) return true;
  }
  return false;
}

// Today when today has a reading, else the next day that has one (at most a few days ahead,
// e.g. Friday → Monday, or a three-day Yom Tov).
// The day arrows on the main page: the previous / next day with a reading, or with one opened by hand.
export function stepReadingDay(from: ISODate, dir: 1 | -1, opened: Set<ISODate>): ISODate {
  let d = from;
  for (let i = 0; i < 60; i++) {
    d = addDays(d, dir);
    if (opened.has(d) || dayInfo(d).reading) return d;
  }
  return addDays(from, dir);
}

export function nextReadingDate(from: ISODate): ISODate {
  let d = from;
  for (let i = 0; i < 30 && !dayInfo(d).reading; i++) d = addDays(d, 1);
  return d;
}

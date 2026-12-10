# Changelog

## Unreleased

- The header and the bottom menu stay in place: the page itself never scrolls, stretches or pulls to refresh;
  only the content area moves.
- עוד menu: "גרסה N · עודכנה DD.MM.YYYY HH:MM" (N = running number of changes), also in הגדרות.
- Fix: a new version could store a file from the browser's 10-minute cache, so the version number changed but
  the text didn't. The update now always downloads the files fresh.
- The app checks for a new version whenever it comes back to the screen (Android keeps it alive in the background,
  so it used to check only after being closed completely).
- Main page: a filled slot shows the days since that oleh's previous aliyah in brackets, "(14 יום)" / "(עוד לא עלה)".
- On opening, once per two-scroll day (up to 60 days ahead): "שני ספרי תורה ב… להוסיף ליומן תזכורת?" — "הוסף ליומן"
  opens Google Calendar with the event filled in.
- Two scrolls: the note is a red card that opens on a tap (today, and from two days before). Reading mode calls
  "יעמדו המגביה והגולל ספר ראשון" as a גבאי card before the 4th oleh, and "…ספר שני" at the end.
- Two Torah scrolls (ראש חודש טבת in Chanukah, חול המועד פסח): the banner says "שני ספרי תורה · 2 מגביהים
  ו־2 גוללים", the 4th aliyah is marked "ספר שני", and reading mode marks the switch and the two hagbahot.
  From two days before, the main page says where to roll each scroll; הגדרות → "הוסף ללוח השנה" gives a calendar
  file with the same reminders and an alarm.
- One time, on the first start of this version: anyone with no aliyah in 180 days (or a card that old, never
  called) becomes "לא להציע". A sheet says how many, with "בטל את הסימון".
- Person card: קבוע / מזדמן removed, and with it the half-year drop-out and the "להפוך לקבוע?" prompt.
  "הפסק להציע" is the only flag; putting a stopped person in a slot asks "להחזיר להצעות?". New "מחק":
  for good when he was never called, otherwise a soft delete that history still names.
- A badge next to every name or calling line: קבוע / לא להציע / נמחק (not in reading mode, which the oleh may see).
- Main page: arrows to the previous / next reading day, "חזרה להיום"; past days open locked ("תקן" to fix);
  a "הקריאה הסתיימה" card after the last oleh; a second minyan on the same day with a מניין 1 / מניין 2 switch.
- Reading mode opens with the weekday "וְתִגָּלֶה וְתֵרָאֶה…" (was the Shabbat "וְיַעֲזֹר").
- Reading mode: a "חצי קדיש" row before המגביה והגולל opens the half kaddish on its own page.
- Seat areas: 5 columns × קדימה / אחורה ("3-ק"). Set on the person card or in עוד → סידור מקומות; shown on the
  choosing list; a "מקום" filter in search.
- Mi Sheberach for the sick, asked for out loud (no name chosen): a גבר · אישה · כמה חולים switch.
- Sick list: add with name · בן / בת · mother's name; the word בן / בת picks the man's or the woman's blessing.
- Yoledet (son): "וְאֶת בְּנָהּ שֶׁנּוֹלַד לָהּ".
- Search is its own screen with filters: כהנים / לויים / ישראל (the tab you came from is already picked),
  and שם העולה / שם האב (split at "בן").
- The choosing page keeps the days number for people already in the reading and marks them instead.
- Reading mode (מצב קריאה): the whole call-up as one scroll, from "ויעזור… כהן קרב, יעמוד" to "יעמדו המגביה
  והגולל", with each aliyah's Torah text after its call. Adds הכהן / הלוי when a line lacks it, and
  שני / שלישי / רביעי / במקום כהן. "החלף" swaps an oleh and comes back. Additions as chips at the end.
- Main page: "▶ התחל קריאה"; the 3 | 4 switch is gone (the calendar decides).
- Sick: one blessing per person (man's or woman's wording) by default, or all together.
- New texts: ברכות התורה and ברכת הגומל (Siddur Sfard, Metsudah, CC-BY).
- Setting: Mi Sheberach for the oleh after each aliyah in reading mode (off by default).

## 0.1.0 (2026-10-23), alpha

First version for the gabbai's own phone.

- Main page: today's reading (Israel calendar), 3 | 4 switch, אין כהן / אין לוי, one-tap suggestion, "עלה ✓".
- Choosing page: Kohanim / Leviim / Israel by longest wait; obligations first; occasional people not seen for
  6 months collapsed; search by name, calling line or hint; long press opens the person card.
- Person card and quick add; "הפסק להציע"; obligations for today; yahrzeits.
- Prayer texts with names filled in (placeholder wording until the shul's nusach Sfard is entered in settings).
- Sick list, history (fix or add past readings), backup and restore, one-time WhatsApp import.
- Installable and offline (PWA); WhatsApp "share" sends an export straight to the import screen.

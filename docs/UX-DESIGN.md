# Gabbai app: UX design (draft 3, 2026-10-22)

Status: draft for review. No implementation choices yet: platform, storage and calendar library are
discussed after this is approved. Mockup: `design/mockups/ux-screens.html` (published as an artifact).

## Decisions from the gabbai's review of draft 1
1. **No hints on the main page.** Someone may look at the phone. Hints and nicknames appear only on
   the choosing page and the person card.
2. **3 or 4 aliyot is a manual switch** on the main page. The calendar only sets the default
   (Rosh Chodesh / Chol HaMoed = 4).
3. **The choosing page is a main page of its own.** Picking a person sends him straight to his place
   on the main page: Kohen → כהן slot, Levi → לוי slot, Israel → the first free Israel slot.
4. **"אין כהן" is a switch on the main page.** When it is on, the Kohen and Levi slots are off and
   every slot is Israel (the first is "ישראל במקום כהן"). "אין לוי" is a switch next to it.
5. **No one leaves the line by himself** (changed 2026-11-11: קבוע / מזדמן and the half-year drop-out are
   gone). The gabbai sees a long wait and presses "הפסק להציע" on the card. A stopped person is left out of
   the line but search still finds him; putting him in a slot asks "להחזיר להצעות?" Every name or calling line
   carries a small badge, "קבוע" / "לא להציע" / "נמחק", except in reading mode (the oleh may see it).
6. **No grey-out.** Someone called recently simply sinks to the end of the line (Kohanim and Leviim
   are a small group and come up almost every week).
7. **The calling line is one free-text line, written in full by the gabbai** ("נחמיה בן ברוך הכהן",
   "הרב דוד בר' אלקנה"). The app adds nothing to it, not even הכהן / הלוי. There are no separate
   Hebrew-name / father-name fields.
8. **Nusach Sfard, Israel calendar.**
9. **Starting data:** import the WhatsApp log the gabbai has kept so far (§7, S8).
10. **Seating:** (revised 2026-10-25) no seat map. Each person may have a rough area, 5 columns × front /
    back (§11). The Excel chart's names are the Shabbat seating and don't apply to weekdays.

## 1. What the app is for

One user: the gabbai, during the weekday morning service, with the phone in one hand. The app has
three jobs:

1. **Call fairly.** Suggest who should get the next aliyah: the person who has waited longest,
   within his group (Kohen / Levi / Israel). It must not keep suggesting people who came once and
   never returned.
2. **Remember people.** On the choosing page, show the name with the gabbai's private hint. On the
   main page, show only the name and the calling line.
3. **Have the texts ready.** Mi Sheberach and the other prayers, with the names already filled in.

All UI is Hebrew and right to left.

## 2. Usage conditions

| Condition | Design consequence |
|---|---|
| Used live, under time pressure | The main screen shows the whole reading on one screen without scrolling. Assigning takes 1–2 taps, marking an aliyah done takes 1. |
| One hand, standing at the bimah | Main actions in the lower 2/3 of the screen. Touch targets ≥ 48 dp. Every swipe also has a button. |
| Other people can see the screen | No hints or nicknames on the main page or in the prayer texts. |
| Dim light, discretion | Dark theme by default (follows the phone). No sounds. The screen stays awake on the main page. |
| Sometimes no reception | Fully offline. |
| Mistakes happen | Everything can be undone. Only aliyot marked "עלה ✓" count. |

## 3. Terms used in the UI

| UI term | Meaning |
|---|---|
| קריאה | Today's Torah reading (one per service) |
| מקום (slot) | One aliyah position: כהן, לוי, שלישי, רביעי |
| תור | The fairness order |
| חיוב | A person with an obligation today: yahrzeit, bar mitzvah, groom, new father, Gomel |
| רמז | The gabbai's private hint for a person (choosing page and card only) |
| שם לקריאה | The calling line, free text written by the gabbai |
| לא להציע | "הפסק להציע" is on: left out of the line, still found by search |

## 4. A person

Quick add needs only the fields marked \*.

- Display name\* ("יוסי לוי"), used on the main page and in lists
- Group\*: כהן / לוי / ישראל
- **שם לקריאה**: one free-text line, read out exactly as written, including הכהן / הלוי.
- Hint (nickname, appearance, seat). Private: choosing page and card only.
- Stop suggesting: on / off
- Deleted (soft, §8): out of every list and search
- Yahrzeit dates (Hebrew date + for whom), which make him a חיוב on the right day
- Seat area (optional): one of 10, "3-ק" (§11)
- History: his aliyot (date, slot)

## 5. Day types and number of aliyot (Israel calendar)

The calendar sets the number of aliyot and a banner. There is no manual 3 / 4 switch (removed at the
gabbai's request, 2026-10-24: the calendar already knows).

| Day | Default | Banner |
|---|---|---|
| Monday / Thursday | 3 | Parasha of the coming Shabbat |
| Rosh Chodesh | 4 | "ראש חודש ___ · הלל · יעלה ויבוא" |
| Chol HaMoed | 4 | Name of the festival |
| Chanukah (Rosh Chodesh Tevet: 4) | 3 | "חנוכה, נר ___" |
| Purim, fast days, Tisha B'Av | 3 | Name of the day |
| Shabbat / Yom Tov | not shown | |

**Two Torah scrolls** (`core/torah.ts` `secondScrollAt`): ראש חודש טבת in Chanukah and חול המועד פסח. The 4th oleh
reads from the second scroll. The main page shows a red card "שני ספרי תורה היום" (tap to open: where each
scroll starts, 2 מגביהים ו־2 גוללים), and the 4th slot's verse label starts "ספר שני ·". Reading mode: a red
"ספר תורה שני" heading and a גבאי card "יַעַמְדוּ הַמַּגְבִּיהַּ וְהַגּוֹלֵל לַסֵּפֶר הָרִאשׁוֹן" before the 4th call; the
closing card says "…לַסֵּפֶר הַשֵּׁנִי". Ahead of time (`core/scrolls.ts`): from two days before the first day of a run (moved earlier past
Shabbat / Yom Tov) the main page shows the same red card: where to roll each scroll. הגדרות → "הוסף ללוח השנה" downloads an .ics
file with the same reminders as 12:00 events with an alarm, so the phone's calendar reminds even when the app
is closed (a web app on GitHub Pages cannot schedule its own notification). And on opening, once per two-scroll
day up to 60 days ahead (`nextToAsk`), a sheet offers "הוסף ליומן": it opens Google Calendar with the
reminder event filled in, so the gabbai only taps Save. "לא עכשיו" doesn't ask again for that day
(`settings.scrollAsked`).

## 6. Screen map

```
 ┌──────────────── Bottom bar (4 tabs) ────────────────┐
 │   קריאה        בחירה         חולים          עוד       │
 └─────────────────────────────────────────────────────┘
 קריאה (S1, main page) ◀──pick a person: goes straight into his slot── בחירה (S2, choosing page)
   ├─ tap an empty slot ─▶ S2 on that slot's tab (the pick goes into that slot)
   ├─ tap a filled slot ─▶ slot actions (S3)
   └─ tap a prayer chip ─▶ prayer text (S4)
 S2: long-press a row ─▶ person card (S5) · "+ אדם חדש" ─▶ quick add (S5)
 חולים (S6) · עוד: history (S7), import from WhatsApp (S8), settings (S9)
```

The choosing page is also the people list: its search finds everyone, stopped people included.
The app opens on S1.

## 7. Screens

### S1 · קריאה (main page)

From top to bottom:

1. **App bar:** "קריאת התורה" + weekday · Hebrew date · parasha (· מניין 2 when the day has two).
   Under it, the **day row** (built 2026-11-11, mockup `design/mockups/day-nav.html`): "→ <date>" goes to the
   previous day with a reading (or one opened by hand), "<date> ←" to the next; days with no reading are skipped.
   The middle says "היום", or is a "חזרה להיום" button. Other days: "קריאה שעברה", "הקריאה הבאה", "קריאה עתידית".
   - **Past day:** opens with what was recorded, **locked** ("יום שעבר · נעול"): no toggles, no "התחל קריאה",
     slots don't respond, empty ones say "לא נרשם". "תקן" unlocks it while the app is open ("נעל" locks it again).
     No new minyan on a past day.
   - **Future day:** editable, no "עלה ✓" and no "התחל קריאה" before the day.
   - **Finished** (today, every oleh marked): a card "הקריאה הסתיימה · N עלו" with "לקריאה הבאה · <day>" and
     "+ מניין נוסף היום".
   - **Second minyan** ("+ מניין נוסף", today and future): its own list on the same day, with a switch
     "מניין 1 ✓ | מניין 2" above the slots (on a fast day the switch also holds מנחה). The main page, the choosing
     page, reading mode and the prayers follow the minyan picked. An aliyah in minyan 2 counts like any other.
     On the choosing page someone from the other minyan is marked "✓ עלה במניין 1", and "הבא בתור" never
     suggests someone who already went up today.
2. **Banner** on special days (Rosh Chodesh etc.).
3. **Control row:** toggle chips **אין כהן** and **אין לוי**, and on the other side, at the same height,
   **▶ התחל קריאה**, which opens reading mode (S11).
4. **Slots** (3 or 4 cards). A slot shows **only** the slot label (`כהן`, `לוי`, `שלישי`, `רביעי`,
   `ישראל במקום כהן`…), the **calling line** exactly as the gabbai wrote it, as the large main text,
   and the display name (the name he knows him by) small underneath (gabbai, 2026-10-23). No hints. A slot can be:
   - **Empty:** "+ בחר ___" and a one-tap suggestion "הבא בתור: דוד פרץ · 47 יום".
   - **Assigned:** name + calling line + the button "עלה ✓".
   - **Done:** green, with the time. Recorded in history at this moment.
   The next slot to act on has a highlighted outline.
5. **Prayer chips:** `מי שברך לעולה` · `לחולים (n)` · `בר מצווה` · `יולדת` · `אזכרה`.
6. Bottom bar.

**אין כהן on:** the כהן and לוי labels are crossed out and every slot becomes Israel: `ישראל במקום
כהן`, `שני`, `שלישי` (and `רביעי`). Anyone already placed as Kohen or Levi is taken out of the
slot, and a snackbar offers "בטל" (undo). **אין לוי on:** the לוי slot becomes `כהן במקום לוי` and
gets the Kohen of the first slot automatically.

### S2 · בחירה (choosing page, second main page)

Reached from the bottom bar (opens on the tab of the next empty slot) or by tapping an empty slot
(opens on that slot's tab).

- **Tabs:** כהנים · לויים · ישראלים, with counts. When "אין כהן" is on, the כהנים and לויים tabs are
  not offered for picking (they can still be browsed by search).
- **Search** (sticky button): opens the search screen (S2b) with the cursor in the field. It finds stopped
  people too (not deleted ones).
- **List order** (§8): חיוב היום → the line, longest wait first. Each row shows the name · the hint
  · the days since his last aliyah. Someone called recently is just at the end. No grey-out.
- **Tap a row → he goes straight to his place on S1** and S1 is shown:
  - opened from a slot → into that slot;
  - otherwise → his group's slot (Israel: the first free one);
  - the slot is taken → he replaces the person in it if that person isn't marked done yet, with a
    snackbar "הוחלף את ___ · בטל" (replaced ___ · undo). If every Israel slot is done, a snackbar
    says so and nothing changes.
- People already placed today are at the top of the list, under "בקריאה" (in the reading). They can't be
  picked twice. Their row keeps the days number and is marked by an accent edge and "✓ בקריאה · <slot>" (or
  "✓ עלה · <slot>"). Search marks them the same way.
- **Long-press a row** → person card. **"+ אדם חדש"** → quick add.

### S2b · חיפוש (search, built 2026-10-25)

Opened by the search button on S2 (`#choose/…/find`). Back or ✕ returns to S2. Two rows of filter chips:
- **Who:** הכל · כהנים · לויים · ישראל. The tab the gabbai came from is already picked (opened from the
  כהנים tab, only Kohanim show); "הכל" searches everyone. On an "אין כהן" day it starts on הכל.
- **Where:** הכל (name, calling line, hint, anywhere in the text) · שם העולה · שם האב. These last two
  match from the start of a word. The calling line splits at the first "בן" (or "בר") that is not its
  first word: before it is his own name (can be two names, "בן ציון" stays whole), after it the father's,
  without הכהן / הלוי. A line with no "בן" is all his own name.

A tap picks, exactly as on S2. Before the first letter it lists everyone in the chosen group, by name.

### S3 · Slot actions (bottom sheet when a filled slot is tapped)

סמן שעלה / בטל סימון · החלף (→ S2 on that tab) · פנה מקום · כרטיס אישי. The header shows the name
only, no hint.

### S4 · Prayer text (nusach Sfard)

- Full-screen reading view in large serif type, with A− / A+.
- **Mi Sheberach for the oleh:** today's olim to pick from (the default is the last one marked
  done). His **calling line** is inserted.
- **Sick:** names from the sick list (each one free text, e.g. "רפאל בן שרה"). Checkboxes choose who to
  include this time. With several names, a switch: **לכל אחד בנפרד** (the default: one blessing per person,
  a man's or a woman's wording, as in the siddur) or **כולם יחד** (one plural blessing). With no name
  chosen (someone asks out loud and the gabbai says the names himself), a switch **גבר · אישה · כמה חולים**
  picks the wording. The blank is named by the mother: "פלוני בן פלונית" / "פלונית בת פלונית".
- **ברכות התורה / ברכת הגומל:** fixed texts (Siddur Sfard, Metsudah, CC-BY), for the rare oleh who needs them.
- **Bar mitzvah / new mother / memorial:** type or pick the name at the top.
- The texts are the shul's own nusach Sfard wording, entered once in settings. The app ships with
  placeholders only.

### S5 · Person card / quick add

- **Quick add:** name\*, group\* (already set from the tab), calling line, hint → "שמור והצב".
- **Card:** every field from §4; "עלה לאחרונה לפני 47 יום · 9 עליות השנה"; the aliyot history; the
  **"הפסק להציע"** button. When it is on, the card shows "לא להציע: לא בתור, נמצא רק בחיפוש" (found only
  by search) and the button reads "חזור להציע" (suggest again).
- **"מחק את <name>"** at the bottom, after a confirm. Never called → removed for good. Called before → a soft
  delete: gone from every list and from search, while history keeps his name; his card says "נמחק" with
  "שחזר". Either way he is taken out of slots not yet marked done.

### S6 · חולים (sick list)

Added as three parts: his name, a בן (גבר) | בת (אישה) switch, his mother's name. They are saved as one line
("רפאל בן שרה"), with a preview before adding. The switch also picks the man's or the woman's wording. For a
saved line, the word בן / בת in it decides the wording, so lines from before the switch existed come out
right. Each entry shows its wording and the date added. Add, remove ("הבריא"). After 30 days the
app asks once whether to keep praying for him or her.

### S7 · היסטוריה

Readings by date. Open one to fix it or to enter a past reading.

### S8 · ייבוא מוואטסאפ (import from WhatsApp, one time)

**What the log looks like** (the export "עליות שני וחמישי", 30/01/2025 – 22/10/2026):
- One message per aliyah: `[dd/mm/yyyy, hh:mm:ss] Asaf: <calling line> (<note>)`. Sometimes several
  lines in one message, a forwarded list from another gabbai, or "deleted" / "pinned" / "." noise.
- 622 aliyot, **139 different people: 17 Kohanim, 18 Leviim, 104 Israel**. Usually 3 per day,
  4 on Rosh Chodesh and Chol HaMoed.
- The group comes from the end of the line: `הכהן` / `הלוי` / neither.
- Text in parentheses is a hint: a family name (`גרינברג`), a nickname (`זלמי`), or a note
  (`בית חולים`, `קביים`, `חתן של הירש`).
- **58 people came up once. 63 have not come up for over 6 months.** This confirms the demotion
  rule: without it, almost half the line would be people who don't come any more.
- Two Kohanim (נחמיה בן ברוך, עזרא בן גבריאל) and two Leviim (אלחנן בן יואב, שלמה בן הרב אברהם
  אליעזר) carry most of their groups. This is a small, repeating group, as the gabbai said.

**What the import does:**
1. Pick the exported `.zip` / `.txt`.
2. The app groups the lines into people. Lines are the same person when they match after ignoring
   the parentheses, extra spaces, `בר'` vs `בן`, and `הרב`. For each person: the calling line (the
   most recent spelling, without the parentheses), group (the majority: `נחמיה בן ברוך` appears 3
   times without `הכהן` and 61 times with it), hints (from the parentheses), number of aliyot, and
   last date.
3. **Review screen**, one card per question, with only the questions that need you:
   - *Same person?* Near-identical spellings: `אליעזר` / `אליעעזר`, `שמאל` / `שמואל`, `דב` / `דוב`,
     `בן` / `ר'`. → Merge / Keep separate.
   - *Which group?* Only a real conflict: Kohen against Levi (`זבולון בן הרב אפרים מנשה`: 45× הלוי, 1× הכהן),
     or mostly Israel with some הכהן / הלוי lines (`שמעיה בן אלישע`: 4× / 2× הלוי, which may be two people).
     A missing הכהן / הלוי is treated as a slip (`נחמיה בן ברוך`: 61× הכהן, 3× without it) and asks nothing.
   - *Is this a hint?* A parenthesis that looks like a name (`(נעמה בת אביגיל)`). → Hint / Remove.
4. "ייבא": people are created and their aliyot go
   into history, so the line is right from the first day.

The display name defaults to the calling line without `הרב` / `הכהן` / `הלוי` ("נחמיה בן ברוך"). It never
comes from the parentheses, because a hint must not reach the main page. It can be edited later.

### S9 · הגדרות

Prayer texts; theme; backup /
export.

## 8. The fairness order

Attendance is inferred from aliyot: "עלה ✓" means he was there, and his last aliyah is his "last
seen".

Inside each tab:

1. **חיוב היום** first.
2. **The line:** everyone who is not stopped or deleted, by **days since his last aliyah, longest
   first**. Never called = top, by the date he was added. Ties: fewer aliyot in the last 12 months
   first. Someone called last week is simply near the bottom.
3. **No automatic drop-out.** (When this changed, a one-time cleanup marked everyone with no aliyah in 180 days
   as "לא להציע", with a sheet to undo it.) A long absence keeps him high in the line; the gabbai stops him by hand
   ("הפסק להציע"). Stopped people appear only in search. When one is put in a slot, a snackbar asks
   "<name> מסומן \"לא להציע\". להחזיר להצעות?" with "החזר".

The S1 one-tap suggestion is the first row of (1)+(2) that isn't already in a slot today and didn't go up
today (in another minyan).

## 9. Key flows

**A normal Thursday.** Open → S1, 3 slots. Kohen: tap the suggestion. Levi: the suggested man isn't
here → bottom bar "בחירה" → tab לויים → tap someone → back on S1, he is in the לוי slot. Israel:
the suggestion. "עלה ✓" after each aliyah.

**No Kohen.** S1 → "אין כהן" → all slots are Israel → fill as usual.

**A new face.** בחירה → ישראלים → "+ אדם חדש" → name, hint → "שמור והצב".

**Someone stopped coming.** The line shows him at 150 days → card → "הפסק להציע". Months later he visits:
search → tap → he is in, and the app offers "להחזיר להצעות?".

## 10. Visual and interaction principles

- Hebrew RTL. Hebrew dates in Hebrew numerals. Day counts in digits.
- A colour per group: כהן gold, לוי teal, ישראל violet. Green = done only. Orange = חיוב only.
- A classic Hebrew serif for what is read aloud (names, calling lines, prayers). A clean sans for
  the UI.
- Dark theme first. No confirmation dialogs: undo snackbars instead.

### 10.1 Android sizing (Material 3, in dp / sp)

Portrait only. Design widths are 360 dp (Galaxy A, the smallest that must work), 384 dp (Galaxy S) and
412 dp (Pixel, S+). The mockup is drawn at 1 px = 1 dp, with a width switch.

| Element | Size |
|---|---|
| Status bar / gesture bar | 24 dp / 24 dp (edge to edge, content kept clear of them) |
| Top app bar | 64 dp |
| Control row (3 | 4 switch, toggle chips) | 40 dp high, with 48 dp touch areas |
| Bottom navigation bar | 80 dp, 4 destinations, active indicator 64×32 dp |
| Touch targets | ≥ 48 dp. Main buttons 48 dp, pill shaped |
| Slot card | about 104 dp (3 slots); about 88 dp compact (4 slots) |
| List row (S2) | 72 dp, 40 dp avatar |
| Button for adding a person | 56 dp, bottom left (Material's bottom-end corner in RTL) |
| Bottom sheet rows / text fields | 56 dp |
| Type | body 16 sp, labels 13–14 sp, title 22 sp, slot name 24 sp (21 compact), calling line 19 sp, prayer 24 sp (adjustable) |

**Height budget (worst case, 360×800 dp, 4 slots + banner):** 800 − 24 − 64 − 80 − 24 = 608 dp.
Banner 44 + control row 40 + 4 × 88 + chips 40 + gaps ≈ 530 dp, so it fits with no scrolling. With
the phone's font size at "large" (1.15×), the chips row scrolls sideways first.

## 11. Seat areas (replaces the phase-2 seat map; built 2026-10-25)

The gabbai's decision: not the exact seat, only roughly where someone sits. The hall is **5 columns × 2
halves = 10 areas**. Mockup: `design/mockups/seat-areas.html` (A1–A4).

| Term | Meaning | Short |
|---|---|---|
| טור | 1–5, from left to right when facing the ark (column 1 is the leftmost) | 1…5 |
| קדימה | the half next to the ark | ק |
| אחורה | the half next to the entrance | א |
| אזור | one column and one half, one of 10 | `3-ק` |

Every grid draws ארון הקודש on top, so "left" is never in doubt. An area is optional (`Person.area`).

- **A1 · Person card:** one row, "מקום בבית הכנסת: 3-ק" (or "לא נבחר"). A tap opens the 5 × 2 grid in a
  bottom sheet. A tap on an area saves and closes; "בלי מקום" clears it.
- **A2 · Search (S2b):** a "מקום: הכל ▾" button at the end of the filter chips. It opens the grid: a cell is
  one area, "טור 3" the whole column, "קדימה" / "אחורה" the whole half; a second tap clears. After a choice
  it reads "מקום: 3-א ✕"; ✕ clears without opening. Someone with no area never matches an area filter.
  With no text, the list is everyone sitting there.
- **A3 · Choosing list:** a small tag ("3-ק") before the hint. The order of the line does not change. The
  main page shows no area, as it shows no hint.
- **A4 · סידור מקומות** (עוד): pick an area on the grid (each cell shows how many sit there), then tick the
  people sitting there. The list shows those in the area first, then people with no area, then the rest
  with their tag. Ticking someone from another area moves him; unticking clears his area.

The earlier phase-2 plan (a drawn hall seat by seat, "who is here today") is dropped.

## 11a. Torah text on the reading page (phase 1.1, built 2026-10-23)

Mockup: `design/mockups/torah-reading.html` (frames T1–T3).

**Why:** the gabbai stands by the reader and follows the text to correct him. Today he needs a
tikkun or a chumash. The app already knows the day, the slots and who is up now, so it can show
exactly the verses of the current aliyah.

**Where the content comes from (checked 2026-10-23):**
| What | Source | Licence |
|---|---|---|
| Which verses each aliyah reads, per day | `@hebcal/leyning` 10.1 (Israel schedule): Mon/Thu by parasha, Rosh Chodesh, Chanukah (incl. Rosh Chodesh Tevet, 4 aliyot), Purim, Chol HaMoed (Israel), public fasts and Tisha B'Av | BSD-2 |
| The text with niqqud and ta'amim, ketiv/qere, {פ} / {ס} breaks | *Miqra according to the Masorah* (Aleppo-based, as Israeli tikkunim), via Sefaria | CC-BY-SA, credit shown in the app |
| Font with ta'amim | Noto Serif Hebrew (bundled) | OFL |

About **1,800 distinct verses** cover every weekday reading for 10 years (≈ 450 KB, ≈ 150 KB
compressed). The table "date → aliyot" and the verses are generated once by a script and shipped
with the app, so it works offline. The fast-day mincha reading is ויחל (the morning reading), which
the script adds for every fast.

**Entry points:**
- **T1 · Main page:** an open-book icon in the app bar (next to the calendar). It opens the text at
  the aliyah of the highlighted slot. The slot sheet (S3) gets "הצג בתורה" for that slot's aliyah.
  The main page itself doesn't grow: 4 slots must still fit at 360×800.

**T2 · Reading view (S10):**
- Header: reading name ("וירא · שני וחמישי", "ראש חודש כסלו", "חנוכה יום ו׳ · ראש חודש טבת").
- **Aliyah tabs** under the header, labelled like the slots (כהן · לוי · שלישי · רביעי; with אין כהן
  on: ישראל במקום כהן · שני · שלישי). ✓ on aliyot already done; the current one is selected.
- The whole reading is one continuous text with a small heading per aliyah ("לוי · בראשית י״ח ו–ח"),
  so the gabbai can just scroll on. A tab jumps to its aliyah.
- Large serif text (Noto Serif Hebrew), A− / A+ shared with the prayers. Small verse numbers.
- Qere shown in the text, ketiv after it in small grey brackets, as in a tikkun.
- A sticky "לעלייה הבאה ←" at the bottom. The screen stays on (wake lock), as on the main page.

**T3 · "כמו בספר" (as in the scroll):** a switch at the top, טעמים | כמו בספר. Letters only:
no niqqud, no ta'amim, no maqaf, the **ketiv**, and the open / closed breaks as gaps. It helps find
the place the reader is at in the scroll.

**Not in this step:** haftarot, Shabbat and Yom Tov readings, Megillat Esther, audio.

**The gabbai's answers (2026-10-23):**
1. Edition: *Miqra according to the Masorah*.
2. Yom HaAtzma'ut / Yom Yerushalayim: no special reading; on Mon/Thu the weekly parasha is read.
3. Chol HaMoed Sukkot and Hoshana Rabba: all four olim read the day's three verses.
4. Chanukah days 2–7: the third oleh repeats the day's nasi in full.

Footnotes in the text about how **Sfard / Ashkenaz scrolls** are written (e.g. בשמות, בעור, פינחס with a
small yod, the broken vav) are kept and shown small; Yemenite / Aleppo-only notes are left out.

## 11b. S11 · Reading mode (מצב קריאה), built 2026-10-24

The whole call-up as one scroll, for the bimah. Mockup: `design/mockups/reading-mode.html`.

- **Way in:** "▶ התחל קריאה" on the main page. **Way out:** "ראשי" at the top (the place is kept).
- **One page:** for each aliyah, the gabbai's words in full (warm box), then that aliyah's Torah text. The first
  box starts with the weekday "וְתִגָּלֶה וְתֵרָאֶה… הַכֹּל הָבוּ גֹדֶל… כֹּהֵן קְרָב, יַעֲמֹד", the calling line, and "בָּרוּךְ
  שֶׁנָּתַן תּוֹרָה…". Then "יַעֲמֹד" + line for each oleh, and at the end "יַעַמְדוּ הַמַּגְבִּיהַּ וְהַגּוֹלֵל"
  (no picking of people). Nothing for the ציבור or the ש״ץ, and no oleh blessings (printed at the bimah).
  Before it, a closed row "חצי קדיש ›" opens the half kaddish (נוסח ספרד; לְעֵלָּא וּלְעֵלָּא on 1–10 Tishrei) on its
  own page, with the back arrow returning to the same place.
- **Added to the call, in grey with a dotted underline** (the saved calling line never changes): הכהן / הלוי
  when the line lacks it; שני / שלישי / רביעי; "אֵין כָּאן כֹּהֵן, יַעֲמֹד … בִּמְקוֹם כֹּהֵן"; the Kohen again
  "… בִּמְקוֹם לֵוִי". Wording confirmed by the gabbai, 2026-10-24.
- **Moving:** scroll alone is enough. A strip (כהן · לוי · שלישי · סיום · תוספות ↓) jumps within the page.
  "עלה ✓" (fixed at the bottom) marks the current oleh and scrolls to the next call. The current aliyah is tinted.
- **Emergency change:** "החלף" on a call (or "+ בחר" on an empty one) opens the choosing page for that slot and
  a pick returns to reading mode.
- **Additions:** a row of chips at the end (מי שברך לעולה, לחולים, יולדת, בר מצווה, אזכרה, הגומל, ברכות
  התורה); each opens its S4 screen, and back returns to the same place. Mi Sheberach for the oleh after each
  aliyah is a setting (S9), off by default.
- The screen stays on. Text size is shared with S4 and S10.

## 12. Not in phase 1

Shabbat, several gabbaim / sync, selling aliyot, the "two brothers / father and son not one after
the other" warning.

## 13. Open questions

None at the moment.

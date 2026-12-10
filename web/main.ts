// Boot, hash router, service worker and wake lock.
import { toISODate } from '../core/dates.ts';
import type { Ctx } from './ctx.ts';
import { openStore, requestPersist } from './store.ts';
import { h, sheet, snackbar } from './ui.ts';
import { pauseAbsent } from '../core/queue.ts';
import { calendarUrl, nextToAsk } from '../core/scrolls.ts';
import { dayInfo } from '../core/day.ts';
import type { TorahData } from '../core/torah.ts';
import { nav } from './nav.ts';
import { renderReading } from './screens/reading.ts';
import { renderChoose } from './screens/choose.ts';
import { parseKey } from './ctx.ts';
import { renderNewPerson, renderPerson } from './screens/person.ts';
import { renderPrayer } from './screens/prayer.ts';
import { renderSick } from './screens/sick.ts';
import { renderHistory } from './screens/history.ts';
import { renderImport } from './screens/importer.ts';
import { applyTheme, renderMore, renderSettings } from './screens/settings.ts';
import { loadTorah, renderTorah } from './screens/torah.ts';
import { renderService } from './screens/service.ts';
import { renderSeats } from './screens/seats.ts';

const VERSION = '__VERSION__';
const params = new URLSearchParams(location.search);
const demo = params.get('demo') === '1';
const dateParam = params.get('date');
const today = dateParam && /^\d{4}-\d\d-\d\d$/.test(dateParam) ? dateParam : toISODate(new Date());

applyTheme();
const root = document.getElementById('app')!;
const store = await openStore(today, demo);

function render(): void {
  const [route, ...args] = (location.hash.slice(1) || 'reading').split('/');
  const ctx: Ctx = {
    store, today, refresh: render,
    go: (hash) => nav().go(hash), home: (hash) => nav().home(hash), replace: (hash) => nav().replace(hash),
  };
  let view: HTMLElement;
  switch (route) {
    case 'choose':
      view = renderChoose(ctx, args);
      break;
    case 'person':
      view = renderPerson(ctx, args[0] ?? '');
      break;
    case 'new':
      view = renderNewPerson(ctx, args);
      break;
    case 'prayer':
      view = renderPrayer(ctx, args[0] ?? 'oleh');
      break;
    case 'sick':
      view = renderSick(ctx);
      break;
    case 'torah':
      view = renderTorah(ctx, args);
      break;
    case 'service':
      view = renderService(ctx, args);
      break;
    case 'history':
      view = renderHistory(ctx);
      break;
    case 'seats':
      view = renderSeats(ctx);
      break;
    case 'import':
      view = renderImport(ctx);
      break;
    case 'more':
      view = renderMore(ctx);
      break;
    case 'settings':
      view = renderSettings(ctx);
      break;
    case 'day': {
      const key = parseKey(args[0]);
      view = key ? renderReading(ctx, key) : renderReading(ctx);
      break;
    }
    default:
      view = renderReading(ctx);
  }
  const scroller = root.querySelector('.body,.reader');
  const keep = scroller && root.dataset.route === location.hash ? scroller.scrollTop : 0;
  root.replaceChildren(view);
  root.dataset.route = location.hash;
  const next = root.querySelector('.body,.reader');
  if (next) next.scrollTop = keep;
}

nav(); // remember where the app was opened
window.addEventListener('hashchange', () => { nav().changed(); render(); });
window.addEventListener('hashchange', keepAwake);
document.addEventListener('visibilitychange', keepAwake);

// The screen stays on while the reading page, the Torah text or reading mode is open (the gabbai holds the phone at the bimah).
let wakeLock: { release(): Promise<void> } | null = null;
async function keepAwake(): Promise<void> {
  const want = document.visibilityState === 'visible' && /^(#reading|#torah.*|#service.*)?$/.test(location.hash);
  try {
    if (want && !wakeLock) {
      wakeLock = await (navigator as any).wakeLock?.request('screen') ?? null;
      (wakeLock as any)?.addEventListener?.('release', () => { wakeLock = null; });
    } else if (!want && wakeLock) {
      await wakeLock.release();
      wakeLock = null;
    }
  } catch { /* not supported or refused: the phone's own timeout applies */ }
}

async function registerWorker(): Promise<void> {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  const reg = await navigator.serviceWorker.register('sw.js');
  const offer = (worker: ServiceWorker) => {
    document.querySelector('.update')?.remove();
    const btn = document.createElement('button');
    btn.className = 'update';
    btn.textContent = 'גרסה חדשה · רענן';
    btn.onclick = () => worker.postMessage('skip-waiting');
    document.body.prepend(btn);
  };
  if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
  reg.addEventListener('updatefound', () => {
    const w = reg.installing;
    w?.addEventListener('statechange', () => {
      if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w);
    });
  });
  // Android keeps the app alive in the background, so "opening" it is often just coming back to it: check
  // for a new version then too, not only on a cold start (at most every 5 minutes).
  let checked = Date.now();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || Date.now() - checked < 5 * 60_000) return;
    checked = Date.now();
    reg.update().catch(() => { /* offline: try next time */ });
  });
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!reloaded) { reloaded = true; location.reload(); }
  });
}
// One time, after קבוע / מזדמן went away: who hasn't gone up in 180 days becomes "לא להציע", so the line isn't
// headed by people who stopped coming. The gabbai sees how many and can undo it.
function cleanupOnce(): boolean {
  const s0 = store.get();
  if (store.demo || s0.settings.absentPausedOn) return false;
  const { state, count } = pauseAbsent(s0, today, 180);
  store.set({ ...state, settings: { ...state.settings, absentPausedOn: today } });
  if (!count) return false;
  const s = sheet(h('div', { class: 'confirm' },
    h('p', {}, (count === 1 ? 'אדם אחד שלא עלה יותר מ־180 יום סומן "לא להציע". הוא לא יוצע, והחיפוש עדיין ימצא אותו.'
      : `${count} אנשים שלא עלו יותר מ־180 יום סומנו "לא להציע". הם לא יוצעו, והחיפוש עדיין ימצא אותם.`)),
    h('div', { class: 'row-btns' },
      h('button', { class: 'btn tonal', onclick: () => {
        s.close();
        const now = store.get();
        store.set({ ...now, people: now.people.map((p) => ({ ...p, stopped: s0.people.find((x) => x.id === p.id)?.stopped ?? p.stopped })) });
      } }, 'בטל את הסימון'),
      h('button', { class: 'btn fill', onclick: () => s.close() }, 'אישור'))));
  return true;
}

// Once per two-scroll day, up to 60 days ahead: offer to put the reminder in Google Calendar.
function askScrollOnce(data: TorahData): void {
  const st = store.get();
  const asked = st.settings.scrollAsked ?? [];
  const a = nextToAsk(data, today, asked);
  if (!a) return;
  const mark = () => {
    const now = store.get();
    store.set({ ...now, settings: { ...now.settings, scrollAsked: [...(now.settings.scrollAsked ?? []), a.date].slice(-20) } });
  };
  const d = dayInfo(a.date);
  const p = dayInfo(a.prepare);
  const dm = (x: string) => x.split('-').reverse().slice(0, 2).join('.');
  const s = sheet(h('div', { class: 'confirm' },
    h('h2', { class: 'alert-h' }, `שני ספרי תורה ב${d.weekday}, ${d.hebrew} (${dm(a.date)})`),
    h('p', {}, `${a.name}. להוסיף ליומן תזכורת ל${p.weekday} ${dm(a.prepare)} בשעה 12:00 להכין את הספרים?`),
    h('p', { class: 'muted' }, `ספר ראשון: ${a.first} · ספר שני: ${a.second}`),
    h('div', { class: 'row-btns' },
      h('button', { class: 'btn tonal', onclick: () => { mark(); s.close(); } }, 'לא עכשיו'),
      h('a', { class: 'btn fill', href: calendarUrl(a), target: '_blank', rel: 'noopener', onclick: () => { mark(); s.close(); } }, 'הוסף ליומן'))));
}

store.subscribe((label) => {
  // Screens with open text fields re-render themselves; a store change must not steal focus.
  const a = document.activeElement;
  if (!(a instanceof HTMLInputElement || a instanceof HTMLTextAreaElement) || !root.contains(a)) render();
  if (label) snackbar(label, 'בטל', () => store.undo());
});
render();
const cleaned = cleanupOnce();
keepAwake();
// The verse references on the main page appear once the Torah data has loaded.
loadTorah().then((data) => {
  if (!(document.activeElement instanceof HTMLInputElement)) render();
  if (!cleaned) askScrollOnce(data);
}, () => {});
registerWorker().catch((e) => console.warn('service worker', e));
if (!demo) requestPersist();
console.debug('gabay', VERSION, demo ? 'demo' : '');

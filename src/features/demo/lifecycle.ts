/**
 * Entering, leaving and resetting demo mode. The database is picked once per page load
 * (src/data/demo.ts), so every switch ends with a navigation that reloads the app.
 */
import {
  clock,
  db,
  DEMO_FLAG,
  DEMO_FRESH,
  DEMO_OFFER_TOUR,
  ensureLocalData,
  localMeta,
} from '@/data';
import type { BootstrapOptions } from '@/data/bootstrap';

/** local_meta: the day the demo was seeded (an older day means its dates are stale). */
const SEEDED_KEY = 'demo.seeded_day';
/** The appearance the player had before the demo, restored on exit (see preferences.ts). */
const PREFS_BACKUP = 'ql.demo.prefs_backup';
const PREFS_SNAPSHOT = 'ql:prefs';

function session(): Storage | null {
  try {
    return sessionStorage;
  } catch {
    return null;
  }
}

/**
 * Start-up in demo mode: seeds the demo database when the demo was just opened or reset, or
 * when it was seeded on an earlier day (relative dates would be stale). A reload on the
 * same day keeps whatever the presenter did.
 */
export async function ensureDemoData(options: BootstrapOptions): Promise<void> {
  const store = session();
  const fresh = store?.getItem(DEMO_FRESH) === '1';
  const seededDay = await localMeta.get<string>(SEEDED_KEY);
  if (!fresh && seededDay === clock.today()) return;
  if (seededDay !== undefined || (await db.quests.count()) > 0) {
    db.close();
    await db.delete();
    await db.open();
    await ensureLocalData(options);
  }
  const { seedDemo } = await import('./seed');
  await seedDemo();
  await localMeta.set(SEEDED_KEY, clock.today());
  store?.removeItem(DEMO_FRESH);
  if (store && store.getItem(PREFS_BACKUP) === null) {
    try {
      store.setItem(PREFS_BACKUP, localStorage.getItem(PREFS_SNAPSHOT) ?? '');
    } catch {
      /* nothing to restore later; the real settings row still wins on the next load */
    }
  }
}

/** Opens the demo in this tab (the same as visiting /?demo). */
export function enterDemo(): void {
  location.assign('/?demo');
}

/** Starts the demo over with fresh example data. */
export function resetDemo(): void {
  session()?.setItem(DEMO_FRESH, '1');
  location.replace('/');
}

/** Back to the player's own data, exactly as it was. */
export function exitDemo(): void {
  const store = session();
  const backup = store?.getItem(PREFS_BACKUP);
  try {
    // First paint of the real app uses the appearance it had before the demo.
    if (backup) localStorage.setItem(PREFS_SNAPSHOT, backup);
    else if (backup === '') localStorage.removeItem(PREFS_SNAPSHOT);
  } catch {
    /* the settings row corrects the appearance right after start-up anyway */
  }
  for (const key of [DEMO_FLAG, DEMO_FRESH, DEMO_OFFER_TOUR, PREFS_BACKUP]) store?.removeItem(key);
  location.replace('/');
}

/** The tour is offered once per entry into the demo. */
export function tourOffered(): boolean {
  return session()?.getItem(DEMO_OFFER_TOUR) === '1';
}

export function dismissTourOffer(): void {
  session()?.removeItem(DEMO_OFFER_TOUR);
}

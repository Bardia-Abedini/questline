/**
 * Demo mode (features/demo): this browser tab uses a separate database filled with example
 * data, so the player's own database is never opened, changed or synced.
 *
 * The flag lives in sessionStorage: it survives reloads of this tab and nothing else, so
 * another tab (or the installed app) keeps showing the real data. Entering and leaving
 * always reload the page, because the database is chosen once, when `db` is created.
 */
export const DEMO_DB_NAME = 'questline-demo';
export const DEMO_FLAG = 'ql.demo';
/** Set on entry so the demo offers the guided tour once. */
export const DEMO_OFFER_TOUR = 'ql.demo.offer_tour';
/** Set on entry and by "Reset demo": start-up seeds the demo database from scratch. */
export const DEMO_FRESH = 'ql.demo.fresh';

export function isDemoMode(): boolean {
  try {
    return sessionStorage.getItem(DEMO_FLAG) === '1';
  } catch {
    return false;
  }
}

/** `/?demo` or `/demo`: turn this tab into demo mode before the database opens. */
function readDemoLink(): void {
  if (typeof location === 'undefined') return;
  const fromQuery = new URLSearchParams(location.search).has('demo');
  const fromPath = location.pathname.replace(/\/+$/, '') === '/demo';
  if (!fromQuery && !fromPath) return;
  try {
    if (sessionStorage.getItem(DEMO_FLAG) !== '1') sessionStorage.setItem(DEMO_OFFER_TOUR, '1');
    sessionStorage.setItem(DEMO_FLAG, '1');
    sessionStorage.setItem(DEMO_FRESH, '1');
  } catch {
    return; // No storage: stay in the normal app rather than half a demo.
  }
  const params = new URLSearchParams(location.search);
  params.delete('demo');
  const query = params.toString();
  history.replaceState(
    null,
    '',
    `${fromPath ? '/' : location.pathname}${query ? `?${query}` : ''}`,
  );
}

readDemoLink();
